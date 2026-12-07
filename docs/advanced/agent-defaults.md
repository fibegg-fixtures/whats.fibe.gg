---
title: Agent Defaults
description: Personal global and per-provider Agent defaults on Enterprise for CLI version, image tag, resources, prompts, rules, environment, MCP servers, mounts, and skills.
slug: /advanced/agent-defaults
sidebar_position: 11
image: /img/og/advanced-agent-defaults.png
keywords: [agent defaults, Agent defaults, system prompt, MCP, mounted files, CLI version, Enterprise]
---

:::info[Enterprise]
Personal Agent Defaults (**Profile → Advanced Settings → Agent Defaults**) are Enterprise-only. On Community installations, installation administrators configure default Agent settings under **Admin → Settings**.
:::

Personal Agent Defaults are inherited by new Agents and by existing Agents for any field left inherited. Most runtime settings resolve from the active defaults whenever Fibe starts, restarts, or redeploys an Agent; changing defaults does not mutate an already-running chat.

**Sync to Fibe** and **Build in Public** are captured when an Agent is created, so changing those toggles affects new Agents only. Agent Presets keep a snapshot of their authored settings and inherit only runtime defaults such as image, CLI, and resource limits. Team Agents inherit Team defaults where configured.

## Scopes and cascade

Agent Defaults has two personal levels:

- **Global**: applies across all providers unless overridden for a specific provider.
- **Per-provider** (**Gemini**, **Antigravity**, **Claude Code**, **OpenAI Codex**, **OpenCode**): overrides Global defaults for Agents using that provider. Leaving a field empty on a provider tab inherits from Global.

The resolution cascade is:

**per-Agent → per-provider default → Global default → administrator default → built-in default**

Installation administrators also see an **Edit the administrator's defaults** link on this page that opens the matching installation settings group. See [Agents → Settings cascade](/concepts/agents/#settings-cascade).

## Configurable tabs and fields

### General

| Field | What it controls |
| --- | --- |
| **Fibe CLI Version** | Pin a specific `fibe` CLI release tag inside the Agent container. Blank uses the latest release. |
| **Image Tag** | Provider-specific Docker image tag (available on per-provider tabs). Blank uses the provider default. |
| **Memory Limit** | Container memory limit for Agents inheriting this setting (built-in default: `4G`). |
| **CPU Limit** | Container CPU allocation, such as `1.5` or `2` (built-in default: `1.5`). |
| **WebSocket Limit** | Maximum concurrent chat `/ws` connections. Restart or redeploy running chats after changing it. |
| **Model Options** | Comma-separated provider model choices. Blank inherits administrator or provider defaults. |
| **Sync to Fibe** | Creation-time default for syncing messages and activity to Fibe. |
| **Syscheck Greeting** | Whether new chats send the initial `[SYSCHECK]` greeting. |
| **Build in Public** | Creation-time default for showing Agent activity on the user's public profile. |

### Prompt, rules, runtime, and workspace tabs

| Tab | What it controls |
| --- | --- |
| **System Prompt** | Custom default system prompt prepended to Agents that inherit it. Supports content modes below. |
| **Agent Rules** | Instruction file synced to the Agent workspace (such as `CLAUDE.md`, `GEMINI.md`, or `AGENTS.md`). Supports content modes below. |
| **Environment** | `KEY=VALUE` pairs, one per line. Takes highest precedence over administrator environment defaults; per-Agent entries override matching keys. |
| **CLI Args** | Extra provider CLI flags passed to Agents that inherit them. Unsafe or blocked flags (such as `--yolo` or `-p`) are ignored. |
| **Post-Init** | Shell script executed once after the Agent container starts. |
| **MCP Servers** | Custom MCP server JSON. A more specific nonblank configuration replaces the less specific custom MCP JSON, while Fibe-provided MCP servers are added separately. |
| **Mounts** | Library Artefacts mounted into Agent containers by default, using path placeholders `{agent_data}`, `{workspace}`, and `{provider_config}`. |
| **Skills** | Select which built-in skills sync into Agent containers; unchecked skills are not mounted. |

For bulk edits, toggle **Edit complete configuration as JSON** at the bottom of the panel.

## Content modes

For **System Prompt** and **Agent Rules**, three modes control how entered text combines with inherited custom instructions (core Fibe instructions are always included):

- **Use default**: inherit the upstream custom value verbatim.
- **Append**: extend the upstream custom value with the entered text.
- **Override**: replace the upstream custom value entirely.

## Resetting overrides

Clear an individual field to inherit from the next level up, or open the panel overflow menu (`...`) and select **Reset overrides** to discard all personal Agent default overrides and fall back to administrator defaults.

## Related

- [Agents](/concepts/agents/): per-Agent configuration and lifecycle.
- [Agent Presets](/concepts/agent-presets/) (Enterprise): reusable Agent templates.
- [MCP server](/sdk/mcp-server/): configuring MCP servers for Agents.
