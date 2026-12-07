---
title: Decision guides
description: "Short answers to the questions authors ask while authoring: static or dynamic, exposed how, rolling updates or not, where does the credential go."
slug: /authoring/decisions
sidebar_position: 7
image: /img/og/authoring-decisions.png
keywords: [decisions, static vs dynamic, exposure, zero-downtime, credentials, job mode]
---

Direct answers to the trade-offs that come up while authoring a Fibe template.

## Static or dynamic?

A service is **dynamic** when it builds or mounts code from a Repository via `fibe.gg/repo_url` (paired with a Compose `build:` block, or supplied automatically on Enterprise source-linked Templates with `source_defaults: true`). Otherwise it is **static**.

**Choose static when:**

- The service runs a prebuilt image such as `postgres:17`, `redis:8`, or `nginx:alpine`.
- Configuration is handled purely through environment variables, configs, and volumes.
- The image already ships the runtime command.

**Choose dynamic when:**

- Application code lives in a Repository that Fibe should clone, build, or live-mount.
- Development mode needs hot-reload against a mounted working tree.
- Launches should switch cleanly across branches.

See [`decide-static-vs-dynamic`](/reference/decide-static-vs-dynamic/).

## How should a service be reachable?

| Service | Exposure setting |
| --- | --- |
| Public web app | `fibe.gg/port: PORT` with `fibe.gg/visibility: external` |
| Internal admin or metrics console | `fibe.gg/port: PORT` with `fibe.gg/visibility: internal` (Basic Auth) |
| Background worker | Not exposed |
| Database, cache, or queue | Not exposed |
| Auxiliary build-time service | Not exposed |
| API or WebSocket sharing a sibling web app's host | Same subdomain plus `fibe.gg/path_rule` |

:::caution Bind on `0.0.0.0` inside the container
An exposed HTTP service must listen on `0.0.0.0`, not `localhost` or `127.0.0.1`; otherwise it responds inside the container but returns `502` through Traefik.
:::

See [`decide-exposure-strategy`](/reference/decide-exposure-strategy/).

## Should rolling updates be enabled?

**Enable `fibe.gg/zerodowntime: "true"` when all of these hold:**

- The service is exposed (`fibe.gg/port` is set).
- It speaks HTTP and exposes a readiness path (`fibe.gg/healthcheck_path`).
- Multiple replicas can safely run side by side (stateless or shared session storage).
- The service does not set `container_name` (and does not declare `ports:` when `preserve_ports: true` is enabled).

**Keep rolling updates off for:**

- Stateful singletons (Postgres, MySQL, SQLite).
- Single-instance caches (Redis, Memcached).
- Message brokers (Kafka, RabbitMQ).
- Background workers and non-HTTP services.

See [`decide-zero-downtime`](/reference/decide-zero-downtime/) and [`recipe-zero-downtime-healthcheck`](/reference/recipe-zero-downtime-healthcheck/).

## Where does a credential belong?

:::info[Enterprise]
Secret Vault and Job ENV are Enterprise-only; Community installations store launch-time inputs in template variables or service environment settings.
:::

| Value | Where to keep it |
| --- | --- |
| Non-secret launch config (app name, subdomain, environment label) | Template variable |
| Generated database password stored encrypted with a Spec | Template variable with `random: true` and `secret: true` |
| Long-lived external API token (Stripe, OpenAI, etc.) | Secret Vault (Enterprise) |
| Shared variable reused across many Tasks | Job ENV entry (Enterprise) |
| Sensitive value supplied manually per launch | Template variable with `sensitive: true` |

:::caution Avoid these patterns
- Putting a real secret in `default:` stores it in plain text in the template source.
- Re-randomizing a database password across re-deploys breaks access to existing volumes.
- Asking launchers to paste a long-lived API key on every deploy when Secret Vault (Enterprise) can hold it once.
:::

See [`decide-secrets-and-randoms`](/reference/decide-secrets-and-randoms/) and [Secret Vault & Job ENV](/advanced/secrets/).

## Long-running, Task, scheduled, or triggered?

:::info[Enterprise]
Task, scheduled, and triggered shapes are Enterprise-only; Community installations run long-running Playgrounds.
:::

| Shape | When to pick it |
| --- | --- |
| Long-running HTTP | Services should stay up until stopped (default). |
| Task (job mode) | One-shot work that exits. Set `job_mode: true`, mark at least one service with `fibe.gg/job_watch: "true"`, and leave services unexposed. |
| Scheduled Task | Task plus `schedule_config` for recurring runs. |
| Triggered Task | Task plus `trigger_config` for push or pull-request CI runs. |

See [Execution modes](/authoring/execution-modes/) and [`decide-job-mode`](/reference/decide-job-mode/).

## Related

- Reference: [`decide-static-vs-dynamic`](/reference/decide-static-vs-dynamic/), [`decide-exposure-strategy`](/reference/decide-exposure-strategy/), [`decide-zero-downtime`](/reference/decide-zero-downtime/), [`decide-secrets-and-randoms`](/reference/decide-secrets-and-randoms/), [`decide-job-mode`](/reference/decide-job-mode/).
