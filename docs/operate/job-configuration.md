---
title: Job configuration
description: Required settings, watched-service rules, exit-code evaluation, and lifetime defaults for Enterprise one-shot Tasks.
slug: /operate/job-configuration
sidebar_position: 4
image: /img/og/operate-job-configuration.png
keywords: [job_mode, task, watched service, job result, ttl]
---

:::info[Enterprise]
Job-mode Specs and Tasks are Enterprise-only; Community installations do not have them.
:::

Job-mode Specs run as one-shot [Tasks](/concepts/tasks/) for tests, backups, data syncs, migrations, report generation, and other finite work.

## Required settings

Validation requires three conditions on every job-mode Spec:

1. Set `x-fibe.gg.metadata.job_mode: true`.
2. Mark **at least one** service with `fibe.gg/job_watch: "true"` and give it a command that exits when done. Validation rejects a job-mode Spec with no watched services.
3. Do not enable service exposure (`fibe.gg/expose` / `fibe.gg/port`) on any service. Validation rejects job-mode Specs that expose services.

Only services explicitly labeled `fibe.gg/job_watch: "true"` determine the Task's result. Leave `fibe.gg/job_watch` unset on long-running helper services (such as a database or browser sidecar).

## Result rules

Fibe polls watched services until they exit:

- Exit code `0` marks that watched service as succeeded.
- Any non-zero exit code marks that watched service as failed.
- The Task succeeds only when **every** watched service exits `0`.
- If any watched service exits non-zero, the Task fails immediately.

Fibe records each watched service's exit code, completion timestamp, and final log tail (up to 5,000 lines) in the Task result so outcomes remain inspectable after container cleanup.

The default completion budget is 1,440 polls at 10-second intervals (about four hours), configurable by the installation administrator. If a watched service does not exit within that budget, Fibe marks the Task as failed and schedules runtime cleanup. Ensure watched commands terminate cleanly or split longer workloads into smaller runs.

## Runtime behavior

For job-mode Specs, Fibe enforces one-shot runtime defaults:

- Services run as finite jobs, never exposed to public traffic.
- Each service runs as a single replica.
- Container restart policies are disabled.
- Source mounts work normally for CI workflows against connected Repositories.

Unwatched helper services (for example PostgreSQL, Redis, or a headless browser) start alongside watched services and are torn down automatically once the watched services finish.

## Lifetime

New Task Playgrounds default to **Never Expire**, matching regular Playgrounds. When expiration is enabled without an explicit deadline (or when extending a Task without specifying a duration), Fibe uses the operator-configured `job_playground_ttl_hours` fallback (1 hour by default).

Expiration is separate from completion: when watched services finish, Fibe cleans up the runtime containers while preserving the Task record and its captured exit codes and log tails. Deleting or expiring the Task removes that saved record.

## Minimal example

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
    job_mode: true
    description: "Run npm test"
    category: "CI"
```

## Related

- [Execution modes](/authoring/execution-modes/)
- [Tasks](/concepts/tasks/)
- [Common problems](/operate/common-problems/)
