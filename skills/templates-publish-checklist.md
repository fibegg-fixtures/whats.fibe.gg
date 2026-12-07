---
name: templates-publish-checklist
description: Use as the final gate before publishing or submitting a reusable Fibe Compose template - covers validation, service modeling, routing, variables, secrets, and security checks.
---

# Publish checklist

Walk through this checklist before publishing a reusable Fibe Compose template (including Enterprise Bazaar templates). Fix any failing check and re-validate before submitting.

## Mandatory gates

1. **Valid YAML**: parses cleanly with no syntax or indentation errors.
2. **Compose root shape**: root is a mapping with `services:` where every service entry is a mapping.
3. **Validation passes**: `fibe_schema(resource: "compose", operation: "validate", payload: {"compose_yaml": "..."})` returns valid with all warnings reviewed (pass `"target_type": "task", "job_mode": true` for Enterprise Task templates).
4. **Compile and deploy check**: preview changes on an existing template or Spec with `fibe_templates_change(mode: "preview", ...)` (Enterprise), then test a real deployment on a disposable Host with `fibe_launch`.
5. **Local Compose parity**: starts locally with `docker compose up` once equivalent environment values are supplied.

Passing JSON Schema alone is not sufficient. See [reference-validation-pipeline](reference-validation-pipeline.md).

## Service modeling

- [ ] Static services use `image:` only, with no `fibe.gg/repo_url`.
- [ ] Dynamic services declare `fibe.gg/repo_url` with a valid `https://github.com/...` URL (or configured Gitea host URL in Enterprise).
- [ ] Services with Compose `build:` also declare `fibe.gg/repo_url`.
- [ ] Repository-backed services define an explicit absolute `working_dir` (recommended so Fibe's `source_mount` → `working_dir` → `/app` resolution matches local runs and does not mask image files).
- [ ] Databases, queues, and caches use named volumes for durable state (relative host bind mounts under the Playground directory are supported, while fixed absolute host paths break portability).
- [ ] `depends_on:` expresses startup ordering where needed, and the app retries transient startup failures.
- [ ] No `container_name:`, especially on services with `fibe.gg/zerodowntime: "true"`.

## Labels and routing

- [ ] No unknown `fibe.gg/*` labels.
- [ ] Map-form `labels:` used so dotted label keys can be targeted cleanly by `path:` bindings.
- [ ] Boolean labels use `"true"` / `"false"` strings or YAML booleans (never `yes`/`no`/`on`/`off`/`1`/`0`).
- [ ] `fibe.gg/visibility` is lowercase `external` or `internal`; `fibe.gg/port` is a valid container port (`1..65535`). Parameterize whole-label values via `x-fibe.gg.variables.<NAME>.path` rather than whole-node `$$var__NAME`.
- [ ] User-facing HTTP uses `fibe.gg/port` (raw Compose `ports:` is stripped by default with a warning and does not create a Traefik route).
- [ ] `fibe.gg/subdomain` is set only when the default service-name subdomain is not desired.
- [ ] `fibe.gg/path_rule` uses only `Path`, `PathPrefix`, or `PathRegexp` (never `Host`, `Headers`, `Method`, `Query`, or `ClientIP`).
- [ ] Admin consoles use `fibe.gg/visibility: internal` (Basic Auth) alongside `fibe.gg/port`.
- [ ] Non-Fibe labels are intentional and safe.

## Zero-downtime

Enable `fibe.gg/zerodowntime: "true"` **only** when:
- [ ] The service is exposed via `fibe.gg/port`.
- [ ] The service speaks HTTP and can run multiple concurrent replicas safely.
- [ ] The readiness endpoint returns HTTP 2xx only when the app and dependencies are ready.
- [ ] Neither `container_name:` nor preserved raw `ports:` (`preserve_ports: true`) is present.
- [ ] Any custom `fibe.gg/healthcheck_*` durations use `Nms`/`Ns`/`Nm`, keep `timeout < interval`, and give enough `start_period` for cold boot.

## Variables

- [ ] Every variable key matches `^[A-Za-z0-9_]+$`.
- [ ] Every variable defines a non-empty `name:`.
- [ ] Defaults are literal, safe, and realistic (no `$$var__*`, `$$random__*`, or `$$root_domain` inside `default:`).
- [ ] `validation:` regexes are wrapped in `/.../`.
- [ ] Whole-node values use `path:` / `paths:` (without `\.` escaping); inline `$$var__NAME` is used only for string fragments.
- [ ] No real credentials in `default:`, `environment:`, `configs:`, or scripts. Use `random: true` for generated per-Spec secrets and Secret Vault / Job ENV (Enterprise) for external credentials.
- [ ] No undeclared `$$var__NAME` references and no unused variable declarations.

## Metadata

- [ ] `x-fibe.gg.metadata.description` clearly explains what the template runs.
- [ ] `x-fibe.gg.metadata.category` is set to a discoverable category (Web, CI, Operations, Database, Productivity, Development, AI, Storage).
- [ ] Enterprise Task fields (`job_mode`, `schedule_config`, `trigger_config`) appear only on Task templates (with at least one `fibe.gg/job_watch: "true"` service and zero exposed services).
- [ ] Environment-specific IDs (`host_id`, `repository_id`) are omitted or documented clearly for shared templates.
- [ ] `trigger_config.event_type` is `push` or `pull_request`.

## Runtime quality

- [ ] Exposed web services bind `0.0.0.0` inside their container.
- [ ] Dev templates specify live-reload commands and document dev mode in `description`.
- [ ] Production templates set `fibe.gg/production: "true"` unless live source mounting is intended.
- [ ] Setup and migration steps are explicit (`setup` service with `depends_on: service_completed_successfully` or entrypoint script).
- [ ] Healthchecks do not depend on external internet reachability.
- [ ] Production templates pin stable image tags rather than `:latest`.

## Security rejects

Revise templates that:
- [ ] Expose admin panels (pgAdmin, MinIO Console, Sidekiq dashboard) publicly instead of `fibe.gg/visibility: internal`.
- [ ] Hardcode tokens, passwords, private internal hostnames, or customer-specific paths.
- [ ] Mount the Docker socket (`/var/run/docker.sock`) or run `privileged: true` without an explicit, documented reason.
- [ ] Require arbitrary absolute host paths (`/data/...`, `/mnt/...`).
- [ ] Rely on raw Compose `ports:` for non-HTTP public traffic.

## Frequent pre-publish mistakes

- Expecting raw Compose `ports:` to create a public HTTPS route (Fibe strips `ports:` by default with a warning; add `fibe.gg/port` for Traefik routing).
- Capitalizing `fibe.gg/visibility: External` (must be lowercase `external` or `internal`).
- Using `yes`/`on`/`1` for boolean labels.
- Using `Host(...)` inside `fibe.gg/path_rule`.
- Leaving unused or undeclared variables, or using `\.` escaping inside `path:`.
- Expecting container-time environment variables to configure `fibe.gg/*` labels (labels are evaluated before containers start).
- Enabling `fibe.gg/zerodowntime: "true"` on a stateful singleton database.

## Final verification

- [ ] Compare structure against the closest playbook in [convert-compose-to-fibe](convert-compose-to-fibe.md).
- [ ] Double-check edge-case label rules in [reference-fibe-labels](reference-fibe-labels.md).
- [ ] Run `fibe_schema(resource: "compose", operation: "validate", payload: {"compose_yaml": "..."})`.
- [ ] Preview with `fibe_templates_change(mode: "preview", ...)` (Enterprise) and test-deploy on a disposable Host with `fibe_launch`.
- [ ] Document exposed routes, required variables, and verification results in the template description.

## After publishing

- [ ] Test a fresh launch on a clean Host to confirm required variables and defaults work out of the box.
- [ ] Capture launch verification notes and screenshots (or attach them to an Enterprise Agent Mutter when verifying with an Agent).
- [ ] Keep pinned image tags updated periodically.

## Related skills

[reference-validation-pipeline](reference-validation-pipeline.md), [common-errors-and-fixes](common-errors-and-fixes.md), [reference-fibe-labels](reference-fibe-labels.md), [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [decide-zero-downtime](decide-zero-downtime.md), [recipe-add-metadata](recipe-add-metadata.md), [decide-secrets-and-randoms](decide-secrets-and-randoms.md).
