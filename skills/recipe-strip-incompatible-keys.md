---
name: recipe-strip-incompatible-keys
description: Use to identify which Compose keys to remove or rewrite when converting to a Fibe template — `ports`, `container_name`, `hostname`, host bind mounts, and directives that conflict with Fibe routing or scaling.
---

# Recipe: strip Compose keys Fibe owns or rewrites

Fibe manages HTTP routing, Host port allocation, container names for scalable services, and service hostnames. Some Compose keys cause hard validation errors, some trigger warnings, and some are stripped during compilation. Removing unneeded host-specific directives keeps templates portable across Hosts.

## Hard errors

These cause validation failures and must be removed or rewritten:

| Compose key | Status | Why |
|---|---|---|
| `ports:` binding Host port `80` or `443` (or a range covering either) when `x-fibe.gg.metadata.preserve_ports: true` | Hard error | Reserved for Traefik routing |
| `ports:` on a `fibe.gg/zerodowntime: "true"` service when `preserve_ports: true` | Hard error | Pinned Host ports conflict with rolling container replacement |
| `container_name:` on a `fibe.gg/zerodowntime: "true"` service | Hard error | Container names must be unique across replicas |

### Route with `fibe.gg/port`, not raw `ports:`

Use `fibe.gg/port` and `fibe.gg/visibility` for user-facing HTTP services. Raw Compose `ports:` are stripped automatically with a warning unless `x-fibe.gg.metadata.preserve_ports: true` is set. Remove `ports:` for clean publishable templates, or leave them only when local `docker compose up` parity is required. See [recipe-ports-to-expose](recipe-ports-to-expose.md).

### Remove `container_name:`

Hardcoding `container_name:` prevents scaling (`deploy.replicas > 1`) and breaks zero-downtime rollouts. Remove it.

### Remove `hostname:`

Fibe strips `hostname:` lines during template compilation. Remove `hostname:` and address peer services by their Compose service name instead.

## Keys that pass through unchanged

Standard Compose directives that work as expected:

- `image:`
- `environment:`
- `env_file:` (runtime Compose file loading; distinct from `fibe.gg/env_file`)
- `volumes:` (named volumes, plus relative bind mounts created under the Playground directory; see [recipe-named-volumes](recipe-named-volumes.md) and [recipe-source-mount](recipe-source-mount.md))
- `depends_on:`
- `healthcheck:` (Compose healthchecks for `depends_on: condition: service_healthy`)
- `restart:`
- `command:`, `entrypoint:`
- `working_dir:`
- `networks:`
- `deploy:` (`replicas`, `resources.limits.cpus`, `memory`, and related keys)
- `configs:`, `secrets:` (check Docker support on the target Host)
- `shm_size:`, `tmpfs:`
- `labels:` (`fibe.gg/*` labels plus any custom labels)

## Keys that need adjustment

### `build:`

Whenever a service declares `build:`, add `fibe.gg/repo_url`. Fibe replaces the runtime build context with the cloned Repository and applies `fibe.gg/dockerfile`, `fibe.gg/build_target`, and `fibe.gg/build_args`. Keep `build:` only if you also run the file locally with `docker compose up`:

```yaml
# BEFORE
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile.prod
      target: prod
      args:
        NODE_VERSION: "20"

# AFTER (option A: keep build for local Compose parity)
services:
  web:
    build: .
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile.prod
      fibe.gg/build_target: prod
      fibe.gg/build_args: "NODE_VERSION=20"

# AFTER (option B: Fibe-only)
services:
  web:
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile.prod
      fibe.gg/build_target: prod
      fibe.gg/build_args: "NODE_VERSION=20"
```

See [recipe-build-to-repo-url](recipe-build-to-repo-url.md).

### Local host bind mounts (`./local:/in/container`)

```yaml
# Local workstation pattern
volumes:
  - ./logs:/app/logs
  - ./uploads:/app/uploads
```

Although Fibe supports relative bind mounts by creating missing directories under the Playground path, they start empty on a remote Host and do not participate in Spec-level `persist_volumes`. Absolute host paths also depend on the Host's local filesystem. Replace persistent data mounts with named volumes:

```yaml
services:
  web:
    volumes:
      - app_logs:/app/logs
      - app_uploads:/app/uploads

volumes:
  app_logs:
  app_uploads:
```

For Repository code in development mode, use `working_dir` (or `fibe.gg/source_mount`) with `fibe.gg/repo_url` instead (see [recipe-source-mount](recipe-source-mount.md)). For small config files, use top-level `configs:` (see [recipe-configs-block](recipe-configs-block.md)).

### `network_mode: host`

Bypasses Compose networking and breaks internal service discovery and Traefik routing. Validation warns—remove `network_mode: host` and use the default Compose network.

### `privileged: true`, `cap_add:`, and `devices:`

Validation warns on `privileged: true`. Avoid host-level privilege escalations in shared templates unless the Host administrator explicitly expects them.

## Recommended hygiene cleanups

- **Remove local-only helpers**: drop dev tools like MailHog or phpMyAdmin unless intended for the Playground, or gate them behind Compose `profiles:`.
- **Pin image versions**: replace floating tags like `postgres:latest` with pinned versions like `postgres:17.5`.
- **Add resource limits**: set `deploy.resources.limits.cpus` and `memory` on heavy containers.
- **Avoid `restart: always` on one-shot services**: use `restart: "no"` on migrations and setup containers (Enterprise job-mode Tasks enforce `restart: "no"` automatically).

## Worked example

```yaml
# BEFORE
services:
  app:
    build: .
    container_name: my_app_web
    hostname: my-app
    ports:
      - "3000:3000"
    volumes:
      - ./logs:/app/logs
    environment:
      APP_HOST: my-app
    restart: always
  db:
    image: postgres:latest
    ports:
      - "5432:5432"
    network_mode: bridge

volumes: {}

# AFTER
services:
  app:
    labels:
      fibe.gg/repo_url: https://github.com/owner/app
      fibe.gg/port: 3000
      fibe.gg/visibility: external
    volumes:
      - app_logs:/app/logs
    environment:
      APP_HOST: app                  # Compose service-name DNS
    restart: unless-stopped
  db:
    image: postgres:17.5             # pinned version
    volumes:
      - pg_data:/var/lib/postgresql/data
    # no ports: — reachable inside the Compose network as db:5432
    # no network_mode: bridge — uses the default network

volumes:
  app_logs:
  pg_data:
```

## Pitfalls

- **Leaving `ports:` on a zero-downtime service with `preserve_ports: true`**: rejected by validation.
- **Enabling `preserve_ports: true` unnecessarily**: publishes raw Host ports and risks port collisions across Playgrounds.
- **Keeping `container_name:`**: prevents scaling and fails zero-downtime validation.
- **Assuming local bind-mount files exist on remote Hosts**: use named volumes, `configs:`, or Repository source mounts instead.
- **Leaving `network_mode: host`**: breaks Compose DNS and Traefik routing.
- **Using `restart: always` in an Enterprise job-mode template**: the runtime forces `restart: "no"`, so declaring `always` misleads readers.

## Related skills

[recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-source-mount](recipe-source-mount.md), [decide-zero-downtime](decide-zero-downtime.md), [recipe-named-volumes](recipe-named-volumes.md), [reference-fibe-labels](reference-fibe-labels.md).
