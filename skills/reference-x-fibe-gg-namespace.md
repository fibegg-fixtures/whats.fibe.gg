---
name: reference-x-fibe-gg-namespace
description: Use as the definitive reference for the `x-fibe.gg` template namespace - variables, metadata, and Enterprise job_mode, schedule_config, and trigger_config blocks.
---

# Reference: `x-fibe.gg` top-level namespace

`x-fibe.gg` is an optional root key on a Fibe Compose template (`services:` remains required). Because Docker Compose ignores `x-*` extension fields, the document remains runnable with `docker compose up`.

```yaml
x-fibe.gg:
  variables: { ... }       # launch-time inputs
  metadata: { ... }        # template metadata and execution settings
```

The schema accepts `job_mode`, `schedule_config`, and `trigger_config` both under `x-fibe.gg.metadata.<key>` and at `x-fibe.gg.<key>`, but always put them under `x-fibe.gg.metadata` for launch and import behavior. Avoid undocumented keys under `x-fibe.gg`.

## `variables`

Map of launch-time inputs. Keys must match `^[A-Za-z0-9_]+$`.

```yaml
variables:
  SUBDOMAIN:
    name: "Subdomain"           # required (non-empty string)
    required: true              # boolean
    random: false               # boolean — generates 32-char lowercase hex if true
    default: "demo"             # string | number | integer | boolean | null
    validation: "/^[a-z]+$/"    # empty string or `/.../`-wrapped regex
    path: services.web.labels.fibe.gg/subdomain
    paths:                      # OR a single path or array of paths
      - services.web.environment.A
      - services.worker.environment.A
```

| Field | Type | Notes |
| --- | --- | --- |
| `name` | non-empty string | Display label shown in launch forms (`missing_name` if omitted or blank). |
| `required` | boolean | Fails compilation if omitted and neither `default` nor `random: true` supplies a value. |
| `random` | boolean | Generates a 32-character lowercase hex value when missing; saved Spec workflows persist it encrypted with the Spec for reuse across compiles. |
| `default` | scalar or `null` | Literal fallback value (template tokens like `$$var__*` or `$$root_domain` are rejected). |
| `validation` | `""` or `/regex/` | Slash-wrapped regex (`invalid_regex_format` if delimiters are missing). |
| `path` | template path | Whole-node YAML replacement. See [reference-yaml-paths](reference-yaml-paths.md). |
| `paths` | single path or array | Writes the same value to one or more YAML nodes. |

Optional form UI hints such as `secret: true` and `sensitive: true` mask values in supported forms; they do not replace encrypted Secret Vault storage (Enterprise).

- **Unused check (`unused_var`)**: every declared variable must have a `path`/`paths` binding or an inline `$$var__NAME` reference.
- **Undeclared check (`undeclared_var`)**: every `$$var__NAME` reference must be declared under `variables`.

## `metadata`

Template description, category, and runtime options. `description` and `category` appear on public Bazaar cards (Enterprise; omitted category displays as Uncategorized).

```yaml
metadata:
  description: "Production-ready Wiki.js with Postgres"
  category: "Productivity"
  source_defaults: true
  preserve_ports: false
  job_mode: false               # Enterprise
  schedule_config: { ... }      # Enterprise
  trigger_config: { ... }       # Enterprise
```

- **`source_defaults: true`**: on source-backed imports, auto-fills missing `fibe.gg/repo_url` and `fibe.gg/branch` on dynamic services (those with `build:`, `working_dir`, or source labels) and seeds `trigger_config.repo_url` and `branch`.
- **`preserve_ports: true`**: keeps raw Compose `ports:` bindings instead of stripping them. Only exact YAML boolean `true` enables this (the string `"true"` does not). Leave unset or `false` unless raw host bindings are explicitly needed.

## `job_mode` (Enterprise)

Boolean. `true` marks the Spec as an Enterprise Task (one-shot run). Validation requires at least one service with `fibe.gg/job_watch: "true"` and rejects any service with HTTP exposure (`fibe.gg/port`).

Job-mode runs:
- Force `restart: "no"` and `deploy.replicas: 1` on every service.
- Strip any leftover routing labels before launch.
- Complete when all watched services exit `0`, fail if any watched service exits non-zero, and tear down afterward.
- Queue overlapping runs one at a time when `persist_volumes: true` (stateless runs may execute concurrently).

See [mode-job-task](mode-job-task.md).

## `schedule_config` (Enterprise)

```yaml
schedule_config:
  enabled: true
  cron: "0 3 * * *"        # 5-field POSIX cron, macro (@daily), or plain language ("every day at 9am")
  host_id: 1               # positive integer or numeric string ("1")
```

Used with `job_mode: true` for scheduled Tasks. Accepts 5-field POSIX cron, macros (`@daily`, `@hourly`), and plain-language schedules (`every day at 9am`, `every 5 minutes`, `every weekday at 17:30`), defaulting to UTC or honoring an optional timezone suffix. `host_id` must reference an active Host owned by the same workspace (Personal or the same Team).

See [mode-schedule-cron](mode-schedule-cron.md).

## `trigger_config` (Enterprise)

```yaml
trigger_config:
  enabled: true
  event_type: push                        # "push" or "pull_request" (defaults to "push")
  repo_url: "https://github.com/owner/repo"
  branch: "main"
  repository_id: 1                        # positive integer or numeric string
  host_id: 1                              # positive integer or numeric string
```

Used with `job_mode: true` to start Tasks on GitHub or Gitea push and pull-request events (PR triggers match the pull request's head branch; wildcards like `"*"` are not supported). With `source_defaults: true`, missing `repo_url` and `branch` values auto-fill from the source Repository.

See [mode-trigger-vcs](mode-trigger-vcs.md).

## Complete example

```yaml
x-fibe.gg:
  variables:
    APP_NAME:
      name: "App name"
      required: true
      default: "demo"
      validation: "/^[a-z0-9-]+$/"
      paths:
        - services.web.environment.APP_NAME
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      path: services.db.environment.POSTGRES_PASSWORD
  metadata:
    description: "Demo web app + Postgres"
    category: "Web"
    source_defaults: true
    preserve_ports: false
    job_mode: false
```

## Validation summary

Schema and server validation check key names, regex-wrapped validations, types, declared-vs-referenced variables, literal defaults, required values, Task rules, resource ownership, Repository URLs, schedules, and trigger permissions. See [reference-validation-pipeline](reference-validation-pipeline.md).

## Related skills

[reference-template-variables](reference-template-variables.md), [reference-yaml-paths](reference-yaml-paths.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-inline-variables](recipe-inline-variables.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [mode-job-task](mode-job-task.md), [mode-schedule-cron](mode-schedule-cron.md), [mode-trigger-vcs](mode-trigger-vcs.md), [reference-validation-pipeline](reference-validation-pipeline.md).
