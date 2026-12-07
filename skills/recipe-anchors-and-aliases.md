---
name: recipe-anchors-and-aliases
description: Use YAML anchors (`&name`) and aliases (`*name`) to share `depends_on`, `environment`, `build`, healthcheck, or label blocks across multiple Fibe services without copy-paste.
---

# Recipe: YAML anchors and aliases for DRY templates

Large templates often repeat identical `environment:`, `depends_on:`, `build:`, or `labels:` blocks across services. Fibe supports standard YAML anchors and aliases so you can define shared blocks once and reuse them cleanly.

## Syntax recap

- `&name`: declares an anchor on a YAML node.
- `*name`: references (aliases) that anchor.
- `<<: *name`: merges keys from an anchored mapping into the current mapping so you can add or override fields.

## Top-level `x-*` extension keys

Compose ignores top-level `x-*` keys, making them the cleanest home for shared anchors:

```yaml
x-app-environment: &app-environment
  RAILS_ENV: ${RAILS_ENV:-production}
  RAILS_MASTER_KEY: ${RAILS_MASTER_KEY}
  APP_DB_PASS: ${APP_DB_PASS:-password}
  APP_DB_HOST: pgbouncer
  REDIS_URL: redis://redis:6379/1

x-rails-deps: &rails-deps
  setup:
    condition: service_completed_successfully
  pgbouncer:
    condition: service_started

services:
  web:
    build: .
    depends_on: *rails-deps
    environment: *app-environment

  jobs:
    build: .
    depends_on: *rails-deps
    environment: *app-environment
```

## Extending or overriding with `<<:`

Use the merge key `<<:` to inherit an anchor and override specific keys:

```yaml
x-base-env: &base-env
  RAILS_ENV: production
  APP_NAME: my-app

services:
  web:
    environment:
      <<: *base-env
      LOG_LEVEL: info               # added key
  jobs:
    environment:
      <<: *base-env
      RAILS_ENV: development        # overridden key
```

## Anchoring a shared service template

```yaml
x-notify-environment: &notify-environment
  WEBHOOK_URL: ${WEBHOOK_URL:-}

x-notify-start-dependency: &notify-start-dependency
  notify-start:
    condition: service_completed_successfully

x-notify-service: &notify-service
  image: node:24-slim
  environment: *notify-environment
  restart: 'no'
  command:
    - /bin/sh
    - -ec
    - |
      # send deployment webhook notification

services:
  notify-start:
    <<: *notify-service
    environment:
      <<: *notify-environment
      DEPLOY_STAGE: starting
```

This keeps near-identical helper services concise when only one or two fields differ.

## Anchoring `depends_on`

```yaml
x-notify-start-dependency: &notify-start-dependency
  notify-start:
    condition: service_completed_successfully

x-setup-dependencies: &setup-dependencies
  <<: *notify-start-dependency
  postgres:
    condition: service_healthy
  pgbouncer:
    condition: service_started
  redis:
    condition: service_healthy

services:
  setup:
    depends_on: *setup-dependencies
  jobs:
    depends_on:
      <<: *setup-dependencies
      setup:
        condition: service_completed_successfully
```

## Anchors and inline `$$var__` fragments

Because `$$var__NAME` runs as text substitution before YAML anchor expansion, inline string fragments inside an anchored block propagate to every service that references the anchor:

```yaml
x-app-environment: &app-environment
  APP_BANNER: "Serving $$var__APP_NAME"
  DATABASE_URL: postgres://postgres:$$var__DB_PASSWORD@db:5432/app

services:
  web:
    environment: *app-environment
  worker:
    environment: *app-environment
```

Use inline `$$var__NAME` only for fragments inside larger strings; whole-node `$$var__NAME` triggers a validation warning.

## Anchors and `path:` bindings

`path:` and `paths:` bindings run on the parsed YAML structure **after** aliases expand, so each service owns its own independent node. Writing to `services.web.environment.APP_NAME` does not update `services.worker.environment.APP_NAME`.

List every target service in `paths:` when binding whole nodes:

```yaml
x-fibe.gg:
  variables:
    APP_NAME:
      name: "App name"
      paths:
        - services.web.environment.APP_NAME
        - services.worker.environment.APP_NAME
```

## Anchoring `labels:`

```yaml
x-fibe-app-labels: &fibe-app-labels
  fibe.gg/repo_url: https://github.com/owner/repo
  fibe.gg/branch: main
  fibe.gg/dockerfile: Dockerfile

services:
  web:
    labels:
      <<: *fibe-app-labels
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
  jobs:
    labels:
      <<: *fibe-app-labels
      fibe.gg/start_command: bin/jobs

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: Subdomain
      default: app
      path: services.web.labels.fibe.gg/subdomain
```

This works well when multiple services build from the same Repository but run different commands or expose different routes.

## Limits

- Anchors and aliases are expanded by the YAML parser before Fibe validation runs.
- Schema and label validation inspect the expanded document, so an invalid key inside an anchor fails on each service that includes it.
- Some external YAML formatters flatten aliases on save—check diffs if you run third-party formatters.

## Pitfalls

- **Using an alias before its anchor**: YAML requires `&anchor` to appear earlier in the file than `*anchor`. Define `x-*` blocks at the top.
- **Putting anchors inside `x-fibe.gg.variables`**: variable definitions are a flat mapping; anchors there add indirection without much payoff.
- **Circular references**: YAML aliases cannot form cycles (`<<: *foo` inside `&foo` is invalid).
- **Over-anchoring tiny files**: for two short services, writing keys directly is often clearer than introducing anchors.

## Related skills

[recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-inline-variables](recipe-inline-variables.md), [playbook-multi-service](playbook-multi-service.md), [playbook-rails-app](playbook-rails-app.md).
