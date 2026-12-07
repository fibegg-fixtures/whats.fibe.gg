---
title: Service labels
description: The complete set of fibe.gg/* labels that can be added under labels on a service. Source & build, routing & exposure, rolling updates, automation.
slug: /authoring/service-labels
sidebar_position: 3
image: /img/og/authoring-service-labels.png
keywords: [fibe.gg labels, repo_url, source_mount, create_branch, base_branch, port, visibility, subdomain, path_rule, healthcheck, job_watch]
---

The complete set of `fibe.gg/*` labels supported under `labels:` on a service. Unrecognized `fibe.gg/*` labels are rejected during validation so typos surface immediately.

## Source & build

| Label | Purpose |
| --- | --- |
| `fibe.gg/repo_url` | HTTPS GitHub repository URL (`https://github.com/owner/repo`) or a URL under an installation's configured Gitea host (Enterprise). Required for built and live-source services. `ssh://`, SCP-style `git@host:owner/repo.git`, and plain `http://github.com/...` URLs are rejected. |
| `fibe.gg/source_mount` | Container path where Fibe mounts the cloned Repository in non-production (`fibe.gg/production: "false"`) mode. Optional; requires `fibe.gg/repo_url`. When omitted, Fibe uses Compose `working_dir`, falling back to `/app`. |
| `fibe.gg/branch` | Pin to a non-default Git branch (or name the new branch when `fibe.gg/create_branch` is `"true"`). |
| `fibe.gg/create_branch` | Set to `"true"` to create a new branch at launch. Requires `fibe.gg/repo_url`, a valid `fibe.gg/branch`, and a valid `fibe.gg/base_branch` that differs from `fibe.gg/branch`. |
| `fibe.gg/base_branch` | Existing branch to branch from when `fibe.gg/create_branch` is `"true"`. |
| `fibe.gg/dockerfile` | Dockerfile path relative to the repository root (defaults to `Dockerfile`). |
| `fibe.gg/build_target` | Target stage name in a multi-stage Dockerfile. |
| `fibe.gg/build_args` | Comma-separated `KEY=value` pairs passed as Docker build arguments. |
| `fibe.gg/start_command` | Command that overrides the image's default command. In dev-mode templates, set this to the hot-reload command (for example `bin/rails server -b 0.0.0.0`, `next dev -H 0.0.0.0`, `vite --host 0.0.0.0`, or `uvicorn app:main --reload --host 0.0.0.0`). |
| `fibe.gg/env_file` | Path to the environment example file in the Repository (defaults to `.env.example`). Fibe reads it to discover expected keys, pre-fills them in the launch form, and injects the final values into the container environment. |
| `fibe.gg/production` | Set to `"true"` for built images or `"false"` for source-mounted dev mode. When `"false"`, Fibe bind-mounts the Repository into the container so source edits appear live; pair it with a dev/watch `fibe.gg/start_command` for automatic reloads. |

`working_dir` is a standard Compose field, not a Fibe label. For repository-backed services, Fibe resolves the source mount target in order: `fibe.gg/source_mount`, then `working_dir`, then `/app`. Setting `fibe.gg/source_mount` chooses where the checkout mounts in non-production mode without changing the container's authored `working_dir`. On production services (`fibe.gg/production: "true"`), Fibe builds the image and does not add a source bind mount.

Always use credential-free HTTPS URLs in `fibe.gg/repo_url`. Fibe resolves Git authentication from the connected Repository and its Personal or Team Git connection. Avoid embedding tokens or passwords in Compose labels, where rendered configuration, Git metadata, or backups could retain them.

## Routing & exposure

| Label | Purpose |
| --- | --- |
| `fibe.gg/port` | Container port to route through Traefik (`1`–`65535`). |
| `fibe.gg/visibility` | `external` for a public HTTPS URL, or `internal` for a URL gated by Basic Auth. Defaults to `external`. |
| `fibe.gg/subdomain` | Subdomain under the Host's root domain: lowercase letters, digits, and internal hyphens. Use `@` to bind at the root domain itself. Defaults to the service name. |
| `fibe.gg/path_rule` | Share a subdomain across multiple services with Traefik path matchers (`Path`, `PathPrefix`, `PathRegexp`), combined with `&&` or `||`. Other matchers such as `Host` or `Headers` are rejected. |

<figure className="screenshot">
  <img src="/img/screens/community/service-settings.jpg" alt="Service settings with image, subdomain, path rule, target port, visibility and environment variables" loading="lazy" />
  <figcaption>Console → Configuration: the routing labels as service settings.</figcaption>
</figure>

## Rolling updates

Set `fibe.gg/zerodowntime: "true"` when an exposed HTTP service can run multiple replicas concurrently. Add the healthcheck labels so Fibe knows when a new replica is ready to receive traffic:

| Label | Purpose |
| --- | --- |
| `fibe.gg/healthcheck_path` | HTTP path that returns `2xx` when the service is ready. |
| `fibe.gg/healthcheck_interval` | Poll frequency as a duration (`500ms`, `10s`, `1m`). |
| `fibe.gg/healthcheck_timeout` | Response timeout as a duration (`ms`, `s`, or `m`); keep it shorter than the interval. |
| `fibe.gg/healthcheck_retries` | Positive integer count of consecutive failures before marking a replica unhealthy. |
| `fibe.gg/healthcheck_start_period` | Startup grace window as a duration matching the service's real boot time. |

## Automation

:::info[Enterprise]
Task automation labels are Enterprise-only; Community installations do not have Tasks.
:::

| Label | Purpose |
| --- | --- |
| `fibe.gg/job_watch` | Set to `"true"` on each service whose exit code determines a Task's outcome. At least one service must set `fibe.gg/job_watch: "true"` when `x-fibe.gg.metadata.job_mode: true`. |

## Booleans: quote them

Write boolean label values (`fibe.gg/production`, `fibe.gg/zerodowntime`, `fibe.gg/create_branch`, `fibe.gg/job_watch`) as **quoted strings**: `"true"` or `"false"`. Values such as `yes`, `no`, `on`, `off`, `1`, or `0` are rejected.

```yaml
labels:
  fibe.gg/production: "true"
  fibe.gg/zerodowntime: "false"
```

## Cross-label rules

Validation enforces these relationships:

- A Compose `build:` block **requires** `fibe.gg/repo_url` (unless Enterprise `source_defaults: true` supplies it from a connected Repository).
- `fibe.gg/source_mount` **requires** `fibe.gg/repo_url`.
- `fibe.gg/create_branch: "true"` **requires** `fibe.gg/repo_url`, plus valid `fibe.gg/branch` and `fibe.gg/base_branch` values that differ from each other.
- `fibe.gg/visibility` **requires** `fibe.gg/port`.
- `fibe.gg/zerodowntime: "true"` **requires** `fibe.gg/port`, and the service **must not** declare `container_name`. Compose `ports:` are stripped by default, and when `x-fibe.gg.metadata.preserve_ports: true` is set, zero-downtime services must not declare `ports:` either.
- `x-fibe.gg.metadata.job_mode: true` (Enterprise) **requires** at least one service with `fibe.gg/job_watch: "true"` and **forbids** exposure (`fibe.gg/port`) on any service.
- To parameterize a whole label value at launch, predeclare the label and bind a variable with `path:` / `paths:`; use inline `$$var__NAME` only for fragments inside a larger string (such as `fibe.gg/path_rule: PathPrefix('/$$var__PREFIX')`).

## An example

A Rails dev-mode service with a live source mount, dev server command, and Postgres database (with rolling updates left off because Rails dev mode runs single-process):

```yaml
services:
  web:
    image: ruby:3.3
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/rails-app
      fibe.gg/source_mount: /app
      fibe.gg/start_command: bin/rails server -b 0.0.0.0 -p 3000
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/production: "false"
      fibe.gg/env_file: .env.example
    depends_on:
      - db

  db:
    image: postgres:17
    environment:
      POSTGRES_DB: app_development
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
```

## Related

- [Compose → Fibe](/authoring/compose-to-fibe/): the nine-step conversion flow.
- [Settings block](/authoring/settings-block/): `x-fibe.gg` reference.
- [Execution modes](/authoring/execution-modes/): `job_watch` in context.
- Reference: [`reference-fibe-labels`](/reference/reference-fibe-labels/): full label reference skill.
