---
title: Authoring a template
description: "A Fibe template is a Docker Compose file with a few Fibe-specific additions: labels on the services that need them, and an optional settings block at the top."
slug: /authoring/overview
sidebar_position: 1
image: /img/og/authoring-overview.png
keywords: [template authoring, Docker Compose, fibe.gg, x-fibe.gg, labels, variables]
---

A Fibe template is a Docker Compose file with two small, optional additions: service labels that tell Fibe how to build and route containers, and a top-level settings block for launch variables and metadata.

A plain Compose file without those additions is still a valid Fibe template; adding labels and settings opts each service into Fibe features incrementally.

## The two ingredients

- **Service labels** under `labels:` on each service. These tell Fibe how to build, mount source, route traffic, roll out updates, and watch Tasks.
- **A settings block** at the root under `x-fibe.gg:`. Holds launch-time variables and template metadata. Optional, and worth adding once anything should be configurable at launch.

Everything else stays standard Docker Compose syntax. Fibe rewrites only the fields it owns during launch generation (see [Compose → Fibe](/authoring/compose-to-fibe/) for the exact changes).

## The smallest template

```yaml
services:
  web:
    image: nginx:alpine
    labels:
      fibe.gg/port: 80
```

One service, one label. Fibe routes HTTPS traffic to container port 80 with a public URL by default, because `fibe.gg/visibility` defaults to `external`.

## Where templates ship

:::info[Enterprise]
The private Templates collection and the Bazaar are Enterprise-only; Community installations launch Compose files, Repositories, and operator templates directly.
:::

While a template is in progress, it stays in the author's private **Templates** collection. Once it has a clear description, sensible defaults, and no hardcoded private values, it can be published to the **Bazaar** for others to launch.

See [Before publishing](/operate/publishing/) for the release checklist.

## What to read next

- **Starting from an existing `docker-compose.yml`?** Follow [Compose → Fibe](/authoring/compose-to-fibe/) for the nine-step conversion path.
- **Authoring from scratch?** Check [Service labels](/authoring/service-labels/) for the label reference, then [Settings block](/authoring/settings-block/) for variables and metadata.
- **Choosing an execution shape?** Read [Execution modes](/authoring/execution-modes/): long-running, Task, scheduled, and triggered (Task, scheduled, and triggered modes are Enterprise-only).
- **Weighing a trade-off?** [Decision guides](/authoring/decisions/) gives direct answers to common authoring questions.
- **Looking for a pattern?** [Recipes](/authoring/recipes/) collects small, focused snippets.
- **Want a full example?** [Playbooks](/authoring/playbooks/) walks through Rails, Node dev mode, WordPress, Wiki.js, and more.
