---
title: Before publishing
description: Pre-publication checklist for Enterprise Templates published to the Bazaar. Walk through it before marking a version public and after major updates.
slug: /operate/publishing
sidebar_position: 5
image: /img/og/operate-publishing.png
keywords: [publish, Bazaar, checklist, quality, template review, security]
---

:::info[Enterprise]
Templates and Bazaar publication are Enterprise-only; Community installations do not have them.
:::

Walk this checklist before publishing a Template version to the [Bazaar](/concepts/bazaar/), and repeat it after major updates. The goal is simple: anyone launching the Template gets a working environment on the first try without guessing missing values or hidden steps.

:::tip Publishing is per version
Each version has its own **Make public** toggle: private drafts stay private alongside published versions, and unpublishing one version leaves other versions and existing forks intact. Published versions go live immediately with no review queue. See [Publish to the Bazaar](/concepts/bazaar/#publish-to-the-bazaar).
:::

## Review the exact version

Publishing exposes the selected Template version to everyone on the installation. Inspect the exact Compose body, declared variables, image tags, description, and screenshots before clicking **Make public**, and confirm no credentials or private customer details appear anywhere.

## The basics

- The YAML parses cleanly and defines a top-level `services:` map.
- The Template validates cleanly and succeeds in a preview launch.
- The Compose definition also starts on local Docker if equivalent environment values are provided.

## Service modeling

- Static services use `image:` only.
- Dynamic services declare `fibe.gg/repo_url` using an `https://github.com/...` URL (or a configured Gitea host URL, not `ssh://` or `git@`).
- Repository-backed services set an explicit absolute `working_dir` (or `fibe.gg/source_mount`, which falls back to `working_dir` and then `/app`) so container paths stay predictable.
- Databases, caches, and queues use named volumes rather than arbitrary host paths.
- Services declare `depends_on` where startup order matters, while still retrying transient connection errors on boot.
- No fixed `container_name`, especially on services using rolling updates.

## Labels & routing

- No unrecognized `fibe.gg/` labels.
- Boolean labels are quoted strings (`"true"` / `"false"`).
- Exposure values are lowercase and ports are valid integers (or supplied via variables).
- HTTP ingress uses `fibe.gg/port` rather than Compose `ports:` (Fibe strips `ports:` with a warning unless explicitly preserved).
- Custom subdomains are set only when the generated default is unsuitable.
- Path rules use path matchers only (no host, header, method, query, or client-IP matchers).
- Internal-only services use `fibe.gg/visibility: internal` with `fibe.gg/port` for Basic Auth protection.

## Rolling updates (where applicable)

- The service is exposed over HTTP and supports multi-replica concurrency.
- It defines a real HTTP healthcheck endpoint.
- It has no fixed `container_name` and no Compose `ports:`.
- Healthcheck timings are realistic: `timeout` shorter than `interval`, and `start_period` long enough for cold boot.

## Variables

- Every variable has a clear display `name`.
- Defaults are safe to launch as-is on a fresh Host.
- Regex validation patterns are slash-wrapped.
- Whole-value bindings use `path:` or `paths:`; inline `$$var__NAME` is reserved for string fragments.
- No real secrets in `default:`; use `random: true` for generated values and [Secret Vault](/advanced/secrets/) or Job ENV for external credentials.
- No hardcoded passwords anywhere in environment values, config files, or scripts.
- Every `$$var__` reference has a matching declaration, and no declared variable is unused.

## Metadata

- The description states clearly what the Template launches and what it is for.
- The category is accurate and discoverable.
- Any cover image is JPEG, PNG, SVG, or WebP and stays within the size limit (500 KB by default; see [Limits & Quotas](/advanced/limits/)).
- Execution settings (`job_mode`, `schedule_config`, `trigger_config`) appear only on job-mode Templates (which must watch at least one service with `fibe.gg/job_watch: "true"` and expose zero services).
- Triggered Templates specify `push` or `pull_request` as the event type.

## Runtime quality

- Exposed web services listen on `0.0.0.0` inside the container.
- Development Templates use watch/dev commands and say so in the description.
- Production Templates avoid source mounts unless intentional.
- Required environment values come from defaults, declared variables, env files, ENV packs, or platform secrets — never undocumented manual steps.
- Migrations and one-time initialization are explicit (a dedicated setup step or part of the app's startup command).
- Healthchecks do not depend on external internet reachability.
- Images pin stable tags rather than `:latest` in production Templates.

## Security checks

:::caution Do not publish a Template that…
- Exposes admin consoles publicly without authentication — set `fibe.gg/visibility: internal` with `fibe.gg/port` when the app lacks built-in login.
- Hardcodes real secrets, environment-specific paths, or private URLs.
- Mounts the Docker socket.
- Runs privileged containers without a clear, documented reason.
- Requires machine-specific absolute host paths such as `/data/...` or `/mnt/...`.
- Expects non-HTTP public ports — Fibe ingress routes HTTPS traffic.
:::

## Common slip-ups

- Leaving Compose `ports:` in place instead of declaring `fibe.gg/port`.
- Capitalizing exposure values (for example `External` instead of `external`).
- Writing YAML booleans (`yes` / `on` / `1`) instead of quoted `"true"` / `"false"` in labels.
- Putting a host matcher inside a path rule.
- Declaring unused variables or referencing undeclared `$$var__` names.
- Assuming container runtime environment variables expand inside labels (labels are evaluated before containers start).
- Enabling zero-downtime rolling updates on a stateful singleton such as PostgreSQL.

## After publishing

- Run a fresh test launch from a clean workspace on a fresh Host to confirm required variables are honest and complete.
- Capture working screenshots as Library artefacts (with a Mutter progress note) so collaborators can see the expected result.
- Review published Templates periodically as pinned upstream image tags age.

## Related

- [Templates](/concepts/specs/#templates): Template versioning and lifecycle.
- [Bazaar](/concepts/bazaar/): how published versions appear and get forked or launched.
- [Authoring → Service labels](/authoring/service-labels/): label validation rules.
- [Common problems](/operate/common-problems/): troubleshooting launch and validation errors.
- [`fibe templates` CLI](/sdk/cli-reference/): managing Templates from the command line.
- [`fibe greenfield`](/sdk/workflows/): single-command repository and launch setup.
- Reference: [`templates-publish-checklist`](/reference/templates-publish-checklist/): compact skill reference.
