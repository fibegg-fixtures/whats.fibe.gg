# Fibe public site

Source for [whats.fibe.gg](https://whats.fibe.gg): the Fibe guide and the public
product pages. The guide has two sections. **Community** covers everything both
editions share (Community uses SQLite). **Enterprise** covers what Enterprise adds
(PostgreSQL, Redis, S3, Teams, Tasks, Library and more) and links back to the shared
core. Operators supply their own installation URL, Hosts and integrations.

| Route | Content |
| --- | --- |
| `/` | Home: both editions and key concepts |
| `/community/`, `/enterprise/` | Section overviews; sidebars `community` and `enterprise` in `sidebars.js` |
| `/use-cases/` | Why builders use Fibe (formerly why.fibe.gg), copy in `src/data/useCases.js` |
| `/ecosystem/` | Fibe apps, CLI and open source tools, copy in `src/data/ecosystem.js` |
| `/questions/` | Frequently asked questions (formerly faq.fibe.gg), copy in `src/data/questions.js` |
| `/early-access/` | Newsletter sign-up and early-access request (formerly when.fibe.gg) |

The site's look is recorded in [DESIGN.md](DESIGN.md) and built in `src/css/custom.css`:
white and grey bands, one indigo accent, the system SF Pro face with Inter Variable and
JetBrains Mono from `@fontsource-variable` packages. It is English only. Mark Enterprise-only parts
of shared pages with a `:::info[Enterprise]` admonition or a trailing `(Enterprise)`.
## Content authority

[content-sources.json](content-sources.json) records the reviewed API and UI
commits and the selected released SDK. The initial Native content review's
file dispositions and hashes are preserved in Git. [Original per-file review](https://github.com/fibegg-fixtures/whats.fibe.gg/blob/07e4d2ba0d803da7a8f3229e425534ade5be94a1/content-review.json)

Current product vocabulary is Host, Spec, Repository, Team, Task, Agent,
Library, Audit Logs and long-running Playground. Owner-scoped quotas and
access controls are part of the product.

Source inspection establishes documented behavior and available handlers; it does
not establish passing provider, Host, Agent or browser workflows. Pages describe
operation acceptance separately from remote completion and identify relevant
limits. The private workspace skills are contributor instructions and are never
imported into this public guide.

## Develop and verify

Use the Node version in `.nvmrc` and the committed dependency lockfile:

```sh
npm ci
npm start
npm run build
npm run check-candidate
```

Start, build and deploy generate the tool guides, reference pages and raw
Markdown from committed content and SDK inputs. Run `npm run prepare-docs`
before invoking Docusaurus directly. `npm run build` fails on broken links and
generates search, LLM documents and per-page social cards. The candidate check
verifies canonical routes, Native contract digests and generated mirrors.
Example schema checks establish shape. Provider, Host and application behavior
require their own runtime checks.

## Reproduce the reviewed Native contract snapshot

The published snapshot derives from the historical API revision in
`content-sources.json`. For reproduction, set `FIBE_API_PATH` to the
archived checkout containing that object. The importers read its committed
objects. Ordinary site builds use the committed snapshots and need no API
checkout. Current edition contracts live in the Community and Enterprise
repositories. Publishing newer contract bytes requires reviewing the public
projection against those contracts.

```sh
npm run import-native-contracts
npm run import-seed-skills
npm run prepare-docs
npm run check-native-contracts
```

Exact source OpenAPI and route-manifest bytes stay under `source-contracts/`, outside
the published static files. The public API projection follows approved product scope
even when source cleanup is incomplete. `static/native/public-contract.json` records
both source and published hashes; the source identity and Compose schema retain
upstream bytes. The public `fibe-tool-*` set follows the Native API seed inventory. Public tool
inputs are generated from the tagged public SDK MCP contract and reviewed Native
guidance; exact upstream seed text stays source-only because its parameter names
can lag the release. After `npm run prepare-docs`, run
`node scripts/import-seed-skills.mjs --check` to check the generated guides,
tool catalog and public schema offline. `--check-source` also compares the
source-only seed snapshot with the pinned API. Runtime prompts are excluded.
Review the product prose and examples when advancing a source pin. Running
the described operation on the relevant installation establishes runtime behavior.

## Refresh the public SDK tool capture

Run this command with the public SDK release tag from the site checkout:

```sh
node scripts/refresh-sdk-tools.mjs <sdk-release-tag>
```

The refresh reads the SDK’s tagged MCP contract and published checksum manifest.
It updates the SDK provenance, regenerates the existing selection of tool guides
and schemas, and syncs the reference pages. Review the capture changes and the
notes in `source-contracts/sdk/tool-guidance.json` before building.

## Files and generated content

- `docs/`: user guide, API pages and curated reference pages.
- `skills/`: canonical product and Compose authoring guides.
- `docs/reference/`: the curated introduction, JSON-schema and behavior-contract
  pages are committed. The other reference pages are generated at their published
  paths from the authored skills and public tool guides. Add an ignore exception
  for new curated Markdown files directly under this directory.
- `src/data/apiReference.js`: partitions the supported Native OpenAPI into three
  reference pages without inventing request or response schemas.
- `source-contracts/sdk/`: offline released tool-schema capture and reviewed guidance.
- `static/native/`: supported public contracts, released tool inputs and source/projection provenance; `static/schema.json` and
  `static/schemas/fibe-compose.v1.schema.json` are identical Compose schema mirrors.
- The build writes public tool guides to `static/seed-skills/` and the catalog
  to `docs/sdk/tools-catalog.md`. Update reviewed descriptions in `source-contracts/sdk/`.
- The build writes the public skills index to `static/llm-skills.txt` and the
  raw product guides to `static/skills/`.
- `plugins/`: search-adjacent LLM text and social-card generation.

## Publication

The origin remains `fibegg-fixtures/whats.fibe.gg`. Its canonical branch is `main`.
Pushes to `main` run the existing GitHub Pages workflow and publish the build to
`whats.fibe.gg`; `static/CNAME` retains that domain. No FIBE application deployment,
installation migration or infrastructure change is part of guide publication.

## License

© fibe.gg. All rights reserved for the published site. Individual public skill
headers define their reuse terms.
