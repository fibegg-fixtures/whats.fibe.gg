#!/usr/bin/env node
/** Rebuilds the deterministic skill index and its raw Markdown mirrors. */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'static', 'llm-skills.txt');
const STATIC_SKILLS_DIR = path.join(ROOT, 'static', 'skills');
const STATIC_SEED_DIR   = path.join(ROOT, 'static', 'seed-skills');

const SITE_URL = 'https://whats.fibe.gg';

const SOURCES = [
  {dir: path.join(ROOT, 'skills'),      kind: 'skill', mirrorDir: STATIC_SKILLS_DIR},
  {dir: STATIC_SEED_DIR, kind: 'tool'},
];

fs.rmSync(STATIC_SKILLS_DIR, {recursive: true, force: true});
fs.mkdirSync(STATIC_SKILLS_DIR, {recursive: true});

function parseFrontmatter(source) {
  const m = source.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return {};
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return data;
}

function routes(kind, file) {
  const subdir = kind === 'tool' ? 'seed-skills' : 'skills';
  return {
    web:   `${SITE_URL}/${subdir}/${file}`,
    local: kind === 'tool' ? `./static/${subdir}/${file}` : `./${subdir}/${file}`,
  };
}

function collect() {
  const entries = [];
  for (const {dir, kind, mirrorDir} of SOURCES) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md');
    for (const file of files) {
      const srcPath = path.join(dir, file);
      const source = fs.readFileSync(srcPath, 'utf8');
      const fm = parseFrontmatter(source);
      const name = (fm.name || path.basename(file, '.md')).trim();
      const description = (fm.description || '(no description)').replace(/\s+/g, ' ').trim();
      const {web, local} = routes(kind, file);

      if (mirrorDir) fs.copyFileSync(srcPath, path.join(mirrorDir, file));

      entries.push({name, description, kind, web, local});
    }
  }
  entries.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'skill' ? -1 : 1;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });
  return entries;
}

function renderEntry(e) {
  return [
    `${e.name}: ${e.description}`,
    `  web:   ${e.web}`,
    `  local: ${e.local}`,
    '',
  ].join('\n');
}

function render(entries) {
  const skills = entries.filter((e) => e.kind === 'skill');
  const tools  = entries.filter((e) => e.kind === 'tool');

  const out = [];
  out.push('# Fibe skill and tool index');
  out.push('');
  out.push('> Native FIBE product skills and public SDK/CLI/MCP consumer tool guides.');
  out.push('> Tool-guide presence does not establish passing compatibility on every installation.');
  out.push('> Generated from the canonical skills and reviewed SDK tool data.');
  out.push('> Each entry has three lines:');
  out.push('>   1. <name>: <description>');
  out.push(`>   2. web:   ${SITE_URL}/<subdir>/<file>.md, raw markdown an LLM agent can fetch.`);
  out.push('>   3. local: a repository-relative path after running npm run prepare-docs.');
  out.push('>');
  out.push('> For the linked index of full docs pages, see /llms.txt.');
  out.push('> For the concatenated full content, see /llms-full.txt.');
  out.push('');
  out.push(`## Skills (${skills.length})`);
  out.push('');
  for (const e of skills) out.push(renderEntry(e));
  out.push(`## Tools (${tools.length})`);
  out.push('');
  for (const e of tools) out.push(renderEntry(e));
  return out.join('\n').replace(/\n+$/, '\n');
}

const entries = collect();
const text = render(entries);
fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, text);

const skillsCount = entries.filter((e) => e.kind === 'skill').length;
const toolsCount  = entries.filter((e) => e.kind === 'tool').length;
console.log(`[build-llm-skills] wrote ${OUT}`);
console.log(`[build-llm-skills]   skills: ${skillsCount}`);
console.log(`[build-llm-skills]   tools:  ${toolsCount}`);
console.log(`[build-llm-skills]   total:  ${entries.length}`);
