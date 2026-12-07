---
name: decide-static-vs-dynamic
description: Use when classifying a Compose service as a Fibe static (prebuilt image) or dynamic (source-backed - cloned, built, or mounted from a Git Repository) service.
---

# Decide: static vs dynamic service

Every service in a Fibe template is classified as **static** or **dynamic** based on its labels.

## The dividing line

- **Dynamic**: the service sets `fibe.gg/repo_url`. That label makes the service source-backed even when it also names an `image:` and has no Compose `build:` block. `fibe.gg/repo_url` must be a GitHub HTTPS URL (`https://github.com/...`) or a URL matching an installation's configured Gitea host (`ssh://` and SCP-style `git@...` URLs are rejected).
- **Static**: no `fibe.gg/repo_url` label. The service runs the prebuilt `image:` specified.

Rules linking `build:`, `working_dir`, and `fibe.gg/source_mount`:
- Compose `build:` requires `fibe.gg/repo_url`.
- `fibe.gg/source_mount` requires `fibe.gg/repo_url`.
- When mounting source, Fibe resolves the container mount target in order: `fibe.gg/source_mount` → Compose `working_dir` → `/app`. Setting an explicit absolute `working_dir` is strongly recommended so local Compose and Fibe agree on the directory without masking image files; `working_dir` alone stays ordinary Compose and does not make a service dynamic.

There is no `fibe.gg/type` label; do not invent one.

## When to pick which

### Choose static when

- The service runs a published image (`postgres:17`, `redis:8-alpine`, `nginx:alpine`, `node:22-slim`, or a registry-built app image).
- Configuration lives in environment variables, configs, and volumes.
- Fibe does not need to clone or build source code for the service.

### Choose dynamic when

- The application lives in a Git Repository (GitHub, or Gitea in Enterprise) and Fibe should clone, build, or mount it.
- The service needs live source mounts for development hot-reload.
- Fibe should build a `Dockerfile` from the Repository and roll out the resulting image.
- The Spec should switch or create branches per Playground.
- The service exists solely to mount a source tree for another service (use a small runner `image:` and omit `build:` so Fibe mounts without triggering a build).

## Dynamic service fields and labels

| Concern | Field or label |
| --- | --- |
| Repository URL | `fibe.gg/repo_url: https://github.com/owner/repo` (parameterize via `x-fibe.gg.variables.<NAME>.path`, not whole-node `$$var__`) |
| Branch | `fibe.gg/branch: main` (default: Repository default branch) |
| Create new branch | `fibe.gg/create_branch: "true"` (requires `repo_url`, valid `branch`, and distinct `base_branch`) |
| Base branch | `fibe.gg/base_branch: main` (branch to fork from when `create_branch: "true"`) |
| Dockerfile path | `fibe.gg/dockerfile: Dockerfile` (default) |
| Working directory / mount target | `working_dir: /app` (recommended explicit absolute path; falls back to `/app` if both `source_mount` and `working_dir` are omitted) |
| Explicit mount override | `fibe.gg/source_mount: /app` (optional; overrides mount target without changing `working_dir`) |
| Runtime command | `fibe.gg/start_command: bundle exec puma -b tcp://0.0.0.0:3000` |
| Dev mode (mounted source) | `fibe.gg/production: "false"` |
| Production mode (built image) | `fibe.gg/production: "true"` |
| Env example | `fibe.gg/env_file: .env.example` |
| Build target | `fibe.gg/build_target: production` |
| Build args | `fibe.gg/build_args: "RAILS_ENV=production,NODE_VERSION=22"` |

See [reference-fibe-labels](reference-fibe-labels.md) for all 22 supported labels.

## Source-backed dev vs production

- **`fibe.gg/production: "false"`**: Fibe bind-mounts the checked-out Repository at the resolved mount target (`source_mount` → `working_dir` → `/app`). Source edits reflect immediately for watch/dev servers. See [recipe-source-mount](recipe-source-mount.md).
- **`fibe.gg/production: "true"`**: Fibe builds the `Dockerfile` and skips the automatic source bind mount. Authored Compose volumes remain intact.

To let one template switch modes at launch, keep a literal placeholder such as `fibe.gg/production: "false"` and bind a `PRODUCTION` variable through `x-fibe.gg.variables.PRODUCTION.path: services.<name>.labels.fibe.gg/production`.

## Converting Compose `build:`

Any service with `build: .` or `build: { context: ..., dockerfile: ... }` is dynamic:

```yaml
# Input
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile.dev

# Fibe template
services:
  web:
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile.dev
      fibe.gg/start_command: bundle exec puma -b tcp://0.0.0.0:3000
```

Build context is always the Repository root; if the Dockerfile sits in a subdirectory, set `fibe.gg/dockerfile: deploy/Dockerfile`. See [recipe-build-to-repo-url](recipe-build-to-repo-url.md) and [recipe-build-args-and-target](recipe-build-args-and-target.md).

## Source-only dynamic services

When a helper service only needs to make an extra Repository available on disk and exit cleanly, pair a minimal runner image with `fibe.gg/repo_url` and omit `build:`:

```yaml
services:
  dependency-source:
    image: alpine:3.21
    command: ["sh", "-c", "true"]
    restart: "no"
    working_dir: /source/dependency
    labels:
      fibe.gg/repo_url: https://github.com/owner/dependency
      fibe.gg/production: "false"
```

Omitting `build:` prevents Fibe from attempting to build an image for a Repository that is only meant to be mounted.

## Static services alongside dynamic services

Supporting dependencies (Postgres, Redis, MinIO, MailHog) stay static even in source-backed templates:

```yaml
services:
  web:                                    # dynamic
    image: ghcr.io/owner/repo:latest
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/port: 3000
      fibe.gg/visibility: external
  db:                                     # static
    image: postgres:17
    volumes:
      - pg_data:/var/lib/postgresql/data
  redis:                                  # static
    image: redis:8-alpine
```

## Common mistakes

- Putting `fibe.gg/repo_url` on a `postgres` or `redis` service because the app uses it. Only set `fibe.gg/repo_url` on services built or mounted from that Repository.
- Using an `ssh://` or `git@github.com:...` URL in `fibe.gg/repo_url`. Use `https://github.com/owner/repo` (or a configured Gitea host URL).
- Setting `fibe.gg/source_mount` without `fibe.gg/repo_url` (rejected by validation).
- Omitting both `working_dir` and `fibe.gg/source_mount` when the container image stores dependencies under `/app`: Fibe's `/app` fallback mount can hide those files. Set an explicit `working_dir` or `fibe.gg/source_mount`.

## Related skills

[reference-fibe-labels](reference-fibe-labels.md), [recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-source-mount](recipe-source-mount.md), [recipe-build-args-and-target](recipe-build-args-and-target.md), [playbook-rails-app](playbook-rails-app.md), [playbook-nodejs-dev](playbook-nodejs-dev.md).
