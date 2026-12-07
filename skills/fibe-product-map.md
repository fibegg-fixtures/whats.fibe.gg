---
name: fibe-product-map
description: Use to understand Fibe's self-hosted product model, Community and Enterprise editions, core resources, and the path from a Repository to a running Playground.
---

# Fibe product map

Fibe is a self-hosted platform for running Docker Compose environments and AI coding Agents on Hosts the operator controls.

- **Community** runs as a single application image backed by SQLite and built-in local storage for a Personal workspace.
- **Enterprise** runs on PostgreSQL, Redis, and S3-compatible object storage (bundled SeaweedFS or external S3) with separate API and worker roles, adding Teams, Tasks, Library, Bazaar, Agent Defaults, Secret Vault, Job ENV, Webhooks, Quotas, and Audit Logs.

A Host is the Docker-capable machine where Fibe runs workloads — either a remote Linux machine reached over SSH (manual setup or guided Autoconnect) or "This server" (the installation server itself).

## Mental model

```
Personal workspace (Community & Enterprise) or Team (Enterprise)
  owns Hosts, Repositories, Specs, Agents, and (Enterprise) Library records

Repository + Compose definition + launch settings
  becomes a Spec
    starts a long-running Playground

Job-mode Spec + Task trigger, schedule, or VCS event (Enterprise)
  starts a Task run

Agent
  runs on its own Host runtime and communicates through Bridge conversations
```

The selected workspace scopes resources and permissions. In Enterprise, a Team is a shared workspace (created by installation administrators), while personal resources stay private to their owner. A Repository connects source code for a Spec. A Spec records the Compose definition and launch settings. A Playground is a long-running instance of a Spec on a Host. A Task (Enterprise) is a finite run that exits when its work finishes.

## Core resources

| Resource | Edition | Meaning |
| --- | --- | --- |
| Host | Community & Enterprise | A Docker-capable machine (remote SSH or "This server") where Fibe runs Playgrounds, Agents, and Tasks. |
| Repository | Community & Enterprise | A connected Git repository (GitHub in both editions; managed Gitea and mirroring in Enterprise) supplying Compose files, code, or build inputs. |
| Spec | Community & Enterprise | A saved Compose environment definition and launch configuration used to start a Playground or Task. |
| Playground | Community & Enterprise | A long-running environment deployed from a Spec on a Host, with service status, logs, and configured HTTPS routes. |
| Agent | Community & Enterprise | An AI coding assistant running on its own Host runtime and driven from Bridge conversations, the iPhone/Mac app, CLI, or MCP. |
| Task | Enterprise | A finite job-mode run for tests, migrations, backups, or scheduled and VCS-triggered automation. |
| Team | Enterprise | A shared workspace owned and accessed by invited members; installation administrators create Teams. |
| Library | Enterprise | Reusable workspace assets: Templates, Agent Presets, ENV packs, Artefacts, Mutters, Feedbacks, Conversations, and Memories. |
| Audit Logs | Enterprise | Read-only history of actions and configuration changes across the workspace or installation. |

## Typical workflow

1. Connect a Host via remote SSH, guided Autoconnect, or "This server" self-host.
2. Connect a Repository or author a Docker Compose definition directly.
3. Create a Spec from that Compose file and its launch settings.
4. Deploy a Playground for long-running services, or trigger a Task (Enterprise) for finite work.
5. Inspect status, service readiness, logs, and read-only debug diagnostics; update the Spec and roll out changes when ready.
6. Run an Agent in Bridge for coding and operational tasks, and review Audit Logs (Enterprise) to track changes.

## Compose and service routing

Fibe Specs extend standard Docker Compose with `fibe.gg/*` service labels and an optional `x-fibe.gg` block. Consult the [Fibe Compose schema](https://whats.fibe.gg/reference/json-schema/) and [label reference](reference-fibe-labels.md) for all valid fields. Keep service-to-service traffic on the Compose network and configure HTTP ingress with `fibe.gg/port` and `fibe.gg/visibility` rather than host port bindings.

## Related skills

- [glossary](glossary.md) for concise definitions.
- [fibe-feature-surface](fibe-feature-surface.md) for choosing the right feature area.
- [fibe-resource-lifecycles](fibe-resource-lifecycles.md) for resource transitions.
- [convert-compose-to-fibe](convert-compose-to-fibe.md) for Compose authoring.
