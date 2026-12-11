---
title: Set up a 24/7 cloud Agent
description: Launch a configurable 24/7 cloud Agent on your own hardware using your AI subscriptions or API keys, equipped with your skills, MCP tools, and files—configured manually or through Claude and Codex.
slug: /getting-started/cloud-agents
sidebar_position: 5
sidebar_label: 24/7 Cloud Agents
image: /img/og/getting-started-cloud-agents.png
keywords: [Cloud Agents, 24/7 Agent, MCP, Skills, Subscriptions, Fibe Agents, iPhone, Mac, Claude, Codex, Community, Enterprise]
---

With Fibe, you can run your own always-on AI assistants 24/7 on hardware you control—backed by either your existing AI subscriptions or pay-as-you-go API keys, equipped with the exact skills, integrations (MCP servers), files, and tools you need, and accessible anytime from your browser, iPhone, or Mac.

You do not need to be an engineer to benefit from a cloud Agent, and you do not have to configure everything by hand. You can set up an Agent directly in Fibe, or ask an AI assistant you already use—such as **Claude** or **Codex**—to build and configure it for you through Fibe MCP.

## What your cloud Agents can do

Because each cloud Agent runs inside its own dedicated, configurable workspace with whatever tools and integrations you connect, people across every role use them for everyday work:

- **Read and triage emails:** connect an email MCP server so your Agent checks incoming mail, highlights urgent threads, and drafts clear replies.
- **Analyze marketing campaigns:** connect analytics, ad platforms, or spreadsheet data so your Agent tracks performance, flags drops, and prepares summaries.
- **Review pull requests:** connect GitHub or Gitea so your Agent inspects diffs, checks conventions, and leaves clear review notes.
- **Keep organization state up to date:** update docs, trackers, CRMs, or project boards so your team always works from the latest status.
- **Handle requests from your team (Enterprise):** share specialized Agents in a Team workspace so teammates can message them directly from the web app or **Fibe Agents** on iPhone and Mac.
- **Anything else you connect:** add any MCP server, custom tool, reference file, or skill—the capabilities grow with your workflow.

## Community vs. Enterprise

The core 24/7 configurable cloud Agent experience works in **both Fibe Community (free) and Fibe Enterprise**:

| Capability | Community | Enterprise |
| --- | --- | --- |
| 24/7 always-on cloud Agents on your own hardware | Included | Included |
| Backed by AI subscriptions or API keys (with usage tracking) | Included | Included |
| Custom instructions, Skills, MCP servers, mounted files, environment values, and startup tools | Included | Included |
| Access from web (Bridge) and **Fibe Agents** (iPhone & Mac) | Included | Included |
| Configure through Claude, Codex, or other assistants via Fibe CLI & MCP | Included | Included |
| Shared Team workspaces so Agents receive requests from your team | — | Included |
| Built-in recurring Schedules (for example, `every weekday at 9am`) | — | Included |
| Reusable Agent Presets, Team Agent Defaults, Inbox push notifications, Secret Vault, and Library | — | Included |

---

## Path 1: Let Claude or Codex configure your cloud Agent (via MCP)

If you already use **Claude Code**, **Claude Desktop**, or **OpenAI Codex**, you do not have to click through settings yourself. Share `whats.fibe.gg/llms.txt` with your assistant and describe the cloud Agent you want in plain English.

### Copy-paste starter prompt

Replace `https://fibe.example.com` with your self-hosted Fibe address and describe the role you want:

```text
Connect to my Fibe installation at https://fibe.example.com using https://whats.fibe.gg/llms.txt.
Install the Fibe MCP tools, then create and configure a 24/7 cloud Agent for me that reads my
emails and summarizes priorities. Guide me through signing in to my AI subscription, start the
Agent on my Host, and tell me how to open it in Fibe Agents on my iPhone and Mac.
```

### Step-by-step recipe (for you or your AI assistant)

1. **Connect Fibe CLI & MCP:** your assistant installs the latest `fibe` CLI, signs in via browser approval (`fibe login --domain https://fibe.example.com`, or `fibe login --team` on Enterprise), and registers Fibe's built-in MCP server (`fibe mcp install --client claude-code --user`, `--client claude-desktop`, or `--client codex`).
2. **Inspect available Hosts and exact payload schema:**
   - List connected Hosts with `fibe_resource_list` (`resource: "host"`) or `fibe hosts list`.
   - Read the live Agent creation schema with `fibe_schema` (`resource: "agent"`, `operation: "create"`).
3. **Create and configure the cloud Agent:** call `fibe_resource_mutate` with `resource: "agent"`, `operation: "create"` (or `operation: "update"` for an existing Agent). You can configure the entire environment in one step:
   - `name` and `provider` (`claude-code`, `openai-codex`, `gemini`, `antigravity`, or `opencode`).
   - `mode` / `provider_api_key_mode`: choose **subscription** (`oauth`) or **API key** (`provider-api-key`).
   - `system_prompt` and `main_md`: plain-language role instructions and workspace guidelines.
   - `mcp_json`: JSON configuration for external MCP servers (email, marketing analytics, GitHub, CRM, databases, or internal APIs).
   - `skill_toggles`: enable or disable installed Fibe Skills for this Agent.
   - `custom_env`: environment values the Agent's tools need.
   - `post_init_script`: optional setup commands that install extra command-line tools when the container boots.
   - `mounts`: reference files mounted into the Agent's workspace at creation.
4. **Complete provider sign-in safely in your browser or app:** open the new Agent in **Bridge** (web) or **Fibe Agents** (iPhone/Mac) and click **Authenticate** to sign in with your AI subscription (OAuth / device code) or enter your provider API key. Never paste provider passwords or raw API keys into a chat.
5. **Start the 24/7 Agent runtime:** call `fibe_agents_start_chat` (with `id_or_name` and `host_id_or_name`), check readiness with `fibe_agents_runtime_status`, and send a test message with `fibe_agents_send_message`.
6. **Optional (Enterprise) — add a recurring schedule:** call `fibe_resource_mutate` with `resource: "agent_poke"`, `operation: "create"` (or open **Agent settings → Schedules** in Bridge) so the Agent runs automatically on a schedule such as `every weekday at 9am`.

---

## Path 2: Configure manually in Web (Bridge) or Fibe Agents

You can also create and customize a cloud Agent directly in Fibe's interface—no terminal required.

### 1. Create the Agent and pick Subscription or API Key

1. Open **Bridge** in your Fibe web app (or open **Fibe Agents** on iPhone or Mac) and choose **Create Agent**.
2. Name the Agent after its role (for example, **Inbox Assistant**, **Marketing Analyst**, or **PR Reviewer**) and pick a provider: **Claude Code**, **OpenAI Codex**, **Gemini**, **Antigravity**, or **OpenCode**.
3. Toggle **Subscription** on to use your existing provider subscription, or turn it off to use an API key (OpenCode also connects to OpenRouter, DeepSeek, or custom/local models).
4. Optionally attach a least-privilege [Fibe API key](/advanced/api-keys/) so the Agent can inspect or manage selected Fibe resources.

<figure className="screenshot">
  <img src="/img/screens/community/configure-agent.jpg" alt="Configure AI Agent dialog with Gemini, Antigravity, Claude, Codex, and OpenCode providers alongside a Fibe API key selector" loading="lazy" />
  <figcaption>Bridge → Create Agent: pick your AI provider, authentication mode, and optional Fibe API key.</figcaption>
</figure>

### 2. Connect your provider credentials

Open the Agent and choose **Authenticate**:

- **Subscriptions:** follow the interactive sign-in prompt (Google OAuth for Gemini/Antigravity, device code for OpenAI Codex, or OAuth token for Claude Code).
- **API keys:** paste your provider API key (or choose an upstream provider and base URL for OpenCode).

Once connected, Bridge and **Fibe Agents** show your remaining subscription window (such as `5h · 82%`) or prepaid API balance right beside the Agent's name.

### 3. Tailor the environment (Skills, MCPs, files, and tools)

Open the Agent's editor tabs to shape its environment:

- **System Prompt & Workspace Instructions:** describe the Agent's job, tone, boundaries, and reporting format in plain language.
- **Skills:** turn on installation-wide **Fibe Skills** (managed in **Admin → Fibe Skills**; on Enterprise, Personal Library Artefacts marked as Skills also appear here).
- **MCP Servers:** paste the JSON config for the external MCP servers this Agent should use—email, calendars, ad analytics, CRM, GitHub, Slack, or custom internal tools. Fibe also bundles Playwright and Context7 MCPs and injects the Fibe MCP server when a Fibe API key is attached.
- **Mounts:** upload reference docs, brand guidelines, runbooks, or scripts straight into the Agent's workspace.
- **Environment & Post-Init:** add environment variables or startup commands to install any extra tools the Agent needs.

### 4. Start it 24/7 and open it from anywhere

1. Choose **Start chat** and select a connected Host. Your Agent boots in its own isolated container and stays online 24/7 until you stop or purge it—closing your browser or laptop never interrupts active work.
2. Open the conversation anytime from **Bridge** in your browser, or install **Fibe Agents** on your **iPhone or Mac** (currently in [Early Access](/early-access/)) to chat on the go, view rich tables and charts, attach files or photos, and manage every Agent in one tap.

<figure className="screenshot">
  <img src="/img/ecosystem/agents-rich.jpg" alt="Fibe Agents on iPhone displaying a structured Agent reply with a status table, chart, health check, and activity timeline" loading="lazy" />
  <figcaption>Fibe Agents on iPhone & Mac: steer your 24/7 cloud Agents from anywhere with native tables, charts, and one-tap controls.</figcaption>
</figure>

### 5. Grow into Team workflows (Enterprise)

On **Fibe Enterprise**, take your cloud Agents further across your organization:

- **Receive requests from your team:** place Agents in a shared [Team workspace](/concepts/teams/) and choose which Agents each teammate can access under **Visible agents**.
- **Run on autopilot:** open **Schedules** in the Agent editor and add recurring prompts in plain language (such as `every weekday at 9am`) so your Agent delivers morning digests, campaign checks, or status updates automatically.
- **Share repeatable setups:** click **Save preset** to package a configured Agent—instructions, skills, MCP servers, and mounted files—as a reusable [Agent Preset](/concepts/agent-presets/) without exposing your credentials.
- **Keep every result:** browse saved reports, notes, and history in [Library](/concepts/library/), and receive Inbox and push notifications when work finishes.

## Next steps

- [Explore Cloud Agents](/cloud-agents/): see everyday workflows across email, marketing, PR reviews, company ops, and team requests.
- [Join Fibe Agents Early Access](/early-access/): get iPhone and Mac access for your self-hosted Fibe installation.
- [Agents reference](/concepts/agents/): deep dive into credentials, usage tracking, conversations, and runtime controls.
- [MCP server guide](/sdk/mcp-server/): connect Claude Code, Claude Desktop, Codex, Cursor, or VS Code to Fibe.
