---
title: Advanced Settings
description: Everything under Profile → Advanced Settings, across Community and Enterprise editions.
slug: /advanced/overview
sidebar_position: 1
sidebar_label: Overview
image: /img/og/advanced-overview.png
keywords: [Advanced Settings, profile, account settings, configuration]
---

Open **Profile → Advanced Settings** for account-level configuration. The settings navigation sits in a vertical tab bar beside **Profile**, with each tab opening its section directly.

## Available on Community and Enterprise

| Section | What it covers |
| --- | --- |
| [Security & Sessions](/advanced/security/) | Password changes, authenticator app (TOTP), security keys, workspace security policy, and active sessions. |
| [API Keys](/advanced/api-keys/) | Owner-scoped bearer credentials for scripts, the CLI, and the SDK. |
| [Git connections](/advanced/github-apps/) | GitHub App installations, connected GitHub accounts, personal access tokens, and (on Enterprise) the built-in Fibe Git service. |
| [Feature Preferences](/advanced/features/) | Per-browser interface effects toggle. |

## Additional sections on Enterprise

:::info[Enterprise]
These sections are available on Enterprise installations; Community installations show only the four tabs above.
:::

| Section | What it covers |
| --- | --- |
| [Limits & Quotas](/advanced/limits/) | Resource usage, owner limits, and per-parent caps. |
| [Secret Vault](/advanced/secrets/) | Encrypted credential storage and Job ENV entries for Agents and Tasks. |
| [Webhooks](/advanced/webhooks/) | Outbound HMAC-signed HTTP callbacks for workspace events. |
| [Agent Defaults](/advanced/agent-defaults/) | Personal global and per-provider defaults for Agents. |
| [Inbox Notifications](/advanced/notifications/) | Category switches and per-event toast notification toggles. |
| [Data Backup](/advanced/backup/) | Owner-scoped JSONL export and import of selected resources (plus installation backup guidance for both editions). |
| Setup guide | Step-by-step workspace checklist and entry point for the setup wizard (`/wizard`) covering Hosts, Repositories, Specs, Playgrounds, Tasks, and Agents. |

## Other settings areas

- **Installation settings** (**Admin → Settings**): installation-wide integrations, storage, networking, and runtime policy for administrators. See [Runtime configuration](/advanced/runtime-configuration/).
- **Audit Logs** (Enterprise): opened from the main navigation, not from Profile. See [Audit Logs](/advanced/audit-log/).
- **Team settings** (Enterprise): switch to the Team in the workspace switcher and open its settings gear. See [Teams](/concepts/teams/).
- **Browser push notifications**: configured directly on the main **Profile** page.
