---
name: convert-compose-to-fibe
description: Use as the entry point for converting any existing docker-compose.yml into a Fibe Compose template (fibe.gg labels + x-fibe.gg namespace). Orchestrates which surgical skills to load next.
---

# Convert any docker-compose.yml into a Fibe Compose template

This skill is the main conversion playbook. Rather than repeating every rule, it points to the focused skill to load for each step. Load linked skills as needed.

## The contract

A Fibe template is valid Docker Compose plus:

1. Service-level Fibe behavior expressed through `fibe.gg/*` labels under `services.<name>.labels`.
2. An optional `x-fibe.gg` top-level block with `variables` and `metadata` (Enterprise job, schedule, and trigger settings go under `metadata`).
3. Standard Compose structure (`services:` at the root; Docker Compose ignores `x-fibe.gg`, so the file stays runnable locally).

Validation runs in layers: JSON Schema checks shape first, followed by label semantics, template variables, compilation, and runtime checks. Load [reference-validation-pipeline](reference-validation-pipeline.md) to see what each stage catches.

## High-level decision tree

```
input: a docker-compose.yml + intent
  ├─ HTTP service(s)                     → long-running web template
  ├─ background workers + DB only        → long-running app template
  ├─ one-shot job that exits (Enterprise)→ job-mode template (Task)
  ├─ recurring schedule (Enterprise)     → job-mode + metadata.schedule_config
  └─ git push / PR trigger (Enterprise)  → job-mode + metadata.trigger_config
```

Load [decide-job-mode](decide-job-mode.md) when choosing between long-running and Task modes.

## Conversion steps

Work through these steps in order.

### Step 1: Classify every service

For each service, decide whether it is **static** (prebuilt `image:`) or **dynamic** (source-backed from a Git Repository via `fibe.gg/repo_url`).

Load [decide-static-vs-dynamic](decide-static-vs-dynamic.md).

A Compose `build:` block requires `fibe.gg/repo_url`. For source mounting, Fibe resolves `fibe.gg/source_mount`, then Compose `working_dir`, then `/app`. Setting an explicit absolute `working_dir` is recommended so local Compose and Fibe mount to the same path without masking image-installed files; `working_dir` alone does not make a service dynamic.

App services that build from source usually keep `build:` alongside `fibe.gg/repo_url`. Source-only helper services that exist only to mount a Repository should use a small runner `image:` and omit `build:` so they do not trigger an image build.

### Step 2: Resolve `build:` into Fibe labels

For each dynamic service, add `fibe.gg/repo_url` (a GitHub HTTPS URL or configured Gitea host URL), an explicit absolute `working_dir`, and optional labels such as `fibe.gg/dockerfile`, `fibe.gg/branch`, `fibe.gg/create_branch`, `fibe.gg/base_branch`, `fibe.gg/build_target`, or `fibe.gg/build_args`.

Load [recipe-build-to-repo-url](recipe-build-to-repo-url.md) and [recipe-build-args-and-target](recipe-build-args-and-target.md).

### Step 3: Route HTTP with `fibe.gg/port`

User-facing HTTP routing always uses `fibe.gg/port`. Raw Compose `ports:` may remain for local `docker compose up`, but Fibe strips host port bindings by default (with a warning) and does not use them for public routing.

Load [recipe-ports-to-expose](recipe-ports-to-expose.md).

Then shape the public URL:
- Subdomain override: [recipe-add-subdomain](recipe-add-subdomain.md)
- Path prefix sharing a subdomain: [recipe-add-path-rule](recipe-add-path-rule.md)
- External vs Basic-Auth internal routing: [decide-exposure-strategy](decide-exposure-strategy.md)

### Step 4: Clean up incompatible Compose keys

Remove `container_name:` (required when using `fibe.gg/zerodowntime: "true"` and good practice everywhere) and avoid relying on `hostname:` (the compiler strips `hostname:` lines automatically). Standard Compose fields (`depends_on`, `volumes`, `environment`, `healthcheck`, `networks`, `restart`) pass through. Relative host bind mounts under the Playground directory are pre-created automatically, and named volumes preserve user labels, driver options, and external volume references.

Leave `x-fibe.gg.metadata.preserve_ports` unset or `false` unless raw Docker host port bindings are genuinely needed; enabling `preserve_ports: true` re-enables host-port conflict checks and forbids `fibe.gg/zerodowntime: "true"` on any service with `ports:`.

Load [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md). Supporting recipes: [recipe-named-volumes](recipe-named-volumes.md), [recipe-depends-on](recipe-depends-on.md), [recipe-anchors-and-aliases](recipe-anchors-and-aliases.md), [recipe-configs-block](recipe-configs-block.md).

### Step 5: Decide zero-downtime

For stateless exposed HTTP services that can run multiple replicas behind a readiness endpoint, enable rolling updates with `fibe.gg/zerodowntime: "true"`.

Load [decide-zero-downtime](decide-zero-downtime.md) and [recipe-zero-downtime-healthcheck](recipe-zero-downtime-healthcheck.md).

### Step 6: Extract launch-time variables

Move launch-time choices (subdomain, image tag, replica count, generated passwords) into `x-fibe.gg.variables.<NAME>`:
- **Whole-node values** (primary pattern; preserves local Compose placeholders): `path:` / `paths:` → [recipe-whole-node-paths](recipe-whole-node-paths.md)
- **Inline string fragments** (only when embedding inside a larger string): `$$var__NAME` → [recipe-inline-variables](recipe-inline-variables.md)

Extract existing `${ENV_VAR}` placeholders with [recipe-extract-env-variables](recipe-extract-env-variables.md). For generated passwords, Vault Secrets, Job ENV, and ENV packs, load [recipe-random-and-secrets](recipe-random-and-secrets.md) and [decide-secrets-and-randoms](decide-secrets-and-randoms.md).

### Step 7: Apply execution mode

Long-running services need no extra mode block. For Enterprise Tasks:
- One-shot Task → [mode-job-task](mode-job-task.md)
- Recurring schedule (cron or plain language) → [mode-schedule-cron](mode-schedule-cron.md)
- Git push or pull-request trigger → [mode-trigger-vcs](mode-trigger-vcs.md)

### Step 8: Add metadata

Set `x-fibe.gg.metadata.description` and `x-fibe.gg.metadata.category` for publishable Templates. Set `source_defaults: true` on source-backed Templates so Fibe fills `repo_url` and `branch` from the source Repository on import.

Load [recipe-add-metadata](recipe-add-metadata.md) and [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md).

### Step 9: Validate

1. Confirm valid YAML with a `services:` mapping at the root.
2. Run `fibe_schema(resource: "compose", operation: "validate", payload: {"compose_yaml": "..."})` to verify the JSON Schema, `fibe.gg/*` labels, template variables, path roots, and managed-env warnings.
3. For Enterprise Tasks, pass `"target_type": "task"` and `"job_mode": true` to validate Task rules (`fibe.gg/job_watch: "true"` required and no exposed services).
4. Preview compilation or test-launch on a disposable Host.

Load [reference-validation-pipeline](reference-validation-pipeline.md), then [templates-publish-checklist](templates-publish-checklist.md) before publishing.

## Minimum viable conversion

```yaml
services:
  web:
    image: nginx:alpine
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
```

This routes public HTTPS traffic to `web.<host-root-domain>`. Add `fibe.gg/subdomain` to override the default service-name subdomain.

## Quick label cheatsheet

| Intent | Labels / fields |
| --- | --- |
| Public HTTP from prebuilt image | `fibe.gg/port: PORT`, `fibe.gg/visibility: external` |
| Basic-Auth protected HTTP | `fibe.gg/port: PORT`, `fibe.gg/visibility: internal` |
| Build from a Git Repository | `fibe.gg/repo_url`, optional `fibe.gg/dockerfile`, `fibe.gg/branch`, `fibe.gg/create_branch`, `fibe.gg/base_branch` |
| Live-edit dev mode | `fibe.gg/repo_url`, `working_dir: /app`, `fibe.gg/start_command`, `fibe.gg/production: "false"` |
| Zero-downtime rollouts | `fibe.gg/zerodowntime: "true"` on an exposed HTTP service, with optional `fibe.gg/healthcheck_*` overrides; forbids `container_name:` (and forbids `ports:` if `preserve_ports: true`) |
| One-shot Task (Enterprise) | `fibe.gg/job_watch: "true"` on watched service(s) + `x-fibe.gg.metadata.job_mode: true`, no exposed services |
| Parameterize subdomain at launch | `fibe.gg/subdomain: demo` placeholder + `x-fibe.gg.variables.SUBDOMAIN.path: services.web.labels.fibe.gg/subdomain` |
| Parameterize image tag at launch | `image: ghcr.io/owner/repo:$$var__TAG` + declared `TAG` variable |

Load [reference-fibe-labels](reference-fibe-labels.md) for exact value rules.

## Worked examples

Jump directly to a matching playbook for full before-and-after Compose conversions:

| Input shape | Playbook |
| --- | --- |
| Wiki.js (Node app + Postgres) | [playbook-wikijs](playbook-wikijs.md) |
| nginx serving static HTML | [playbook-nginx-static](playbook-nginx-static.md) |
| Ruby on Rails + Postgres + Redis + jobs + WebSocket | [playbook-rails-app](playbook-rails-app.md) |
| Node app with hot-reload dev server | [playbook-nodejs-dev](playbook-nodejs-dev.md) |
| Python web (FastAPI/Django/Flask) | [playbook-python-app](playbook-python-app.md) |
| WordPress + MariaDB | [playbook-wordpress](playbook-wordpress.md) |
| Generic web app + Postgres | [playbook-postgres-app](playbook-postgres-app.md) |
| Many services sharing config | [playbook-multi-service](playbook-multi-service.md) |
| Scheduled cron Task (Enterprise) | [playbook-cron-scheduled](playbook-cron-scheduled.md) |
| VCS-triggered test runner (Enterprise) | [playbook-test-runner](playbook-test-runner.md) |

## After conversion

- Validate authored YAML with `fibe_schema(resource: "compose", operation: "validate", payload: {"compose_yaml": "..."})` rather than guessing labels from older Specs.
- Deploy to a test Host with `fibe_launch`, or create a Spec with `fibe_resource_mutate(resource: "spec", operation: "create", ...)`.
- Look up errors in [common-errors-and-fixes](common-errors-and-fixes.md).

## Scope

- This skill guides Compose authoring and conversion; use schema and API validation to lint YAML.
- For post-deploy runtime operations on a running Playground, use the Playground lifecycle and diagnostic tools (`fibe_playgrounds_action`, `fibe_playgrounds_debug`, `fibe_playgrounds_logs`).
