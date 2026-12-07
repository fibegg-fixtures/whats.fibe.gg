---
name: mode-trigger-vcs
description: "Use to add `x-fibe.gg.metadata.trigger_config` to an Enterprise job-mode template - `event_type: push|pull_request`, repo URL, branch, Repository and Host binding, and `source_defaults` auto-fill."
---

# Mode: VCS-triggered job templates (Enterprise)

VCS-triggered Tasks are an **Enterprise** feature. A VCS-triggered template runs a Task whenever a matching GitHub or Gitea event arrives (a branch `push` or a `pull_request` event).

## Required pieces

1. `x-fibe.gg.metadata.job_mode: true`.
2. At least one service with `fibe.gg/job_watch: "true"` and no exposed services (`fibe.gg/port`).
3. `x-fibe.gg.metadata.trigger_config` with:
   - `enabled` (boolean)
   - `event_type`: `push` (default) or `pull_request`
   - `repo_url` (GitHub HTTPS URL or configured Gitea host URL) and/or `repository_id` (positive integer or string form)
   - `branch` (exact branch name; wildcards such as `"*"` are not supported)
   - `host_id` (positive integer or string form)
   - Optional auto-fix fields: `agent_id`, `max_retries`, `prompt_template` (at most 16 `{{logs}}` placeholders)

```yaml
x-fibe.gg:
  metadata:
    description: "Run tests on every push to main"
    category: "CI"
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: push
      repo_url: https://github.com/owner/repo
      branch: main
      repository_id: 1
      host_id: 1
```

## `event_type`

Allowed values: `push` or `pull_request` (defaults to `push` when omitted). Other values such as `pr`, `merge`, or `tag` are rejected.

- **`push`**: fires when commits are pushed to `branch` (tag pushes and branch deletions do not fire).
- **`pull_request`**: fires when a pull request is `opened`, `synchronize`d, or `reopened` and the PR's **source (head) branch** equals `branch`. Pull-request triggers test the PR head branch, not PRs that merely target `branch`.

## `source_defaults: true`

When `metadata.source_defaults: true` is set on a template imported from a source Repository, Fibe fills missing `trigger_config.repo_url` and `trigger_config.branch` values from that source Repository:

```yaml
x-fibe.gg:
  metadata:
    description: "CI test runner"
    category: "CI"
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: push
      # repo_url and branch auto-fill from the source Repository
      repository_id: 1
      host_id: 1
```

Explicit `repo_url` and `branch` values take precedence over `source_defaults`.

## Ownership and permissions

The `repository_id`, `host_id`, and optional `agent_id` must all belong to the same workspace owner as the Spec (Personal or the same Team). Runtime validation rejects any `trigger_config` whose Repository lacks access or webhook configuration.

## What happens on each matching event

1. GitHub or Gitea delivers the webhook to Fibe.
2. Fibe matches the event type and branch against enabled triggers.
3. For each match, Fibe creates a Task run on `host_id` (checking out the event branch/commit; pull-request runs withhold secret Job ENV entries).
4. Fibe forces `restart: "no"` and `deploy.replicas: 1` on every service.
5. Stateless Tasks (`persist_volumes: false`) run overlapping events in parallel; stateful Tasks (`persist_volumes: true`) queue overlapping runs one at a time.
6. When all watched services exit, Fibe records status, logs, and duration in Task history and sends configured notifications inside Fibe (no commit status check is posted back to GitHub or Gitea).

## Worked example: PR test runner

```yaml
services:
  test:
    image: node:22
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/start_command: npm ci && npm test
      fibe.gg/job_watch: "true"
      fibe.gg/production: "false"

x-fibe.gg:
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      path: services.test.labels.fibe.gg/repo_url
    BRANCH:
      name: "Branch"
      required: true
      default: "main"
      path: services.test.labels.fibe.gg/branch

  metadata:
    description: "Run npm test on every PR opened from develop"
    category: "CI"
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: pull_request
      branch: develop   # matches the PR's source (head) branch
      repository_id: 1
      host_id: 1
```

## Combining with a schedule

A single job-mode template can define both `trigger_config` and `schedule_config` (for example, running CI on every push plus a nightly scheduled run). Each trigger source fires independently.

## Pitfalls

- **Invalid `event_type`**: only `push` and `pull_request` are valid.
- **Wildcard `branch: "*"`**: not supported; match a concrete branch name.
- **Expecting PR triggers to match the base branch**: `pull_request` triggers match the PR's source (head) branch (`pull_request.head.ref`).
- **Overlapping runs**: stateless Tasks (`persist_volumes: false`) run concurrent events in parallel; enable `persist_volumes: true` to queue runs sequentially, or guard shared resources in the job script.
- **Re-running on every push to a PR**: `pull_request` triggers fire on `opened`, `synchronize`, and `reopened` events.
- **Secrets missing on PR runs**: secret Job ENV entries are intentionally withheld from pull-request-triggered runs.

## Related skills

[mode-job-task](mode-job-task.md), [mode-schedule-cron](mode-schedule-cron.md), [decide-job-mode](decide-job-mode.md), [recipe-add-metadata](recipe-add-metadata.md), [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [playbook-test-runner](playbook-test-runner.md).
