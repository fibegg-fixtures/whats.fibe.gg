---
name: playbook-postgres-app
description: Use as a reusable pattern for web app + Postgres Compose templates — covering environment wiring, healthchecks, generated passwords, and volume layout for any framework.
---

# Playbook: generic web app + Postgres

A reusable skeleton for any HTTP service backed by Postgres. Combine this with [playbook-python-app](playbook-python-app.md), [playbook-nodejs-dev](playbook-nodejs-dev.md), or [playbook-rails-app](playbook-rails-app.md), or adapt it directly for a custom image.

## Skeleton

```yaml
services:
  app:
    image: <YOUR_APP_IMAGE>          # or build from source via fibe.gg/repo_url
    environment:
      DATABASE_URL: "postgres://app:$$var__DB_PASS@db:5432/app"
      <APP_ENVS_HERE>: ...
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    labels:
      fibe.gg/port: <APP_PORT>
      fibe.gg/visibility: external
      fibe.gg/subdomain: app

  db:
    image: postgres:17.5
    shm_size: 256mb
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: placeholder
      POSTGRES_DB: app
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s
    restart: unless-stopped

volumes:
  pg_data:

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "app"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.app.labels.fibe.gg/subdomain
    DB_PASS:
      name: "Database password"
      required: true
      random: true
      secret: true
      sensitive: true
      path: services.db.environment.POSTGRES_PASSWORD
  metadata:
    description: "Web app with a PostgreSQL service"
    category: "Web"
```

## Important details

### `pg_isready` healthcheck

The healthcheck runs `pg_isready -U app -d app`—adjust the user and database names to match your template. Without a healthcheck on `db`, `depends_on: { condition: service_healthy }` cannot wait for Postgres to accept connections.

### Single shared password

```yaml
DB_PASS:
  name: "Database password"
  required: true
  random: true
  path: services.db.environment.POSTGRES_PASSWORD
```

The `path:` binding writes the generated value to `services.db.environment.POSTGRES_PASSWORD`, and the app embeds the same value inline via `$$var__DB_PASS` inside `DATABASE_URL`. Both resolve to the exact same password in one compile pass.

### `shm_size: 256mb`

Postgres uses shared memory for sorts, hash joins, and parallel queries. Docker's default 64 MB `/dev/shm` can trigger `could not resize shared memory segment` errors under load. Increase `shm_size` to `256mb` or `1gb` for heavier workloads.

### `restart: unless-stopped`

Both services restart after crashes while staying stopped when explicitly shut down. This is the right default for long-running Playgrounds (Enterprise job-mode Tasks enforce `restart: "no"`).

## Adding pgbouncer

For multi-replica apps, place pgbouncer in front of Postgres to pool database connections:

```yaml
services:
  pgbouncer:
    image: edoburu/pgbouncer:latest
    environment:
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: app
      DB_PASSWORD: placeholder
      POOL_MODE: transaction
      ADMIN_USERS: app
      AUTH_TYPE: scram-sha-256
      IGNORE_STARTUP_PARAMETERS: extra_float_digits
    depends_on:
      db:
        condition: service_healthy

  app:
    environment:
      DATABASE_URL: "postgres://app:$$var__DB_PASS@pgbouncer:5432/app"
    depends_on:
      db:
        condition: service_healthy
      pgbouncer:
        condition: service_started

x-fibe.gg:
  variables:
    DB_PASS:
      name: "Database password"
      required: true
      random: true
      paths:
        - services.db.environment.POSTGRES_PASSWORD
        - services.pgbouncer.environment.DB_PASSWORD
```

The app connects to `pgbouncer:5432`, pgbouncer connects to `db:5432`, and all three share the same generated password.

## With a migration or setup service

```yaml
services:
  setup:
    image: <YOUR_APP_IMAGE>
    command: <MIGRATION_COMMAND>      # e.g. bin/rails db:prepare or alembic upgrade head
    depends_on:
      db:
        condition: service_healthy
    environment:
      DATABASE_URL: "postgres://app:$$var__DB_PASS@db:5432/app"
    restart: "no"

  app:
    depends_on:
      db:
        condition: service_healthy
      setup:
        condition: service_completed_successfully
```

See [recipe-depends-on](recipe-depends-on.md).

## Tuning Postgres with `configs:`

```yaml
services:
  db:
    command: postgres -c config_file=/etc/postgresql/postgresql.conf
    configs:
      - source: pg_conf
        target: /etc/postgresql/postgresql.conf

configs:
  pg_conf:
    content: |
      listen_addresses = '*'
      shared_buffers = 256MB
      effective_cache_size = 1GB
      work_mem = 10MB
      max_connections = 100
```

Raise buffer and connection limits only when the workload needs them.

## Pitfalls

- **Omitting `POSTGRES_DB`**: Postgres creates only a database matching `POSTGRES_USER`, so the app fails to connect if it expects a different database name.
- **Changing init variables on an existing volume**: the official Postgres image runs initialization only on an empty data directory; `POSTGRES_DB` and `POSTGRES_PASSWORD` are ignored once the volume is initialized.
- **Using `postgres:latest`**: major Postgres upgrades require data migration. Pin a tested version such as `postgres:17.5`.
- **Exhausting `max_connections`**: background workers multiply open connections quickly (for example, 25 threads × 4 replicas = 100 connections). Add pgbouncer or raise `max_connections`.
- **Mismatched password variable names**: Postgres reads `POSTGRES_PASSWORD`, MariaDB reads `MARIADB_PASSWORD`, and apps typically read `DATABASE_URL` or `DB_PASS`. Map each binding explicitly.
- **Omitting `healthcheck:` on `db`**: `depends_on: { condition: service_healthy }` requires a healthcheck on the target service.

## Related skills

[recipe-named-volumes](recipe-named-volumes.md), [recipe-depends-on](recipe-depends-on.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [recipe-configs-block](recipe-configs-block.md), [playbook-rails-app](playbook-rails-app.md), [playbook-python-app](playbook-python-app.md), [playbook-wikijs](playbook-wikijs.md).
