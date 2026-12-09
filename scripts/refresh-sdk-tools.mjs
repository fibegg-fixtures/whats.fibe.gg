#!/usr/bin/env node
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {localSource} from './local-source.mjs';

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

const sources = readJson('content-sources.json');
const git = localSource('sdk', process.env.FIBE_SDK_PATH, sources.sdk.repository);
const revision = git('rev-parse', `${sdkRelease}^{commit}`).toString().trim();
const bytes = git('show', `${revision}:contracts/mcp-tools.json`);
const contract = JSON.parse(bytes);
assert.equal(contract.version, 1, 'Review the upstream SDK contract format');
const tools = contract.tools.toSorted((a, b) => a.name.localeCompare(b.name));
assert.equal(new Set(tools.map(tool => tool.name)).size, tools.length, 'SDK tool names must be unique');

const guidance = readJson(guidancePath);
const previous = readJson(capturePath);
assert.deepEqual(Object.keys(guidance.notes).sort(), tools.map(tool => tool.name).sort(),
  'Review the full SDK tool inventory in tool-guidance.json before capturing a release');

const releaseArchive = `fibe_${sdkRelease.slice(1)}_darwin_arm64.tar.gz`;
const checksums = gh('release', 'download', sdkRelease, '--repo', sdkRepo,
  '--pattern', 'checksums.txt', '--output', '-').toString();
const [archiveHash] = checksums.split('\n').map(line => line.trim().split(/\s+/))
  .find(([, name]) => name === releaseArchive || name === `*${releaseArchive}`) || [];
assert.match(archiveHash || '', /^[a-f0-9]{64}$/, 'SDK release archive checksum missing');

const capture = {
  schema_version: previous.schema_version,
  sdk_release: sdkRelease,
  repository: sources.sdk.repository.replace(/\.git$/, ''),
  source_revision: revision,
  release_archive: releaseArchive,
  release_archive_sha256: archiveHash,
  source_contract_sha256: createHash('sha256').update(bytes).digest('hex'),
  capture: 'Tagged public SDK MCP contract. The archive checksum is from the published release manifest.',
  tools,
};
sources.sdk_release = sdkRelease;
sources.sdk.revision = revision;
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
  execFileSync(process.execPath, ['scripts/import-seed-skills.mjs'], {cwd: root, stdio: 'inherit'});
  execFileSync(process.execPath, ['scripts/sync-skills.mjs'], {cwd: root, stdio: 'inherit'});
} catch (error) {
  for (const [file, value] of updates) {
    if (Buffer.isBuffer(value)) fs.writeFileSync(path.join(root, file), value);
  }
  throw error;
}
