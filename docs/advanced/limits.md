---
title: Limits & Quotas
description: Inspect Personal and Team resource quotas and manage owner overrides on Enterprise installations.
slug: /advanced/limits
sidebar_position: 5
image: /img/og/advanced-limits.png
keywords: [limits, quotas, usage, caps, self-hosted, Enterprise]
---

:::info[Enterprise]
Owner quotas and per-parent caps are Enterprise-only; Community installations do not apply quota limits.
:::

Fibe Enterprise enforces configurable resource limits per workspace (Personal or Team) and per-parent caps on nested records.

## Inspecting and managing limits

- **Workspace members**: open **Profile → Advanced Settings → Limits & Quotas** to inspect the selected workspace's **Resource Quotas** (current usage, effective limit, progress meter, and `OK` / `Near limit` / `Exceeded` status) and **Per-Parent Caps**.
- **Installation administrators**: open **Admin → Users** (`/admin/players`, titled **All Users**), select an account, and edit its **Resource Quotas**.
- **API**: owner-scoped quota reads are available at `/ui-api/v1/quotas`, and administrator reads and overrides are exposed at `/admin-api/v1/quotas`.

Personal and Team ownership are evaluated independently. Creating a resource in a Team workspace counts against that Team's quota, not the creator's Personal quota. Lowering a limit leaves existing resources intact and applies to subsequent creations.

## What is enforced

Enterprise enforces quotas across all owned resource kinds and key workspace items:

- **Workspace resource quotas**: Hosts, Repositories, Specs, Playgrounds, Agents, Secrets, Job ENV entries, Webhook endpoints, Templates, and ENV packs, plus Personal API Keys, Agent Presets, Agent Schedules, and Library Artefacts per User.
- **Per-parent caps**: nested limits such as mounted files per Agent, mounted file size (MB), Artefacts per Agent, build records per Repository, webhook deliveries per endpoint, Template versions per Template, Template body length, and Agent Preset revisions per Preset.

Each quota entry reports current usage, effective limit, limit source (installation default or owner override), and policy revision.

## Configuring overrides

Installation administrators can override individual limits per owner:

- **Count quotas** accept non-negative integers. Setting an override to `0` blocks new creation of that resource.
- **Size quotas** accept decimal megabyte (MB) values.
- **Restoring defaults**: removing an override falls back to the installation's configured default.
- **Safety checks**: updating quota policy requires active administrator authority and recent authentication. Policy writes check the current revision so stale edits are rejected rather than overwriting concurrent changes.

Default values can be customized per installation. Check **Limits & Quotas** or the quota API for the active limits on a given installation instead of assuming fixed numbers.

## Related

- [Self-hosted operation](/concepts/self-hosted/): installation topology, backup, and ownership model.
- [Teams](/concepts/teams/) (Enterprise): independent Personal and Team workspaces.
- [API Keys](/advanced/api-keys/): Personal API key limits and management.
- [API reference](/api/): quota endpoints and schemas.
