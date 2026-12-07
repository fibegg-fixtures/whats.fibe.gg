---
title: The Fibe SDK
description: CLI, Go library and MCP entry points for self-hosted Fibe installations.
slug: /sdk/intro
sidebar_position: 1
sidebar_label: Overview
image: /img/og/sdk-intro.png
keywords: [Fibe SDK, fibe CLI, MCP server, Go library, automation, AI agent]
---

The Fibe SDK provides a Go library and a single `fibe` executable that runs as either a CLI or an MCP server against any Fibe installation.

- **CLI**: terminal workflows and scripts — `fibe playgrounds list`, `fibe agents chat`, `fibe tasks trigger` (Enterprise).
- **Go library**: typed Go client at `github.com/fibegg/sdk/fibe` for embedding Fibe in custom tools, automation, or control planes.
- **MCP server**: Model Context Protocol server (`fibe mcp serve`) exposing `fibe_*` tools to AI clients such as Claude Code, Cursor, Codex, and Antigravity.

## When to use which mode

| Workflow | Entry point |
| --- | --- |
| Working interactively at a terminal | **CLI**: `fibe ...` |
| Writing a shell script or CI step | **CLI** with `--output json` for machine-readable responses |
| Driving Fibe from Go code | **Go library**: `github.com/fibegg/sdk/fibe` |
| Giving an AI assistant direct Fibe tools | **MCP server**: `fibe mcp serve` |
| Automating a self-hosted installation | **CLI** or **Go library** with a scoped API key |

:::info Editions and server capabilities
Community and Enterprise installations expose different API surfaces (for example, Teams, Tasks, Library, Webhooks, and Audit Logs are Enterprise-only). Run `fibe --help` to inspect CLI commands and check the installation's `/openapi.json` or `/route-manifest.json` for server-supported routes.
:::

## Quick tour

```sh
# First-time setup
fibe auth login --domain https://fibe.example.net
fibe doctor

# Daily use
fibe playgrounds list
fibe agents --help
fibe playgrounds --help
fibe tasks --help          # Enterprise

# Run or register the MCP server for an AI client
fibe mcp serve
fibe mcp install --client claude-code
```

## What the SDK talks to

The SDK is an API client for a Fibe server. It manages the same platform resources available in the web app: [Hosts](/concepts/hosts/), [Repositories](/concepts/repositories/), [Specs](/concepts/specs/), [Playgrounds](/concepts/playgrounds/), [Agents](/concepts/agents/), and on Enterprise, [Templates](/concepts/specs/#templates), [Tasks](/concepts/tasks/), [Library](/concepts/library/), [Teams](/concepts/teams/), and [Webhooks](/advanced/webhooks/).

## The three modes in detail

### CLI

```sh
fibe <resource> <action> [flags]
```

Run `fibe --help`, `fibe <resource> --help`, or `fibe docs` to browse the full command tree and flags.

Read on: [Install the CLI](/sdk/install/), [Authentication](/sdk/authentication/), [CLI reference](/sdk/cli-reference/).

### Go library

```go
import (
    "context"
    "os"
    "github.com/fibegg/sdk/fibe"
)

client := fibe.NewClient(
    fibe.WithDomain("https://fibe.example.net"),
    fibe.WithAPIKey(os.Getenv("FIBE_API_KEY")),
)
pg, err := client.Playgrounds.Create(ctx, &fibe.PlaygroundCreateParams{
    Name:           "demo",
    SpecIdentifier: "5",
})
```

The package provides typed resource managers, retries, rate-limit handling, and a mock server for unit tests.

Read on: [Go library](/sdk/go-library/).

### MCP server

```sh
fibe mcp serve
fibe mcp install --client claude-code
```

By default, the MCP server uses `--edition auto` to adapt its tool surface to the target installation's `/route-manifest.json`. See [Runtime edition discovery](/sdk/mcp-server/#runtime-edition-discovery).

Read on: [MCP server](/sdk/mcp-server/), [Tools catalog](/sdk/tools-catalog/).

## What's next

- [Install the CLI](/sdk/install/): Homebrew, Go install, or release binaries.
- [Authentication](/sdk/authentication/): browser login, Team workspaces, API keys, and profiles.
- [CLI reference](/sdk/cli-reference/): command help, global flags, JSON output, and schema inspection.
- [Go library](/sdk/go-library/): embedding the SDK in Go programs.
- [MCP server](/sdk/mcp-server/): transports, client setup, tool tiers, and multi-tenant auth.
- [Tools catalog](/sdk/tools-catalog/): MCP tools and parameter guides.
- [Common workflows](/sdk/workflows/): launch, greenfield, pipelines, monitoring, and CI.
- [Troubleshooting](/sdk/troubleshooting/): diagnostics, debug logs, and common errors.
