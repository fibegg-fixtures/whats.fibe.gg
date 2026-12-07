---
title: Execution modes
description: "A template runs in one of four shapes: long-running HTTP, Task, scheduled Task, triggered Task. Decide first; everything else follows."
slug: /authoring/execution-modes
sidebar_position: 8
image: /img/og/authoring-execution-modes.png
keywords: [execution modes, job_mode, schedule, trigger, cron, push, pull_request]
---

A template runs in one of four shapes. Pick the shape first; labels, routing, and settings follow from it.

## Long-running HTTP

The default in both Community and Enterprise. Add `fibe.gg/port` to services that should receive HTTPS traffic and leave them running until stopped. No execution-mode metadata is required.

:::info[Enterprise]
Tasks, scheduled Tasks, and triggered Tasks are Enterprise-only. Community installations run long-running Playgrounds.
:::

## Task (one-shot)

Use an Enterprise Task for work that finishes and exits, such as tests, backups, or migrations. Set `x-fibe.gg.metadata.job_mode: true`, mark at least one service whose exit code determines the outcome with `fibe.gg/job_watch: "true"`, and leave all services unexposed (no `fibe.gg/port`).

See [Job configuration](/operate/job-configuration/#required-settings) and the [minimal Task example](/operate/job-configuration/#minimal-example).

## Scheduled (cron)

A Task that runs on a recurring schedule (Enterprise). Add `schedule_config` under `x-fibe.gg.metadata` with `enabled: true`, a `cron` expression, and the target `host_id`:

| Expression | Meaning |
| --- | --- |
| `0 3 * * *` | Daily at 03:00 |
| `*/5 * * * *` | Every 5 minutes |
| `0 */2 * * *` | Every 2 hours |
| `0 0 1 * *` | First of every month at midnight |
| `30 6 * * 1-5` | 06:30, Monday through Friday |

The `cron` field accepts standard five-field POSIX cron expressions, macros such as `@daily`, and plain-language schedules such as `every day at 9am`, `every 5 minutes`, or `every weekday at 17:30`. Invalid schedules are rejected when the template is saved or imported. There is no minimum interval.

:::caution Overlap
Stateless runs can overlap if a run takes longer than the schedule interval. **Stateful (Persist Volumes)** Tasks queue overlapping runs and execute them one at a time. For stateless Tasks, choose an interval longer than the maximum run time or guard shared state with a lock. See [Tasks](/concepts/tasks/) for runtime limits, retention, and queueing.
:::

```yaml
x-fibe.gg:
  metadata:
    job_mode: true
    description: "Nightly backup to S3"
    category: "Operations"
    schedule_config:
      enabled: true
      cron: "0 3 * * *"
      host_id: 1
```

## Triggered (push or pull request)

A Task that runs in response to a Git event (Enterprise). Add `trigger_config` under `x-fibe.gg.metadata` with `enabled: true`, the `event_type` (`push` or `pull_request`), `repo_url`, `branch`, `repository_id`, and the target `host_id`:

- **`push`** fires when the named branch receives a commit.
- **`pull_request`** fires when a pull request is opened, reopened, or updated whose source (head) branch matches `branch`; that head branch is also the code checked out for the run. Matching on a pull request's base (target) branch is not supported.
- Branch wildcards such as `*` are not supported; create separate Specs when different branches need separate triggers.

```yaml
x-fibe.gg:
  metadata:
    job_mode: true
    description: "Run tests on every push to main"
    category: "CI"
    trigger_config:
      enabled: true
      event_type: push
      repo_url: https://github.com/owner/repo
      branch: main
      repository_id: 1
      host_id: 1
```

## Schedules and triggers combine

An Enterprise Task can carry both `schedule_config` and `trigger_config` — for example, running nightly and on every push to `main`. Each trigger or schedule fires its own run (queued one at a time if the Spec is stateful).

## Related

- [Tasks & automated jobs](/concepts/tasks/) (Enterprise): Task lifecycle, retention, and monitoring.
- Reference: [`mode-job-task`](/reference/mode-job-task/), [`mode-schedule-cron`](/reference/mode-schedule-cron/), [`mode-trigger-vcs`](/reference/mode-trigger-vcs/), [`decide-job-mode`](/reference/decide-job-mode/).
