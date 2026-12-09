

import fs from 'node:fs';
import path from 'node:path';

const SITE_TITLE = 'Fibe';
const SITE_DESCRIPTION =
  'Fibe runs Docker Compose applications as long-running Playgrounds on Hosts the operator controls, together with Agents, Specs and Repositories. Fibe Enterprise adds Teams, Tasks and the Library. Use it on fibe.gg, the hosted platform, or on a self-hosted installation. This file indexes the Fibe guide at https://whats.fibe.gg.';
const SITE_URL = 'https://whats.fibe.gg';

const CATEGORIES = [
  {label: 'Getting started', dir: 'getting-started'},
  {label: 'Welcome', dir: '.', filter: (n) => n === 'intro'},
  {label: 'Concepts', dir: 'concepts'},
  {label: 'Advanced Settings', dir: 'advanced'},
  {label: 'Authoring templates', dir: 'authoring'},
  {label: 'Operate', dir: 'operate'},
  {label: 'SDK, CLI & MCP', dir: 'sdk'},
  {label: 'Reference: API', dir: 'api'},
  {label: 'Reference (skills)', dir: 'reference'},
  {label: 'Reference: Tools', dir: 'reference/tools'},
];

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

function listMarkdown(dirAbs) {
  if (!fs.existsSync(dirAbs)) return [];
  return fs
    .readdirSync(dirAbs)
    .filter((n) => n.endsWith('.md') || n.endsWith('.mdx'))
    .map((n) => path.join(dirAbs, n));
}

function pageMeta(filePath, baseSlug) {
  const source = fs.readFileSync(filePath, 'utf8');
  const {data, body} = parseFrontmatter(source);
  const base = path.basename(filePath).replace(/\.mdx?$/, '');
  const title = data.title || base.replace(/[-_]/g, ' ');
  const description = data.description || body.split(/\n\n/)[0].slice(0, 240).replace(/\n/g, ' ');
  const slug = data.slug || `/${baseSlug ? baseSlug + '/' : ''}${base === 'intro' && !baseSlug ? '' : base}`;
  return {title, description, slug, body};
}

export default function pluginLlmsTxt() {
  return {
    name: 'plugin-llms-txt',
    async postBuild({siteConfig, outDir, siteDir}) {
      const docsDir = path.resolve(siteDir, 'docs');
      const sources = JSON.parse(fs.readFileSync(path.join(siteDir, 'content-sources.json'), 'utf8'));
      // Getting-started steps for an assistant the user shared this file with. Kept free of
      // version numbers so it always points at the newest CLI release.
      const start = fs.readFileSync(path.join(siteDir, 'plugins', 'llms-start.md'), 'utf8').trim();
      const provenance = `Content reviewed ${sources.reviewed_at} against API ${sources.api.revision} and React ${sources.ui.revision}. Source review does not establish passing runtime or provider workflows.`;

      const sections = [];
      for (const cat of CATEGORIES) {
        const dirAbs = path.join(docsDir, cat.dir);
        let files = listMarkdown(dirAbs);
        if (cat.filter) {
          files = files.filter((f) => cat.filter(path.basename(f, '.md')));
        }
        if (files.length === 0) continue;
        const entries = files
          .map((f) => pageMeta(f, cat.dir === '.' ? '' : cat.dir))
          .sort((a, b) => a.title.localeCompare(b.title));
        sections.push({label: cat.label, entries});
      }

      let llms = `# ${SITE_TITLE}\n\n> ${SITE_DESCRIPTION}\n\n${start}\n\n`;
      llms += `## Machine-readable contracts\n\n- [OpenAPI](${SITE_URL}/native/openapi.json): supported Native public request, response and security schemas.\n- [Route manifest](${SITE_URL}/native/route-manifest.json): supported Native paths and methods.\n- [Source contract identity](${SITE_URL}/native/identity.json): source Native profile, major, revision and digests.\n- [Public contract provenance](${SITE_URL}/native/public-contract.json): source and published contract hashes.\n- [Compose template schema](${SITE_URL}/schema.json): accepted Compose and FIBE extension shapes.\n- [Released SDK tool schemas](${SITE_URL}/native/sdk-tool-schemas.json): input schemas of the public tools in the released SDK.\n- [Public skills index](${SITE_URL}/llm-skills.txt): raw product and released-consumer tool guides.\n\n`;
      for (const s of sections) {
        llms += `## ${s.label}\n\n`;
        for (const e of s.entries) {
          const url = `${SITE_URL}${e.slug}/`.replace(/\/+$/, '/');
          llms += `- [${e.title}](${url}): ${e.description}\n`;
        }
        llms += '\n';
      }
      llms += `## About this index\n\n${provenance}\n\n`;
      llms += `## Optional\n\n- [llms-full.txt](${SITE_URL}/llms-full.txt): full Markdown content of every page concatenated.\n`;

      fs.writeFileSync(path.join(outDir, 'llms.txt'), llms);

      let full = `# ${SITE_TITLE} guide\n\n${SITE_DESCRIPTION}\n\n${SITE_URL}\n\n${start}\n\n`;
      full += `${provenance}\n\nMachine-readable API: ${SITE_URL}/native/openapi.json\nCompose template schema: ${SITE_URL}/schema.json\n\n`;
      for (const s of sections) {
        full += `\n---\n\n# ${s.label}\n\n`;
        for (const e of s.entries) {
          const url = `${SITE_URL}${e.slug}/`.replace(/\/+$/, '/');
          full += `\n\n## ${e.title}\n> ${url}\n\n${e.body.trim()}\n`;
        }
      }
      fs.writeFileSync(path.join(outDir, 'llms-full.txt'), full);

      console.log(`[plugin-llms-txt] wrote ${path.join(outDir, 'llms.txt')} and llms-full.txt`);
    },
  };
}
