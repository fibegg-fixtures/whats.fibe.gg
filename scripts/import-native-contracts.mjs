#!/usr/bin/env node
/** Import exact committed Native contract bytes and project the public downloads. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {localSource} from './local-source.mjs';
import {publicContract} from './public-contract.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = fs.readFileSync(path.join(root, 'content-sources.json'));
const sources = JSON.parse(manifest);
const check = process.argv.includes('--check');
const contractDir = 'contracts/generated/self-hosted-v1';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const outputs = new Map();

for (const [edition, repo, override, subdir] of [
  ['community', 'fibe-community', process.env.FIBE_COMMUNITY_PATH, '/community'],
  ['enterprise', 'fibe-enterprise', process.env.FIBE_ENTERPRISE_PATH, ''],
]) {
  const {repository, revision} = sources[edition];
  assert.match(revision, /^[a-f0-9]{40}$/);
  const git = localSource(repo, override, repository);
  const committed = file => git('show', `${revision}:${file}`);
  const identity = committed(`${contractDir}${subdir}/identity.json`);
  const identityData = JSON.parse(identity);
  const projection = {edition, source_revision: revision};

  for (const [file, field] of [['openapi.json', 'openapi'], ['route-manifest.json', 'route_manifest']]) {
    const bytes = committed(`${contractDir}${subdir}/${file}`);
    const data = JSON.parse(bytes);
    if (field === 'route_manifest') assert.equal(data.edition, edition);
    assert.equal(hash(bytes), identityData[`${field}_sha256`], `Upstream ${edition} identity digest: ${file}`);
    const published = Buffer.from(JSON.stringify(publicContract(data)) + '\n');
    outputs.set(`source-contracts/native${subdir}/${file}`, bytes);
    outputs.set(`static/native${subdir}/${file}`, published);
    projection[`source_${field}_sha256`] = hash(bytes);
    projection[`public_${field}_sha256`] = hash(published);
  }
  outputs.set(`static/native${subdir}/identity.json`, identity);
  outputs.set(`static/native${subdir}/public-contract.json`, Buffer.from(JSON.stringify(projection, null, 2) + '\n'));

  if (edition === 'community') {
    const schema = committed('crates/fibe-compose-core/schema/fibe-compose.v1.schema.json');
    JSON.parse(schema);
    outputs.set('static/schema.json', schema);
    outputs.set('static/schemas/fibe-compose.v1.schema.json', schema);
  }
}
outputs.set('static/content-sources.json', manifest);

for (const [file, bytes] of outputs) {
  const destination = path.join(root, file);
  if (check) {
    assert(fs.readFileSync(destination).equals(bytes), `Stale Native mirror: ${file}`);
  } else {
    fs.mkdirSync(path.dirname(destination), {recursive: true});
    fs.writeFileSync(destination, bytes);
  }
}
console.log(`${check ? 'Checked' : 'Imported'} ${outputs.size} files from Community and Enterprise contracts and source metadata`);
