---
title: Start from the CLI or an AI assistant
description: Connect Claude, Codex, or a terminal to any Fibe installation using the fibe CLI, browser device sign-in, and the built-in MCP server.
slug: /getting-started/cli-and-ai-assistants
sidebar_position: 6
sidebar_label: CLI & AI assistants
image: /img/og/getting-started-cli-and-ai-assistants.png
keywords: [fibe CLI, MCP, Claude Code, Codex, Go SDK, llms.txt, fibe login, fibe doctor]
---

Everything available in the Fibe web app also works through the open-source **`fibe` CLI**, **Go SDK**, and built-in **MCP server** (`github.com/fibegg/sdk`). Choose either the one-prompt assistant setup or direct terminal installation.

## Option A: Let an AI assistant set everything up

Claude Code, Claude Desktop, OpenAI Codex, or another local assistant with shell access can configure the `fibe` CLI automatically from `whats.fibe.gg/llms.txt`. Start a chat with this prompt, replacing the example address with the Fibe installation's URL:

```text
Hey, help me start working with https://fibe.example.com using whats.fibe.gg/llms.txt
```

The assistant installs the newest `fibe` CLI, opens browser sign-in for approval, saves a local profile under `~/.config/fibe/`, and starts answering questions (such as listing running Playgrounds) while asking approval before each step. Because documentation comes from `whats.fibe.gg`, the same prompt works for private-network installations reachable from the workstation.

## Option B: Install and sign in from the terminal

### 1. Install the `fibe` CLI

Install the newest release with Homebrew (macOS and Linux):

```sh
brew install --cask fibegg/sdk/fibe
```

Other options:

- **Go toolchain:** `go install github.com/fibegg/sdk/cmd/fibe@latest`
- **Linux, macOS without Homebrew, or Windows PowerShell:** see [Install the fibe CLI](/sdk/install/) for direct release-archive snippets.

### 2. Sign in and save a profile

Authenticate against a self-hosted installation (omit `--domain` for `https://fibe.gg`):

```sh
fibe login --domain https://fibe.example.com
```

`fibe login` prints a short device code, opens the browser, and waits for confirmation. Sign in to Fibe, confirm the code matches, and click **Approve & Generate API Key**.

:::info[Enterprise]

On Fibe Enterprise, use `--team` when both the CLI and installation support the **CLI Authorization** workspace picker:

```sh
fibe login --team --profile acme --domain https://fibe.example.com
```

Select your workspaces and scopes on the approval page. The CLI saves one profile per workspace. Switch profiles with `fibe auth use <name>`. For the scoped API-key fallback, see [Authentication](/sdk/authentication/#team-workspaces-enterprise).

:::

### 3. Verify and run first commands

```sh
fibe doctor
fibe status
fibe playgrounds list --status running
fibe hosts list
fibe agents list
```

`fibe doctor` verifies the active profile, API connectivity, latency, and signed-in account. Add `-o json` to any read command for scriptable output.

### 4. Register the built-in MCP server (optional)

Expose Fibe tools directly inside Claude Code, Claude Desktop, or Codex using the active CLI profile:

```sh
# Claude Code (user scope)
fibe mcp install --client claude-code --user

# Claude Desktop (macOS)
fibe mcp install --client claude-desktop

# OpenAI Codex
fibe mcp install --client codex
```

Restart the assistant app or start a new session to load the registered Fibe MCP tools.

## Next steps

- [CLI reference](/sdk/cli-reference/): complete command tree and flags.
- [MCP server guide](/sdk/mcp-server/): transports, edition flags, and tool scopes.
- [Go library](/sdk/go-library/): embed Fibe automation directly in Go programs.
- [Workflows](/sdk/workflows/): end-to-end scripted deployment, log streaming, and Agent workflows.
