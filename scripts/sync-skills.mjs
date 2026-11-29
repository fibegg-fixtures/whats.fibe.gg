#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SKILLS_SRC = path.join(ROOT, 'skills');
const SEED_SRC = path.join(ROOT, 'static', 'seed-skills');
const DST = path.join(ROOT, 'docs', 'reference');
const TOOLS_DST = path.join(DST, 'tools');
const GENERATED = 'generated_by: sync-skills.mjs';

for (const dir of [DST, TOOLS_DST]) {
  fs.mkdirSync(dir, {recursive: true});
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const file = path.join(dir, entry.name);
    const frontmatter = fs.readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n?/);
    if (frontmatter?.[1].split('\n').includes(GENERATED)) fs.unlinkSync(file);
  }
}

function parseFrontmatter(source) {
  const m = source.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return {data: {}, body: source};
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return {data, body: source.slice(m[0].length)};
}

function humanize(text) {
  return text
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function route(file, src) {
  const name = path.basename(file, '.md');

  if (src === SEED_SRC && name.startsWith('fibe-tool-')) {
    const stripped = name.replace(/^fibe-tool-/, '');
    return {
      name,
      dstPath: path.join(TOOLS_DST, `${stripped}.md`),
      slug: `/reference/tools/${stripped}`,
      title: humanize(stripped),
      sidebarLabel: humanize(stripped),
      ogName: `reference-tools-${stripped}`,
      category: 'Tool',
      tagsExtra: ['tool'],
    };
  }

  if (src === SEED_SRC && name.startsWith('fibe-')) {
    const stripped = name.replace(/^fibe-/, '');
    const dstName = `foundation-${stripped}.md`;
    return {
      name,
      dstPath: path.join(DST, dstName),
      slug: `/reference/foundation-${stripped}`,
      title: humanize(stripped),
      sidebarLabel: humanize(stripped),
      ogName: `reference-foundation-${stripped}`,
      category: 'Foundation',
      tagsExtra: ['foundation', 'agent-runtime'],
    };
  }

  let category;
  if (name.startsWith('recipe-')) category = 'Recipe';
  else if (name.startsWith('playbook-')) category = 'Playbook';
  else if (name.startsWith('decide-')) category = 'Decision';
  else if (name.startsWith('mode-')) category = 'Execution mode';
  else if (name.startsWith('reference-')) category = 'Reference';
  else if (name.startsWith('fibe-')) category = 'Foundation';
  else category = 'Skill';

  const titleBase = name.replace(/^(recipe|playbook|decide|mode|reference|fibe)-/, '');
  return {
    name,
    dstPath: path.join(DST, `${name}.md`),
    slug: `/reference/${name}`,
    title: humanize(titleBase),
    sidebarLabel: humanize(titleBase),
    ogName: `reference-${name}`,
    category,
    tagsExtra: [],
  };
}

const yq = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

function transform(file, src, info) {
  const source = fs.readFileSync(path.join(src, file), 'utf8');
  const {data, body} = parseFrontmatter(source);

  const description = data.description || `Fibe skill: ${info.name}`;

  const keywordParts = ['Fibe', info.category, ...info.name.split('-')];
  const tags = ['reference', info.category.toLowerCase().replace(/\s+/g, '-'), ...info.tagsExtra];

  const fm = [
    '---',
    `title: ${yq(info.title)}`,
    `description: ${yq(description)}`,
    `slug: ${info.slug}`,
    `sidebar_label: ${yq(info.sidebarLabel)}`,
    `image: /img/og/${info.ogName}.png`,
    `keywords: [${keywordParts.map(yq).join(', ')}]`,
    `tags: [${tags.map(yq).join(', ')}]`,
    'format: md',
    GENERATED,
    '---',
  ].join('\n');

  let trimmedBody = body.replace(/^\n*#\s+.+\n+/, '\n');

  trimmedBody = trimmedBody.replace(/(```[\s\S]*?```|`[^`\n]+`)|<([a-z][a-z0-9_-]*?)>/gi, (m, codeBlock, tag) => {
    if (codeBlock) return codeBlock;
    return `&lt;${tag}&gt;`;
  });

  return `${fm}\n${trimmedBody}`;
}

function listMd(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md');
}

function writePage(file, sourceDir) {
  const info = route(file, sourceDir);
  if (fs.existsSync(info.dstPath)) {
    throw new Error(`Refusing to overwrite a reference page that is not generated: ${info.dstPath}`);
  }
  fs.writeFileSync(info.dstPath, transform(file, sourceDir, info));
  return info;
}

let skillsCount = 0;
let toolsCount = 0;
let foundationsCount = 0;
let otherSeedCount = 0;

for (const file of listMd(SKILLS_SRC)) {
  writePage(file, SKILLS_SRC);
  skillsCount++;
}

for (const file of listMd(SEED_SRC)) {
  const info = writePage(file, SEED_SRC);
  if (info.category === 'Tool') toolsCount++;
  else if (info.category === 'Foundation') foundationsCount++;
  else otherSeedCount++;
}

console.log(`[sync-skills] skills/        → ${skillsCount} files`);
console.log(`[sync-skills] seed tools/    → ${toolsCount} files (docs/reference/tools/)`);
console.log(`[sync-skills] seed foundations → ${foundationsCount} files (docs/reference/foundation-*.md)`);
console.log(`[sync-skills] seed other     → ${otherSeedCount} files`);
console.log(`[sync-skills] total          → ${skillsCount + toolsCount + foundationsCount + otherSeedCount} pages under docs/reference/`);
