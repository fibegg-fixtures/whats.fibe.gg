---
name: reference-validation-pipeline
description: Use to understand which validation stage catches which class of Fibe template error and how to drive validation from MCP or CLI.
---

# Reference: Fibe template validation pipeline

Validation runs in ordered layers. Passing an early layer (such as JSON Schema) does not guarantee compilation or runtime deployment will succeed.

## The layers, in order

```
[1] YAML syntax         ← parse the document
[2] Compose shape       ← root must be a YAML mapping with `services:`
[3] Template schema     ← Fibe Compose JSON Schema
[4] Label semantics     ← cross-label and Task job-mode rules
[5] Template variables  ← declared vs referenced, regex, names, defaults, path roots, warnings
[5b] Managed env        ← warnings for shadowing reserved Fibe-managed env keys
[6] Template compiler   ← required-but-missing values, validation patterns, path-write errors
[7] Runtime API         ← resource ownership/existence, Repository access, subdomain conflicts
```

Early layers collect all errors they find in one response. Later layers validate values, ownership, and Host state at preview, save, or launch time.

## [1] YAML syntax

Catches bad indentation, unclosed quotes, and invalid YAML syntax. Any MCP or API endpoint accepting `compose_yaml` reports syntax failures first.

## [2] Compose shape

Catches non-mapping roots (`Compose file must be a YAML object`), missing `services:`, and non-mapping service entries.

## [3] Template schema

The Fibe Compose JSON Schema validates:
- Allowed `fibe.gg/*` label names (unknown keys rejected).
- Per-label syntax patterns:
  - `port`: `1..65535`, numeric string, empty, or templated string
  - `visibility`: `internal`, `external`, empty, or templated string
  - `subdomain`: `@`, `[a-z0-9]([a-z0-9-]*[a-z0-9])?`, empty, or templated string
  - `path_rule`: contains `Path|PathPrefix|PathRegexp(`, excludes `Host|HostRegexp|HostSNI|HostSNIRegexp|Headers|HeadersRegexp|Method|Query|ClientIP(`
  - `source_mount`, `dockerfile`, `env_file`: `^[A-Za-z0-9_./-]+$`
  - durations (`healthcheck_interval`, `healthcheck_timeout`, `healthcheck_start_period`): `^[0-9]+(ms|s|m)$`
  - boolean labels (`production`, `zerodowntime`, `create_branch`, Enterprise `job_watch`): `true` or `false`
  - `healthcheck_retries`: `[1-9][0-9]*`
- `x-fibe.gg.variables.<KEY>` keys matching `^[A-Za-z0-9_]+$`.
- `path` / `paths` matching `^[A-Za-z0-9_./\[\]-]+$` (backslashes are rejected).
- `validation` empty or wrapped in `/.../`.
- `trigger_config.event_type` in `["push", "pull_request"]`.
- `schedule_config.host_id` and `trigger_config.repository_id` / `host_id` positive integers (or numeric strings).

## [4] Label semantics and Task rules

Catches cross-label and parser rules:
- Compose `build:` without `fibe.gg/repo_url` → `Service '<n>' has a build directive but lacks a fibe.gg/repo_url label`.
- `fibe.gg/source_mount` without `fibe.gg/repo_url` → `Service '<n>' has source_mount but no repo_url`.
- `fibe.gg/create_branch: "true"` without `fibe.gg/repo_url`, with an invalid `branch`/`base_branch`, or with `branch == base_branch`.
- `fibe.gg/visibility` without `fibe.gg/port` → `Service '<n>': fibe.gg/visibility requires fibe.gg/port`.
- `fibe.gg/zerodowntime: "true"` without `fibe.gg/port`, with `container_name:`, or with `ports:` when `x-fibe.gg.metadata.preserve_ports: true`.
- `fibe.gg/repo_url` not matching `https://github.com/...` or a configured Gitea host (`ssh://`, SCP `git@...`, and plain `http://github.com/...` are rejected) → `Service '<n>': invalid repo_url '<v>': must be a valid GitHub or Gitea repository URL`.
- Enterprise Task validation (`job_mode: true` or `target_type: "task"`): rejects unless at least one service declares `fibe.gg/job_watch: "true"` (`can only be enabled if at least one service is configured to be 'watched'`) and zero services have exposure enabled (`cannot be enabled if any service has exposure enabled`).

Warnings emitted here:
- Static service with neither `image:` nor `build:`.
- Raw Compose `ports:` that Fibe will strip by default (or host port `80`/`443` error when `preserve_ports: true`).
- Privileged mode, host network/PID mode, custom devices, or Docker socket mounts.

Note: `working_dir` is not required by the label parser; when omitted alongside `fibe.gg/source_mount`, Fibe falls back to `/app`. Setting an explicit absolute `working_dir` is still recommended on dynamic services.

## [5] Template variables

Catches:
- `undeclared_var`: `$$var__X` referenced without a declaration.
- `unused_var`: declared variable with neither `path`/`paths` nor an inline reference.
- `missing_name`: missing or blank `name`.
- `invalid_regex_format`: `validation` not wrapped in `/.../`.
- `invalid_regex`: invalid regex inside `/.../`.
- `template_token_in_default`: `default` contains `$$var__*`, `$$random__*`, or `$$root_domain`.
- `invalid_path_service`: `path`/`paths` targets a missing `services.<name>` root (missing leaves under an existing service are allowed).
- Warning `whole_node_inline_var`: a whole YAML node is `$$var__NAME`; switch to `path`/`paths` with a literal placeholder.

## [5b] Managed env warnings

Warns when a service `environment:` block sets a Fibe-managed `FIBE_*` variable or `FIBE_SERVICES_<TOKEN>_PATH`. Arbitrary app-owned keys such as `FIBE_DB_PASS` do not warn. See [reference-fibe-managed-env](reference-fibe-managed-env.md).

## [6] Template compiler

Catches at compile time:
- `Variable '<key>' is required`: required variable missing with no default or `random: true`.
- `Variable '<key>' fails validation pattern <pattern>`: value fails the declared regex.
- `Variable '<key>' path '<path>' could not be written: ...`: path binding failed to traverse or write its destination (compile error, not silently ignored).

## [7] Runtime API

Catches at save, preview, or launch time:
- Invalid or unauthorized `host_id`, `repository_id`, or `agent_id` (wrong workspace owner or missing access).
- Missing GitHub App installation or Gitea webhook access for `trigger_config`.
- Invalid schedule expression or unknown timezone (`invalid schedule format`).
- Subdomain conflicts on the target Host at deploy time.

## Driving each layer from MCP

| Layer | MCP tool |
| --- | --- |
| 1–5b (syntax, schema, labels, variables, Task rules) | `fibe_schema(resource: "compose", operation: "validate", payload: { "compose_yaml": "..." })` (add `"target_type": "task", "job_mode": true` for Enterprise Tasks) |
| 6 (compile / preview on an existing template or Spec) | `fibe_templates_change(mode: "preview", ...)` *(Enterprise)* |
| 7 (save or deploy) | `fibe_resource_mutate(resource: "spec", operation: "create", ...)` or `fibe_launch` (real deployment) |

## Common misconceptions

- Passing JSON Schema does not guarantee compile or deploy success (required missing inputs, path-write errors, and Host conflicts surface later).
- Whole-node `$$var__NAME` produces a `whole_node_inline_var` warning; use `path`/`paths` with a concrete placeholder.
- Defaults are literal only (`default: "api-$$var__SUBDOMAIN"` is rejected).
- Quote boolean strings (`"true"` / `"false"`) so YAML 1.1 parsers never turn `yes`/`no`/`on`/`off` into unexpected values.

## Related skills

[reference-fibe-labels](reference-fibe-labels.md), [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [reference-template-variables](reference-template-variables.md), [reference-fibe-managed-env](reference-fibe-managed-env.md), [common-errors-and-fixes](common-errors-and-fixes.md), [templates-publish-checklist](templates-publish-checklist.md).
