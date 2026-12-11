#!/usr/bin/env node
/** Check the built Native guide and generated content contracts. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {isRetiredName, publicContract} from './public-contract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sources = JSON.parse(fs.readFileSync(path.join(root, 'content-sources.json'), 'utf8'));
const read = relative => fs.readFileSync(path.join(root, relative));
const exists = relative => fs.existsSync(path.join(root, relative));
const checks = [];

for (const name of ['hosts', 'specs', 'repositories', 'tasks', 'library', 'agents', 'teams', 'env-packs', 'agent-presets']) {
  assert(exists(`build/concepts/${name}/index.html`), `Missing canonical page ${name}`);
}
for (const name of ['marquees', 'playspecs', 'props', 'tricks', 'scrolls', 'billing']) {
  assert(!exists(`build/concepts/${name}`), `Stale removed page ${name}`);
}
assert(exists('build/advanced/runtime-configuration/index.html'));
for (const page of ['getting-started', 'community', 'enterprise', 'cloud-agents', 'use-cases', 'agents', 'security', 'ecosystem', 'questions', 'early-access']) {
  assert(exists(`build/${page}/index.html`), `Missing section page ${page}`);
}
for (const page of [
  'cloud-agents',
  'hosts-and-agents',
  'docker-compose-community',
  'docker-compose-enterprise',
  'first-playground-and-agent',
  'cli-and-ai-assistants',
  'cloud-marketplaces',
]) {
  assert(exists(`build/getting-started/${page}/index.html`), `Missing getting-started page ${page}`);
}
assert(!exists('build/getting-started/hosted-and-cloud'), 'Retired hosted-and-cloud route must not exist');
for (const page of ['why', 'where', 'when', 'faq', 'blog', 'uk']) {
  assert(!exists(`build/${page}`), `Subdomain-era route must not exist: ${page}`);
}
checks.push('Canonical concept/feature and section pages exist; removed concept routes are absent');

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
for (const name of ['content-sources.json', 'schema.json', 'schemas/fibe-compose.v1.schema.json', 'native/sdk-tool-schemas.json']) {
  assert(read(`build/${name}`).equals(read(`static/${name}`)), `Built contract differs: ${name}`);
}
assert(read('static/content-sources.json').equals(read('content-sources.json')));
assert(read('static/schema.json').equals(read('static/schemas/fibe-compose.v1.schema.json')));

for (const [edition, directory] of [['community', 'native/community'], ['enterprise', 'native']]) {
  for (const file of ['openapi.json', 'route-manifest.json', 'identity.json', 'public-contract.json']) {
    assert(read(`build/${directory}/${file}`).equals(read(`static/${directory}/${file}`)), `Built contract differs: ${directory}/${file}`);
  }
  const identity = JSON.parse(read(`static/${directory}/identity.json`));
  const projection = JSON.parse(read(`static/${directory}/public-contract.json`));
  assert.equal(projection.edition, edition);
  assert.equal(projection.source_revision, sources[edition].revision);
  for (const [file, field] of [['openapi.json', 'openapi'], ['route-manifest.json', 'route_manifest']]) {
    const sourceBytes = read(`source-contracts/${directory}/${file}`);
    const publicBytes = read(`static/${directory}/${file}`);
    assert.equal(digest(sourceBytes), identity[`${field}_sha256`], `${edition} source identity digest: ${file}`);
    assert.equal(digest(sourceBytes), projection[`source_${field}_sha256`]);
    assert.equal(digest(publicBytes), projection[`public_${field}_sha256`]);
    assert.deepEqual(JSON.parse(publicBytes), publicContract(JSON.parse(sourceBytes)), `${edition} public scope differs: ${file}`);
    assert(!isRetiredName(publicBytes.toString()), `Retired content in ${directory}/${file}`);
  }
  const {paths} = JSON.parse(read(`static/${directory}/openapi.json`));
  const manifest = JSON.parse(read(`static/${directory}/route-manifest.json`));
  assert.equal(manifest.edition, edition);
  const methodsByPath = new Map(manifest.routes.map(({path, methods}) => [path, methods]));
  for (const [route, operations] of Object.entries(paths)) {
    for (const method of Object.keys(operations)) {
      if (!/^(?:delete|get|head|options|patch|post|put|trace)$/.test(method)) continue;
      assert(methodsByPath.get(route)?.includes(method.toUpperCase()), `${edition} OpenAPI operation missing from manifest: ${method} ${route}`);
    }
  }
  assert(paths['/admin-api/v1/license']?.get, `${edition} is missing the installation status operation`);
  for (const action of ['activate', 'refresh']) {
    assert.equal(Boolean(paths[`/admin-api/v1/license/${action}`]?.post), edition === 'enterprise');
  }
}
for (const name of ['community', 'enterprise', 'ui', 'sdk']) assert.match(sources[name].revision, /^[a-f0-9]{40}$/);
assert(!isRetiredName('AgentMountMutationInput'), 'Generic Agent mount updates must remain available');
assert(isRetiredName('billing_runtime_active') && isRetiredName('/api/repository_mutations'));
checks.push('Both Native editions match their source identities, manifests, public digests, and license surfaces');

const publicSeeds = fs.readdirSync(path.join(root, 'static/seed-skills'))
  .filter(name => name.startsWith('fibe-tool-') && name.endsWith('.md')).sort();
execFileSync(process.execPath, ['scripts/import-seed-skills.mjs', '--check'], {cwd: root, stdio: 'pipe'});
const sdkTools = JSON.parse(read('static/native/sdk-tool-schemas.json'));
assert.equal(sdkTools.sdk_release, sources.sdk_release);
assert.equal(sdkTools.sdk_revision, sources.sdk.revision);
const sdkCaptureBytes = read('source-contracts/sdk/tool-schemas.json');
const sdkCapture = JSON.parse(sdkCaptureBytes);
assert.equal(sdkTools.source_contract_sha256, sdkCapture.source_contract_sha256);
assert.equal(digest(sdkCaptureBytes), sdkTools.source_schema_snapshot_sha256);
const toolNames = sdkTools.tools.map(tool => tool.name).sort();
assert.deepEqual(toolNames, sdkCapture.tools.map(tool => tool.name).sort());
assert.deepEqual(publicSeeds, toolNames.map(name => `${name.replace(/^fibe_/, 'fibe-tool-').replaceAll('_', '-')}.md`).sort());
assert(!/\[MODE:[^\]]+\]/.test(JSON.stringify(sdkTools)), 'Runtime mode prefixes must stay out of public tool text');
for (const name of publicSeeds) {
  assert(read(`build/seed-skills/${name}`).equals(read(`static/seed-skills/${name}`)), `Published raw guide differs: ${name}`);
  assert(exists(`build/reference/tools/${name.replace('fibe-tool-', '').replace('.md', '')}/index.html`));
}
for (const name of ['main.md', 'system.md', 'cursor-runtime.mdc']) {
  assert(!exists(`static/seed-skills/${name}`) && !exists(`build/seed-skills/${name}`), `Private runtime prompt copied: ${name}`);
}
checks.push(`${publicSeeds.length} SDK-schema-checked public tool guides and raw mirrors match; private runtime prompts stay excluded`);

for (const name of ['llms.txt', 'llms-full.txt', 'search-index.json']) {
  assert(read(`build/${name}`).length > 1000, `Missing generated output ${name}`);
}
assert(read('static/llm-skills.txt').includes(Buffer.from('/seed-skills/')));
const removedDomains = /\b(?:marquees?|playspecs?|genies?|tricks?|scrolls|crumbs)\b|\bFIBE_(?:MARQUEE|PLAYSPEC|PROP)_ID\b/i;
const removedFeatures = /\bbilling\b|\bwallet\b|\b(?:Mana|Sparks|Muti)\b|\bAI Gateway\b|\btutorial\b|mutation[-_ ](?:history|cure)|mutations:(?:read|write)|personal invitation codes?/i;
const rejectedHostedSaaS = /(?<!self[- ])\bhosted\s+`?fibe(?:\.gg)?\b|\bmanaged\s+`?fibe\.gg\b|(?<!self[- ])\bhosted\s+platform\b|\binvite\s+wave\b|https:\/\/fibe\.gg\/?(?:["'\s<>)]|$)/i;
for (const name of ['build/llms.txt', 'build/llms-full.txt', 'build/search-index.json', 'static/llm-skills.txt']) {
  const text = read(name).toString();
  assert(!removedDomains.test(text), `Removed domain vocabulary in ${name}`);
  assert(!removedFeatures.test(text), `Removed feature in public content: ${name}`);
  assert(!rejectedHostedSaaS.test(text), `Rejected hosted/managed fibe.gg claim in ${name}`);
}
assert(!exists('build/source-contracts'), 'Exact source-only contracts must not be published');
function checkPublicPages(dir) {
  for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes: true})) {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) checkPublicPages(file);
    else if (entry.name.endsWith('.html')) {
      const html = read(file).toString();
      assert(!removedFeatures.test(html), `Removed feature in rendered page: ${file}`);
      assert(!rejectedHostedSaaS.test(html), `Rejected hosted/managed fibe.gg claim in rendered page: ${file}`);
      assert(!/href="[^"]+\.json\//.test(html), `Broken JSON asset trailing slash: ${file}`);
      for (const [, target] of html.matchAll(/href="https:\/\/whats\.fibe\.gg(\/[^"?#]+\.json)"/g)) {
        assert(exists(`build${target}`), `Missing contract download ${target} in ${file}`);
      }
    }
  }
}
checkPublicPages('build');
checks.push('LLM/search outputs are nonempty and contain no removed domain contract');

const llmLinks = [...read('build/llms.txt').toString().matchAll(/\]\((https:\/\/whats\.fibe\.gg[^)]+)\)/g)];
for (const [, href] of llmLinks) {
  const pathname = decodeURIComponent(new URL(href).pathname).replace(/^\//, '');
  assert(exists(`build/${pathname}`) || exists(`build/${pathname}/index.html`), `Broken LLM index target: ${href}`);
}
for (const source of ['community', 'enterprise', 'ui', 'sdk']) {
  for (const file of ['llms.txt', 'llms-full.txt']) {
    assert(read(`build/${file}`).includes(Buffer.from(sources[source].revision)), `${file} missing ${source} source pin`);
  }
}
checks.push(`${llmLinks.length} LLM index links resolve to built files; source pins are current`);

// A user may hand an assistant only this link: the start steps come first and never pin a release.
// The steps are written for the reader, which Claude relays; Codex only offered the set-up once the
// short note for assistants was added, so both stay.
const llmsIndex = read('build/llms.txt').toString();
const startSteps = llmsIndex.slice(0, llmsIndex.indexOf('\n## '));
for (const needle of [
  'Welcome to Fibe!',
  'Note for AI assistants',
  'brew install --cask fibegg/sdk/fibe',
  'go install github.com/fibegg/sdk/cmd/fibe@latest',
  'https://github.com/fibegg/sdk/releases/latest',
  '/up.json',
  'fibe login --domain',
  'fibe auth list',
  'Approve & Generate API Key',
  'fibe auth status',
  'fibe playgrounds list --status running',
  'fibe mcp install --client claude-code --user',
  'Invoke-RestMethod https://api.github.com/repos/fibegg/sdk/releases/latest',
  'already names an address',
]) {
  assert(startSteps.includes(needle), `llms.txt start steps miss ${needle}`);
}
assert(!/\bv\d+\.\d+\.\d+\b|@v\d|fibe_\d/.test(llmsIndex), 'llms.txt must not pin a CLI or SDK version');
// Guides always point at the latest release: no release numbers in any page, generated or written.
const versioned = [];
(function scan(dir) {
  for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes: true})) {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) scan(file);
    else if (/\.mdx?$/.test(entry.name) && /\bv\d+\.\d+\.\d+\b|@v\d/.test(read(file).toString())) versioned.push(file);
  }
})('docs');
assert.deepEqual(versioned, [], 'Guide pages must not name a release version');
assert(read('build/llms-full.txt').toString().includes('Welcome to Fibe!'), 'llms-full.txt misses the start steps');
// Administrators share one message that names their installation; both edition pages carry it.
for (const page of ['community', 'enterprise']) {
  assert(read(`build/${page}/index.html`).toString().includes('using whats.fibe.gg/llms.txt'), `${page} page misses the team message`);
}
checks.push('llms.txt opens with a quickstart that installs the newest CLI without a version pin');

const categories = ['.', 'getting-started', 'concepts', 'advanced', 'authoring', 'operate', 'sdk', 'api', 'reference', 'reference/tools'];
const expectedCards = [];
for (const category of categories) {
  for (const name of fs.readdirSync(path.join(root, 'docs', category))) {
    if (!name.endsWith('.md') && !name.endsWith('.mdx')) continue;
    const prefix = category === '.' ? '' : category.replaceAll('/', '-') + '-';
    expectedCards.push(prefix + name.replace(/\.mdx?$/, '') + '.png');
  }
}
const actualCards = fs.readdirSync(path.join(root, 'build/img/og')).filter(name => name.endsWith('.png')).sort();
assert.deepEqual(actualCards, expectedCards.sort(), 'Per-page artwork is missing or stale');
for (const file of ['static/img/og-default.png', ...actualCards.map(name => `build/img/og/${name}`)]) {
  const bytes = read(file);
  assert(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `Invalid PNG ${file}`);
  assert.equal(bytes.readUInt32BE(16), 1200, `Artwork width ${file}`);
  assert.equal(bytes.readUInt32BE(20), 630, `Artwork height ${file}`);
}
checks.push(`Default and all ${actualCards.length} per-page cards are valid 1200×630 PNGs`);

const icons = read('src/components/FibeIcons.jsx').toString();
assert(icons.includes('...props'), 'Generic React props were lost');
for (const name of ['host', 'specs', 'playgrounds', 'repositories', 'agents', 'tasks']) {
  assert(icons.includes(`"${name}": {`), `Application icon ${name} is missing`);
}
assert(!read('docusaurus.config.js').includes(Buffer.from('announcementBar')), 'The announcement bar is back');
assert(!read('src/data/apiReference.js').includes(Buffer.from('HOST_NOT_FUNDED')));
assert(!read('src/components/FeatureGrid.jsx').includes(Buffer.from('Mana & Sparks')));
checks.push('Application icons, props and current self-hosted content are retained');
console.log(JSON.stringify({checks, passed: checks.length, pages: expectedCards.length, publicSeeds: publicSeeds.length}, null, 2));
