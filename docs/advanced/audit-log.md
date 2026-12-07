---
title: Audit Logs
description: Read-only workspace history on Enterprise showing who changed what, when, and through which channel.
slug: /advanced/audit-log
sidebar_position: 15
image: /img/og/advanced-audit-log.png
keywords: [audit logs, audit log, history, accountability, investigation, compliance, Enterprise]
---

:::info[Enterprise]
Audit Logs are Enterprise-only; Community installations do not include an Audit Logs screen or API.
:::

**Audit Logs** provides a read-only, searchable history of meaningful changes in a Personal or Team workspace. Open it from the main navigation to investigate:

- Who performed a change.
- Which resource was affected.
- When the change occurred.
- Which channel carried the action (UI, API, Admin, or System), including which API key was used.

Audit Logs are designed for investigation rather than real-time alerts; they do not trigger toasts or push notifications.

## What gets recorded

Audit Logs capture state-changing workspace and security operations:

- Creating, updating, or deleting Hosts, Repositories, Templates, Specs, Playgrounds, Tasks, and Agents.
- Issuing, updating, rotating, or deleting API keys.
- Adding, modifying, or removing webhook endpoints.
- Adding, updating, deleting, or revealing Secret Vault entries (without recording secret values).
- Modifying Job ENV entries.
- Security-factor events: TOTP setup, enable, and disable; passkey registration and removal; recovery-code generation and use; sign-ins, failed sign-ins, and session revocations.
- Administrative and installation events such as impersonation and installation update changes.

Not recorded:

- Routine read-only browsing of workspace resources.
- Per-message Agent chat exchanges (stored in Agent Conversations).
- Reads of the Audit Logs themselves.

## Actors and channels

Every timeline entry identifies its actor and channel, along with expandable JSON metadata:

- **Actors**: **User** (account holder), **Playguard**, or **System**.
- **Channels**: **UI**, **API**, **Admin**, or **System**.

API requests—including actions taken by an Agent using its linked API key—appear as the owning user through the **API** channel, with the API key metadata attached so operators can trace which key acted.

## Filtering entries

Use the filter bar at the top of **Audit Logs** to narrow the timeline:

- **Action prefix**: filter by dot-delimited action prefix (for example `playground.`, `agent.`, or `api_key.`).
- **Resource type**: filter by resource family (Host, Playground, Spec, Agent, Secret, API key, Webhook endpoint, Template, and others).
- **Channel**: filter to **UI**, **API**, **Admin**, or **System**.
- **Mine**: limit results to actions initiated by the current user.

## Notifications vs. Audit Logs

Audit Logs record history silently. Live alerts use a separate notification path:

- **Agent messages**: in-app toast notifications, unread badge and Inbox tab in the floating Agent drawer (FAB), and browser push notifications when enabled on **Profile**.
- **Commit notifications**: alerts for Repositories with **Notifications** enabled.
- **Selected workspace activity**: per-event alerts enabled under [Inbox Notifications](/advanced/notifications/).

## Live status vs. Audit Logs

A Playground page shows live service status, build progress, log streams, and expiration timers for real-time observability. Audit Logs preserve the chronological record of actions and lifecycle transitions after the fact.

## Programmatic access

The Audit Logs screen has no direct file-export button, and [Data Backup](/advanced/backup/) transfers workspace resources rather than audit history. For automated collection or archival, query the paginated Audit Logs API (`/api/audit_logs`) with an authorized credential.

## Example investigation

To find out who deleted a Playground or Task run:

1. Open **Audit Logs** in the relevant workspace.
2. Enter `playground.` in the action prefix filter (or select **Playground** under resource type) and optionally filter by **API** channel.
3. Expand the matching deletion entry to inspect the timestamp, actor, resource ID, and API key details in its JSON metadata.
4. Review that key under **Profile → Advanced Settings → API Keys**, rotate or delete it if unexpected, and tighten its scopes.

## FAQ

<details>
<summary>How long are Audit Logs retained?</summary>

Audit entries are immutable records stored in the installation's PostgreSQL database. Include the database in the installation backup routine and manage retention according to the organization's data-retention policy.
</details>

<details>
<summary>Why do Audit Logs not send notifications?</summary>

Separating immutable audit history from interrupting notifications keeps investigation records complete without creating alert fatigue. Use [Inbox Notifications](/advanced/notifications/) for in-app alerts and [Webhooks](/advanced/webhooks/) for automated downstream handling.
</details>

## Related

- [Security & Sessions](/advanced/security/): two-factor and session events recorded here.
- [API Keys](/advanced/api-keys/): tracing and rotating per-key activity.
- [Webhooks](/advanced/webhooks/) (Enterprise): outbound HTTP notifications.
- [Data Backup](/advanced/backup/): workspace resource transfers (separate from audit history).
