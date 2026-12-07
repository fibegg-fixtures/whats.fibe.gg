# Fibe public skill capabilities

This repository documents how to operate and author workloads for a self-hosted
Fibe installation, covering the API, React UI and SDK snapshots pinned in
[content-sources.json](content-sources.json).

| Outcome | Canonical guides |
| --- | --- |
| Choose Hosts, Repositories, Specs, Playgrounds, Tasks (Enterprise), Agents and Library (Enterprise) resources | [Product map](skills/fibe-product-map.md), [glossary](skills/glossary.md) |
| Understand Personal and Team (Enterprise) ownership, permissions, quotas (Enterprise) and integrations | [Security and access](skills/fibe-security-access-and-integrations.md) |
| Follow creation, asynchronous work, failure, recovery and deletion boundaries | [Resource lifecycles](skills/fibe-resource-lifecycles.md) |
| Configure Agent workflows, conversation controls and Library (Enterprise) context | [Agents and automation](skills/fibe-agents-and-automation.md) |
| Convert a Compose application into a reusable template | [Compose conversion](skills/convert-compose-to-fibe.md), [validation](skills/reference-validation-pipeline.md) |
| Choose service exposure, source mounting, variables, Secrets (Enterprise) and Job ENV (Enterprise) | [Feature surface](skills/fibe-feature-surface.md), [template variables](skills/reference-template-variables.md) |
| Prepare long-running services and Enterprise one-shot Tasks, schedules and VCS triggers | [Job mode](skills/mode-job-task.md), [schedule mode](skills/mode-schedule-cron.md), [VCS mode](skills/mode-trigger-vcs.md) |
| Discover SDK, CLI and MCP commands | [Published tool catalog](https://whats.fibe.gg/sdk/tools-catalog/), [machine-readable schemas](static/native/sdk-tool-schemas.json) |
| Inspect Fibe API request, response and security contracts | [API introduction](docs/api/intro.md), [OpenAPI](static/native/openapi.json) |

The authoring guides cover Compose shapes for static images, source-backed
repositories, routes, named volumes, relative bind mounts, dependencies,
configs, build arguments and typed template variables.

Community includes single-account access, Hosts, Repositories, Specs,
Playgrounds, Agents, Fibe Templates and the SDK, CLI and MCP server. Enterprise
adds Teams, Library, Bazaar, Tasks, ENV packs, Agent Presets, Agent Defaults,
Secret Vault, Job ENV, webhooks, resource quotas and Audit Logs.

This repository contains public product documentation and authoring guides.
Internal contributor tooling and release procedures live in the application
repositories.
