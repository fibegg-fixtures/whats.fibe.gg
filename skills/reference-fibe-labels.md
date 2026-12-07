---
name: reference-fibe-labels
description: Use as the definitive reference for every supported `fibe.gg/*` Docker Compose label - exact value rules, defaults, required-when conditions, and cross-label validation.
---

# Reference: `fibe.gg/*` labels

Fibe uses the `fibe.gg/` label namespace on Compose services. Unknown `fibe.gg/*` labels are rejected during validation; non-Fibe Docker labels pass through untouched. Consult the [Fibe Compose schema](https://whats.fibe.gg/reference/json-schema/) for machine-readable constraints.

## Supported labels

| Label | Value | Default | Required / used when |
| --- | --- | --- | --- |
| `fibe.gg/repo_url` | GitHub HTTPS URL (`https://github.com/...`) or configured Gitea host URL | None | Service is dynamic/source-backed (required when Compose `build:`, `source_mount`, or `create_branch: true` is set) |
| `fibe.gg/source_mount` | Container path (`[A-Za-z0-9_./-]+`) | `working_dir`, then `/app` | Overrides the source bind mount target without changing container `working_dir`; requires `repo_url` |
| `fibe.gg/dockerfile` | Path relative to Repository root | `Dockerfile` | Non-default Dockerfile path |
| `fibe.gg/branch` | Git branch or ref name | Repository default branch | Pin to a specific branch, or name the new branch when `create_branch: "true"` |
| `fibe.gg/create_branch` | `true` / `false` | unset (`false`) | Create a new branch on launch; requires `repo_url`, valid `branch`, valid `base_branch`, and `branch != base_branch` |
| `fibe.gg/base_branch` | Git branch or ref name | unset | Base branch to fork from when `create_branch: "true"` |
| `fibe.gg/start_command` | Shell command string | Image `CMD` | Override container runtime command |
| `fibe.gg/env_file` | Path relative to Repository root | `.env.example` | Non-default env example file |
| `fibe.gg/port` | Container port (`1..65535`) | Not exposed | Service must be reachable over HTTPS via Traefik |
| `fibe.gg/visibility` | `external` or `internal` | `external` (when `port` is set) | Only valid when `fibe.gg/port` is set |
| `fibe.gg/subdomain` | `@` (Host root) or `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$` | Service name | Override default `<service-name>.<host-root-domain>` routing |
| `fibe.gg/path_rule` | Traefik path matcher (`Path`, `PathPrefix`, `PathRegexp` only) | `/` | Multiple services share one subdomain on different paths |
| `fibe.gg/production` | `true` / `false` | unset | Distinguish built-image production (`true`) from mounted-source dev (`false`) |
| `fibe.gg/zerodowntime` | `true` / `false` | unset (restart rollout) | Enable rolling updates on an exposed HTTP service |
| `fibe.gg/healthcheck_path` | HTTP path beginning with `/` | `/up` | Custom zero-downtime readiness path |
| `fibe.gg/healthcheck_interval` | Duration `Nms` / `Ns` / `Nm` | `10s` | Custom zero-downtime probe interval |
| `fibe.gg/healthcheck_timeout` | Duration `Nms` / `Ns` / `Nm` | `5s` | Custom zero-downtime probe timeout |
| `fibe.gg/healthcheck_retries` | Positive integer (`[1-9][0-9]*`) | `3` | Custom zero-downtime failure threshold |
| `fibe.gg/healthcheck_start_period` | Duration `Nms` / `Ns` / `Nm` | `30s` | Custom zero-downtime startup grace period |
| `fibe.gg/build_target` | Dockerfile stage name | unset | Multi-stage Docker build target |
| `fibe.gg/build_args` | Comma-separated `KEY=value` pairs | unset | Pass `--build-arg` values to Docker builds |
| `fibe.gg/job_watch` *(Enterprise)* | `true` / `false` | unset | Required on at least one service when `job_mode: true` |

For whole-label launch-time variables, keep a concrete literal placeholder in the label and bind it via `x-fibe.gg.variables.<NAME>.path` (using whole-node `$$var__NAME` triggers a `whole_node_inline_var` warning). Reserve inline `$$var__NAME` for fragments inside larger strings such as `fibe.gg/path_rule`. See [reference-template-variables](reference-template-variables.md).

Setting standard Compose `working_dir` (an absolute path such as `/app`) is recommended on repository-backed services so local Compose and Fibe agree on the directory without masking image-installed files. `working_dir` is not a Fibe label and does not make a service dynamic on its own.

## Value rules

### Booleans

Allowed values: `true`, `false`, YAML booleans (in map form), or empty string. `yes`, `no`, `on`, `off`, `1`, and `0` are rejected. Quote string booleans to avoid YAML 1.1 ambiguity:

```yaml
labels:
  fibe.gg/production: "true"
  fibe.gg/zerodowntime: "false"
```

Only literal `true` (string or boolean) evaluates to true; any other valid value evaluates to false.

### `fibe.gg/repo_url`

Must be a GitHub HTTPS URL (`https://github.com/owner/repo`) or a URL prefixed with a configured Gitea host (Enterprise). `ssh://` URLs, SCP-style `git@host:owner/repo.git` URLs, and plain `http://github.com/...` URLs are rejected.

Configure private Repository access through Git connections (GitHub App) or server-side Gitea integration — never embed tokens or passwords in `fibe.gg/repo_url`.

### `fibe.gg/create_branch` and `fibe.gg/base_branch`

When `fibe.gg/create_branch: "true"` is set:
- `fibe.gg/repo_url` is required.
- Both `fibe.gg/branch` and `fibe.gg/base_branch` must be valid Git branch names (or templated values).
- `fibe.gg/branch` must differ from `fibe.gg/base_branch`.

### `fibe.gg/port`

Container port integer or numeric string in `1..65535`. To make the port configurable at launch, keep a literal placeholder such as `3000` and bind `x-fibe.gg.variables.PORT.path: services.web.labels.fibe.gg/port`.

### `fibe.gg/visibility`

Lowercase `external` or `internal` (requires `fibe.gg/port`). Defaults to `external` when omitted.
- `external`: public HTTPS route via Traefik.
- `internal`: HTTPS route protected with Basic Auth using the Playground's internal access credentials.

### `fibe.gg/subdomain`

Allowed values:
- `@`: route at the Host's root domain.
- `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`: lowercase alphanumeric and hyphens, no leading or trailing hyphen.
- Empty string: fall back to the Compose service name.

Scalar YAML integers or booleans are coerced to strings before regex validation (`42` → `"42"`).

```yaml
services:
  api:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: api
      # alternatives:
      # fibe.gg/subdomain: "@"       # root domain
      # fibe.gg/subdomain: ""        # fallback to service name
      # fibe.gg/subdomain: demo      # literal placeholder for path binding
```

### `fibe.gg/path_rule`

Must contain at least one Traefik path matcher: `Path(...)`, `PathPrefix(...)`, or `PathRegexp(...)`.

Forbidden matchers (controlled by Fibe): `Host`, `HostRegexp`, `HostSNI`, `HostSNIRegexp`, `Headers`, `HeadersRegexp`, `Method`, `Query`, `ClientIP`.

Combine matchers with `&&` or `||`:

```yaml
fibe.gg/path_rule: Path(`/cable`) || Path(`/health`)
```

### `fibe.gg/healthcheck_interval` / `_timeout` / `_start_period`

Must match `^[0-9]+(?:ms|s|m)$` (for example `500ms`, `10s`, `1m`). Larger units such as `h` and `d` are rejected. Keep `timeout` shorter than `interval` in practice so probes do not overlap.

### `fibe.gg/healthcheck_retries`

Positive integer (`^[1-9][0-9]*$`, for example `3` or `"12"`).

### `fibe.gg/build_args`

Comma-separated `KEY=value` pairs (whitespace around commas and `=` is trimmed):

```yaml
fibe.gg/build_args: "RAILS_ENV=production, NODE_VERSION=22"
```

## Two accepted label forms

**Map form (preferred — works cleanly with `path:` bindings):**

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: api
      traefik.enable: "true"   # non-fibe labels pass through
```

**Array form:**

```yaml
services:
  worker:
    labels:
      - fibe.gg/job_watch=true
      - com.example.owner=platform
```

## Cross-label validation rules

Enforced by the label parser beyond JSON Schema shape checks:

- Compose `build:` requires `fibe.gg/repo_url`.
- `fibe.gg/source_mount` requires `fibe.gg/repo_url`.
- `fibe.gg/create_branch: "true"` requires `fibe.gg/repo_url`, valid `fibe.gg/branch` and `fibe.gg/base_branch`, and `branch != base_branch`.
- `fibe.gg/visibility` requires `fibe.gg/port`.
- `fibe.gg/zerodowntime: "true"` requires `fibe.gg/port`, forbids `container_name:`, and forbids `ports:` when `x-fibe.gg.metadata.preserve_ports: true` is set.
- `fibe.gg/job_watch: "true"` *(Enterprise)* is required on at least one service in a `job_mode: true` Spec, and no service may have `fibe.gg/port` enabled.
- Any unknown `fibe.gg/*` key fails with `Service '<name>': unknown label '<key>'`.

## Variable binding vs inline interpolation

Prefer `path:` / `paths:` for whole-label values so the Compose file stays locally valid and avoids `whole_node_inline_var` warnings:

```yaml
services:
  web:
    labels:
      fibe.gg/port: "3000"
      fibe.gg/visibility: external
      fibe.gg/subdomain: demo
x-fibe.gg:
  variables:
    PORT:
      name: Port
      default: "3000"
      path: services.web.labels.fibe.gg/port
    SUBDOMAIN:
      name: Subdomain
      default: demo
      path: services.web.labels.fibe.gg/subdomain
```

Use inline `$$var__NAME` only for fragments inside a larger label string:

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/path_rule: "PathPrefix(`/$$var__PATH_PREFIX`)"
```

## Runtime defaults and `source_defaults`

When omitted, Fibe defaults:
- `fibe.gg/dockerfile` → `Dockerfile`
- `fibe.gg/env_file` → `.env.example`
- `fibe.gg/branch` → Repository default branch
- Effective source mount target → `fibe.gg/source_mount`, then `working_dir`, then `/app` (note that `source_mount` sets the mount target without changing the container's authored `working_dir`)

When a template is imported from a source Repository with `x-fibe.gg.metadata.source_defaults: true`, Fibe auto-fills missing `fibe.gg/repo_url` and `fibe.gg/branch` labels on services that declare `build:`, `working_dir`, or source labels (`source_mount`, `repo_url`, `branch`), and seeds `trigger_config.repo_url` and `branch` on Enterprise triggered Tasks.

## Related skills

[recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-add-subdomain](recipe-add-subdomain.md), [recipe-add-path-rule](recipe-add-path-rule.md), [recipe-zero-downtime-healthcheck](recipe-zero-downtime-healthcheck.md), [recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-build-args-and-target](recipe-build-args-and-target.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [reference-template-variables](reference-template-variables.md), [reference-validation-pipeline](reference-validation-pipeline.md).
