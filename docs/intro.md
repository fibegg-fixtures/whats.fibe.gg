---
title: Welcome to Fibe
description: Self-hosted Fibe runs Docker workloads on Hosts the operator controls. Connect a Repository, define a Spec, then launch a long-running Playground or a finite Task.
slug: /intro
sidebar_position: 1
sidebar_label: Welcome
image: /img/og/intro.png
keywords: [Fibe, self-hosted, getting started, Docker, Host, Repository, Spec, Playground, Agent]
---

Fibe is a self-hosted application for managing Docker workloads on Hosts the operator controls. The Rust API runs durable background jobs. Community installations store product state in SQLite; Enterprise installations use PostgreSQL, Redis and S3. The React interface is the customer application. Install Fibe on a server, finish the first-run setup, then connect a Docker Host.

## The first workflow

1. Install and start the Fibe application using the deployment guide shipped with the Fibe distribution. Keep its `/data` directory persistent and back it up before upgrades.
2. Open the installation and complete **Setup** to create the first account and operator access.
3. Add a [Host](/concepts/hosts/): a Docker machine that Fibe can reach over SSH.
4. Connect a [Repository](/concepts/repositories/) or use an image-only Compose definition.
5. Create a [Spec](/concepts/specs/) from Compose. A Spec records the configuration for a workload.
6. Launch a long-running [Playground](/concepts/playgrounds/) or, on Enterprise, run a finite [Task](/concepts/tasks/).

The operator runs the Fibe installation and the machines registered as Hosts.

## Choose a workload

| Resource | Use it for |
| --- | --- |
| [Playground](/concepts/playgrounds/) | Services intended to remain available, such as an app or development environment. |
| [Task](/concepts/tasks/) (Enterprise) | A finite command such as a test, migration, backup, or build that records its result. |

## Add an Agent

An [Agent](/concepts/agents/) is a configured assistant that can work with a Playground or its own Host runtime. Configure Agent providers and their credentials for the installation.

## Find the way around

- **Hosts, Repositories, Specs, Playgrounds, Tasks (Enterprise):** primary workload navigation.
- **Library (Enterprise):** reusable Templates, ENV packs, files, conversations, and work activity.
- **Audit Logs (Enterprise):** recorded changes and actors.
- **Profile → Advanced Settings:** security, API keys, secrets, webhooks, notifications, and account preferences.
- **Operations:** installation-level diagnostics and administration for authorized operators.

For programmatic access, see the [API overview](/api/) and [SDK pages](/sdk/intro/). They describe the released consumer surface; individual tools and workflows may have different support. Check the server's OpenAPI document and CLI help for the installation in use.
