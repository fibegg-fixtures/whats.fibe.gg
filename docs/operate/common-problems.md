---
title: Common problems & fixes
description: Diagnose template validation errors, missing variables, Host connection failures, Task triggers, and services that fail to start.
slug: /operate/common-problems
sidebar_position: 1
image: /img/og/operate-common-problems.png
keywords: [errors, troubleshooting, validation, healthcheck, 502, Invalid Host header, Vite, container binding]
---

Start from the failing stage — validation, variables, triggers, Host connectivity, or runtime — before editing a Compose file or Template.

## Template validation

For unknown labels, invalid `fibe.gg/repo_url` values, port errors, or zero-downtime conflicts, consult the [validation error reference](/reference/common-errors-and-fixes/#schema-label-parser-and-task-validation-errors). The [validation pipeline](/reference/reference-validation-pipeline/) explains which checks run during schema validation, preview, and launch.

## Variables

Look up undeclared or unused inputs, regex validation errors, defaults, and YAML path bindings in the [template variable diagnostics](/reference/common-errors-and-fixes/#template-variable-and-compile-errors). See [variable placement](/authoring/variable-placement/) for binding examples.

## Triggers & schedules

:::info[Enterprise]
Tasks, triggers, and schedules are Enterprise-only; Community installations do not have them.
:::

Verify the configured Git event and branch name, Repository webhook delivery (GitHub App required for GitHub webhooks), target Host availability, and the Task trigger's enabled toggle. [Schedules & triggers](/concepts/tasks/#schedules--triggers) explains how schedules and Git triggers interact.

## Runtime, Host connectivity, & lifecycle

If a Host cannot be reached or deployments stall during provisioning, run **Test connection** on the [Host](/concepts/hosts/) page to verify SSH access, permissions, and Docker prerequisites.

For stalled builds, rollout failures, repository mirror issues, or Task errors, consult the [runtime diagnostics](/reference/common-errors-and-fixes/#runtime-errors). For one-shot service rules and completion timeouts, see [Job configuration](/operate/job-configuration/).

## Subtle behaviors worth knowing

Job-mode overrides, automatically stripped Compose keys (such as `ports:`), and inline versus path variable precedence are cataloged in the [runtime diagnostics reference](/reference/common-errors-and-fixes/#implicit-runtime-behavior-no-hard-error-but-behavior-changes).

## Where the app should bind

Every exposed service must listen on `0.0.0.0` inside its container rather than `localhost` (`127.0.0.1`), and its listen port must match the service's `fibe.gg/port` label. See the [framework binding examples](/reference/decide-exposure-strategy/) and [Vite Host configuration](/reference/playbook-nodejs-dev/#vite-6-allowed-hosts).

## Related

- [Service labels](/authoring/service-labels/)
- [Automatic recovery](/operate/automatic-recovery/)
- [Cleanup and cascades](/operate/cleanup-and-cascades/)
