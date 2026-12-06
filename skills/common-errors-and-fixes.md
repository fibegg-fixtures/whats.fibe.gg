---
name: common-errors-and-fixes
description: Use as a diagnostic table for typical errors when converting docker-compose to Fibe templates - unknown labels, bad regex matches, missing repo_url, zerodowntime conflicts, undeclared/unused variables, and trigger/schedule issues.
---

# Common errors and fixes

A short lookup of frequent validation and launch errors with the exact fix. The error text below is the substring Fibe usually returns through public validation, preview, launch, CLI, or MCP flows.

## Hidden runtime inference (no hard error, but behavior changes)

Some signals change behavior even when no explicit error is raised:

- **Job-mode lifecycle is enforced**
  If `x-fibe.gg.metadata.job_mode: true` is enabled, Fibe applies:
  - `restart: "no"` on all services
  - `deploy.replicas: 1` on all services
  If a long-running app was intended, remove job-mode.

- **`hostname:` is removed from compiled compose**
  Hostnames are stripped at compile time by platform-level routing rules.

- **Raw Compose `ports:` are removed from compiled compose by default**
  Local `ports:` can remain for `docker compose up`, but Fibe strips them before launch unless `x-fibe.gg.metadata.preserve_ports: true`.

- **Variable precedence is deterministic**
  Inline interpolation applies first, then `path`/`paths` rewrites. If both target the same value, path rewrite wins.

- **Source mode is inferred from structure**
  `build:` requires `fibe.gg/repo_url`; a repository-backed service requires an absolute Compose `working_dir`.

- **Fibe reads labels before the service starts**
  Use template inputs for label values that vary by launch. Environment values
  that exist only inside the running container cannot configure these labels.

## Schema and label-parser errors

### `Service '<n>': unknown label '<key>'`

Look up supported labels in [reference-fibe-labels](reference-fibe-labels.md).

**Fix:** Remove the unknown label, or rename to a supported one. Non-`fibe.gg/` labels (`traefik.enable: "true"`, `com.example.owner`) pass through.

### `Service '<n>' has a build directive but lacks a fibe.gg/repo_url label`

Compose `build:` requires `fibe.gg/repo_url`.

**Fix:** Add `fibe.gg/repo_url: <repo>` to the service's `labels`. See [recipe-build-to-repo-url](recipe-build-to-repo-url.md).

### `Service '<n>' must define an absolute working_dir for repository-backed source`

The service declares `fibe.gg/repo_url` but has no absolute Compose `working_dir`.

**Fix:** Add an absolute service-level `working_dir` such as `/app`. See [recipe-source-mount](recipe-source-mount.md).

### `Service '<n>': zerodowntime services must have 'fibe.gg/port' set`

Zero-downtime requires an exposed HTTP service.

**Fix:** Add `fibe.gg/port: PORT`. Add `fibe.gg/visibility: internal` only for Basic Auth protected routes. See [decide-zero-downtime](decide-zero-downtime.md).

### `Service '<n>': zerodowntime services cannot have 'ports'`

This appears only when raw Compose ports are being preserved. Host-port pinning is incompatible with rolling updates.

**Fix:** Remove `ports:` or leave `x-fibe.gg.metadata.preserve_ports` unset/false. The service is reachable via `fibe.gg/port`. See [recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md).

### `Service '<n>': zerodowntime services cannot have 'container_name'`

Container names must be unique; replicas duplicate them.

**Fix:** Remove `container_name:`. See [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md).

### `Service '<n>': repo_url must be an HTTP(S) or SSH repository URL`

The URL isn't HTTPS / isn't a supported provider.

**Fix:** Prefer a valid HTTPS, full `ssh://`, or SCP-style SSH URL such as `git@host:owner/repo.git`. Plain HTTP is accepted for private development networks but produces an insecure-transport warning. See [recipe-build-to-repo-url](recipe-build-to-repo-url.md).

### `Service '<n>': invalid exposure visibility '<v>': must be 'internal' or 'external'`

Only lowercase `internal` or `external`.

**Fix:** Use lowercase `internal` or `external`. `External` fails: case-sensitive. See [recipe-ports-to-expose](recipe-ports-to-expose.md).

### `Service '<n>': fibe.gg/visibility requires fibe.gg/port`

`fibe.gg/visibility` is set on a service that has no `fibe.gg/port`.

**Fix:** Add the port label, or remove the visibility label.

### `Service '<n>': invalid exposure port '<v>': must be a number between 1 and 65535`

Port out of range.

**Fix:** Use a real port number.

### `Service '<n>': invalid subdomain '<v>'`

Subdomain regex: `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`, or `@`, or empty.

**Fix:** Lowercase, no leading/trailing hyphen, no underscore. See [recipe-add-subdomain](recipe-add-subdomain.md).

### `Service '<n>': invalid path_rule '<v>': must contain a valid Traefik path matcher`

`path_rule` must contain at least one of `Path(`, `PathPrefix(`, `PathRegexp(`.

**Fix:** Add a path matcher. See [recipe-add-path-rule](recipe-add-path-rule.md).

### `Service '<n>': invalid path_rule '<v>': must only contain path matchers, not Host/Headers/Method/Query/ClientIP`

Forbidden matchers (Host/HostRegexp/HostSNI/HostSNIRegexp/Headers/HeadersRegexp/Method/Query/ClientIP) appear. Fibe owns Host rules.

**Fix:** Remove the forbidden matchers. See [recipe-add-path-rule](recipe-add-path-rule.md).

### `Service '<n>': invalid healthcheck_interval '<v>': must be a duration`

Duration must match `^[0-9]+(ms|s|m)$`. Not `h`, not `d`.

**Fix:** Use `30s`, `1m`, `500ms`. Convert larger units (`60s` not `1m` is also valid).

### `Service '<n>': invalid healthcheck_retries '<v>': must be a positive integer`

Healthcheck retries: `^[1-9][0-9]*$`. Not `0`. Not `-1`.

**Fix:** `"3"`, `"12"`, etc.

### `Service '<n>': invalid <label> value '<v>': must be true or false`

Boolean labels accept only `true`/`false` (string or YAML bool).

**Fix:** Quote the value: `fibe.gg/zerodowntime: "true"`. Not `yes`/`no`/`on`/`off`/`1`/`0`.

### JSON Schema: unknown property under `x-fibe.gg.variables.X`

A variable definition has a non-standard field. The schema allows `additionalProperties: true`, so this is rare. If it appears, a strict validator is probably in use.

**Fix:** Remove the unknown field, or accept it (pass-through fields like `secret`/`sensitive` are common).

## Template-variables errors

### `Variable '<name>' is referenced but not declared` (`undeclared_var`)

A `$$var__NAME` reference has no matching declaration.

**Fix:** Declare under `x-fibe.gg.variables.<NAME>`, OR remove the reference.

### `Variable '<name>' is declared but never used` (`unused_var`)

The variable has no `path`/`paths` AND no inline reference.

**Fix:** Add a `path:` binding, add an inline `$$var__NAME` use, or remove the declaration.

### `Variable '<name>' must define a display 'name'` (`missing_name`)

The variable has no `name:` field or it's empty.

**Fix:** Add `name: "Display label"`.

### `Variable '<name>' has validation not wrapped in /.../` (`invalid_regex_format`)

Validation must be empty string OR `/.../`-wrapped.

**Fix:** Wrap: `validation: "/^[a-z]+$/"`. Or remove the field.

### `Variable '<name>' regex is invalid: ...` (`invalid_regex`)

Inner regex doesn't parse.

**Fix:** Fix the regex and keep it wrapped in `/.../`.

### `Variable '<name>' is required`

Required variable was not supplied at launch AND has no default AND is not random.

**Fix:** Supply the value, add a `default:`, or add `random: true`.

### `Variable '<name>' fails validation pattern <pattern>`

The supplied value doesn't match the variable's regex.

**Fix:** Either correct the value, loosen the regex, or remove the regex.

### `Variable '<name>' default must be a literal`

The variable default contains a nested Fibe template token such as `$$var__OTHER`, `$$random__OTHER`, or `$$root_domain`. Defaults are not recursively expanded.

**Fix:** Create an explicit variable with a literal default and bind it with `path:` / `paths:`. For derived public URLs, use a separate URL variable instead of composing one default from another variable.

### Whole-node inline variable warning

Validation warns when a value is only `$$var__NAME`, for example `fibe.gg/subdomain: $$var__SUBDOMAIN` or `MY_ENV: $$var__VALUE`.

**Fix:** Keep a concrete local placeholder in the Compose file and bind the variable with `path:` / `paths:`. Inline `$$var__NAME` is for fragments inside a larger string.

### Path target under a missing service root

Validation rejects `path:` / `paths:` entries that target `services.<name>...` when `<name>` is not a service in the Compose file.

**Fix:** Correct the service name. Missing leaf nodes under an existing service can still be created, but missing service roots are almost always typos.

## Runtime errors

### GitHub App installed, but repository attach says `GITHUB_NOT_CONNECTED`

Check the repository owner, selected repositories, environment, and OAuth identity. A personal-account installation does not cover an organization's repositories; production and staging use different Apps. An expired GitHub user token can prevent linking an otherwise successful installation. Reconnect GitHub with the identity that can access it and retry linking; reinstalling the App is unnecessary.

### Gitea destination exists after provisioning failed

Use the same repository name to recover an authenticated, matching Fibe creation receipt or attached Repository. Fibe checks local name conflicts before remote creation, does not overwrite unrelated repositories, and does not reseed nonempty destinations during recovery. `fibe repositories sync <id>` reconciles its webhook as well as repository metadata when its Gitea credential has repository administration permission. Readable public or shared repositories can be indexed without that permission; push-triggered updates require a hook managed by the repository administrator. A failed webhook list on an administered repository is an error, so retries do not create blind duplicates.

### Mirror accepted, but source is not available yet

The accepted response starts asynchronous work. Read `mirror_status` and `mirror_error` with `fibe repositories get <id>`, or use `fibe wait repository <id> --status completed`. A final failure persists its reason. Retrying the mirror request for that source reuses the mapped Repository and safely retries its known destination.

### Running playground still has a failed requested deployment

Lifecycle status describes the retained runtime. Service readiness additionally checks `needs_recreation`, build warnings, running services, and successful completion of one-shot dependencies. Use `fibe wait playground <id> --readiness services`; `--readiness lifecycle` deliberately waits only for the lifecycle state. Inspect retained build logs with `fibe playgrounds debug <id> --build-logs --output json`. Old build logs may be marked truncated; newly completed builds retain their entire log. Debug output requires access to the playground and can contain application output.

Slow startup uses the Compose healthcheck `start_period`, `interval`, `timeout`, and `retries` to derive a readiness budget, capped at 30 minutes. Configure those per service. `state_reasons` explains a retained previous runtime and automatic rollout cooldowns; `runtime_operation` identifies the latest action, trigger, request time, and generation. A later runtime action supersedes older queued actions. In-flight external work cannot be instantly canceled.

### `trigger_config.repository_id <N> not found`

The Repository ID doesn't exist or the user lacks access.

**Fix:** Verify with `fibe_resource_get(resource: "repository", id: N)`. Re-set the trigger to a valid Repository the user owns.

### `schedule_config.host_id <N> not found`

Same as above but for Host.

**Fix:** Verify with `fibe_resource_get(resource: "host", id: N)`.

### Trigger doesn't fire

Possible causes:
- `enabled: false`: set to `true`.
- The Repository doesn't have a webhook installed (GitHub app missing / Gitea token missing).
- The event type doesn't match (PR event when the push goes directly to the branch).
- A matching event arrived while the target Host was inactive. Fibe disables
  the trigger in this case. Re-enable it after the Host recovers.

**Fix:** Inspect Repository webhooks via Fibe MCP; check the event type spelling.

### Scheduled job doesn't fire

An invalid cron expression is rejected when the schedule is saved or imported (error: `invalid schedule format`), so a stored schedule's cron is already valid.

Possible causes:
- `enabled: false`.
- Host is paused/down.

**Fix:** Set `enabled: true`; confirm the target Host is active, reachable, and available for the Spec's owner.

### Runtime environment drift repeats for Compose `${VAR}` references

Compose expands environment references before creating containers. Raw generated YAML can contain `${VAR}` even when the container holds the correct expanded value. Fibe compares running values against Docker-rendered configuration to avoid repeated rollouts for this case. A genuinely changed expanded value still reports drift.

**Fix:** Inspect the supplied playground environment and service status. Use `$$var__VAR` with a declared Fibe variable for values chosen at template launch, or supply the environment expected by Compose. Do not remove valid Compose references solely because they appear in raw YAML.

### Job-mode template runs forever

The watched service isn't exiting (started a dev server, sleep loop, etc.).

**Fix:** Use a command that exits when work is done. Mark it with
`fibe.gg/job_watch: "true"`. See [job configuration](/operate/job-configuration/)
for completion timeouts.

### Build timed out in the building state

Fibe marks source builds stuck in the building state for more than 45 minutes
as timed out. Check the retained build log for a slow image pull or a large
build context. Reduce the image or context when the log identifies it as the
cause, then retry.

### Container image upgrade broke its volume

Check the old and new image versions for a storage format change. Restore the
matching pre-upgrade data and image if needed. Pin a compatible image version
and follow the application's data migration procedure before upgrading again.

### Long-running template gets `restart: "no"` and `replicas: 1`

`job_mode: true` was accidentally set on a long-running template. The runtime forces these on job-mode.

**Fix:** Remove `job_mode: true` from `x-fibe.gg.metadata`, and from any root-level mirror if present.

## Compose-level pitfalls

### App returns 502 from public URL but works inside container

Container binds `localhost:PORT`, not `0.0.0.0:PORT`.

**Fix:** App must bind 0.0.0.0. See [decide-exposure-strategy](decide-exposure-strategy.md).

### Vite returns `Invalid Host header`

Add the Playground's hostname to `server.allowedHosts` in `vite.config.js`.
See the [Vite example](playbook-nodejs-dev.md#vite-specific-essential-for-vite-6).

### Healthcheck endpoint returns 200 too early

App accepts the request before DB/cache/external deps are ready. Rolling updates kill old replicas; users see errors.

**Fix:** Tighten the healthcheck (check actual readiness).

### Schema passes but runtime fails

The schema is a first pass. Compile and runtime layers catch additional issues. Preview compilation with `fibe_templates_change(mode: "preview", ...)` (or validate with the schema validate call) before launching for real with `fibe_launch`.

See [reference-validation-pipeline](reference-validation-pipeline.md).

## Related skills

[reference-validation-pipeline](reference-validation-pipeline.md), [templates-publish-checklist](templates-publish-checklist.md), [reference-fibe-labels](reference-fibe-labels.md), [reference-template-variables](reference-template-variables.md), [reference-fibe-managed-env](reference-fibe-managed-env.md), [decide-zero-downtime](decide-zero-downtime.md). Platform skills `fibe-debug`, `fibe-traefik`, `fibe-live-reload` for runtime debugging.
