---
title: Getting started
description: Brief, complete paths to start working with Fibe—using Fibe Hosts and Fibe Agents, Docker Compose for Community and Enterprise, the upcoming Helm chart, the CLI, or hosted fibe.gg.
slug: /getting-started
sidebar_position: 0
sidebar_label: Overview
image: /img/og/getting-started-index.png
keywords: [Fibe, getting started, Docker Compose, Fibe Hosts, Fibe Agents, Community, Enterprise, Helm, CLI, MCP]
---

Start running Docker Compose Playgrounds and AI coding Agents in minutes. Pick the path that matches the infrastructure and workflow on hand—from one-tap Apple apps to self-hosted Docker Compose stacks, the CLI, or hosted `fibe.gg`.

## Choose a path

| Path | Best for | Edition |
| --- | --- | --- |
| [**Fibe Hosts + Fibe Agents**](/getting-started/hosts-and-agents/) | Provisioning a Linux VM or connecting a server and installing Fibe over SSH from iPhone, iPad, or Mac | Community or Enterprise |
| [**Docker Compose: Community**](/getting-started/docker-compose-community/) | Free, single-container self-hosted install on any Linux server using SQLite and built-in storage | Community |
| [**Docker Compose: Enterprise**](/getting-started/docker-compose-enterprise/) | Team-ready self-hosted install on PostgreSQL, Redis, and S3-compatible storage (bundled SeaweedFS or AWS) | Enterprise |
| [**Kubernetes Helm Chart *(Coming soon)***](/getting-started/helm-chart/) | Deploying the Fibe Enterprise control plane on Kubernetes | Enterprise |
| [**First Playground & Agent**](/getting-started/first-playground-and-agent/) | Connecting a Host, launching a Compose app with three labels, and starting an AI coding Agent | Community & Enterprise |
| [**CLI & AI assistants**](/getting-started/cli-and-ai-assistants/) | Driving an existing Fibe installation from a terminal, Go SDK, Claude, or Codex via CLI or MCP | Community & Enterprise |
| [**Hosted `fibe.gg` & Cloud**](/getting-started/hosted-and-cloud/) | Using Fibe without running a control-plane server, plus upcoming cloud marketplace images | Hosted / Cloud |

## Community vs. Enterprise at a glance

Both editions share the same core—Hosts, Repositories, Specs, Playgrounds, Agents, Fibe Templates, and the `fibe` CLI, Go SDK, and MCP server—and publish public multi-architecture (`linux/amd64`, `linux/arm64`) images on Docker Hub with no registry login required.

- **[Fibe Community](/community/)** is free and runs in a single container with SQLite and local blob storage (`/data`), built for solo builders and personal workspaces.
- **[Fibe Enterprise](/enterprise/)** scales on PostgreSQL, Redis, and S3-compatible object storage and adds Teams, the Library, Bazaar, ENV packs, Agent Presets, scheduled and Git-triggered Tasks, the Secret Vault, webhooks, quotas, and Audit Logs. Enterprise images pull publicly without a license key; an administrator activates the license in **Admin → Installation → License** after setup.

:::tip[Printable handbooks]

Prefer a complete offline walkthrough? Download the [Fibe Community handbook](pathname:///handbooks/fibe-community-handbook.pdf) (PDF, 19 pages) or the [Fibe Enterprise handbook](pathname:///handbooks/fibe-enterprise-handbook.pdf) (PDF, 33 pages).

:::

## Typical progression

1. **Install or access Fibe** — deploy via [Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/), [Docker Compose (Community)](/getting-started/docker-compose-community/), [Docker Compose (Enterprise)](/getting-started/docker-compose-enterprise/), or [hosted `fibe.gg`](/getting-started/hosted-and-cloud/).
2. **Connect a Host and launch a Playground** — attach the same server or a remote Linux Docker Host and turn a small Compose file into a live HTTPS app ([First Playground and Agent](/getting-started/first-playground-and-agent/)).
3. **Add an AI coding Agent** — configure Claude Code, OpenAI Codex, Gemini, Antigravity, or OpenCode on a Host and steer it from web, iPhone, or Mac.
4. **Automate** — install the `fibe` CLI and MCP server for scripts, CI pipelines, and local assistants ([CLI & AI assistants](/getting-started/cli-and-ai-assistants/)).
