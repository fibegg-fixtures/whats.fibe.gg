# Native FIBE public guide

Source for [whats.fibe.gg](https://whats.fibe.gg), the Native self-hosted FIBE guide
and public product skills. Each edition distributes the Rust API and React UI
in one application image. Community uses SQLite. Enterprise uses PostgreSQL,
Redis and S3. Operators supply their own installation URL, Hosts and integrations.

## Content authority

[content-sources.json](content-sources.json) records the reviewed API and UI
commits and the selected released SDK. [content-review.json](content-review.json)
records dispositions and file hashes from the original Native content review. Current product
vocabulary is Host, Spec, Repository, Team, Task, Agent, Library, Audit Logs and
long-running Playground. Owner-scoped quotas and access controls are part of the product.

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

Start, build and deploy generate the reference pages and raw Markdown mirrors
from the committed guides. Run `npm run prepare-docs` before invoking Docusaurus
directly. `npm run build` fails on broken links. It also generates search, LLM documents and
per-page social cards. The candidate check verifies canonical routes, Native
contract digests and generated mirrors. Example schema checks establish shape.
Provider, Host and application behavior require their own runtime checks.

## Refresh committed Native contracts

In the Native workspace, `fibe-api/` sits beside this checkout. Set `FIBE_API_PATH`
when using another location. The importers read committed Git objects at the exact
API revision in `content-sources.json`; they never fetch, switch, build or modify it.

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
can lag the release. Offline `node scripts/import-seed-skills.mjs --check` checks
the generated guides, tool catalogue and public schema. `--check-source` also
compares the private seed snapshot with the pinned API. These checks do not prove
each tool operation succeeds on every installation. Runtime prompts are excluded. When advancing a source pin,
review product prose and examples as well as regenerating these mirrors.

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
- `seed-skills/`: public tool guides selected from the pinned Native API.
- `docs/reference/`: the curated introduction, JSON-schema and behavior-contract
  pages are committed. The other reference pages are generated at their published
  paths from `skills/` and `seed-skills/`. Add an ignore exception for new curated
  Markdown files directly under this directory.
- `src/data/apiReference.js`: partitions the supported Native OpenAPI into three
  reference pages without inventing request or response schemas.
- `source-contracts/sdk/`: offline released tool-schema capture and reviewed guidance.
- `static/native/`: supported public contracts, released tool inputs and source/projection provenance; `static/schema.json` and
  `static/schemas/fibe-compose.v1.schema.json` are identical Compose schema mirrors.
- `static/llm-skills.txt`: deterministic public skills index; raw Markdown mirrors
  are generated locally under `static/skills/` and `static/seed-skills/`.
- `plugins/`: search-adjacent LLM text and social-card generation.

## Publication

The origin remains `fibegg-fixtures/whats.fibe.gg`. Its canonical branch is `main`.
Pushes to `main` run the existing GitHub Pages workflow and publish the build to
`whats.fibe.gg`; `static/CNAME` retains that domain. No FIBE application deployment,
installation migration or infrastructure change is part of guide publication.

## License

© fibe.gg. All rights reserved for the published site. Individual public skill
headers define their reuse terms.
