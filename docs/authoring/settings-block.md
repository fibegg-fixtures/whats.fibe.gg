---
title: The x-fibe.gg settings block
description: Optional root key on the template. Holds launch-time variables and template metadata. Compose silently ignores it, so the file remains a valid docker compose file.
slug: /authoring/settings-block
sidebar_position: 4
image: /img/og/authoring-settings-block.png
keywords: [x-fibe.gg, variables, metadata, source_defaults, job_mode, schedule_config, trigger_config]
---

`x-fibe.gg` is an optional root key on a Fibe template. Plain Docker Compose ignores top-level `x-*` vendor extensions, so the file stays valid for local `docker compose up` runs.

## Shape

```yaml
x-fibe.gg:
  variables: { ... }              # launch-time inputs
  metadata:
    description: "..."            # what this template launches
    category: "..."               # broad, discoverable category
    source_defaults: true|false   # auto-fill repo/branch from source (Enterprise)
    preserve_ports: true|false    # keep raw Compose ports; default strips them
    job_mode: true|false          # mark this as a Task template (Enterprise)
    schedule_config: { ... }      # scheduled Task launches (Enterprise)
    trigger_config: { ... }       # VCS-triggered Task launches (Enterprise)
```

:::info Where execution settings live
Place execution settings (`job_mode`, `schedule_config`, `trigger_config`) under `x-fibe.gg.metadata`. Copies at the root of `x-fibe.gg` are tolerated by the schema for compatibility but ignored at runtime.
:::

## `variables`

A map of launch-time inputs keyed by variable name. Each entry supports:

- `name`: display label shown in the launch form (required).
- `required`: whether the launcher must supply a value.
- `default`: literal fallback used when no value is supplied.
- `random`: generate a value automatically (useful for initial database passwords and secrets).
- `validation`: slash-wrapped regular expression the value must match.
- `path` or `paths`: dotted YAML location(s) where the value is written.
- `secret` / `sensitive`: hints telling the launch form to mask the value.

See [Launch variables](/authoring/variables/) for full rules and precedence.

## `metadata`

```yaml
metadata:
  description: "Production-ready Wiki.js + Postgres"
  category: "Productivity"
  source_defaults: true
  preserve_ports: false
```

`source_defaults: true` (Enterprise) tells Fibe to fill in `fibe.gg/repo_url` and `fibe.gg/branch` automatically on dynamic services (those with `build`, `working_dir`, or source labels) when a source-linked Template is launched from a connected Repository.

`preserve_ports: true` tells Fibe to retain raw Docker Compose `ports:` bindings in the generated Compose file. Leave it unset or `false` for normal templates so local `ports:` can stay in the file while Fibe strips them before launch to avoid host-port collisions across Playgrounds. Only the boolean `true` enables port preservation; strings such as `"true"` are ignored.

## `schedule_config`

:::info[Enterprise]
Scheduled Tasks are Enterprise-only; Community installations do not have them.
:::

```yaml
schedule_config:
  enabled: true
  cron: "0 * * * *"
  host_id: 1
```

Requires `job_mode: true`, at least one service with `fibe.gg/job_watch: "true"`, and no exposed services. The `cron` field accepts standard 5-field POSIX cron expressions, macros such as `@daily`, and plain-language schedules such as `every day at 9am`, `every 5 minutes`, or `every weekday at 17:30`. Fibe resolves `host_id` to a Host owned by the same Personal or Team workspace as the Spec.

## `trigger_config`

:::info[Enterprise]
Triggered Tasks are Enterprise-only; Community installations do not have them.
:::

```yaml
trigger_config:
  enabled: true
  event_type: push     # or "pull_request"
  repo_url: "https://github.com/owner/repo"
  branch: "main"
  repository_id: 1
  host_id: 1
```

Requires `job_mode: true`, at least one watched service (`fibe.gg/job_watch: "true"`), and no exposed services. With `source_defaults: true` on a source-linked Template, the repository URL and branch can be supplied automatically from the source Repository.

## Example: full settings block

A Wiki.js template ready for the Bazaar:

```yaml
x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      default: "wiki"
      validation: "/^[a-z][a-z0-9-]*$/"
      path: services.wiki.labels.fibe.gg/subdomain
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      secret: true
      paths:
        - services.wiki.environment.DB_PASS
        - services.db.environment.POSTGRES_PASSWORD
  metadata:
    description: "Wiki.js with Postgres, ready to launch with one click"
    category: "Productivity"
    source_defaults: false
    preserve_ports: false
```

Because `SUBDOMAIN` targets `services.wiki.labels.fibe.gg/subdomain`, the `wiki` service must predeclare `fibe.gg/subdomain` under `labels:`. The path editor matches a dotted label key as one key only when that key already exists.

## Related

- [Launch variables](/authoring/variables/): variable options, defaults, and random generation.
- [Variable placement](/authoring/variable-placement/): path syntax and typing rules.
- [Execution modes](/authoring/execution-modes/): `job_mode`, schedules, and triggers.
- Reference: [`reference-x-fibe-gg-namespace`](/reference/reference-x-fibe-gg-namespace/).
