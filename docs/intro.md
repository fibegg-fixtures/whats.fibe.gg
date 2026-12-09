---
title: Welcome to Fibe
description: Run Docker Compose apps and AI coding Agents on your own servers. Connect a Repository, define a Spec, and launch a live Playground or scheduled Task.
slug: /intro
sidebar_position: 1
sidebar_label: Welcome
image: /img/og/intro.png
keywords: [Fibe, self-hosted, getting started, Docker, Host, Repository, Spec, Playground, Agent]
---

Fibe runs Docker Compose workloads and AI coding Agents on your own Linux servers—with automatic HTTPS, live logs, terminals, and background jobs built in. **Community** ships as a single container with built-in SQLite and local storage for solo builders; **Enterprise** scales on PostgreSQL, Redis, and S3 for Teams and automation.

## The first workflow

1. Install and start Fibe using the [Getting started](/getting-started/) paths ([Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/), [Docker Compose for Community](/getting-started/docker-compose-community/), or [Docker Compose for Enterprise](/getting-started/docker-compose-enterprise/)). Enroll `--automatic-updates` to let the Host updater keep official releases current, and back up persistent state before manual upgrades (Community backs up its stopped `/data` directory or volume; Enterprise exports PostgreSQL and object storage).
2. Open the installation and complete **Setup** to create the first administrator account.
3. Add a [Host](/concepts/hosts/): enable the **This server** switch to run workloads on the Fibe server itself, use **Hosts → Automatic connection** for guided one-command remote setup, or register a Linux Docker machine over SSH manually.
4. Connect a [Repository](/concepts/repositories/) or start from an image-only Compose definition.
5. Create a [Spec](/concepts/specs/) from Compose. A Spec records the configuration for a workload.
6. Launch a long-running [Playground](/concepts/playgrounds/) or, on Enterprise, run a finite [Task](/concepts/tasks/).

The operator runs the Fibe installation and the machines registered as Hosts.

## Choose a workload

| Resource | Use it for |
| --- | --- |
| [Playground](/concepts/playgrounds/) | Services intended to remain available, such as an app, preview or development environment. |
| [Task](/concepts/tasks/) (Enterprise) | A finite command such as a test suite, migration, backup or build that records its watched exit result. |

## Add an Agent

An [Agent](/concepts/agents/) is an AI coding assistant running in its own container runtime on a Host, reached through **Bridge** (and through the Apple apps, CLI or API). Configure Agent providers and their credentials for the installation.

## Find the way around

- **Bridge:** Agent conversations, runtime controls and quick navigation.
- **Hosts, Repositories, Specs, Playgrounds:** core workload navigation shared by both editions.
- **Bazaar, Library, Tasks, Audit Logs, Teams (Enterprise):** shared template publishing, Agent artefacts and traces, scheduled or Git-triggered jobs, change history and Team workspaces.
- **Profile → Advanced Settings:** **Security & Sessions**, **API Keys**, **Git connections** and **Feature Preferences**, plus Enterprise tabs for **Limits & Quotas**, **Secret Vault**, **Webhooks**, **Agent Defaults**, **Inbox Notifications**, **Data Backup** and **Setup guide**.
- **Admin & Operations:** installation configuration, **Admin → Installation → Updates** (automatic updates and release checks), diagnostics and job queues for administrators.

For programmatic access, see the [API overview](/api/) and the [SDK, CLI & MCP guide](/sdk/intro/).
