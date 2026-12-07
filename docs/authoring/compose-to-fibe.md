---
title: Compose → Fibe
description: Nine-step path for taking an existing docker-compose.yml and turning it into a Fibe template. Includes a quick-reference cheatsheet.
slug: /authoring/compose-to-fibe
sidebar_position: 2
image: /img/og/authoring-compose-to-fibe.png
keywords: [Compose, conversion, ports to expose, build to repo_url, source mount, zero-downtime, variables]
---

A nine-step path for turning an existing `docker-compose.yml` into a Fibe template. The file remains valid Docker Compose for local `docker compose up`, while Fibe labels make it launchable on any connected Host.

## Pick the shape first

```text
docker-compose.yml + intent
  ├─ HTTP service(s) someone visits  → long-running web template
  ├─ background workers + DB only    → long-running app template
  ├─ one-shot job that exits         → Task (Enterprise)
  ├─ recurring on a schedule         → Task + schedule (Enterprise)
  └─ runs on git push / pull request → Task + trigger (Enterprise)
```

That choice drives steps 5 through 7.

## The nine steps

### 1: Classify each service

For each service, decide whether it uses a prebuilt image (**static**) or comes from a Git Repository (**dynamic**). Dynamic services carry `fibe.gg/repo_url`; static services reference only an image.

- **Static services**: `postgres:17`, `redis:8`, `nginx:alpine`. Use the image directly.
- **Dynamic services**: application code built from a Dockerfile or live-mounted from source for development.

See [`decide-static-vs-dynamic`](/reference/decide-static-vs-dynamic/) for the full rules.

### 2: Resolve `build:`

A Compose `build:` block becomes a dynamic service. Add `fibe.gg/repo_url` with an HTTPS GitHub URL (or an Enterprise installation's configured Gitea host URL) plus any build labels needed for the Dockerfile, branch, target stage, or build args.

```yaml
# Before (plain Compose)
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile.web
      target: production
      args:
        NODE_ENV: production

# After (Fibe)
services:
  web:
    image: ghcr.io/owner/repo:latest    # placeholder tag — Fibe builds the service image
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile.web
      fibe.gg/build_target: production
      fibe.gg/build_args: NODE_ENV=production
```

For non-production (dev-mode) services, Fibe resolves the container mount path from `fibe.gg/source_mount`, then Compose `working_dir`, falling back to `/app` when neither is set.

See [`recipe-build-to-repo-url`](/reference/recipe-build-to-repo-url/).

### 3: Route HTTP with `fibe.gg/port`

For services that need a URL, add `fibe.gg/port`. Fibe configures HTTPS routing through Traefik automatically. Compose `ports:` can stay in the file for local `docker compose up`; Fibe strips raw host port bindings by default before launch.

```yaml
# Local Compose port publishing
ports: ["3000:3000"]

# Fibe routing
labels:
  fibe.gg/port: 3000      # → https://<service>.<root-domain>
  fibe.gg/visibility: external
```

Use `fibe.gg/visibility: internal` instead of `external` when a service should sit behind Basic Auth (for example, admin consoles or internal dashboards).

See [`recipe-ports-to-expose`](/reference/recipe-ports-to-expose/).

### 4: Drop incompatible keys

Remove `container_name` to prevent cross-Playground name collisions on the same Host. Fibe strips `hostname:` automatically. Keep `depends_on`, `volumes`, `environment`, `healthcheck`, `networks`, and `restart` as-is; relative host bind mounts (such as `./html:/usr/share/nginx/html:ro`) are preserved and missing directories are created under the Playground directory.

Raw Compose `ports:` are stripped automatically with a warning unless `x-fibe.gg.metadata.preserve_ports: true` is set. Leave them when convenient for local Compose runs, or remove them for a cleaner template. Preserving raw host bindings keeps host-port validation active and rejects reserved ports `80` and `443` (including published ranges containing either port).

See [`recipe-strip-incompatible-keys`](/reference/recipe-strip-incompatible-keys/).

### 5: Decide rolling updates

For exposed HTTP services that can safely run multiple replicas at once, enable zero-downtime rollouts and add the healthcheck labels Fibe uses to confirm readiness:

```yaml
labels:
  fibe.gg/zerodowntime: "true"
  fibe.gg/healthcheck_path: /health
  fibe.gg/healthcheck_interval: 10s
  fibe.gg/healthcheck_timeout: 3s
  fibe.gg/healthcheck_retries: 3
  fibe.gg/healthcheck_start_period: 60s
```

Do not enable rolling updates on stateful singletons such as Postgres, Redis, or single-instance Kafka. See [`decide-zero-downtime`](/reference/decide-zero-downtime/).

### 6: Extract launch variables

Move values the launcher should customize (subdomain, image tag, replica count, generated passwords) into `x-fibe.gg.variables`. Set `random: true` on generated secrets so the launcher does not have to invent them.

```yaml
x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      default: "demo"
      validation: "/^[a-z][a-z0-9-]*$/"
      path: services.web.labels.fibe.gg/subdomain
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      secret: true
      path: services.db.environment.POSTGRES_PASSWORD
```

For dotted label keys such as `services.web.labels.fibe.gg/subdomain`, predeclare the label on the service first (even with an empty or placeholder value). The path editor matches existing dotted label keys; it does not create a single dotted key from separate path segments.

See [Launch variables](/authoring/variables/).

### 7: Pick the execution mode

:::info[Enterprise]
Task, scheduled, and triggered execution modes are Enterprise-only. Community installations run long-running Playgrounds.
:::

| Shape | Required configuration |
| --- | --- |
| Long-running HTTP | Nothing extra — this is the default. |
| Task | `x-fibe.gg.metadata.job_mode: true`, `fibe.gg/job_watch: "true"` on at least one watched service, and no exposed services. |
| Scheduled | Task settings plus `x-fibe.gg.metadata.schedule_config`. |
| Triggered | Task settings plus `x-fibe.gg.metadata.trigger_config`. |

See [Execution modes](/authoring/execution-modes/).

### 8: Add metadata

Fill in the template description and category. For Enterprise source-linked templates launched from a Repository, set `source_defaults: true` so Fibe fills in repository URLs and branches on dynamic services automatically.

```yaml
x-fibe.gg:
  metadata:
    description: "Wiki.js + Postgres, ready to launch"
    category: "Knowledge"
    source_defaults: true
    preserve_ports: false
```

### 9: Validate and preview

Validate the file first with `fibe specs validate-compose --compose @template.yml` (or the Compose validation tool in MCP). Any unrecognized `fibe.gg/*` label is rejected immediately.

Then run a preview launch on a test Host before publishing. Schema validity catches syntax and label mistakes early, while a live launch confirms image builds, healthchecks, and runtime behavior.

A typical iteration loop:

1. Edit the template.
2. Launch it against a test Host.
3. Follow the build and container logs.
4. Open the routed service URL and verify the app.
5. Repeat until the launch is clean.

## Quick cheatsheet

| Intent | Labels / settings |
| --- | --- |
| Public HTTP from a prebuilt image | `fibe.gg/port: PORT`<br />`fibe.gg/visibility: external` |
| Internal-only HTTP behind Basic Auth | `fibe.gg/port: PORT`<br />`fibe.gg/visibility: internal` |
| Build from a Repository | `fibe.gg/repo_url` (optionally `fibe.gg/dockerfile`, `fibe.gg/branch`, `fibe.gg/source_mount`) |
| Live-edit dev mode | `fibe.gg/repo_url` + `fibe.gg/start_command` + `fibe.gg/production: "false"` (mount target uses `fibe.gg/source_mount`, then `working_dir`, defaulting to `/app`) |
| Zero-downtime rollouts | `fibe.gg/zerodowntime: "true"` + the `fibe.gg/healthcheck_*` labels |
| One-shot Task (Enterprise) | `fibe.gg/job_watch: "true"` on at least one watched service + `x-fibe.gg.metadata.job_mode: true` (no exposed services) |
| Subdomain chosen at launch | Predeclared `fibe.gg/subdomain` + variable with `path: services.<name>.labels.fibe.gg/subdomain` |
| Image tag chosen at launch | `image: ghcr.io/owner/repo:$$var__TAG` + matching variable |

## Example: minimal nginx → Fibe

<figure className="screenshot">
  <img src="/img/screens/community/launch.jpg" alt="Launch Docker Compose form with Host, Source and a Compose file using fibe.gg labels" loading="lazy" />
  <figcaption>Launch → Docker Compose: paste a Compose file with fibe.gg labels and pick a Host.</figcaption>
</figure>

```yaml
# docker-compose.yml (before)
services:
  web:
    image: nginx:alpine
    ports: ["80:80"]
    volumes:
      - ./html:/usr/share/nginx/html:ro

# Fibe template (after)
services:
  web:
    image: nginx:alpine
    ports: ["80:80"]                         # local only; Fibe strips unless preserve_ports is true
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
    volumes:
      - ./html:/usr/share/nginx/html:ro    # relative bind mount stays; Host creates missing directories under the Playground path
```

For fuller multi-service conversions, see the [App playbooks](/authoring/playbooks/).

## Related

- [Service labels](/authoring/service-labels/): complete reference for every `fibe.gg/*` label.
- [Settings block](/authoring/settings-block/): complete reference for `x-fibe.gg`.
- [Common problems](/operate/common-problems/): troubleshooting when a launch misbehaves.
- Reference: [`convert-compose-to-fibe`](/reference/convert-compose-to-fibe/): agent skill version of this conversion flow.
