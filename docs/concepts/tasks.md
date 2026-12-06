---
title: Tasks
description: "A Task runs a task and finishes: tests, migrations, backups, scheduled jobs, CI on push. Plain Compose, with Fibe enforcing one-shot rules."
slug: /concepts/tasks
sidebar_position: 8
image: /img/og/concepts-tasks.png
keywords: [Task, job mode, scheduled job, cron, VCS trigger, CI, Job ENV, watched service]
---

An Enterprise **Task** is a one-shot Compose run with services, logs, and a
terminal. Watched-service exit codes decide success.

Use Tasks for **work that should finish**: tests, migrations, backups, scheduled jobs, CI.

## Good for

- Test suites, lint checks.
- Migrations, schema setup.
- Backups, exports.
- Data syncs, cleanups, doc builds.
- Cron jobs.
- CI on push or PR.

## Not for

- Web apps that stay reachable.
- Background workers that loop.
- Hot-reload dev servers.
- Anything that watches and never exits.

Use a Task for finite work and a [Playground](/concepts/playgrounds/) for long-running services.

## How a Task decides success

Mark each service whose exit determines the outcome with `fibe.gg/job_watch: "true"`.
Every watched service must exit 0. The example watches the test process and runs
PostgreSQL as a helper. [Watch selection and results](/operate/job-configuration/#required-settings)

After cleanup, the Task record keeps its status, watched-service exit codes, and the last 5,000 log lines from each watched service. Terminal lifecycle status alone does not mean success; the saved result and exit codes decide it. Removing or expiring the Task also removes this record.

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: placeholder
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
      timeout: 3s
      retries: 15
  test:
    image: node:20
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/start_command: npm test
      fibe.gg/job_watch: "true"
    depends_on:
      db:
        condition: service_healthy

x-fibe.gg:
  metadata:
    job_mode: true
    description: "Run the test suite against Postgres"
    category: "CI"
```

## What Fibe applies

Fibe starts one replica per service, disables restarts and strips routing
labels. Job cleanup stops the supporting services. [Runtime rules](/operate/job-configuration/#runtime-behavior)

## Plain Compose locally

A Task is a Docker Compose file with Fibe additions on top. `docker compose up` runs the same file locally for debugging. The only Fibe-specific piece is the watched-service marker.

## Schedules & triggers

| Mode | Settings | Use for |
| --- | --- | --- |
| **Manual** | (none) | Click to run. |
| **Scheduled** | `schedule_config`: cron expression and target Host. | Daily backups, hourly syncs, weekly reports. |
| **Triggered** | `trigger_config`: event, branch, Repository, and target Host. | CI on push or pull request. |

A Task can use both; every event starts a separate run.

The gear on a `/tasks` row opens the Spec's Triggers modal. There users can also choose **ENV packs for scheduled runs**; every run from that job-mode Spec inherits them. See [ENV packs](/concepts/env-packs/).

See [Authoring → Execution modes](/authoring/execution-modes/), [`mode-schedule-cron`](/reference/mode-schedule-cron/), [`mode-trigger-vcs`](/reference/mode-trigger-vcs/).

<figure className="screenshot">
  <img src="/img/screens/enterprise/schedule.jpg" alt="Schedule and Triggers dialog with Git event trigger, branch, repository, Host, Agent and prompt template" loading="lazy" />
  <figcaption>Spec → Schedule & Triggers: run a Task on a schedule or on a Git push.</figcaption>
</figure>

## Job ENV: credentials for Task runs

Tasks often need reusable credentials such as deploy tokens, API keys, and backup passwords.

Store them as **Job ENV entries**. Two scopes:

- **Global Job ENV**: available to every Task.
- **Repository-scoped Job ENV**: applies only when the Task is tied to that repository.

Prefer Job ENV over template variables when a credential is reused across many runs. See [Security → Secret Vault & Job ENV](/advanced/secrets/).

:::info Pull-request runs never receive secrets
Pull-request runs receive only non-secret Job ENV values because the code is untrusted. Push, scheduled, and manual runs receive both.
:::

Besides the Job ENV entries, every Task run gets **built-in variables** describing the run: `FIBE_REPOSITORY_URL` / `FIBE_REPOSITORY_OWNER` / `FIBE_REPOSITORY_NAME`, `FIBE_BRANCH`, `FIBE_COMMIT_SHA`, `FIBE_TRIGGER_EVENT`, and ids for the Repository, the Spec, and the run. For each source-connected service, Compose interpolation can also use `FIBE_SERVICES_<SERVICE_TOKEN>_PATH`: the on-host path of that service's checkout, where the token is the service name uppercased with non-alphanumerics replaced by `_`. Use it in the compose file (for example in a `volumes:` entry), but don't assume it is set as an environment variable inside containers.

## Example: nightly backup

Scheduled Task that dumps a database at 03:00 UTC:

```yaml
services:
  backup:
    image: my-org/backup-tool:1.4
    environment:
      DB_URL: postgres://user:pass@db.example.com:5432/app
      S3_BUCKET: backups.example.com
    command: ["./backup-now.sh"]
    labels:
      fibe.gg/job_watch: "true"

x-fibe.gg:
  variables:
    DB_URL: {name: "Database URL", required: true, path: services.backup.environment.DB_URL}
  metadata:
    job_mode: true
    description: "Nightly database backup to S3"
    category: "Operations"
    schedule_config:
      enabled: true
      cron: "0 3 * * *"
      host_id: 1
```

Store `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` as secret Job ENV entries. Fibe injects them without writing secrets into the Template.

## FAQ

<details>
<summary>How long can a Task run?</summary>

A Task can run for about four hours. At timeout, Fibe marks it Error, removes its containers, and does not collect container logs. Completed runs keep watched-service logs and exit codes; supporting-service logs are discarded.
</details>

<details>
<summary>Task takes longer than its schedule period?</summary>

Stateless runs may overlap. Stateful runs with persisted volumes queue oldest first. Use a longer interval or an application lock when stateless runs must not overlap.
</details>

<details>
<summary>Multiple branches on one Task?</summary>

No wildcards. One Task per branch. Explicit configuration is clearer than wildcard surprises.
</details>

<details>
<summary>`push` vs `pull_request`?</summary>

- **push**: fires when the named branch receives a commit.
- **pull_request**: fires when a PR is opened or updated and the PR's **source branch** matches the configured branch. Code under test is the PR head.
</details>

<details>
<summary>Do triggered runs retry?</summary>

Repeated deliveries can reuse an existing firing. For pull requests, a replay
on the same branch with the same head commit reuses the original firing.
`max_retries` limits requested CI retries. Temporary admission failures have
their own retry handling.
</details>

<details>
<summary>Why did a trigger turn itself off?</summary>

If the target Host is disabled or in error, the trigger disables itself instead of queuing a run. Re-enable it after the Host recovers.
</details>

<details>
<summary>Agent to debug a Task?</summary>

Yes. A Agent can fetch run logs. Trigger settings can also send failed-exit logs to a chosen Agent. Timeouts and failures before service start do not send them; check run history instead. The Agent is not part of the watched service.
</details>

## Related

- [Playgrounds](/concepts/playgrounds/): long-running counterpart.
- [Authoring → Execution modes](/authoring/execution-modes/).
- [Security → Secret Vault & Job ENV](/advanced/secrets/).
- Reference: [`mode-job-task`](/reference/mode-job-task/), [`mode-schedule-cron`](/reference/mode-schedule-cron/), [`mode-trigger-vcs`](/reference/mode-trigger-vcs/), [`playbook-test-runner`](/reference/playbook-test-runner/), [`playbook-cron-scheduled`](/reference/playbook-cron-scheduled/).
