---
name: reference-runtime-implied-semantics
description: Use for the behavior Fibe infers from Compose YAML and labels at runtime (forced lifecycle fields, hidden constraints, stripped keys, variable precedence, and required co-conditions).
---

# Reference: template signals that imply runtime behavior

Beyond JSON Schema syntax checks, Fibe infers runtime behavior from specific labels and Compose blocks. Review this checklist whenever lifecycle, routing, scaling, or source-backed blocks change.

## Job-mode Tasks (Enterprise)

When a template declares `x-fibe.gg.metadata.job_mode: true`:

- Validation requires at least one service with `fibe.gg/job_watch: "true"` and rejects any service with HTTP exposure (`fibe.gg/port`).
- Fibe forces `restart: "no"` and `deploy.replicas: 1` on every service.
- Any leftover routing labels are stripped before launch.
- The Task completes when all watched services exit `0`, fails if any watched service exits non-zero, and tears down all services afterward.
- Stateful Tasks (`persist_volumes: true`) queue overlapping runs one at a time; stateless Tasks (`persist_volumes: false`) may run concurrently.

```yaml
services:
  migrate:
    image: myapp:latest
    command: bin/rails db:migrate
    restart: "no"
    labels:
      fibe.gg/job_watch: "true"

x-fibe.gg:
  metadata:
    job_mode: true
```

Watched services must exit when finished; a long-running command or dev server prevents completion.

## Zero-downtime rollouts

Setting `fibe.gg/zerodowntime: "true"` enforces extra constraints:

- `fibe.gg/port` is required on the service.
- `container_name:` is rejected (fixed names prevent running multiple replicas).
- Compose `ports:` is rejected when `x-fibe.gg.metadata.preserve_ports: true` is set (without `preserve_ports: true`, raw `ports:` are stripped automatically).

```yaml
services:
  web:
    image: ghcr.io/owner/app:latest
    deploy:
      replicas: 4
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /up
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "3"
      fibe.gg/healthcheck_start_period: 30s
```

## Dynamic source and build inference

- Compose `build:` requires `fibe.gg/repo_url`.
- `fibe.gg/source_mount` requires `fibe.gg/repo_url`.
- `fibe.gg/create_branch: "true"` requires `fibe.gg/repo_url`, valid `fibe.gg/branch` and `fibe.gg/base_branch`, and `branch != base_branch`.
- Any service carrying `fibe.gg/repo_url` is classified as **dynamic** even when it names an `image:` and omits `build:`.
- For development source mounts (`fibe.gg/production: "false"`), Fibe resolves the mount target in order: `fibe.gg/source_mount` → Compose `working_dir` → `/app`. Setting an explicit absolute `working_dir` is recommended so local Compose and Fibe agree on the directory without masking image-installed files. `working_dir` alone does not make a service dynamic.

```yaml
services:
  web:
    build: .
    # Invalid until fibe.gg/repo_url is added under labels:
```

## Keys stripped automatically at compile time

- **`hostname:`**: stripped from compiled YAML. Use Compose service names for internal DNS and `fibe.gg/subdomain` for public URLs.
- **Service-level `ports:`**: stripped by default (with a warning) so local Compose bindings do not collide across Playgrounds. Only `x-fibe.gg.metadata.preserve_ports: true` (exact boolean `true`) keeps raw host bindings.
- **Job-mode routing labels**: stripped on Task runs (`fibe.gg/port`, `fibe.gg/visibility`, `fibe.gg/subdomain`, and `traefik.*`).
- **Unknown `fibe.gg/*` labels**: rejected as hard errors.

## Path-rule restrictions

`fibe.gg/path_rule` accepts only path matchers (`Path`, `PathPrefix`, `PathRegexp`) and rejects matchers that control host or request routing (`Host`, `HostRegexp`, `HostSNI`, `HostSNIRegexp`, `Headers`, `HeadersRegexp`, `Method`, `Query`, `ClientIP`), because Fibe owns hostname routing.

## Boolean labels

Boolean `fibe.gg/*` labels accept only `true` or `false` (string or YAML boolean). Avoid `yes`/`no`/`on`/`off`/`1`/`0`, and quote string values for clarity:

```yaml
labels:
  fibe.gg/production: "false"
  fibe.gg/zerodowntime: "true"
```

## Fibe-managed environment variables

Fibe injects reserved `FIBE_*` keys for Compose interpolation, builds, Enterprise Task runs, and Agent containers. Do not declare Spec variables or service `environment:` entries that shadow them. See [reference-fibe-managed-env](reference-fibe-managed-env.md) for the complete list.

## Variable binding precedence

Template compilation applies variable writes in two passes:

1. Inline `$$var__NAME` and `$$root_domain` text substitution on the raw YAML.
2. Whole-node `path:` / `paths:` writes on the parsed YAML document.

Because `path:` writes run second, mixing inline `$$var__NAME` and a `path:` pointing to the **same** node overwrites the entire node with the raw variable value:

```yaml
# Pitfall — do not mix inline + path on the same node
services:
  api:
    image: myapp:$$var__TAG

x-fibe.gg:
  variables:
    TAG:
      name: "Image tag"
      default: "dev"
      path: services.api.image
```

Here pass 1 turns `image:` into `myapp:dev`, and then pass 2 overwrites `services.api.image` with `"dev"` — discarding `"myapp:"`! Use inline `$$var__TAG` alone (without `path: services.api.image`) when replacing only the tag fragment, or use `path: services.api.image` alone when the variable supplies the full image reference.

## Related skills

- [decide-job-mode](decide-job-mode.md)
- [mode-job-task](mode-job-task.md)
- [decide-zero-downtime](decide-zero-downtime.md)
- [reference-fibe-labels](reference-fibe-labels.md)
- [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md)
