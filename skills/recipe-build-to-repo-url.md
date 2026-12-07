---
name: recipe-build-to-repo-url
description: Use to convert a Compose `build:` block into Fibe dynamic-service labels (`fibe.gg/repo_url`, `fibe.gg/dockerfile`, `fibe.gg/branch`) so Fibe clones, builds, and deploys the service.
---

# Recipe: `build:` to `fibe.gg/repo_url`

When a Compose service defines `build:`, Fibe clones the Repository and builds the image on the Host. Move build metadata into `fibe.gg/*` labels so Fibe knows where to fetch and build the source.

## Mapping

| Compose `build:` field | Fibe label or behavior |
|---|---|
| `build:` present | Add `fibe.gg/repo_url: <repo>` (required; validation rejects `build:` without it) |
| `build: .` or `context: .` | Runtime build context becomes the cloned Repository root |
| `context: subdir/` | Build context stays the Repository root; set `fibe.gg/dockerfile: subdir/Dockerfile` and keep `COPY` paths relative to the Repository root |
| `dockerfile: Dockerfile.dev` | `fibe.gg/dockerfile: Dockerfile.dev` |
| `target: production` | `fibe.gg/build_target: production` |
| `args: { KEY: value, K2: v2 }` | `fibe.gg/build_args: "KEY=value,K2=v2"` (comma-separated string) |

You can keep the `build:` block when the same template also needs to run locally with `docker compose up`. On Fibe, the runtime points the build context at the cloned Repository and applies the Fibe labels for Dockerfile path, target stage, and build args.

Remove `build:` only when the template is Fibe-only or when a service is source-only and should not trigger a Dockerfile build. Do not replace a buildable app service with a placeholder `image:` just to shorten the file.

## Step-by-step

1. **Identify the Repository URL**: use an HTTPS GitHub URL (`https://github.com/owner/repo`) or a URL matching one of the installation's configured Gitea hosts. `ssh://`, SCP-style `git@host:owner/repo.git`, and plain `http://github.com/...` URLs are rejected.
2. **Add `fibe.gg/repo_url`** with that URL. To let users choose the Repository in the Spec form, keep a valid literal default and bind a `REPO_URL` variable with `path: services.<name>.labels.fibe.gg/repo_url`.
3. **Set `fibe.gg/dockerfile`** if the Dockerfile is not `./Dockerfile`.
4. **Set `fibe.gg/branch`** if you do not want the Repository's default branch.
5. **Move `build.target`** to `fibe.gg/build_target` for multi-stage builds.
6. **Move `build.args`** to comma-separated `fibe.gg/build_args: "K=v,..."`.
7. **Keep `build:`** when local `docker compose up` compatibility matters (pointing to a valid local context).
8. **Remove `build:`** only for Fibe-only templates or source-only services.
9. **Use `image:` without `build:`** only when the service should run a stock runtime image with source mounted into `working_dir` (or `fibe.gg/source_mount`) rather than building a Dockerfile.

## Before and after

### Simple `build:` to labels

```yaml
# BEFORE
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      RAILS_ENV: development

# AFTER (local + Fibe compatible)
services:
  web:
    build: .
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/production: "false"
      fibe.gg/start_command: bundle exec puma -b tcp://0.0.0.0:3000
    environment:
      RAILS_ENV: development
```

### Multi-stage build with args

```yaml
# BEFORE
services:
  api:
    build:
      context: .
      dockerfile: deploy/Dockerfile
      target: production
      args:
        NODE_VERSION: "20"
        BUILD_ENV: production

# AFTER
services:
  api:
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: deploy/Dockerfile
      fibe.gg/build_target: production
      fibe.gg/build_args: "NODE_VERSION=20,BUILD_ENV=production"
      fibe.gg/port: 8080
      fibe.gg/visibility: external
      fibe.gg/production: "true"
```

### Launch-time configurable Repository and branch

```yaml
services:
  web:
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/port: 3000
      fibe.gg/visibility: external

x-fibe.gg:
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      default: "https://github.com/owner/repo"
      path: services.web.labels.fibe.gg/repo_url
    BRANCH:
      name: "Branch"
      required: true
      default: "main"
      path: services.web.labels.fibe.gg/branch
```

## Monorepo and subdirectory builds

`fibe.gg/dockerfile` can point into a subdirectory (such as `apps/web/Dockerfile`), while the build context remains the cloned Repository root. Make sure `COPY` instructions in that Dockerfile are written relative to the Repository root.

## `image:` on dynamic services

Compose allows both `image:` and `build:`. On Fibe:

- In development mode (`fibe.gg/production: "false"`) without `build:`, `image:` provides the container runtime while source is mounted at `fibe.gg/source_mount`, `working_dir`, or `/app`. Pin a concrete runtime tag such as `node:24-slim`, `python:3.12`, `ruby:3.3`, `golang:1.23`, or `alpine:3.21`.
- In production mode (`fibe.gg/production: "true"`), Fibe builds a fresh image from the Dockerfile and replaces the service's image.

## Source-only helper services

If a service exists only to check out a Repository without building a Dockerfile, use `image:` and omit `build:`:

```yaml
services:
  dependency-source:
    image: alpine:3.21
    command: ["sh", "-c", "true"]
    working_dir: /source/dependency
    labels:
      fibe.gg/repo_url: https://github.com/owner/dependency
      fibe.gg/production: "false"
```

`fibe.gg/repo_url` makes the service dynamic. Adding `build:` would switch it into an image-build workflow instead of a plain source mount.

## Pitfalls

- **Omitting `fibe.gg/repo_url` on a `build:` service**: validation fails with `Service '<name>' has a build directive but lacks a fibe.gg/repo_url label`.
- **Using SSH or plain HTTP GitHub URLs**: `ssh://...`, SCP-style `git@github.com:owner/repo.git`, and `http://github.com/...` all fail validation. Use `https://github.com/...` or a configured Gitea host URL.
- **Pointing `fibe.gg/dockerfile` outside the Repository**: paths are resolved relative to the cloned Repository root.
- **Expecting local directory builds**: Fibe runs on the Host from a remote Git URL, not from a local workstation directory.

## Related skills

[recipe-build-args-and-target](recipe-build-args-and-target.md), [recipe-source-mount](recipe-source-mount.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [decide-static-vs-dynamic](decide-static-vs-dynamic.md), [playbook-rails-app](playbook-rails-app.md), [playbook-nodejs-dev](playbook-nodejs-dev.md), [reference-fibe-labels](reference-fibe-labels.md).
