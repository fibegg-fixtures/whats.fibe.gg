---
name: mode-job-task
description: "Use to convert a Docker Compose template into an Enterprise Fibe job-mode template (Task) with `fibe.gg/job_watch`, `x-fibe.gg.metadata.job_mode: true`, and runtime Task constraints."
---

# Mode: job-mode templates (Tasks — Enterprise)

Tasks are an **Enterprise** feature. A Task launches a job-mode Spec, waits for all watched services to exit, records pass/fail status and logs, and tears down the ephemeral runtime. Use Tasks for CI test suites, database migrations, backups, and one-shot data jobs.

## Required pieces

1. **Metadata job flag**: `x-fibe.gg.metadata.job_mode: true`.
2. **At least one watched service**: mark every service whose exit code determines the Task outcome with `fibe.gg/job_watch: "true"`. Validation rejects `job_mode: true` if no service declares `fibe.gg/job_watch: "true"`.
3. **No exposed services**: validation rejects `job_mode: true` if any service enables HTTP exposure (`fibe.gg/port`).

Optional but recommended:
- `x-fibe.gg.metadata.description` and `category` for clarity.
- `x-fibe.gg.metadata.source_defaults: true` when importing the template from a Repository.

## Minimum example

```yaml
services:
  test:
    image: node:22
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/start_command: npm test
      fibe.gg/job_watch: "true"
      fibe.gg/production: "false"

x-fibe.gg:
  metadata:
    description: "Run npm test against the source Repository"
    category: "CI"
    job_mode: true
```

## What Fibe enforces for job-mode Tasks

- **Requires `fibe.gg/job_watch: "true"`** on at least one service and **rejects exposed services** (`fibe.gg/port`) during Spec/Compose validation.
- **Strips any leftover routing labels** before launch; Task services are not user-facing.
- **Forces `restart: "no"`** on every service so exiting containers do not restart.
- **Forces `deploy.replicas: 1`** on every service so work is not duplicated.
- **Completes when all watched services exit** and tears down unwatched helper services (databases, caches, queues).
- **Fails the Task** if any watched service exits non-zero.
- **Queues overlapping stateful runs**: Tasks on Specs with `persist_volumes: true` run one at a time in order; stateless Tasks (`persist_volumes: false`) may run concurrently.

## Watched vs unwatched services

```yaml
services:
  test:
    image: node:22
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/start_command: npm test
      fibe.gg/job_watch: "true"          # WATCHED — defines pass/fail
  db:
    image: postgres:17                    # unwatched — supports the test
  cache:
    image: redis:8-alpine                 # unwatched — supports the test
```

When `test` exits `0`, the Task succeeds and `db` and `cache` are torn down. If multiple services carry `fibe.gg/job_watch: "true"`, every watched service must exit `0` for the Task to succeed.

## Order watched services with `depends_on`

```yaml
services:
  test:
    image: my-app:latest
    labels:
      fibe.gg/job_watch: "true"
    depends_on:
      db:
        condition: service_healthy
      migrate:
        condition: service_completed_successfully
    command: pytest
  migrate:
    image: my-app:latest
    command: bin/rails db:migrate
    restart: "no"
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:17
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
```

Here `migrate` is an unwatched setup step; `test` starts only after `migrate` completes and defines the Task outcome.

## Run-context variables

Task services receive Fibe-managed run-context variables (`FIBE_REPOSITORY_*`, `FIBE_SPEC_ID`, `FIBE_PLAYGROUND_ID`, `FIBE_BRANCH`, `FIBE_COMMIT_SHA`, `FIBE_TRIGGER_EVENT`), and `FIBE_SERVICES_<SERVICE>_PATH` is available for Compose interpolation. See [reference-fibe-managed-env](reference-fibe-managed-env.md). Never store application credentials directly in Compose YAML.

## Job ENV entries (Enterprise)

Job ENV supplies named variables to Task services. An entry can hold an encrypted value directly or reference an owner-bound Secret Vault entry, scoped either owner-wide or to a single Repository. Fibe captures these values when a Task is created, so later edits take effect on subsequent runs.

Precedence rules:
- Secret entries override plain entries with the same key.
- Within the same secrecy level, Repository-scoped entries override owner-wide entries.
- Secret entries are withheld from pull-request-triggered Tasks.
- Keys beginning with `FIBE_` are rejected because they are reserved for run context.

Use Job ENV for Task credentials such as registry tokens. Use an ENV pack for reusable settings attached to Specs or Playgrounds. See [fibe-security-access-and-integrations](fibe-security-access-and-integrations.md).

## When not to use job mode

- Long-running HTTP services: use a standard Playground Spec.
- Services that need public or internal HTTPS URLs: job-mode validation rejects exposed services.
- Scheduled work that must stay behind an HTTP endpoint: run an in-app scheduler in a Playground or run a separate Task Spec alongside it.

## Running a Task

- Manually: `fibe_resource_mutate(resource: "task", operation: "trigger", payload: {...})`.
- Rerun a past Task: `fibe_resource_mutate(resource: "task", operation: "rerun", payload: { id_or_name: <task id or name> })`.
- On a schedule: combine with `metadata.schedule_config` ([mode-schedule-cron](mode-schedule-cron.md)).
- On Git events: combine with `metadata.trigger_config` ([mode-trigger-vcs](mode-trigger-vcs.md)).

## Validation

Validate Task templates with `target_type: "task"` and `job_mode: true`:

```
fibe_schema(
  resource: "compose",
  operation: "validate",
  payload: {
    "compose_yaml": "...",
    "target_type": "task",
    "job_mode": true
  }
)
```

## Common patterns

### Test runner (see [playbook-test-runner](playbook-test-runner.md))

```yaml
services:
  test:
    image: node:22
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/start_command: npm ci && npm test
      fibe.gg/job_watch: "true"
```

### Database migration

```yaml
services:
  migrate:
    image: my-app:latest
    command: bin/rails db:migrate
    environment:
      DATABASE_URL: placeholder
    labels:
      fibe.gg/job_watch: "true"
```

### Backup job

```yaml
services:
  backup:
    image: postgres:17
    environment:
      PGHOST: db.prod.internal
      PGUSER: backup_role
      PGPASSWORD: placeholder
    command: >
      pg_dump --no-owner | gzip | aws s3 cp - s3://my-backups/db.gz
    labels:
      fibe.gg/job_watch: "true"
```

## Pitfalls

- **Omitting `fibe.gg/job_watch: "true"`**: validation rejects `job_mode: true` unless at least one service is watched. See [Job configuration](/operate/job-configuration/#required-settings).
- **Leaving `fibe.gg/port` on a Task service**: validation rejects `job_mode: true` when any service has exposure enabled. Remove `fibe.gg/port` and `fibe.gg/visibility`.
- **Watched service never exits** (starts a dev server or sleep loop): the Task runs until it hits its timeout. Watched services must exit.
- **`container_name:` or `restart: always`**: overridden or misleading in job mode; remove them for clarity.
- **Missing `depends_on`**: if tests run before migrations finish, add `depends_on` with `condition: service_completed_successfully`.

## Related skills

[decide-job-mode](decide-job-mode.md), [mode-schedule-cron](mode-schedule-cron.md), [mode-trigger-vcs](mode-trigger-vcs.md), [recipe-depends-on](recipe-depends-on.md), [playbook-test-runner](playbook-test-runner.md), [playbook-cron-scheduled](playbook-cron-scheduled.md).
