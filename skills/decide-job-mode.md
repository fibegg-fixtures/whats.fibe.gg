---
name: decide-job-mode
description: Use to decide whether a template should be a long-running Playground service or an Enterprise Task (one-shot job-mode with `job_watch`, scheduled via `schedule_config`, or VCS-triggered via `trigger_config`).
---

# Decide: long-running vs job-mode vs scheduled vs triggered

A Fibe template runs in one of four execution shapes. Long-running Playgrounds work in both Community and Enterprise; job-mode Tasks, schedules, and VCS triggers are **Enterprise** features.

## The four shapes

| Shape | Edition | Marker | Lifecycle |
| --- | --- | --- | --- |
| Long-running Playground | Community & Enterprise | Default (no `job_mode`) | Stays up, serves requests, supports zero-downtime healthchecks. |
| Job-mode (Task) | Enterprise | `x-fibe.gg.metadata.job_mode: true` + `fibe.gg/job_watch: "true"` on at least one service, no exposed services | Starts, waits for all watched services to exit, records pass/fail and logs, tears down. |
| Scheduled Task | Enterprise | Job-mode + `x-fibe.gg.metadata.schedule_config` | Launches a Task on a cron or plain-language schedule. |
| VCS-triggered Task | Enterprise | Job-mode + `x-fibe.gg.metadata.trigger_config` | Launches a Task on Git `push` or `pull_request` events. |

A single Enterprise Task Spec can declare both `schedule_config` and `trigger_config`; Fibe fires runs independently for each.

## Choosing

```
intent
├─ deploy a web app or persistent service
│  └─ long-running Playground (with fibe.gg/port for HTTP services)
│
├─ run finite work that exits (Enterprise)
│  └─ job-mode Task with fibe.gg/job_watch: "true"
│
├─ run finite work on a schedule (Enterprise)
│  └─ job-mode Task + metadata.schedule_config
│
└─ run tests or CI on push / PR (Enterprise)
   └─ job-mode Task + metadata.trigger_config
```

## Long-running Playground (default)

Omit `job_mode`. Add `fibe.gg/port` on any service that should receive HTTPS traffic. Examples: web apps, APIs, dev servers, databases, caches, and background workers. See [convert-compose-to-fibe](convert-compose-to-fibe.md).

## Job-mode Task (Enterprise)

Set **both**:

1. `x-fibe.gg.metadata.job_mode: true`.
2. `fibe.gg/job_watch: "true"` on every service whose exit code determines Task success or failure.

Ensure **no** service enables HTTP exposure (`fibe.gg/port`).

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
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: secret
x-fibe.gg:
  metadata:
    description: "Run npm test against the Repository"
    category: "CI"
    job_mode: true
```

Enforced Task rules:

- Validation rejects `job_mode: true` unless at least one service has `fibe.gg/job_watch: "true"` and zero services have exposure enabled (`fibe.gg/port`).
- Watched services must exit when finished (not start a long-running server or sleep loop).
- Unwatched helper services (databases, queues, caches) stay up while watched services run and are torn down when all watched services exit.
- Fibe forces `restart: "no"` and `deploy.replicas: 1` on every service.
- Stateless Tasks (`persist_volumes: false`) allow overlapping runs in parallel; stateful Tasks (`persist_volumes: true`) queue overlapping runs one at a time so shared volumes are not corrupted.

See [mode-job-task](mode-job-task.md).

## Scheduled Task (Enterprise)

Add `schedule_config` under `x-fibe.gg.metadata`:

```yaml
x-fibe.gg:
  metadata:
    description: "Nightly cleanup job"
    category: "Operations"
    job_mode: true
    schedule_config:
      enabled: true
      cron: "0 3 * * *"      # or plain language such as "every day at 3am"
      host_id: 1             # required, positive integer or string form
```

The `cron` field accepts 5-field POSIX cron expressions, macros (`@daily`, `@hourly`), and plain-language schedules (`every day at 9am`, `every 5 minutes`, `every weekday at 17:30`), defaulting to UTC or honoring an optional timezone suffix (for example `America/New_York`). `host_id` must reference an active Host owned by the same workspace as the Spec (Personal or the same Team).

See [mode-schedule-cron](mode-schedule-cron.md).

## VCS-triggered Task (Enterprise)

Add `trigger_config` under `x-fibe.gg.metadata`:

```yaml
x-fibe.gg:
  metadata:
    description: "Run tests on every push to main"
    category: "CI"
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: push                              # or "pull_request"
      repo_url: https://github.com/owner/repo
      branch: main
      repository_id: 1                              # connected Repository ID
      host_id: 1
```

`event_type` accepts `push` or `pull_request` (which matches the pull request's head branch). Setting `source_defaults: true` auto-fills `repo_url` and `branch` from the source Repository on source-backed imports.

See [mode-trigger-vcs](mode-trigger-vcs.md).

## Compatibility matrix

| Template shape | Exposed services (`fibe.gg/port`)? | `fibe.gg/job_watch: "true"` required? | `restart` honored? | Replicas honored? |
| --- | --- | --- | --- | --- |
| Long-running Playground | Allowed | No | Yes | Yes |
| Job-mode Task (Enterprise) | Rejected by validation | Yes (at least one service) | Forced to `"no"` | Forced to `1` |
| Scheduled Task (Enterprise) | Rejected by validation | Yes (at least one service) | Forced to `"no"` | Forced to `1` |
| Triggered Task (Enterprise) | Rejected by validation | Yes (at least one service) | Forced to `"no"` | Forced to `1` |

## Pitfalls

- **Scheduled HTTP service**: Fibe schedules only job-mode Tasks. For periodic work behind an HTTP server, either run a scheduler inside the long-running service or deploy a separate job-mode Task Spec alongside it.
- **Triggered HTTP preview Playground**: `trigger_config` runs job-mode Tasks, not long-running Playgrounds. Create preview Playgrounds via the API, CLI, or MCP (`fibe_resource_mutate(resource: "playground", operation: "create", ...)`).
- **Missing `job_mode: true` or missing `fibe.gg/job_watch: "true"`**: Set both `x-fibe.gg.metadata.job_mode: true` and `fibe.gg/job_watch: "true"` on at least one service, and remove `fibe.gg/port` from all services.

## Related skills

[mode-job-task](mode-job-task.md), [mode-schedule-cron](mode-schedule-cron.md), [mode-trigger-vcs](mode-trigger-vcs.md), [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [playbook-test-runner](playbook-test-runner.md), [playbook-cron-scheduled](playbook-cron-scheduled.md).
