---
name: common-errors-and-fixes
description: Use as a diagnostic table for typical errors when converting docker-compose to Fibe templates - unknown labels, invalid repo_url, zerodowntime conflicts, undeclared or unused variables, path-write failures, and Task or runtime issues.
---

# Common errors and fixes

A diagnostic lookup for validation, compile, and runtime errors with exact fixes. Error strings match what Fibe returns across validation, preview, launch, CLI, and MCP flows.

## Implicit runtime behavior (no hard error, but behavior changes)

- **Job-mode lifecycle (Enterprise)**: when `x-fibe.gg.metadata.job_mode: true` is enabled, Fibe forces `restart: "no"` and `deploy.replicas: 1` on every service and tears down all services once watched services exit. Remove `job_mode: true` for long-running Playgrounds.
- **`hostname:` is stripped**: the compiler strips `hostname:` lines automatically. Use Compose service names for internal DNS and `fibe.gg/subdomain` for public URLs.
- **Raw Compose `ports:` are stripped by default**: local `ports:` emit a warning and are stripped before launch unless `x-fibe.gg.metadata.preserve_ports: true`. Use `fibe.gg/port` for HTTPS routing.
- **Source mount fallback**: for dynamic services (`fibe.gg/repo_url`), Fibe resolves the mount target as `fibe.gg/source_mount` → Compose `working_dir` → `/app`. Set an explicit absolute `working_dir` so `/app` fallback does not mask image-installed files.
- **Variable write order**: inline `$$var__` substitution runs first, then `path:`/`paths:` writes overwrite whole nodes. Never mix both on the same YAML node.
- **Labels are read before container start**: launch-time label changes must come from template variables, not container-internal environment files.

## Schema, label-parser, and Task validation errors

### `Service '<n>': unknown label '<key>'`

An unrecognized `fibe.gg/*` label key was used.

**Fix:** Remove the unknown label or rename it to a supported label in [reference-fibe-labels](reference-fibe-labels.md). Non-`fibe.gg/` Docker labels pass through untouched.

### `Service '<n>' has a build directive but lacks a fibe.gg/repo_url label`

Compose `build:` requires `fibe.gg/repo_url`.

**Fix:** Add `fibe.gg/repo_url: https://github.com/owner/repo` (or a configured Gitea host URL) under `labels:`. See [recipe-build-to-repo-url](recipe-build-to-repo-url.md).

### `Service '<n>' has source_mount but no repo_url`

`fibe.gg/source_mount` only applies to source-backed services.

**Fix:** Add `fibe.gg/repo_url` or remove `fibe.gg/source_mount`. See [recipe-source-mount](recipe-source-mount.md).

### `Service '<n>': create_branch requires repo_url` / `fibe.gg/branch must be a valid branch when create_branch is true` / `branch must differ from base_branch`

`fibe.gg/create_branch: "true"` requires a Repository URL and two distinct valid Git branch names.

**Fix:** Set `fibe.gg/repo_url`, a valid `fibe.gg/branch` (the new branch name), and a different valid `fibe.gg/base_branch` (the branch to fork from).

### `Service '<n>': invalid repo_url '<v>': must be a valid GitHub or Gitea repository URL`

`fibe.gg/repo_url` accepts only `https://github.com/...` or URLs prefixed with a configured Gitea host (Enterprise). `ssh://`, SCP-style `git@host:owner/repo.git`, and plain `http://github.com/...` URLs are rejected.

**Fix:** Use an HTTPS GitHub URL (`https://github.com/owner/repo`) or a configured Gitea host URL, and configure private access via Git connections rather than embedding tokens in the URL. See [recipe-build-to-repo-url](recipe-build-to-repo-url.md).

### `Service '<n>': zerodowntime services must have 'fibe.gg/port' set`

Zero-downtime rollouts require an exposed HTTP service.

**Fix:** Add `fibe.gg/port: PORT` (and optional `fibe.gg/visibility: internal` for Basic Auth), or remove `fibe.gg/zerodowntime`. See [decide-zero-downtime](decide-zero-downtime.md).

### `Service '<n>': zerodowntime services cannot have 'ports'`

Occurs when `x-fibe.gg.metadata.preserve_ports: true` is set alongside `ports:` on a zero-downtime service.

**Fix:** Remove `ports:` or leave `preserve_ports` unset/`false`, and route HTTP via `fibe.gg/port`. See [recipe-ports-to-expose](recipe-ports-to-expose.md) and [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md).

### `Service '<n>': zerodowntime services cannot have 'container_name'`

Fixed container names prevent running multiple replicas during rollouts.

**Fix:** Remove `container_name:`. See [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md).

### `Service '<n>': invalid exposure visibility '<v>': must be 'internal' or 'external'`

Visibility values are lowercase only.

**Fix:** Use `internal` or `external` (`External` is rejected). See [recipe-ports-to-expose](recipe-ports-to-expose.md).

### `Service '<n>': fibe.gg/visibility requires fibe.gg/port`

`fibe.gg/visibility` cannot be set without `fibe.gg/port`.

**Fix:** Add `fibe.gg/port: PORT` or remove `fibe.gg/visibility`.

### `Service '<n>': invalid exposure port '<v>': must be a number between 1 and 65535`

Port is out of range or non-numeric.

**Fix:** Use a valid container port between `1` and `65535`.

### `Service '<n>': invalid subdomain '<v>'`

Subdomain must be `@`, empty, or match `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`.

**Fix:** Use lowercase alphanumeric characters and interior hyphens only (no underscores or leading/trailing hyphens). See [recipe-add-subdomain](recipe-add-subdomain.md).

### `Service '<n>': invalid path_rule '<v>': must contain a valid Traefik path matcher`

`fibe.gg/path_rule` must include at least one `Path(...)`, `PathPrefix(...)`, or `PathRegexp(...)` matcher.

**Fix:** Add a valid path matcher. See [recipe-add-path-rule](recipe-add-path-rule.md).

### `Service '<n>': invalid path_rule '<v>': must only contain path matchers, not Host/Headers/Method/Query/ClientIP`

Forbidden Traefik matchers (`Host`, `HostRegexp`, `HostSNI`, `HostSNIRegexp`, `Headers`, `HeadersRegexp`, `Method`, `Query`, `ClientIP`) are reserved for Fibe.

**Fix:** Keep only `Path`, `PathPrefix`, and `PathRegexp` matchers. See [recipe-add-path-rule](recipe-add-path-rule.md).

### `Service '<n>': invalid healthcheck_interval '<v>': must be a duration`

Durations must match `^[0-9]+(ms|s|m)$` (`h` and `d` are not accepted).

**Fix:** Use `ms`, `s`, or `m` — for example `500ms`, `10s`, or `2m` (convert hours into minutes or seconds, such as `120m` instead of `2h`).

### `Service '<n>': invalid healthcheck_retries '<v>': must be a positive integer`

Retries must match `^[1-9][0-9]*$` (`0` and negative numbers are rejected).

**Fix:** Use a positive integer such as `"3"` or `"12"`.

### `Service '<n>': invalid <label> value '<v>': must be true or false`

Boolean labels accept only `true` or `false` (string or YAML boolean).

**Fix:** Quote the boolean string: `fibe.gg/zerodowntime: "true"`. Avoid `yes`/`no`/`on`/`off`/`1`/`0`.

### `can only be enabled if at least one service is configured to be 'watched'` / `cannot be enabled if any service has exposure enabled` *(Enterprise)*

Job-mode Tasks require at least one `fibe.gg/job_watch: "true"` service and reject any service with `fibe.gg/port` enabled.

**Fix:** Mark the service(s) whose exit code determines Task success with `fibe.gg/job_watch: "true"`, and remove `fibe.gg/port` and `fibe.gg/visibility` from all services. See [mode-job-task](mode-job-task.md).

## Template-variable and compile errors

### `Variable '<name>' is referenced but not declared` (`undeclared_var`)

A `$$var__NAME` reference has no matching entry under `x-fibe.gg.variables`.

**Fix:** Declare `NAME` under `x-fibe.gg.variables` or remove the reference.

### `Variable '<name>' is declared but never used` (`unused_var`)

The declared variable has neither a `path:`/`paths:` binding nor an inline `$$var__NAME` reference.

**Fix:** Bind it with `path:`/`paths:`, reference it inline inside a string fragment, or remove the unused declaration.

### `Variable '<name>' must define a display 'name'` (`missing_name`)

The variable definition lacks a non-empty `name:` field.

**Fix:** Add `name: "Display label"`.

### `Variable '<name>' has validation not wrapped in /.../` (`invalid_regex_format`)

`validation:` must be empty (`""`) or delimited with `/.../`.

**Fix:** Wrap the regex (`validation: "/^[a-z]+$/"`) or remove the field.

### `Variable '<name>' regex is invalid: ...` (`invalid_regex`)

The regex inside `/.../` failed to compile.

**Fix:** Repair the regex pattern while keeping the `/.../` delimiters.

### `Variable '<name>' is required`

No launch value was supplied for a `required: true` variable with no `default` and no `random: true`.

**Fix:** Supply the value at launch, add a literal `default:`, or set `random: true`.

### `Variable '<name>' fails validation pattern <pattern>`

The resolved value does not match the variable's `validation` regex.

**Fix:** Supply a matching value or adjust the regex.

### `Variable '<name>' default contains Fibe template syntax` (`template_token_in_default`)

Defaults cannot contain `$$var__*`, `$$random__*`, or `$$root_domain`; defaults are never recursively expanded.

**Fix:** Use a literal default value and declare separate path-bound variables for derived values.

### `Variable '<name>' path '<path>' targets missing service '<svc>'` (`invalid_path_service`)

A `path:`/`paths:` binding starts with `services.<svc>...` where `<svc>` is not defined under `services:`.

**Fix:** Correct the service name typo.

### `Variable '<key>' path '<path>' could not be written: ...`

Compile error when a `path:`/`paths:` binding cannot traverse or write its destination (for example, descending through a scalar, passing a backslash such as `fibe\.gg/subdomain`, indexing a non-array, or exceeding 64 segments).

**Fix:** Remove any `\.` escaping (predeclare dotted keys such as `fibe.gg/subdomain: demo` so longest-key matching resolves them) and verify every parent node along the path is a mapping or array matching the path shape. See [reference-yaml-paths](reference-yaml-paths.md).

### Warning `whole_node_inline_var`

A whole YAML value is set directly to `$$var__NAME` (for example `fibe.gg/subdomain: $$var__SUBDOMAIN`).

**Fix:** Replace the inline token with a concrete local placeholder (`fibe.gg/subdomain: demo`) and bind the variable using `x-fibe.gg.variables.SUBDOMAIN.path: services.<svc>.labels.fibe.gg/subdomain`. Reserve `$$var__NAME` for fragments inside larger strings.

## Runtime errors

### GitHub App installed, but Repository attach says `GITHUB_NOT_CONNECTED`

Check the account vs organization ownership, selected repositories in the GitHub App installation, and OAuth token status. A personal-account installation does not cover organization repositories, and an expired GitHub user token prevents linking.

**Fix:** Reconnect GitHub under **Profile → Advanced Settings → Git connections** with an account that can access the target Repository, then retry linking.

### Gitea destination exists after provisioning failed *(Enterprise)*

Reusing the same repository name recovers a matching Fibe creation record or attached Repository without overwriting unrelated repositories or reseeding nonempty destinations. `fibe repositories sync <id>` reconciles metadata and webhooks when the Gitea credential has repository administration permission.

### Mirror accepted, but source is not available yet *(Enterprise)*

Mirroring runs asynchronously. Inspect `mirror_status` and `mirror_error` with `fibe repositories get <id>`, or wait with `fibe wait repository <id> --status completed`. Retrying the mirror reuses the mapped Repository safely.

### Running Playground still has a failed deployment

Lifecycle status reflects the retained runtime, while service readiness also checks `needs_recreation`, build warnings, running services, and one-shot dependencies.

**Fix:** Wait on service readiness with `fibe wait playground <id> --readiness services` (`--readiness lifecycle` checks lifecycle state only). Inspect retained build logs and read-only diagnostics with `fibe playgrounds debug <id> --build-logs --output json` (`fibe_playgrounds_debug` is read-only and does not exec inside containers). Tune slow-booting services via Compose `healthcheck` (`start_period`, `interval`, `timeout`, `retries`; readiness budget caps at 30 minutes).

### `trigger_config.repository_id <N> not found` / `schedule_config.host_id <N> not found` *(Enterprise)*

The referenced Repository or Host does not exist or belongs to a different workspace owner.

**Fix:** Verify ownership and IDs with `fibe_resource_get(resource: "repository", id: N)` or `fibe_resource_get(resource: "host", id: N)`.

### Trigger does not fire *(Enterprise)*

Common causes:
- `enabled: false` in `trigger_config`.
- Repository lacks a working GitHub App or Gitea webhook.
- Event type or branch mismatch (`pull_request` triggers match the PR's source/head branch, not its target branch; wildcards like `"*"` are not supported).
- Target Host was inactive when an event arrived, causing Fibe to disable the trigger.

**Fix:** Confirm `enabled: true`, verify webhooks and branch matching, and re-enable the trigger after restoring the Host.

### Scheduled Task does not fire *(Enterprise)*

Invalid cron or plain-language expressions are rejected on save (`invalid schedule format`), so an existing saved schedule has valid syntax.

**Fix:** Confirm `enabled: true` and verify the target Host is active, reachable, and owned by the Spec's workspace.

### Runtime environment drift repeats for Compose `${VAR}` references

Docker Compose expands `${VAR}` before starting containers, so raw YAML can still display `${VAR}` while the container holds the expanded value. Fibe compares running containers against rendered Docker configuration to avoid false rollouts; genuine expanded-value changes still report drift.

**Fix:** Do not strip valid Compose `${VAR}` references solely because they appear in raw YAML. Use declared Fibe variables (`path:`/`paths:` or inline `$$var__`) for launch-time Spec choices.

### Job-mode Task runs forever *(Enterprise)*

A watched service started a long-running process (dev server or sleep loop) instead of exiting.

**Fix:** Ensure every service marked `fibe.gg/job_watch: "true"` exits when its work finishes. See [Job configuration](/operate/job-configuration/).

### Build timed out in the `building` state

Source builds stuck in `building` for more than 45 minutes time out automatically.

**Fix:** Inspect build logs with `fibe playgrounds debug <id> --build-logs` for slow image pulls or oversized build contexts, trim the context or base image, and retry.

### Container image upgrade broke a persistent volume

Check release notes for storage-format incompatibilities between image versions, restore pre-upgrade backup data with the previous pinned image tag, and follow the application's migration path before upgrading.

### Long-running Playground gets `restart: "no"` and `replicas: 1`

`job_mode: true` was set unintentionally on a long-running Spec.

**Fix:** Remove `job_mode: true` from `x-fibe.gg.metadata` (and from any root-level `x-fibe.gg.job_mode` mirror).

## Compose-level runtime pitfalls

### App returns 502 from public URL but works inside the container

The process binds `localhost` or `127.0.0.1` instead of `0.0.0.0`.

**Fix:** Bind `0.0.0.0:<PORT>`. See [decide-exposure-strategy](decide-exposure-strategy.md).

### Vite returns `Invalid Host header`

Add the Playground hostname to `server.allowedHosts` in `vite.config.js`. See the [Vite 6+ allowed hosts section](playbook-nodejs-dev.md#vite-6-allowed-hosts).

### Healthcheck returns 200 too early

The readiness endpoint responds `200 OK` before database or dependency initialization completes, causing rolling updates to terminate healthy old replicas prematurely.

**Fix:** Check actual application and dependency readiness inside the healthcheck handler.

### Schema passes but preview or launch fails

JSON Schema checks syntax and shape only; compilation and runtime layers catch missing required values, unwritable paths, ownership mismatches, and Host conflicts.

**Fix:** Run `fibe_schema(resource: "compose", operation: "validate", payload: {"compose_yaml": "..."})`, preview with `fibe_templates_change(mode: "preview", ...)` (Enterprise) where applicable, and test on a disposable Host with `fibe_launch`. See [reference-validation-pipeline](reference-validation-pipeline.md).

## Related skills

- [reference-validation-pipeline](reference-validation-pipeline.md)
- [templates-publish-checklist](templates-publish-checklist.md)
- [reference-fibe-labels](reference-fibe-labels.md)
- [reference-template-variables](reference-template-variables.md)
- [reference-fibe-managed-env](reference-fibe-managed-env.md)
- [decide-exposure-strategy](decide-exposure-strategy.md)
- [decide-zero-downtime](decide-zero-downtime.md)
- [recipe-source-mount](recipe-source-mount.md)
- [`fibe_playgrounds_debug` tool reference](/reference/tools/playgrounds-debug/)
