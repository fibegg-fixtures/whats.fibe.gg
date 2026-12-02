---
title: Common problems & fixes
description: Find the checks for template validation, missing variables, Task triggers and services that fail to start.
slug: /operate/common-problems
sidebar_position: 1
image: /img/og/operate-common-problems.png
keywords: [errors, troubleshooting, validation, healthcheck, 502, Invalid Host header, Vite, container binding]
---

Start with the error or symptom. Check the specific validation or runtime
stage before changing the template.

## Template validation

For unknown labels, missing repository inputs, invalid ports or
zero-downtime conflicts, use the
[validation error reference](/reference/common-errors-and-fixes/#schema-and-label-parser-errors).
The [validation pipeline](/reference/reference-validation-pipeline/) explains
which checks run during schema validation, preview and launch.

## Variables

Look up undeclared or unused inputs, regex errors, defaults and path bindings
in the [template variable diagnostics](/reference/common-errors-and-fixes/#template-variables-errors).
Use [variable placement](/authoring/variable-placement/) for examples.

## Triggers & schedules

:::info[Enterprise]
Tasks, triggers and schedules are Enterprise-only; Community installations do not have them.
:::

Check the intended event and branch, repository webhook delivery, Host
availability and the enabled state of the Enterprise Task.
[Schedules and triggers](/concepts/tasks/#schedules--triggers) explains how
these inputs work together.

## Runtime & lifecycle

Use the [runtime diagnostics](/reference/common-errors-and-fixes/#runtime-errors)
when a build, rollout, mirror or Task stalls. For one-shot services and
completion timeouts, see [job configuration](/operate/job-configuration/).

## Subtle behaviors worth knowing

Job-mode overrides, stripped Compose fields, and inline and path variable
precedence are listed in the
[runtime diagnostics reference](/reference/common-errors-and-fixes/#hidden-runtime-inference-no-hard-error-but-behavior-changes).

## Where the app should bind

An exposed service must listen on `0.0.0.0` inside its container. See the
[framework binding examples](/reference/decide-exposure-strategy/) and
[Vite Host configuration](/reference/playbook-nodejs-dev/#vite-specific-essential-for-vite-6).
The process port must match the service's `fibe.gg/port` label.

## Related

- [Service labels](/authoring/service-labels/)
- [Automatic recovery](/operate/automatic-recovery/)
