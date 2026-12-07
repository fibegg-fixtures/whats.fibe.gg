---
name: recipe-named-volumes
description: Use to declare Compose named volumes for persistent data (databases, uploads, caches) and understand how Fibe handles named volumes, persistent Specs, and bind mounts.
---

# Recipe: named volumes for persistence

Stateful services (Postgres, MinIO, Redis with persistence, Git data) need durable storage that survives container restarts and recreations. Use Compose **named volumes** so storage is portable across Hosts and integrates with Fibe's persistent-volume Spec option.

## Pattern

```yaml
services:
  postgres:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: placeholder
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:8-alpine
    volumes:
      - redis_data:/data

  minio:
    image: minio/minio:latest
    command: server /data
    volumes:
      - minio_data:/data

volumes:
  postgres_data:
  redis_data:
  minio_data:

x-fibe.gg:
  variables:
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      secret: true
      path: services.postgres.environment.POSTGRES_PASSWORD
```

Declare each volume under top-level `volumes:` and mount it inside each service's `volumes:` list.

When a Spec has persistent volumes enabled (`persist_volumes`), Fibe renames every top-level volume to `pv-<spec-id>-<host-id>_<volume-key>`. Because the volume name is tied to the Spec and Host rather than a single Playground, the data outlives Playground teardown and re-attaches automatically on the next Playground of that Spec on the same Host. Keep the Compose volume key stable whenever data must stay attached.

## Volume mount types on Fibe

| Form | Example | Behavior on Fibe |
|---|---|---|
| Named volume | `postgres_data:/var/lib/postgresql/data` | Recommended for stateful data; supports Spec `persist_volumes` |
| Relative bind mount | `./data:/var/lib/app/data` | Supported; Fibe creates missing relative directories under the Playground path on the Host, so they start empty rather than shipping local workstation files |
| Absolute host bind | `/srv/data:/var/lib/app/data` | Depends on Host-specific filesystem paths; avoid in portable templates |
| Anonymous volume | `/var/lib/postgresql/data` | Passed to Compose with an opaque Docker ID; not tracked by Spec `persist_volumes`—prefer a named volume |
| Source mount (Fibe-managed) | Via `working_dir` or `fibe.gg/source_mount` with `fibe.gg/repo_url` | Recommended for Repository code in development mode |

## Read-only mounts

Append `:ro` when a consumer service should only read files produced by another service:

```yaml
services:
  web:
    volumes:
      - shared_assets:/srv/assets:ro

volumes:
  shared_assets:
```

## Sharing a volume across services

Multiple services can mount the same named volume:

```yaml
services:
  setup:
    volumes:
      - storage:/rails/storage
  web:
    volumes:
      - storage:/rails/storage
  jobs:
    volumes:
      - storage:/rails/storage

volumes:
  storage:
```

Use this for uploads or generated files shared by web and worker roles.

## Volume options

Plain declarations are the most portable:

```yaml
volumes:
  pg_data:
```

When a Spec enables `persist_volumes`, Fibe preserves user-defined volume `labels`, `driver`, `driver_opts`, and `external: true` volume references while setting the managed persistent volume name (`pv-<spec-id>-<host-id>_<key>`). Keep in mind that custom drivers or `external: true` volumes require matching setup on the target Host.

## Volume backups

Fibe does not automatically back up workload volumes. If application data must survive Host loss:

- Include the Host's Docker volumes or external database/storage services in your backup plan.
- For Postgres on a named volume, schedule a `pg_dump` backup Task to object storage (Enterprise; see [playbook-cron-scheduled](playbook-cron-scheduled.md)).
- Or run a backup sidecar such as `offen/docker-volume-backup`.

## Replacing workstation bind mounts

```yaml
# LOCAL WORKSTATION COMPOSE
services:
  app:
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/var/log/app

# PORTABLE FIBE TEMPLATE
services:
  app:
    volumes:
      - app_uploads:/app/uploads
      - app_logs:/var/log/app

volumes:
  app_uploads:
  app_logs:
```

If a service needs files from a Git Repository (for example HTML in `/usr/share/nginx/html`), use `fibe.gg/repo_url` with `working_dir` or `fibe.gg/source_mount` instead of a local bind mount. For small static config files, use top-level `configs:` (see [recipe-configs-block](recipe-configs-block.md)).

## Parameterizing a container mount path

```yaml
services:
  app:
    volumes:
      - app_data:$$var__DATA_PATH

volumes:
  app_data:

x-fibe.gg:
  variables:
    DATA_PATH:
      name: "Data directory inside container"
      default: "/var/lib/app/data"
```

## Pitfalls

- **Forgetting the top-level `volumes:` entry**: every named volume referenced by a service must be declared under top-level `volumes:`.
- **Expecting relative bind mounts to carry local files**: Fibe creates missing relative directories under the Playground directory on the Host, so `./public:/usr/share/nginx/html` starts empty on a remote Host. Use `configs:`, a Repository source mount, or a pre-built image to ship files.
- **Mounting a volume over image-seeded data**: Docker copies image contents into a named volume only when the volume is first created; later image updates do not overwrite existing files in the volume.
- **Concurrent write access to database directories**: never mount a Postgres or MariaDB data volume read-write into two database containers at once. Use `:ro` for read-only consumers.

## Related skills

[recipe-source-mount](recipe-source-mount.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [recipe-configs-block](recipe-configs-block.md), [playbook-postgres-app](playbook-postgres-app.md), [playbook-wordpress](playbook-wordpress.md).
