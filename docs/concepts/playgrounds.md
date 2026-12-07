---
title: Playgrounds
description: A Playground is a Spec's running environment, including services, URLs, logs, terminals, environment overrides, and lifecycle controls.
slug: /concepts/playgrounds
sidebar_position: 4
image: /img/og/concepts-playgrounds.png
keywords: [Playground, rollout, hard restart, lifecycle, maintenance mode, Docker Compose]
---

A **Playground** is a running environment launched from a [Spec](/concepts/specs/). It includes running Compose services, routed HTTPS URLs, live logs, in-browser terminals, environment overrides, and lifecycle controls.

Playground operations require a reachable [Host](/concepts/hosts/) whose state allows the requested action. A disabled Host cannot accept new launches. If an operation is rejected, check Host connection and runtime status; the API returns the specific validation or availability error.

## Lifecycle states

| State | Meaning |
| --- | --- |
| **pending** | Queued; the Host has not started provisioning yet. |
| **in progress** | Images are pulling, containers are starting, and healthchecks are settling. |
| **running** | Up and serving traffic at its configured URLs. |
| **has changes** | Expired with uncommitted Git work, so Fibe kept it running. Commit or discard changes, then extend or destroy it. Extending returns it to **running**. |
| **completed** | Enterprise Tasks only. Every watched service exited with code 0, and Fibe retained the last 5,000 log lines from each. See [Tasks](/concepts/tasks/). |
| **error** | Launch or update failed; inspect service logs for the cause. |
| **destroying** | Teardown is in progress. |
| **stopping** | Stop requested; services are shutting down. |
| **stopped** | Containers are stopped while data and configuration remain. **Start** brings the Playground back up. |

<figure className="screenshot">
  <img src="/img/screens/community/playgrounds-list.jpg" alt="Playgrounds list with status, Host, Spec, expiry and actions columns" loading="lazy" />
  <figcaption>Playgrounds list: status, Host, Spec and expiry at a glance.</figcaption>
</figure>

## Actions

- **Rollout:** redeploy with minimal disruption. Zero-downtime services are replaced without dropping requests while unchanged services keep running; otherwise services restart and named volumes stay intact.
- **Hard restart:** stop and start every service to apply structural changes or clear runtime drift.
- **Stop:** shut down services while keeping the Playground and its volumes.
- **Start:** bring a stopped Playground back up.
- **Retry:** rerun a failed launch.
- **Extend:** push expiration forward from the current deadline or now, whichever is later.
- **Destroy:** remove containers, the Playground record, and (unless persistence is enabled) named volumes.
- **Maintenance mode:** route incoming traffic to a maintenance page while containers stay running. Maintenance mode is a toggle, not a lifecycle state.

Where permitted by the server, `force` can bypass certain state guards.

:::tip Expiration with uncommitted changes
If a Playground expires while it has uncommitted Git changes, Fibe keeps it running in the **has changes** state instead of destroying it. Commit or push the work, extend the deadline, or explicitly destroy it.
:::

## What the Playground console provides

- **Service URLs:** public and internal HTTPS routes per exposed service.
- **Live logs** per service.
- **In-browser terminal** per service.
- **Environment overrides:** adjust values without rebuilding images.
- **ENV packs (Enterprise):** pick [ENV packs](/concepts/env-packs/) from Library when creating the Playground, or open the **ENV packs** link later to reorder, detach, retarget, or renew them.
- **Service discovery:** containers reach each other by service name over the Compose network.
- **Status timeline:** step-by-step progress from build to ready.

<figure className="screenshot">
  <img src="/img/screens/community/open-service.jpg" alt="Service URLs panel listing three running services with public and internal URLs" loading="lazy" />
  <figcaption>Console → Service URLs: each exposed service gets its own subdomain.</figcaption>
</figure>

## Plain Docker Compose

A Playground runs a standard Docker Compose file with Fibe labels and an optional `x-fibe.gg` block. Local development does not require Fibe — run the same file locally with `docker compose up`.

On a Fibe Host, the Fibe additions activate routing, source mounting, template variables, and healthcheck rollouts. Locally, Docker Compose ignores them:

- Debug a launch against local Docker without installing Fibe.
- Keep the Compose definition portable across environments.

## Data durability

| Where data lives | Survives restart | Use for |
| --- | --- | --- |
| **Named volume** | Yes | Databases, uploads, and persistent application state. |
| **External service** (S3, managed DB) | Yes | Production-grade shared or long-lived data. |
| **Container filesystem** | No | Disposable scratch files; reset on rollout. |

A hard restart can pull a newer image if the tag is mutable. Pin explicit tags such as `postgres:17` instead of `postgres:latest`. Keep Compose volume keys stable so persistent data stays attached; Fibe warns before a detected volume change.

## FAQ

<details>
<summary>How long does a Playground stay alive?</summary>

Until it is stopped, destroyed, or reaches a configured expiration time. New Playgrounds default to no expiration unless one is set; when an operation enables expiration without an explicit deadline, the installation uses its configured fallback.
</details>

<details>
<summary>How many Playgrounds can run at once?</summary>

As many as Host capacity allows (and within owner quotas on Enterprise, where the default quota is 1,000 Playgrounds and 1,000 Specs). Host resources are usually the first practical limit reached.

On Enterprise, when a Host belongs to a [Team](/concepts/teams/), accepted Team members can view and manage Playgrounds running on it.
</details>

<details>
<summary>What is the difference between Rollout and Hard restart?</summary>

**Rollout** redeploys with minimal disruption: zero-downtime services replace smoothly without dropping requests while unchanged services keep running, and named volumes stay attached. Use it for routine updates.

**Hard restart** stops and starts every service. Use it after structural changes (such as renaming a service or changing volume layout) or when container state has drifted.
</details>

<details>
<summary>Why does an app return 502 externally while working inside the container terminal?</summary>

The process is almost always binding to `localhost` (`127.0.0.1`) instead of `0.0.0.0`. Change the listen address to `0.0.0.0` and ensure the port matches `fibe.gg/port`. See [Common problems](/operate/common-problems/) for framework guidance.
</details>

<details>
<summary>What does Maintenance mode do?</summary>

The Host proxy serves a maintenance page while containers remain running. SSH, logs, and in-browser editing keep working. Turning Maintenance mode off restores normal routing without changing Playground state.

Fibe also serves a maintenance page automatically while a Playground is starting, restarting, stopping, stopped, or in error, restoring normal URLs once it is running again.
</details>

## Related

- [Specs](/concepts/specs/): the saved configuration that launches a Playground.
- [Hosts](/concepts/hosts/): where Playgrounds run.
- [Templates](/concepts/specs/#templates) (Enterprise): reusable recipes for Specs.
- [Tasks](/concepts/tasks/) (Enterprise): finite one-shot runs.
- [Agents](/concepts/agents/): AI assistants that can inspect and manage Playgrounds through tools.
- Reference: [`fibe-resource-lifecycles`](/reference/fibe-resource-lifecycles/), [`reference-runtime-implied-semantics`](/reference/reference-runtime-implied-semantics/).
