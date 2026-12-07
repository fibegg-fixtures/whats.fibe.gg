---
name: recipe-depends-on
description: "Use Compose `depends_on` with `condition: service_healthy`, `service_completed_successfully`, and `service_started` to order service startup reliably in Fibe templates."
---

# Recipe: `depends_on` for startup ordering

`depends_on:` controls container startup order in Docker Compose, and Fibe passes it through unchanged. Use it to:

- Wait for a database or broker to report **healthy** before starting the application.
- Wait for a one-shot migration or setup container to **complete** before starting web and worker replicas.
- Wait for a helper service to **start** before dependent containers run.

## Three conditions

```yaml
services:
  web:
    depends_on:
      db:
        condition: service_healthy
      setup:
        condition: service_completed_successfully
      cache:
        condition: service_started
```

| Condition | Meaning |
|---|---|
| `service_started` | Compose started the container (no readiness guarantee) |
| `service_healthy` | The dependency's Compose `healthcheck:` is passing |
| `service_completed_successfully` | The dependency exited with code `0` (for one-shot setup services) |

## Long form vs short form

Compose allows `depends_on: [a, b]`, which defaults every entry to `service_started`. Prefer the long mapping form in Fibe templates so databases and caches can use `service_healthy` and setup services can use `service_completed_successfully`.

## Pairing `service_healthy` with a `healthcheck:`

`condition: service_healthy` requires a `healthcheck:` block on the dependency:

```yaml
services:
  db:
    image: postgres:17.5
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5
      start_period: 30s
  web:
    image: my-app
    depends_on:
      db:
        condition: service_healthy
```

## One-shot setup and migration pattern

Run database migrations in a dedicated container with `restart: "no"`, then let web and worker services wait for it to finish cleanly:

```yaml
services:
  setup:
    image: my-app
    command: bin/rails db:prepare
    restart: "no"
    depends_on:
      db:
        condition: service_healthy

  web:
    image: my-app
    command: bundle exec puma -b tcp://0.0.0.0:3000
    depends_on:
      setup:
        condition: service_completed_successfully
      db:
        condition: service_healthy
```

## Reusing `depends_on` with YAML anchors

When several services share the same dependency graph, define it once with a top-level anchor (see [recipe-anchors-and-aliases](recipe-anchors-and-aliases.md)):

```yaml
x-app-deps: &app-deps
  db:
    condition: service_healthy
  cache:
    condition: service_started
  setup:
    condition: service_completed_successfully

services:
  web:
    depends_on: *app-deps
  jobs:
    depends_on: *app-deps
```

## Cycles

Compose rejects circular `depends_on` graphs (`a` depends on `b` and `b` depends on `a`). Break cycles by letting services discover each other over Compose DNS with reconnect/retry logic in application code.

## Enterprise job-mode Tasks and `depends_on`

In Enterprise job-mode templates (`job_mode: true`), `depends_on` works the same way as in standard Compose—for example, a watched test container waiting for `db` (`service_healthy`) or `migrate` (`service_completed_successfully`). If multiple watched services (`fibe.gg/job_watch: "true"`) should run in parallel, do not make one depend on the other.

## `depends_on` is not a substitute for app retries

`depends_on` reduces boot-time errors on first start, but services can still restart later. Configure your database pool and message-broker clients to reconnect automatically if a dependency restarts.

## Pitfalls

- **Using `service_healthy` without a `healthcheck:`**: Compose fails to start because the dependency has no healthcheck configured.
- **Too-short `start_period` on slow boots**: give databases and migrations enough `start_period` and `retries` so they do not fail before initialization finishes.
- **Dangling service names**: removing or renaming a service without updating `depends_on` breaks Compose startup.
- **Expecting `depends_on` during `docker build`**: `depends_on` orders container startup at runtime, not image builds.

## Related skills

[recipe-anchors-and-aliases](recipe-anchors-and-aliases.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [playbook-rails-app](playbook-rails-app.md), [playbook-postgres-app](playbook-postgres-app.md).
