---
title: Agents
description: Configured AI assistants (Agents), Build in Public, and the artefacts and activity they leave behind.
slug: /concepts/agents
sidebar_position: 5
image: /img/og/concepts-agents.png
keywords: [Agent, AI assistant, providers, conversations, Build in Public, Schedules, Artefact, Mutter, Feedback]
---

An **Agent** is a configured AI assistant that runs on its own Host runtime and serves a protected chat URL in Bridge. Keep separate Agents for different roles and run multiple Conversations in each.

## Create an Agent

Open **Bridge** and click **Create Agent** below the Agent list (or use the floating Agent button from any screen). With no Agents yet, Bridge shows **No agents yet** alongside the same **Create Agent** action. A new Agent that still needs credentials displays **Authenticate** in its pane.

On Enterprise, a guided setup wizard walks through Hosts, Specs, Playgrounds, and Agents: open **Profile → Advanced Settings → Setup guide** and click **Start setup wizard** (`/wizard`). Clicking **Exit** returns to the Setup guide, and finishing the final step opens the new Agent in Bridge.

<figure className="screenshot">
  <img src="/img/screens/community/configure-agent.jpg" alt="Configure Your AI Agent dialog with Gemini, Antigravity, Claude, Codex and OpenCode providers" loading="lazy" />
  <figcaption>Bridge → Create Agent: choose a provider and the API key the Agent uses.</figcaption>
</figure>

## Configure an Agent

- **Provider:** choose from the providers enabled on this installation.
- **Credentials:** OAuth, device flow, API key, or a credential bundle, depending on the selected provider and installation configuration.
- **System prompt:** instructions that shape the Agent's behavior.
- **Environment values:** variables exposed to the Agent process.
- **Model options:** model selection, context window, temperature, and provider-specific settings.
- **Tool servers:** additional MCP servers available to the Agent.
- **Mounted files:** docs, prompts, fixtures, and scripts mounted into the Agent's workspace.
- **Post-init script:** setup commands such as `npm install`, run once when the Agent runtime initializes.
- **Agent password:** protects the chat URL. Set a custom passphrase before the chat first starts on a Host; existing chats keep their original password. Start on another Host or duplicate the Agent to assign a new passphrase.

## Credentials and status

An Agent authenticates with its AI provider through one of the flows enabled for that provider on the installation:

- **OAuth or device flow:** sign in through the provider's browser flow.
- **API key or credential bundle:** store provider credentials directly on the Agent.

If a linked Fibe API key stops working while valid provider credentials remain stored on the Agent, Fibe falls back to those provider credentials. If neither path works, the Agent must be re-authenticated before it can run.

Agents move through five authentication statuses:

| Status | Meaning |
| --- | --- |
| **pending** | Created but not authenticated yet. |
| **authenticated** | Ready to run, as long as any credential expiration time is still in the future. |
| **expired** | Credential expired; re-authenticate before starting work. |
| **revoked** | Credentials and linked API key were cleared. |
| **deleting** | Cleanup is in progress. |

An Agent can start or process messages only when it is **authenticated** and not expired.

## Provider usage and API token balance

In Bridge, look for the small usage badge beside the Agent or open its credential settings. The Agent's own chat shows a usage pill in the header. In Fibe Agents on iOS, tap the pill in the Agents list or chat header, or open the Agent's authentication settings for details.

| Credential | What the usage display shows |
| --- | --- |
| Subscription | The percentage left in each reported window, such as **5h** and **7d**, plus the reset time when available. A badge such as `5h · 82%` shows the tightest window at a glance. |
| OpenRouter or DeepSeek prepaid balance | The remaining amount in the provider's currency, such as `$14.38` or `¥28.50`. When OpenRouter supplies both a key limit and an account credit balance, the lower available amount applies. |
| Raw API key | Observed input and output tokens, estimated session cost when available, and provider health, such as when the key needs reauthentication. |

Open the badge to see the breakdown. The Agent updates the snapshot as it observes usage, and **Refresh** requests a new reading where supported. Until the Agent has a reading, usage may be unavailable.

The [CLI](/sdk/cli-reference/#agent-provider-usage) and [MCP server](/sdk/mcp-server/#agent-provider-usage) expose the same snapshot in structured output on builds with provider usage support.

## Settings cascade

When resolving effective Agent settings, more specific levels override more generic ones:

1. This Agent.
2. Per-provider account or Team default (Enterprise).
3. General account or Team default (Enterprise).
4. Installation defaults.
5. Built-in defaults.

Map settings, including custom environment values and tool toggles, merge across levels. On Enterprise, account-level and Team-level [Agent Defaults](/advanced/agent-defaults/) apply to every matching Agent in that workspace; Community installations resolve directly from the Agent to installation and built-in defaults.

## Running an Agent chat

Pick an authenticated Agent and a reachable [Host](/concepts/hosts/) configured for Agent workloads. Fibe starts the Agent container and serves its chat at a protected URL in Bridge.

Agent chats do not expire on their own. They stay running until stopped or cleaned up, and are independent of any [Playground](/concepts/playgrounds/) — Agents can inspect and manage Playgrounds, Repositories, and Specs through their configured tools (such as the Fibe MCP server).

If a runtime operation fails, inspect the Host status and Agent runtime status before retrying. Runtime errors return stable status codes: a busy Agent can queue messages, invalid credentials prompt re-authentication, and stopped or unreachable chats report their current state.

### Stop or clean up

A running Agent keeps chat state and caches in a Host workspace:

- **Stop:** shut down the runtime while keeping its workspace. Restarting resumes it.
- **Clean up / Purge Volumes:** stop the runtime and permanently delete its container workspace and local message history. Use this to reclaim disk space or start fresh.

Agent configuration, mounted files, credentials, and Build-in-Public settings survive both actions; cleanup deletes only the Host workspace data.

### Name and URL

Each chat gets a stable subdomain such as `gandalf.<host-domain>`, covered by the Host's wildcard HTTPS certificate. An Agent has at most one live chat at a time. Restarting it on the same Host reuses the same address; starting it on a different Host assigns a new stable address.

## Conversations

Every chat thread is a **Conversation** storing its messages, replies, and related activity together. An Agent can hold many Conversations in parallel, and any Conversation can be resumed later.

The **Inbox** collects activity outside a specific conversation, including broadcasts and, on Enterprise, notifications and scheduled prompts.

<span id="scheduled-prompts" />

## Schedules

:::info[Enterprise]
Agent schedules are Enterprise-only; Community installations do not have them.
:::

Open **Agent settings → Schedules** to send a recurring prompt to a Conversation. Common uses include:

- A morning summary of recent commits.
- An hourly check on deployment logs.
- A weekly summary of open issues or tasks.

For each schedule, configure:

- **Schedule:** a 5-field POSIX cron expression (such as `0 9 * * 1-5`), a macro like `@daily`, or a plain-language schedule (such as `every day at 9am`, `every 5 minutes`, or `every weekday at 17:30`).
- **Prompt body:** the message sent on each run.
- **Target Conversation (optional):** leave blank to deliver to the Inbox (the Inbox cannot be selected explicitly by ID).

The minimum interval between runs is five minutes. Pause or resume a schedule from Agent settings. If its target Conversation is deleted, scheduled runs fail until the schedule is paused or another Conversation is chosen.

Delivery requires the Agent runtime to be reachable on its Host. Inspect the schedule status and Agent runtime diagnostics if a scheduled prompt does not arrive.

Schedules count toward the `agent_pokes` owner quota (default 20 across the owner's Agents, configurable by the installation administrator).

## Notifications on activity

:::info[Enterprise]
Activity notifications are Enterprise-only; Community installations do not have them.
:::

When an Agent sends a message, Fibe surfaces:

- An immediate in-app notification.
- An unread entry in the floating action button's Inbox drawer.
- A browser push notification, when enabled in Profile settings.

Audit log events do not send notifications. See [Audit Logs](/advanced/audit-log/).

## Agent example

```yaml
name: Refactorer
provider: claude-code
system_prompt: |
  Careful refactoring assistant. Prefer the smallest possible diff. Run
  the relevant tests before claiming a change is done. Quote the test
  output back.
mounted_files:
  - ARCHITECTURE.md
  - STYLE_GUIDE.md
post_init: npm install --silent
custom_env:
  NODE_ENV: test
```

When started on a Host, this Agent runs with these mounted files, environment values, and installed dependencies.

## Build in Public

:::info[Enterprise]
Build in Public is Enterprise-only; Community installations do not have it.
:::

Opt selected Agents into a public profile so visitors can browse project progress without a Fibe account.

### Per-Agent toggle

Opt-in is per Agent: enable Build in Public in an Agent's settings and switch on the public profile in account settings. Other Agents stay private.

For example, keep a public side-project or demo Agent visible while keeping client work and experimental Agents private.

### Feature a Playground

With Build in Public enabled, optionally feature a live Playground (such as a public demo) on the Agent's public page:

- Only Playgrounds accessible to the account can be featured.
- Turning Build in Public off clears the featured Playground.
- Featuring a Playground does **not** make it public on its own; Playground visibility is controlled separately.

### What visitors see

The public profile lists opted-in Build-in-Public Agents in read-only mode. Visitors cannot sign in, send messages, or modify anything, and account settings and non-opted-in Agents stay private.

Each public Agent page displays:

- Name and short description.
- Featured Playground (if set) with its public URL.
- A timeline containing artefact names, Mutter activity (without note text), feedback, featured Playground rollouts, and recent user prompts to the Agent.

:::warning Opting in publishes the Agent's activity trail
A Build-in-Public page includes recent messages sent to the Agent. Keep any Agent with private conversations out of Build in Public.
:::

### Typical setup

1. Create an Agent dedicated to public project work.
2. Run a Playground with a public URL.
3. Feature the Playground on the Agent.
4. Record milestones as artefacts and Mutters for the timeline.
5. Share the public profile URL.

## Artefacts, Mutters, and feedback

:::info[Enterprise]
Artefacts, Mutters, feedback, and activity timelines are Enterprise-only; Community installations do not have them.
:::

These records capture the durable trail produced while working with Agents and Playgrounds, all searchable in [Library](/concepts/library/).

### Artefact

An output worth keeping — such as a report, screenshot, mockup, CSV, configuration snippet, or interactive preview — attached to the Playground or Agent that produced it.

Use artefacts when:

- An Agent generates a reusable file or document.
- A Playground produces a build output (logs, report, diagram).
- A milestone snapshot needs to be preserved.

All artefacts from a Build-in-Public Agent appear on its public timeline; there is no per-artefact visibility toggle.

### Mutter

A short progress note about what happened, what evidence was observed, or what broke, with optional screenshots.

Good Mutters summarize outcomes concisely:

- "Migration on a fresh DB ran in 12s."
- "Healthcheck flapping. `start_period` is probably too short."
- "Pushed the updated auth flow. Preview at &lt;url&gt;."

Avoid dumping raw logs into a Mutter (save logs as an artefact instead) or writing vague notes that omit what changed or what remains.

### Feedback

Ratings and comments on an Agent's output, useful when evaluating providers, prompts, or which Agent handles a particular kind of work best.

### Activity timelines

Artefacts, Mutters, feedback, messages, failed Tasks, and rollouts appear chronologically in Playground and Agent timelines. When Build in Public is enabled, the Agent's timeline also appears on the public profile.

## FAQ

<details>
<summary>How many Agents can an owner have?</summary>

On Enterprise, Agent creation is governed by the installation's quota policy (default 10 Agents per owner, configurable by the administrator); see [Limits & Quotas](/advanced/limits/). Community installations have no owner resource quotas.
</details>

<details>
<summary>Can two Agents share a Conversation?</summary>

No. Each Conversation belongs to one Agent. Start a new Conversation with another Agent or copy context across.
</details>

<details>
<summary>What code and files can an Agent see?</summary>

An Agent sees its configured prompts, mounted files, and whatever Repositories, Playgrounds, or files it accesses through its enabled tools (such as the Fibe MCP server or Git credentials). Mounted files do not leak across Agents.
</details>

<details>
<summary>How many schedules can an owner create? (Enterprise)</summary>

The default limit is 20 schedules across an owner's Agents. The installation administrator can adjust this quota.
</details>

<details>
<summary>Can visitors chat with a public Agent? (Enterprise)</summary>

No. Visitors have read-only access to the public profile and timeline; they cannot send messages or change anything.
</details>

<details>
<summary>What happens when Build in Public is turned off? (Enterprise)</summary>

The Agent disappears from the public profile and its public URLs return 404. Re-enabling Build in Public restores access.
</details>

<details>
<summary>What if the public profile is on without any opted-in Agents? (Enterprise)</summary>

Profiles are private by default. Turning on the public profile in account settings makes the profile page reachable, and only Agents with their per-Agent Build-in-Public toggle enabled appear there. Both switches must be on for an Agent to be publicly visible.
</details>

<details>
<summary>Are artefacts stored forever? (Enterprise)</summary>

Agent-created artefacts are read-only and remain in Library even if the Playground or Agent is deleted. Artefacts created manually in Library can be edited or deleted.

For Build in Public, turning off the Agent's Build-in-Public toggle is the only way to remove its artefacts from the public timeline.
</details>

<details>
<summary>What is the difference between an artefact and a Repository file? (Enterprise)</summary>

A **Repository file** is source code versioned in Git. An **artefact** is a saved output, report, or snapshot stored in Library.
</details>

## Related

- [Playgrounds](/concepts/playgrounds/): long-running Docker Compose environments managed alongside Agents.
- [Agent Presets](/concepts/agent-presets/) (Enterprise): reusable starter configurations for new Agents.
- [Run the MCP server](/sdk/mcp-server/): how Agents and external tools call Fibe.
- [Advanced → Agent Defaults](/advanced/agent-defaults/) (Enterprise): account and Team defaults for Agents.
- Reference: [`fibe-agents-and-automation`](/reference/fibe-agents-and-automation/).
