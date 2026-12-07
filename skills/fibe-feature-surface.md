---
name: fibe-feature-surface
description: Use to orient users around Fibe's self-hosted Community and Enterprise features and choose the right resource for a workflow.
---

# Fibe feature surface

Use this guide to map a workflow to the right Fibe resource and check whether it belongs to Community (available in both editions) or Enterprise. Fibe is self-hosted: the operator runs the application, Hosts, and data on their own infrastructure.

## Hosts and runtime

A Host is a Docker-capable machine where Fibe runs Playgrounds, Agents, and Tasks. Both editions support connecting remote SSH Hosts (manually or through guided Autoconnect), running workloads on "This server" (the installation server itself), and keeping installations current with Automatic updates.

Community uses SQLite and built-in local storage in a single application image. Enterprise uses PostgreSQL, Redis, and S3-compatible object storage (bundled SeaweedFS or external S3) with separate API and worker roles.

## Repositories and Specs

Repositories connect Git source to Fibe (GitHub via Git connections in both editions; managed Gitea repositories and repository mirroring in Enterprise). A Spec holds the Compose definition, template variables, mounted files, registry credentials, and launch settings. Use a Repository for source access and syncing; use a Spec for the environment definition.

## Playgrounds and Tasks

- **Playground** (Community & Enterprise): use for long-running web apps, dev environments, and services that stay up.
- **Task** (Enterprise): use for finite work that exits when complete, such as test suites, migrations, or scheduled maintenance.

Compose services communicate over the Compose network using service names. User-facing HTTP routes are declared with `fibe.gg/*` labels. The [Compose schema](https://whats.fibe.gg/reference/json-schema/) and [label reference](reference-fibe-labels.md) define every accepted field.

## Agents, Teams, and Library

- **Agents** (Community & Enterprise): AI coding assistants that run on their own Host runtime and interact through Bridge conversations. Agents run independently of Playgrounds rather than inside a Playground side panel.
- **Teams** (Enterprise): shared workspaces with role-based membership. Installation administrators create Teams and assign member access.
- **Library** (Enterprise): reusable workspace resources including Import Templates (and Bazaar publishing), Agent Presets, ENV packs (attachable to Specs or Playgrounds), Artefacts, Mutters, Feedbacks, Conversations, and Memories.
- **Agent Defaults** (Enterprise): personal Agent configuration overrides layered over installation defaults.

## Security, automation, and audit

- **API keys and sessions** (Community & Enterprise): scoped API keys, session management, and optional TOTP two-factor authentication.
- **Secret Vault and Job ENV** (Enterprise): encrypted owner-bound credentials and Task environment variables.
- **Webhooks, Notifications, Quotas, and Audit Logs** (Enterprise): outbound event delivery, event notifications, resource quotas, and read-only Audit Logs.

## Where to start

- Bring up a workload: start with a Host, a Repository or Compose file, and a Spec.
- Keep an app reachable over HTTPS: deploy a Playground with `fibe.gg/port`.
- Run finite or automated work (Enterprise): configure a job-mode Spec and run a Task manually, on a schedule, or from a Repository push/PR trigger.
- Share resources across collaborators (Enterprise): place resources under a Team.
- Review configuration history (Enterprise): inspect Audit Logs.

## Related skills

- [fibe-product-map](fibe-product-map.md) for the core resource model.
- [fibe-resource-lifecycles](fibe-resource-lifecycles.md) for lifecycle concepts.
- [fibe-security-access-and-integrations](fibe-security-access-and-integrations.md) for ownership, Vault Secrets, and ENV packs.
