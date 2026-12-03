#!/usr/bin/env node
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sdkRepo = 'fibegg/sdk';
const capturePath = 'source-contracts/sdk/tool-schemas.json';
const guidancePath = 'source-contracts/sdk/tool-guidance.json';
const read = file => fs.readFileSync(path.join(root, file));
const readJson = file => JSON.parse(read(file));
const json = value => `${JSON.stringify(value, null, 2)}\n`;
const gh = (...args) => execFileSync('gh', args);
// The guides always describe the newest public SDK release; a tag argument is only for testing.
const sdkRelease = process.argv[2] ||
  JSON.parse(gh('release', 'view', '--repo', sdkRepo, '--json', 'tagName')).tagName;
assert.match(sdkRelease || '', /^v\d+\.\d+\.\d+(?:-[\w.]+)?$/, 'Could not resolve the SDK release tag');
const release = JSON.parse(gh('release', 'view', sdkRelease, '--repo', sdkRepo,
  '--json', 'tagName,publishedAt,isDraft'));
assert.equal(release.tagName, sdkRelease);
assert(!release.isDraft && release.publishedAt, 'The SDK release must be public');

const bytes = Buffer.from(gh('api', `repos/${sdkRepo}/contents/contracts/mcp-tools.json?ref=${sdkRelease}`,
  '--jq', '.content').toString(), 'base64');
const contract = JSON.parse(bytes);
assert.equal(contract.version, 1, 'Review the upstream SDK contract format');
const toolsByName = new Map(contract.tools.map(tool => [tool.name, tool]));
assert.equal(toolsByName.size, contract.tools.length, 'SDK tool names must be unique');

const guidance = readJson(guidancePath);
const previous = readJson(capturePath);
const tools = Object.keys(guidance.notes).sort().map(name => {
  const tool = toolsByName.get(name);
  assert(tool, `The SDK tag lacks a selected public tool: ${name}`);
  return {...tool, input_schema: tool.input_schema || {properties: {}, required: [], type: 'object'}};
});

const releaseArchive = `fibe_${sdkRelease.slice(1)}_darwin_arm64.tar.gz`;
const checksums = gh('release', 'download', sdkRelease, '--repo', sdkRepo,
  '--pattern', 'checksums.txt', '--output', '-').toString();
const [archiveHash] = checksums.split('\n').map(line => line.trim().split(/\s+/))
  .find(([, name]) => name === releaseArchive || name === `*${releaseArchive}`) || [];
assert.match(archiveHash || '', /^[a-f0-9]{64}$/, 'SDK release archive checksum missing');

const capture = {
  schema_version: previous.schema_version,
  sdk_release: sdkRelease,
  repository: previous.repository,
  release_archive: releaseArchive,
  release_archive_sha256: archiveHash,
  source_contract_sha256: createHash('sha256').update(bytes).digest('hex'),
  capture: 'Tagged public SDK MCP contract. The archive checksum is from the published release manifest.',
  tools,
};
const sources = {...readJson('content-sources.json'), sdk_release: sdkRelease};
const updates = new Map([
  [capturePath, capture],
  [guidancePath, {...guidance, sdk_release: sdkRelease}],
  ['content-sources.json', sources],
  ['static/content-sources.json', sources],
]);
try {
  for (const [file, value] of updates) {
    updates.set(file, read(file));
    fs.writeFileSync(path.join(root, file), json(value));
  }
  execFileSync(process.execPath, ['scripts/import-seed-skills.mjs', '--sdk-only'], {cwd: root, stdio: 'inherit'});
  execFileSync(process.execPath, ['scripts/sync-skills.mjs'], {cwd: root, stdio: 'inherit'});
} catch (error) {
  for (const [file, value] of updates) {
    if (Buffer.isBuffer(value)) fs.writeFileSync(path.join(root, file), value);
  }
  throw error;
}
