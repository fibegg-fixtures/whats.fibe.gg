---
name: playbook-multi-service
description: Use when a Docker Compose file has five or more services that share YAML anchors, environment blocks, dependencies, or variable paths.
---

# Playbook: multi-service stack template

When a Compose file has many services with overlapping configuration (`environment`, `depends_on`, `labels`), use YAML anchors to keep the template readable and avoid repeating identical blocks across services.

## When to apply

Use YAML anchors when:

- Three or more services share an `environment` block (for example `setup`, `web`, and `jobs` using the same database and Redis variables).
- Three or more services share `depends_on` (for example waiting on the same database and Redis healthchecks).
- Three or more services share `fibe.gg/repo_url`, `fibe.gg/branch`, and `fibe.gg/dockerfile` labels because they build from the same Repository.

For two services, anchors are optional. For five or more services, they prevent copy-paste drift.

## Skeleton with anchors

```yaml
# ============================================================
# Anchors — top-level x-* keys are ignored by Compose
# ============================================================

x-app-env: &app-env
  RAILS_ENV: production
  DATABASE_URL: "postgres://app:$$var__DB_PASS@pgbouncer:5432/$$var__DB_NAME"
  REDIS_URL: redis://redis:6379/0
  RAILS_LOG_TO_STDOUT: "1"
  RAILS_SERVE_STATIC_FILES: "1"

x-app-deps: &app-deps
  postgres:
    condition: service_healthy
  pgbouncer:
    condition: service_started
  redis:
    condition: service_healthy

x-app-build-labels: &app-build-labels
  fibe.gg/repo_url: https://github.com/owner/repo
  fibe.gg/branch: main
  fibe.gg/dockerfile: Dockerfile
  fibe.gg/env_file: env.example

# ============================================================
# Services
# ============================================================

services:
  postgres:
    image: postgres:17.5
    shm_size: 1gb
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: placeholder
      POSTGRES_DB: app
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s
    restart: unless-stopped

  pgbouncer:
    image: edoburu/pgbouncer:latest
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: postgres
      DB_PASSWORD: placeholder
      POOL_MODE: transaction
      AUTH_TYPE: scram-sha-256
    depends_on:
      postgres:
        condition: service_healthy

  redis:
    image: redis:8-alpine
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5
      start_period: 10s
    restart: unless-stopped

  setup:
    build: .
    depends_on: *app-deps
    environment: *app-env
    command:
      - /bin/sh
      - -lc
      - |
        bin/setup --skip-server
        bin/rails db:prepare
        bin/rails assets:precompile
    restart: "no"
    labels:
      <<: *app-build-labels

  web:
    build: .
    depends_on:
      <<: *app-deps
      setup:
        condition: service_completed_successfully
    deploy:
      replicas: 2   # overwritten by the WEB_REPLICAS path binding
    environment: *app-env
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/up"]
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 120s
    labels:
      <<: *app-build-labels
      fibe.gg/start_command: bundle exec puma -b tcp://0.0.0.0:3000
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/production: "true"
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /up
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "12"
      fibe.gg/healthcheck_start_period: 120s

  jobs:
    build: .
    depends_on:
      <<: *app-deps
      setup:
        condition: service_completed_successfully
    deploy:
      replicas: 2   # overwritten by the JOBS_REPLICAS path binding
    environment: *app-env
    command: bundle exec sidekiq
    restart: unless-stopped
    labels:
      <<: *app-build-labels
      fibe.gg/start_command: bundle exec sidekiq
      fibe.gg/production: "true"

volumes:
  pg_data:
  redis_data:

# ============================================================
# Fibe variables — single source of truth
# ============================================================

x-fibe.gg:
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      default: "https://github.com/owner/repo"
      paths:
        - services.setup.labels.fibe.gg/repo_url
        - services.web.labels.fibe.gg/repo_url
        - services.jobs.labels.fibe.gg/repo_url
    BRANCH:
      name: "Branch"
      required: true
      default: "main"
      paths:
        - services.setup.labels.fibe.gg/branch
        - services.web.labels.fibe.gg/branch
        - services.jobs.labels.fibe.gg/branch
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "app"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.web.labels.fibe.gg/subdomain
    RAILS_ENV:
      name: "Rails environment"
      required: true
      default: "production"
      paths:
        - services.setup.environment.RAILS_ENV
        - services.web.environment.RAILS_ENV
        - services.jobs.environment.RAILS_ENV
    DB_NAME:
      name: "Database name"
      required: true
      default: "app"
      path: services.postgres.environment.POSTGRES_DB
    DB_PASS:
      name: "Database password"
      required: true
      random: true
      secret: true
      sensitive: true
      paths:
        - services.postgres.environment.POSTGRES_PASSWORD
        - services.pgbouncer.environment.DB_PASSWORD
    WEB_REPLICAS:
      name: "Web replicas"
      required: true
      default: "2"
      validation: "/^[1-9][0-9]*$/"
      path: services.web.deploy.replicas
    JOBS_REPLICAS:
      name: "Worker replicas"
      required: true
      default: "2"
      validation: "/^[1-9][0-9]*$/"
      path: services.jobs.deploy.replicas
  metadata:
    description: "Multi-service Rails stack with Postgres, pgbouncer, Redis, and Sidekiq"
    category: "Web"
    source_defaults: true
```

## Pattern breakdown

### `x-app-env` anchor

Defined once and referenced by `setup`, `web`, and `jobs` (and easy to reuse on additional services such as `worker` or `console`). Every service receives the same environment block, and updates happen in one place.

### `x-app-deps` anchor

Holds the shared dependencies that every application service waits on. Extend it with service-specific entries using `<<: *app-deps` (for example, adding `setup` for `web` and `jobs`).

### `x-app-build-labels` anchor

Holds the Fibe labels shared by every service built from the same Repository. Extend it per service with `<<: *app-build-labels` plus service-specific labels such as `fibe.gg/port` or `fibe.gg/start_command`.

### Path-bound values and inline fragments

The skeleton uses literal YAML values plus `path:`/`paths:` bindings for whole-node replacements. Inline `$$var__NAME` appears only inside the `DATABASE_URL` string fragment, where binding the whole URL would duplicate a derived string across services.

Launch variables do not feed Compose-style `${VAR}` interpolation. Compose receives only its startup environment, so `${VAR:-default}` deploys as the literal default or an empty value unless a `path:`/`paths:` binding overwrites that node during Fibe compilation. Inside `fibe.gg/*` labels, keep valid literal values and overwrite them with `path:`/`paths:` bindings (using `$$var__NAME` only as a fragment inside a larger string); `${VAR}` is rejected inside labels, and whole-node `$$var__NAME` triggers a validation warning.

## Variable strategy for multi-service templates

Choose between three patterns for each variable:

1. **Single `path:`**: one whole YAML node (`path: services.db.environment.POSTGRES_PASSWORD`).
2. **Multiple `paths:`**: the same whole value written to several nodes (`paths: [a, b, c]`).
3. **Inline `$$var__NAME` fragments**: a variable embedded inside a larger string such as `DATABASE_URL`.

When an anchored block contains an inline fragment like `DATABASE_URL`, expanding the anchor puts `$$var__NAME` into every service that uses the anchor, so one substitution updates them all. For whole nodes—especially typed values like `deploy.replicas`—use `path:` or `paths:` for type-safe writes.

## Pitfalls

- **Using an alias before its anchor**: YAML requires `&anchor` to appear before `*anchor`. Place shared `x-*` anchors at the top of the file.
- **Misusing `<<: *anchor`**: `depends_on: *anchor` replaces the entire mapping; `<<: *anchor` only works as a key inside a mapping when adding extra keys alongside it.
- **Listing explicit `paths:` after anchor expansion**: `paths:` always names concrete service paths (`services.web.environment.RAILS_ENV`, not `x-app-env.RAILS_ENV`). Because YAML aliases expand before path writes run, each service gets its own resolved node.
- **Over-anchoring service-specific keys**: put only truly shared keys inside an anchor so defaults do not leak into services that should differ.

## Related skills

[recipe-anchors-and-aliases](recipe-anchors-and-aliases.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [playbook-rails-app](playbook-rails-app.md), [recipe-depends-on](recipe-depends-on.md), [reference-template-variables](reference-template-variables.md).
