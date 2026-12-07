---
name: mode-schedule-cron
description: "Use to add `x-fibe.gg.metadata.schedule_config` to an Enterprise job-mode Fibe template - cron and plain-language schedules, timezone handling, `host_id` requirement, and stateful queueing."
---

# Mode: scheduled job templates (Enterprise)

Scheduled Tasks are an **Enterprise** feature. A scheduled template is a job-mode Spec (`job_mode: true`) that Fibe launches automatically according to `schedule_config`. Each firing starts a Task, waits for watched services to exit, records status and logs, and cleans up the runtime.

## Required pieces

1. `x-fibe.gg.metadata.job_mode: true`.
2. At least one service with `fibe.gg/job_watch: "true"` and no exposed services (`fibe.gg/port`).
3. `x-fibe.gg.metadata.schedule_config` with `enabled`, `cron`, and `host_id`.

```yaml
x-fibe.gg:
  metadata:
    description: "Nightly DB backup"
    category: "Operations"
    job_mode: true
    schedule_config:
      enabled: true
      cron: "0 3 * * *"          # 3:00 daily, UTC by default
      host_id: 1
```

## `cron` field

The scheduler accepts three schedule styles:

1. **5-field POSIX cron expressions** (minute, hour, day-of-month, month, day-of-week):
   ```
   0 3 * * *          ← daily at 03:00
   */5 * * * *        ← every 5 minutes
   0 */2 * * *        ← every 2 hours
   0 0 1 * *          ← first of every month at midnight
   30 6 * * 1-5       ← 06:30 Monday through Friday
   ```
2. **Standard cron macros**: `@daily`, `@hourly`, `@weekly`, `@monthly`, `@yearly`.
3. **Plain-language schedules**:
   ```
   every day at 9am
   every 5 minutes
   every weekday at 17:30
   every monday at 9am in Asia/Kolkata
   ```

Schedules default to **UTC** unless an IANA timezone name (`America/New_York`, `Europe/Berlin`), timezone alias (`CET`), or offset (`+09:00`) is appended (or set in the Spec schedule timezone field). Unknown timezones and malformed expressions are rejected when saving (`invalid schedule format`).

## `host_id`

The Host where each scheduled Task runs (**required** when enabled). It must reference an active Host owned by the same workspace as the Spec (a Personal Host for a Personal Spec, or a Host owned by the same Team for a Team Spec). Accepts a positive integer or its string form (`1` or `"1"`).

```yaml
schedule_config:
  enabled: true
  cron: "0 3 * * *"
  host_id: 1                   # integer or "1"
```

## `enabled`

Boolean. Set `enabled: false` to ship a schedule definition without auto-firing until explicitly enabled.

## Combining with `trigger_config`

A job-mode template can define both `schedule_config` and `trigger_config`. Fibe triggers runs independently for scheduled times and matching Git events:

```yaml
x-fibe.gg:
  metadata:
    job_mode: true
    schedule_config:
      enabled: true
      cron: "0 3 * * *"
      host_id: 1
    trigger_config:
      enabled: true
      event_type: push
      repo_url: https://github.com/owner/repo
      branch: main
      repository_id: 1
      host_id: 1
```

## Runtime behavior

- Creates a Task run from the Spec on `host_id` at each scheduled firing.
- Forces `restart: "no"` and `deploy.replicas: 1` on every service.
- Completes when all watched services exit and records pass/fail status, logs, and duration.
- Tears down the ephemeral runtime after completion (preserving persistent volumes when `persist_volumes: true`).
- **Overlapping runs**: stateless Tasks (`persist_volumes: false`) run concurrently; stateful Tasks (`persist_volumes: true`) queue overlapping runs and execute them one at a time.

## Inspecting run history

List past runs with `fibe_resource_list(resource: "task", params: { ... })`, filtering by `spec_id` to narrow to one Spec. See the [`fibe_resource_list` tool reference](/reference/tools/resource-list/).

## Worked example: nightly Postgres backup

```yaml
services:
  backup:
    image: postgres:17
    environment:
      PGHOST: db.example.internal
      PGUSER: postgres
      PGPASSWORD: placeholder
      PGDATABASE: app
      S3_BUCKET: backups
      S3_KEY_ID: key-id
      S3_SECRET: placeholder
    command:
      - /bin/bash
      - -ec
      - |
        TS=$$(date -u +%Y%m%dT%H%M%SZ)
        FILE=/tmp/$${PGDATABASE}-$${TS}.sql.gz
        pg_dump --no-owner | gzip > "$$FILE"
        AWS_ACCESS_KEY_ID="$$S3_KEY_ID" AWS_SECRET_ACCESS_KEY="$$S3_SECRET" \
          aws s3 cp "$$FILE" "s3://$$S3_BUCKET/$$(basename "$$FILE")"
    labels:
      fibe.gg/job_watch: "true"
    restart: "no"

x-fibe.gg:
  metadata:
    description: "Nightly Postgres → S3 backup"
    category: "Operations"
    job_mode: true
    schedule_config:
      enabled: true
      cron: "0 3 * * *"
      host_id: 1

  variables:
    PG_HOST:
      name: "Postgres host"
      required: true
      path: services.backup.environment.PGHOST
    PG_USER:
      name: "Postgres user"
      required: true
      default: "postgres"
      path: services.backup.environment.PGUSER
    PG_PASS:
      name: "Postgres password"
      required: true
      secret: true
      sensitive: true
      path: services.backup.environment.PGPASSWORD
    PG_DB:
      name: "Postgres database"
      required: true
      path: services.backup.environment.PGDATABASE
    S3_BUCKET:
      name: "S3 bucket"
      required: true
      path: services.backup.environment.S3_BUCKET
    S3_KEY_ID:
      name: "S3 access key ID"
      required: true
      secret: true
      path: services.backup.environment.S3_KEY_ID
    S3_SECRET:
      name: "S3 secret access key"
      required: true
      secret: true
      sensitive: true
      path: services.backup.environment.S3_SECRET
```

## Pitfalls

- **`schedule_config` without `job_mode: true`**: schedules apply only to job-mode Task Specs.
- **Missing `host_id`**: saving an enabled schedule requires a target Host owned by the same workspace.
- **Invalid expression or unknown timezone**: rejected on save with `invalid schedule format`.
- **Overlapping runs**: stateless Tasks (`persist_volumes: false`) spawn parallel runs if a firing arrives while the previous run is still active. Enable `persist_volumes: true` (to queue runs one at a time), guard with an application lock, or widen the schedule cadence so the interval exceeds maximum job duration.
- **Mistaking UTC for local time**: specify an explicit IANA timezone (such as `every day at 9am in America/New_York`) or verify timestamps in the Task run history and logs.

## Related skills

[mode-job-task](mode-job-task.md), [mode-trigger-vcs](mode-trigger-vcs.md), [decide-job-mode](decide-job-mode.md), [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [playbook-cron-scheduled](playbook-cron-scheduled.md).
