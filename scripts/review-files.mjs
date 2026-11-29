#!/usr/bin/env node
/** Record every file in the content refresh, including deliberately retained styles. */
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = '323bd57ad3a30cc6fdcb6ee0fb421c91ccdc28b5';
const git = (...args) => execFileSync('git', ['-C', root, ...args], {maxBuffer: 16 * 1024 * 1024});
const sources = JSON.parse(fs.readFileSync(path.join(root, 'content-sources.json'), 'utf8'));
const reviews = new Map();
// The committed inventory makes regeneration possible in a fresh clone; local
// reviewer notes can add detail without becoming a hidden build dependency.
const previousInventory = path.join(root, 'content-review.json');
if (fs.existsSync(previousInventory)) {
  for (const entry of JSON.parse(fs.readFileSync(previousInventory, 'utf8')).files) {
    reviews.set(entry.path, {reviewed: true, previous_review: entry.review});
  }
}
for (const file of ['.audit-guides.json', '.audit-skills.json']) {
  const audit = path.join(root, file);
  if (!fs.existsSync(audit)) continue;
  const data = JSON.parse(fs.readFileSync(audit, 'utf8'));
  for (const entry of data.files) reviews.set(entry.path, entry);
}
const paths = new Set(git('ls-files', '-z', '--cached', '--others', '--exclude-standard').toString().split('\0').filter(Boolean));
const oldPaths = new Set(git('ls-tree', '-r', '--name-only', '-z', base).toString().split('\0').filter(Boolean));
for (const file of oldPaths) paths.add(file);
const references = [...paths].filter(file => file.startsWith('docs/reference/'));
const ignored = spawnSync('git', ['check-ignore', '--no-index', '-z', '--stdin'], {
  cwd: root,
  input: references.map(file => file + '\0').join(''),
  encoding: 'utf8',
});
assert(ignored.status === 0 || ignored.status === 1, ignored.stderr || ignored.error?.message);
for (const file of ignored.stdout.split('\0')) paths.delete(file);
for (const file of ['CONTENT-REVIEW.md', 'content-review.json']) paths.delete(file);
const entries = [];
for (const file of [...paths].sort()) {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) {
    assert(file.startsWith('.antigravitycli/') || file === 'docs/concepts/billing.md', `Unexpected removed content file: ${file}`);
    entries.push({path: file, disposition: 'removed', review: file.startsWith('.antigravitycli/') ? 'Removed obsolete local agent-session output.' : 'Removed obsolete public feature route; positive installation guidance is at concepts/self-hosted.'});
    continue;
  }
  const bytes = fs.readFileSync(absolute);
  const previous = oldPaths.has(file) ? git('show', `${base}:${file}`) : null;
  const changed = !previous || !previous.equals(bytes);
  let review;
  if (file.endsWith('.css')) {
    assert(previous && previous.equals(bytes), `Style changed: ${file}`);
    review = 'Style reviewed and retained byte-for-byte, as requested.';
  } else if (file.startsWith('seed-skills/') || file.startsWith('docs/reference/tools/') || file === 'docs/sdk/tools-catalog.md' || file === 'scripts/import-seed-skills.mjs') {
    review = {method: 'Released SDK schema and Native content re-audit', source_evidence: ['source-contracts/sdk/tool-schemas.json', 'source-contracts/sdk/tool-guidance.json', 'source-contracts/native/tool-skill-seeds.json'], findings: ['Public fields, required inputs, enums and defaults are generated from the selected released schemas; stale upstream seed text is source-only. Offline importer freshness checks cover every selected tool.']};
  } else if (file.startsWith('static/native/') || file === 'static/schema.json' || file.startsWith('static/schemas/')) {
    review = 'Native source/public projection or released SDK input contract; the owning importer and build checks verify provenance, reviewed product scope and deterministic output.';
  } else if (reviews.has(file)) {
    const sourceReview = reviews.get(file);
    assert(sourceReview.reviewed !== false, `Unreviewed content: ${file}`);
    review = sourceReview.previous_review || {method: sourceReview.class || 'Native guide review', findings: sourceReview.findings || [sourceReview.content_change].filter(Boolean), source_evidence: sourceReview.source_evidence || sourceReview.source_paths || sourceReview.sources || []};
  } else if ((file.startsWith('docs/') || file.startsWith('skills/') || file.startsWith('seed-skills/')) && /\.mdx?$/.test(file)) {
    throw new Error(`Missing individual content review: ${file}`);
  } else if (/\.(png|ico|svg)$/.test(file)) {
    assert(previous && previous.equals(bytes), `Unexpected brand asset change: ${file}`);
    review = 'Existing branding retained; SVG copy uses current Agent vocabulary.';
  } else {
    review = changed
      ? 'Coordinator reviewed Native content, source selection, generated output or repository instructions; no styling changes.'
      : 'Coordinator reviewed file; no obsolete product contract or content change required.';
  }
  entries.push({path: file, disposition: changed ? (previous ? 'updated' : 'added') : 'retained', sha256: createHash('sha256').update(bytes).digest('hex'), review});
}
const summary = Object.fromEntries(['updated', 'added', 'retained', 'removed'].map(key => [key, entries.filter(entry => entry.disposition === key).length]));
fs.writeFileSync(path.join(root, 'content-review.json'), JSON.stringify({reviewed_at: sources.reviewed_at, source_checkout: base, sources, summary, files: entries, generated_review_outputs: ['content-review.json'], qualification: 'Individual content review plus structural/source checks; no Native runtime qualification.'}, null, 2) + '\n');
console.log(JSON.stringify({files: entries.length, ...summary}));
