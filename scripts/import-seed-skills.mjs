#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {localSource} from './local-source.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = name => JSON.parse(fs.readFileSync(path.join(ROOT, name), 'utf8'));
const SOURCES = readJson('content-sources.json');
const CAPTURE = readJson('source-contracts/sdk/tool-schemas.json');
const GUIDANCE = readJson('source-contracts/sdk/tool-guidance.json');
const CHECK = process.argv.includes('--check');
const CHECK_SOURCE = process.argv.includes('--check-source');
const DOCS_ONLY = process.argv.includes('--docs-only');
const CHECK_OUTPUTS = CHECK || CHECK_SOURCE;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => `${JSON.stringify(value, null, 2)}\n`;

assert.equal(CAPTURE.sdk_release, SOURCES.sdk_release, 'SDK schema capture pin is stale');
assert.equal(CAPTURE.source_revision, SOURCES.sdk.revision, 'SDK schema source revision is stale');
assert.equal(GUIDANCE.sdk_release, SOURCES.sdk_release, 'SDK prose review pin is stale');
assert.deepEqual(Object.keys(GUIDANCE.notes).sort(), CAPTURE.tools.map(tool => tool.name).sort());

// The Pages checkout can verify its committed guides without the sibling SDK checkout.
if (CHECK_SOURCE) {
  const git = localSource('sdk', process.env.FIBE_SDK_PATH, SOURCES.sdk.repository);
  const revision = git('rev-parse', `${SOURCES.sdk_release}^{commit}`).toString().trim();
  assert.equal(revision, SOURCES.sdk.revision);
  const bytes = git('show', `${revision}:contracts/mcp-tools.json`);
  assert.equal(hash(bytes), CAPTURE.source_contract_sha256);
  const {tools} = JSON.parse(bytes);
  assert.deepEqual(CAPTURE.tools, tools.toSorted((a, b) => a.name.localeCompare(b.name)));
}

function currentDescription(text) {
  return text.replace(/^\[MODE:[^\]]+\]\s*/, '')
    .split(/(?<=\.)\s+/)
    .filter(sentence => !/\bfunded\b|\bunpaid\b|HOST_NOT_FUNDED/i.test(sentence))
    .join(' ')
    .replace(/\bplayer(s?)\b/g, 'user$1')
    .replaceAll('repositories/Repositories', 'repositories and Fibe Repositories');
}

function currentSchema(value) {
  if (Array.isArray(value)) return value.map(currentSchema);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key,
    key === 'description' && typeof item === 'string'
      ? item.replace(/\bplayer(s?)\b/g, 'user$1').replace(' Must be funded.', ' The Host must be reachable and authorized for the operation.')
        .replace('In regex mode, this is a PostgreSQL regex pattern.', 'In regex mode, use the Native server’s supported regular-expression syntax.')
        .replace('Treat query as PostgreSQL regex. Requires a 3+ character literal token so the server can prefilter with indexed text search.', 'Treat query as a Native regular expression. A literal token of at least three characters is required for bounded matching.')
      : currentSchema(item),
  ]));
}

const tools = CAPTURE.tools.map(tool => ({
  name: tool.name,
  description: currentDescription(GUIDANCE.description_overrides[tool.name] || tool.description),
  tier: tool.tier,
  hidden: tool.hidden === true,
  read_only: tool.read_only === true,
  destructive: tool.destructive === true,
  idempotent: tool.idempotent === true,
  input_schema: currentSchema(tool.input_schema ?? {properties: {}, required: [], type: 'object'}),
  notes: GUIDANCE.notes[tool.name],
}));
assert(!/\[MODE:[^\]]+\]|\bfunded\b|\bunpaid\b|HOST_NOT_FUNDED|billing|wallet|ai[_ -]?gateway|\bmuti\b|mutation[_ -]?(?:history|cure)|repository[_ -]?mutations|personal[_ -]?invitation[_ -]?code/i.test(json(tools)),
  'Retired product descriptions must not enter the public tool contract');
for (const tool of tools) {
  const properties = tool.input_schema.properties || {};
  for (const name of tool.input_schema.required || []) assert(name in properties, `${tool.name}: missing required property ${name}`);
  assert(tool.description.length > 0, `${tool.name}: empty reviewed description`);
}

const mdText = text => String(text).replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('{', '&#123;').replaceAll('}', '&#125;').replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
const code = value => `\`${String(value).replaceAll('`', '')}\``;
function typeName(schema) {
  if (schema.oneOf || schema.anyOf) return (schema.oneOf || schema.anyOf).map(typeName).join(' or ');
  if (schema.type === 'array') return `array of ${typeName(schema.items || {})}`;
  return Array.isArray(schema.type) ? schema.type.join(' or ') : schema.type || 'value';
}
function fieldDescription(schema) {
  const parts = [schema.description ? mdText(schema.description) : ''];
  if (schema.enum) parts.push(`Allowed: ${schema.enum.map(code).join(', ')}.`);
  if (Object.hasOwn(schema, 'default')) parts.push(`Default: ${code(JSON.stringify(schema.default))}.`);
  if (Object.hasOwn(schema, 'minimum')) parts.push(`Minimum: ${schema.minimum}.`);
  if (Object.hasOwn(schema, 'maximum')) parts.push(`Maximum: ${schema.maximum}.`);
  if (Object.hasOwn(schema, 'minLength')) parts.push(`Minimum length: ${schema.minLength}.`);
  if (Object.hasOwn(schema, 'minItems')) parts.push(`Minimum items: ${schema.minItems}.`);
  if (schema.pattern) parts.push(`Pattern: ${code(schema.pattern)}.`);
  if (schema.properties || schema.items?.properties) parts.push('Nested fields are defined in the linked JSON schema.');
  return parts.filter(Boolean).join(' ');
}
function guide(tool) {
  const properties = tool.input_schema.properties || {};
  const required = new Set(tool.input_schema.required || []);
  const ordered = Object.keys(properties).sort((a, b) => Number(required.has(b)) - Number(required.has(a)) || a.localeCompare(b));
  const inputs = ordered.length
    ? ['| Input | Required | Type | Meaning |', '| --- | --- | --- | --- |',
      ...ordered.map(name => `| ${code(name)} | ${required.has(name) ? 'Yes' : 'No'} | ${typeName(properties[name])} | ${fieldDescription(properties[name])} |`)].join('\n')
    : 'This tool takes no input fields.';
  const annotations = `Read-only: **${tool.read_only ? 'yes' : 'no'}**. Destructive: **${tool.destructive ? 'yes' : 'no'}**. Idempotent: **${tool.idempotent ? 'yes' : 'no'}**. These are the released tool’s annotations; operation-specific guards still apply.`;
  return `---\nname: ${tool.name.replace(/^fibe_/, 'fibe-tool-').replaceAll('_', '-')}\ndescription: ${JSON.stringify(tool.description)}\n---\n# ${tool.name}\n\n${mdText(tool.description)}\n\nThis guide follows the input contract of the latest SDK release. The installation’s Native API routes and authorization determine which server operations are available.\n\n## Inputs\n\n${inputs}\n\nThe [complete tool schemas](https://whats.fibe.gg/native/sdk-tool-schemas.json) include nested fields and constraints. Fields marked optional can still be required by a particular resource, mode, or source selection.\n\n## Notes\n\n${tool.notes.map(note => `- ${note}`).join('\n')}\n\n${annotations}\n`;
}

const publicSchema = {
  schema_version: 1,
  sdk_release: SOURCES.sdk_release,
  reviewed_at: GUIDANCE.reviewed_at,
  sdk_revision: SOURCES.sdk.revision,
  source_contract_sha256: CAPTURE.source_contract_sha256,
  release_archive_sha256: CAPTURE.release_archive_sha256,
  source_schema_snapshot_sha256: hash(fs.readFileSync(path.join(ROOT, 'source-contracts/sdk/tool-schemas.json'))),
  qualification: 'Input schemas from the tagged public SDK MCP contract, with reviewed descriptions. No product-operation execution is implied.',
  tools,
};

const groupNames = {meta: 'Discovery and orchestration', base: 'Resources and account settings', greenfield: 'Launch and repository creation', brownfield: 'Playground operations', overseer: 'Agent observation and conversations', local: 'Local filesystem tools', other: 'Repository credentials and Team administration'};
function catalogPage() {
  const sections = Object.entries(groupNames).map(([tier, title]) => {
    const selected = tools.filter(tool => tool.tier === tier);
    if (!selected.length) return '';
    return `## ${title}\n\n| Tool | Purpose |\n| --- | --- |\n${selected.map(tool => `| [${code(tool.name)}](/reference/tools/${tool.name.replace(/^fibe_/, '').replaceAll('_', '-')}/) | ${mdText(tool.description)}${tool.hidden ? ' Hidden advanced tool; invoke through `fibe_call`.' : ''} |`).join('\n')}`;
  }).filter(Boolean);
  return `---\ntitle: Tools catalog\ndescription: Reviewed public SDK tool guides, input schemas and runtime MCP discovery.\nslug: /sdk/tools-catalog\nsidebar_position: 7\nsidebar_label: Tools catalog\nimage: /img/og/sdk-tools-catalog.png\nkeywords: [MCP tools, fibe tools, tool catalog, resource_mutate, greenfield_create, pipeline]\n---\n\nThese **${tools.length} public tool guides** cover every tool in the SDK release’s MCP contract, including auth profiles, local conversations, resource watching, ENV pack attachments, and Enterprise Team administration. Their parameter names, required fields, enums and nested schemas come from that release's tool contract. Availability on a running MCP server depends on its transport, tool tiers and edition mode.\n\n## Discover tools at runtime\n\nUse the [complete JSON tool schemas](https://whats.fibe.gg/native/sdk-tool-schemas.json) for machine-readable contracts. Call \`fibe_tools_catalog\` with \`include_schema: true\` for the running server’s tool list and input contracts. Check \`advertised\` and \`hidden\` to see which tools are listed directly. Available tools outside the advertised tiers can be invoked through \`fibe_call\` or \`fibe_pipeline\`.\n\nCommunity’s runtime catalog omits tools whose routes the server manifest shows are absent. See [Runtime edition discovery](/sdk/mcp-server/#runtime-edition-discovery) for the default mode and the full-tier override.\n\n${sections.join('\n\n')}\n\n## Input and confirmation rules\n\nEach guide lists the actual input fields. Resource-specific identifiers and filters may belong inside a payload or \`params\` object rather than at the top level. Consult \`fibe_schema\` for resource-operation payloads.\n\nDestructive tools require explicit confirmation unless the MCP confirmation gate has been disabled. Where a release’s advertised tool schema omits the confirmation field, use \`fibe_call\` with top-level \`confirm: true\` to forward confirmation. The read-only, destructive, and idempotent annotations describe the tool; they do not grant authority or establish a successful remote result.\n\nSee [Common workflows](/sdk/workflows/) for launch, template switching, pipelines, and monitoring examples.\n`;
}

const schemaPath = path.join(ROOT, 'static/native/sdk-tool-schemas.json');
const schemaBytes = json(publicSchema);
if (CHECK_OUTPUTS || DOCS_ONLY) {
  assert.equal(fs.readFileSync(schemaPath, 'utf8'), schemaBytes, 'Stale public SDK tool schemas. Refresh the committed projection.');
} else {
  fs.writeFileSync(schemaPath, schemaBytes);
}

const guideDir = 'static/seed-skills';
const guides = tools.map(tool => [tool.name.replace(/^fibe_/, 'fibe-tool-').replaceAll('_', '-') + '.md', guide(tool)]);
const outputs = new Map([
  ['docs/sdk/tools-catalog.md', catalogPage()],
  ...guides.map(([name, content]) => [`${guideDir}/${name}`, content]),
]);
const destinationDir = path.join(ROOT, guideDir);
if (!CHECK_OUTPUTS) fs.mkdirSync(destinationDir, {recursive: true});
const expected = new Set(guides.map(([name]) => name));
for (const file of fs.readdirSync(destinationDir, {withFileTypes: true})) {
  assert(file.isFile() && /^fibe-tool-.+\.md$/.test(file.name), `Unexpected file in public tool guides: ${file.name}`);
  if (expected.has(file.name)) continue;
  assert(!CHECK_OUTPUTS, `Unexpected public tool guide: ${file.name}`);
  fs.unlinkSync(path.join(destinationDir, file.name));
}
for (const [name, content] of outputs) {
  const destination = path.join(ROOT, name);
  if (CHECK_OUTPUTS) assert.equal(fs.readFileSync(destination, 'utf8'), content, `Stale generated tool guide: ${name}`);
  else fs.writeFileSync(destination, content);
}
console.log(`[import-seed-skills] ${CHECK_OUTPUTS ? 'verified' : 'generated'} ${tools.length} reviewed SDK ${SOURCES.sdk_release} public tool guides`);
