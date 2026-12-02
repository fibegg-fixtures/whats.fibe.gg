---
title: Execution modes
description: "A template runs in one of four shapes: long-running HTTP, Task, scheduled Task, triggered Task. Decide first; everything else follows."
slug: /authoring/execution-modes
sidebar_position: 8
image: /img/og/authoring-execution-modes.png
keywords: [execution modes, job_mode, schedule, trigger, cron, push, pull_request]
---

A template runs in one of four shapes. Decide first; everything else follows.

## Long-running HTTP

The default. Just expose your services with `fibe.gg/port` and they stay up until you stop them. No special settings needed.

## Task (one-shot)

:::info[Enterprise]
Tasks are Enterprise-only; Community installations do not have them.
:::

Use an Enterprise Task for work that exits, such as tests or migrations. Enable
`x-fibe.gg.metadata.job_mode` and explicitly select the services whose exit codes
determine the result. [Watch selection and runtime rules](/operate/job-configuration/#required-settings) · [Minimal example](/operate/job-configuration/#minimal-example)

## Scheduled (cron)

:::info[Enterprise]
Scheduled Tasks are Enterprise-only; Community installations do not have them.
:::

A Task that fires on a recurring schedule. Add `schedule_config` with `enabled`, a cron expression, and the target Host.

| Cron | Meaning |
| --- | --- |
| `0 3 * * *` | daily at 03:00 |
| `*/5 * * * *` | every 5 minutes |
| `0 */2 * * *` | every 2 hours |
| `0 0 1 * *` | first of every month at midnight |
| `30 6 * * 1-5` | 06:30, Mon-Fri |

The `cron` field accepts standard five-field cron and plain-language schedules such as `every day at 9am` or `every 5 minutes`. Invalid expressions are rejected when the template is saved or imported. There is no minimum interval, so a schedule can run every minute.

:::caution Overlap
Jobs can overlap when they run longer than their period. **Stateful (Persist Volumes)** Tasks queue runs and execute them one at a time. Otherwise, use a period longer than the maximum job time or guard the job with a lock. The [Tasks](/concepts/tasks/) page covers runtime limits, result retention, and queueing.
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

:::info[Enterprise]
Triggered Tasks are Enterprise-only; Community installations do not have them.
:::

A Task that fires on a Git event. Add `trigger_config` with the event type (`push` or `pull_request`), the repo URL, branch, the Repository the source is connected through, and the target Host.

- **push** fires when the named branch itself receives a commit.
- **pull_request** fires when a PR is opened or updated whose source (head) branch matches `branch`; that head branch is also the code under test. Set `branch` to the branch PRs are made from: matching on the PR's target branch isn't supported.
- Wildcards across many branches aren't supported: make a template per shape.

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

## You can combine schedules and triggers

:::info[Enterprise]
Schedules and triggers are Enterprise-only.
:::

A Task can be both scheduled (run every night) and triggered (run on every push). Each event fires its own run.

## Related

- [Tasks & automated jobs](/concepts/tasks/) (Enterprise): the concept page.
- Reference: [`mode-job-task`](/reference/mode-job-task/), [`mode-schedule-cron`](/reference/mode-schedule-cron/), [`mode-trigger-vcs`](/reference/mode-trigger-vcs/), [`decide-job-mode`](/reference/decide-job-mode/).
