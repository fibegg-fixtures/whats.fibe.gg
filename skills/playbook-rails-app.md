---
name: playbook-rails-app
description: Use to convert a Ruby on Rails docker-compose (web, Postgres, Redis, background jobs, and optional WebSocket service) into a Fibe template.
---

# Playbook: Ruby on Rails

Use this playbook to convert a Ruby on Rails stack into a Fibe template with source-backed services, one-shot database setup, Postgres, Redis, background workers, optional WebSocket routing, launch variables, and zero-downtime rollouts.

## Typical Rails Compose shape

```yaml
services:
  web:
    build: .
    ports: ["3000:3000"]
    environment:
      RAILS_ENV: production
      DATABASE_URL: postgres://postgres:secret@db:5432/myapp
      REDIS_URL: redis://redis:6379/0
      RAILS_MASTER_KEY: <from .env>
    depends_on:
      - db
      - redis
  jobs:
    build: .
    command: bundle exec sidekiq
    environment:
      RAILS_ENV: production
      DATABASE_URL: postgres://postgres:secret@db:5432/myapp
      REDIS_URL: redis://redis:6379/0
    depends_on:
      - db
      - redis
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: myapp
    volumes:
      - pg_data:/var/lib/postgresql/data
  redis:
    image: redis:8-alpine
    volumes:
      - redis_data:/data

volumes:
  pg_data:
  redis_data:
```

## Conversion targets

| Concern | Approach |
|---|---|
| Rails app source | Dynamic via `fibe.gg/repo_url` + Dockerfile build |
| Migrations | One-shot `setup` service that runs `bin/setup` / `bin/rails db:prepare` and exits |
| Web | Public route via `fibe.gg/port: 3000` + `fibe.gg/visibility: external`, optionally zero-downtime with `/up` |
| Jobs | No `fibe.gg/port`; `fibe.gg/start_command: bundle exec sidekiq` (or `bin/jobs`) |
| Postgres | Static `postgres:17.5` with a named volume and generated password |
| Redis | Static `redis:8-alpine` with a named volume |
| WebSocket (AnyCable / ActionCable) | Optional separate `ws` service sharing the subdomain with `fibe.gg/path_rule` |
| Shared env (`RAILS_ENV`, `RAILS_MASTER_KEY`, `DB_PASSWORD`) | Top-level variables bound across services via `paths:` |

## Output (full Rails template)

```yaml
x-rails-deps: &rails-deps
  postgres:
    condition: service_healthy
  redis:
    condition: service_healthy
  setup:
    condition: service_completed_successfully

x-rails-env: &rails-env
  RAILS_ENV: ${RAILS_ENV:-production}
  RAILS_MASTER_KEY: ${RAILS_MASTER_KEY}
  DATABASE_URL: "postgres://postgres:$$var__DB_PASSWORD@postgres:5432/$$var__APP_DB"
  REDIS_URL: redis://redis:6379/0
  RAILS_LOG_TO_STDOUT: "1"
  RAILS_SERVE_STATIC_FILES: "1"

services:
  postgres:
    image: postgres:17.5
    shm_size: 1gb
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${APP_DB:-app}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s
    restart: unless-stopped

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
    depends_on:
      postgres:
        condition: service_healthy
    command:
      - /bin/sh
      - -lc
      - |
        bin/setup --skip-server
        bin/rails db:prepare
        bin/rails assets:precompile
    environment: *rails-env
    restart: "no"
    working_dir: "/rails"
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo   # overwritten by REPO_URL
      fibe.gg/branch: main                              # overwritten by BRANCH
      fibe.gg/dockerfile: Dockerfile

  web:
    build: .
    depends_on: *rails-deps
    deploy:
      replicas: ${WEB_REPLICAS:-2}
    environment: *rails-env
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/up"]
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 120s
    working_dir: "/rails"
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo   # overwritten by REPO_URL
      fibe.gg/branch: main                              # overwritten by BRANCH
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/start_command: bundle exec puma -b tcp://0.0.0.0:3000
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app                            # overwritten by SUBDOMAIN
      fibe.gg/production: "true"
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /up
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "12"
      fibe.gg/healthcheck_start_period: 120s

  jobs:
    build: .
    depends_on: *rails-deps
    deploy:
      replicas: ${JOBS_REPLICAS:-2}
    environment: *rails-env
    command: bundle exec sidekiq
    restart: unless-stopped
    working_dir: "/rails"
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo   # overwritten by REPO_URL
      fibe.gg/branch: main                              # overwritten by BRANCH
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/start_command: bundle exec sidekiq
      fibe.gg/production: "true"

volumes:
  pg_data:
  redis_data:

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
      validation: "/^[a-z]+$/"
      paths:
        - services.setup.environment.RAILS_ENV
        - services.web.environment.RAILS_ENV
        - services.jobs.environment.RAILS_ENV
    RAILS_MASTER_KEY:
      name: "Rails master key"
      required: true
      secret: true
      sensitive: true
      paths:
        - services.setup.environment.RAILS_MASTER_KEY
        - services.web.environment.RAILS_MASTER_KEY
        - services.jobs.environment.RAILS_MASTER_KEY
    DB_PASSWORD:
      name: "Postgres password"
      required: true
      random: true
      secret: true
      sensitive: true
      path: services.postgres.environment.POSTGRES_PASSWORD
    APP_DB:
      name: "Postgres database name"
      required: true
      default: "app"
      path: services.postgres.environment.POSTGRES_DB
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
    description: "Ruby on Rails web stack with Postgres, Redis, and Sidekiq workers"
    category: "Web"
    source_defaults: true
```

The `environment:` entries keep Compose-style `${VAR:-default}` syntax so the same file works locally with `docker compose up`. On Fibe, launch variables do not feed Compose interpolation—Fibe applies them through `path:`/`paths:` bindings (and inline `$$var__` fragments such as `DATABASE_URL`). Because `${VAR}` is rejected inside `fibe.gg/*` labels, those labels hold valid literal defaults that `path:`/`paths:` bindings overwrite at compile time.

## Adding AnyCable / ActionCable WebSockets

To split WebSocket traffic into a dedicated AnyCable or ActionCable service, share the same subdomain as `web` and route WebSocket paths with `fibe.gg/path_rule`. Add these services inside the `services:` block of the template above (reusing the `x-rails-deps` and `x-rails-env` anchors):

```yaml
services:
  web-for-anycable:                 # private Rails replicas for RPC
    build: .
    depends_on: *rails-deps
    environment: *rails-env
    working_dir: "/rails"
    deploy:
      replicas: 2
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/up"]
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 120s
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/start_command: bundle exec puma -b tcp://0.0.0.0:3000
      # no fibe.gg/port — private to AnyCable

  ws:                                # anycable-go front end
    image: anycable/anycable-go:1.6
    environment:
      ANYCABLE_HOST: 0.0.0.0
      ANYCABLE_PORT: 8081
      ANYCABLE_RPC_HOST: http://web-for-anycable:3000/_anycable
      ANYCABLE_BROADCAST_ADAPTER: redis
      REDIS_URL: redis://redis:6379/0
    depends_on:
      redis:
        condition: service_healthy
      web-for-anycable:
        condition: service_healthy
    labels:
      fibe.gg/port: 8081
      fibe.gg/visibility: external
      fibe.gg/subdomain: app                     # same subdomain as web; add to SUBDOMAIN.paths
      fibe.gg/path_rule: Path(`/cable`) || Path(`/health`)
```

Traefik routes `/cable` and `/health` to `ws` and all other requests on the subdomain to `web`.

## Why `setup` is one-shot

Rails apps need migrations and asset compilation to finish before web replicas accept traffic. The `setup` service:

- Runs `bin/setup --skip-server`.
- Runs `bin/rails db:prepare` (creates or migrates the database).
- Runs `bin/rails assets:precompile`.
- Exits `0`.

`web` and `jobs` wait for `setup` with `condition: service_completed_successfully`. Because `setup` runs again on subsequent deploys, keep its commands idempotent.

## Pitfalls

- **Hardcoding `RAILS_MASTER_KEY`**: always supply it through a Spec variable (or Secret Vault in Enterprise) rather than committing it into the template.
- **Production mode and working directories**: when `fibe.gg/production: "true"` is set, Fibe builds the image and does not add a source bind mount. Make sure `working_dir` (or `WORKDIR` in the Dockerfile) matches the app path inside the built image.
- **Omitting `RAILS_LOG_TO_STDOUT: "1"`**: without it, Rails writes logs to a file inside the container instead of container stdout.
- **Enabling zero-downtime on Sidekiq**: Sidekiq is not an HTTP server. Leave `fibe.gg/zerodowntime` off for worker services.
- **Omitting `RAILS_SERVE_STATIC_FILES: "1"`**: without it, Rails returns `404` for `/assets/...` behind Traefik.

## Related skills

[recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-zero-downtime-healthcheck](recipe-zero-downtime-healthcheck.md), [recipe-anchors-and-aliases](recipe-anchors-and-aliases.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [recipe-add-path-rule](recipe-add-path-rule.md), [recipe-depends-on](recipe-depends-on.md), [decide-zero-downtime](decide-zero-downtime.md).
