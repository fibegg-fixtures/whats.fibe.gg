---
title: Platform behavior reference
description: Reference summary of Fibe resources, Compose rules, Tasks, credentials, runtime environment variables, Hosts, and authorization.
slug: /reference/platform-behavior-contracts
sidebar_position: 7
image: /img/og/reference-platform-behavior-contracts.png
keywords: [Fibe, API, Compose, contracts, reference, behavior]
---

# Platform behavior reference

This page summarizes core Fibe platform behavior across resources, Compose compilation, runtime environment variables, and authorization. For exact endpoint payloads and field types, consult the [OpenAPI specification](https://whats.fibe.gg/native/openapi.json), [route manifest](https://whats.fibe.gg/native/route-manifest.json), and [Compose JSON Schema](https://whats.fibe.gg/schemas/fibe-compose.v1.schema.json).

## Product resources

Fibe organizes workloads around canonical resources:

- **Community and Enterprise**: **Host** (Docker machine executing workloads), **Repository** (connected Git source), **Spec** (Compose definition and configuration), **Playground** (long-running environment), and **Agent** (AI coding agent runtime).
- **Enterprise additions**: **Team** (shared workspace ownership), **Task** (finite job-mode workload), **Library** (Templates, ENV packs, Artefacts, Feedback, Mutters, Agent Presets), and **Audit Logs** (read-only workspace history).

All API operations enforce resource ownership and scope checks against the active Personal or Team workspace.

## Compose and Spec rules

Fibe parses and validates `fibe.gg/` labels and cross-field rules before compiling runtime Compose:

- Unknown labels in the `fibe.gg/` namespace fail parsing. See [Supported labels and schema](/reference/json-schema/#supported-label-set).
- `fibe.gg/repo_url` accepts HTTPS GitHub URLs and configured Gitea host URLs; `ssh://` and SCP-style Git URLs are rejected.
- `fibe.gg/source_mount` sets the container mount target for cloned source and defaults to `working_dir`, falling back to `/app`.
- `fibe.gg/create_branch` and `fibe.gg/base_branch` support creating a new branch from a distinct base branch when launching a source-backed service.
- Relative host bind mounts under the Playground directory are supported and pre-created automatically; named volumes preserve declared driver options and `external: true` references.
- Variables declared under `x-fibe.gg.variables` bind values to YAML paths; path-write errors fail compilation. See [`reference-template-variables`](/reference/reference-template-variables/) and [`reference-validation-pipeline`](/reference/reference-validation-pipeline/).

## Tasks and automation

:::info[Enterprise]
Tasks, schedules, and Repository triggers are Enterprise-only; Community installations do not include them.
:::

Fibe Enterprise models finite runs as **Tasks** with operations to list, inspect, trigger, rerun, and cancel runs, plus schedule and Repository-trigger configuration on job-mode Specs:

- Enabling `job_mode: true` requires at least one service with `fibe.gg/job_watch: true` and zero exposed services. Watched service exit codes determine the Task outcome.
- Schedules accept both 5-field POSIX cron expressions and plain-language schedules (such as `every day at 9am` or `every 5 minutes`).
- Overlapping runs of a stateful (`persist_volumes`) Task queue sequentially rather than executing concurrently.
- Pull-request triggers check out and run against the pull request head branch.

## Secret Vault, Job ENV, and ENV packs

:::info[Enterprise]
Secret Vault, Job ENV, and ENV packs are Enterprise-only; Community installations do not include them.
:::

- **Secret Vault** stores owner-bound values encrypted at rest; ordinary metadata reads stay masked and values are released only through audited, recently authenticated reveals or explicit supported references.
- **Job ENV** injects owner-wide or Repository-scoped environment variables into Task runs, either stored directly (encrypted) or referencing a same-owner Vault Secret. Secret entries are withheld from pull-request-triggered runs, and keys starting with `FIBE_` are reserved.
- **ENV packs** store reusable encrypted environment variable sets in the Library that can be attached to Specs or Playgrounds (globally or per service).

## Runtime environment variables

Fibe injects platform-managed environment variables into workloads and Agents:

- **Task runs (Enterprise)** receive run metadata including Repository URL, Repository ID/name/owner, Spec ID, Playground ID, branch, commit SHA (when available), and trigger event.
- **Source-backed Compose interpolation** exposes `FIBE_SERVICES_<SERVICE_TOKEN>_PATH` for dynamic service checkout paths.
- **Image builds** receive `FIBE_BUILD_TIME` and `FIBE_BUILD_GIT_COMMIT_SHA` build arguments when derived from source build context.
- **Agent containers** receive `FIBE_DOMAIN`, `FIBE_AGENT_ID`, and `FIBE_HOST_ID`, plus `FIBE_API_KEY` when an Agent-accessible API key is linked. Custom Agent environment entries cannot override reserved identity variables.

See [`reference-fibe-managed-env`](/reference/reference-fibe-managed-env/) for the complete variable reference.

## Hosts, updates, and persistent data

Hosts can be added as remote SSH machines (manually or through **Hosts → Automatic connection**) or configured on the server running Fibe itself using the **This server** switch. Official Compose installations can enroll the Fibe updater to receive signed updates automatically and track rollout status under **Admin → Updates**.

Docker named volumes on Hosts and external object storage have lifecycles independent of individual containers—include them alongside control-plane backups in the operator recovery plan. See [Data Backup](/advanced/backup/).

## Audit Logs and authorization

:::info[Enterprise]
Audit Logs and Team workspaces are Enterprise-only; Community installations operate with a single Personal workspace.
:::

Enterprise records workspace mutations and security events in [Audit Logs](/advanced/audit-log/) and exposes paginated read access through `/api/audit_logs`. Access to every resource follows its Personal or Team owner boundary and credential scopes.

## Related contracts and tools

- [OpenAPI specification](https://whats.fibe.gg/native/openapi.json)
- [Route manifest](https://whats.fibe.gg/native/route-manifest.json)
- [Compose JSON Schema](https://whats.fibe.gg/schemas/fibe-compose.v1.schema.json)
- [Source manifest](https://whats.fibe.gg/content-sources.json)
- [SDK tool catalog](/sdk/tools-catalog/)
