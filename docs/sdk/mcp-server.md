---
title: MCP server
description: Run the fibe MCP server over stdio or HTTP, install it into an AI client, and configure tool tiers and authentication.
slug: /sdk/mcp-server
sidebar_position: 6
sidebar_label: MCP server
image: /img/og/sdk-mcp-server.png
keywords: [MCP, Model Context Protocol, Claude Code, Cursor, AI agent, fibe mcp serve, Antigravity, Codex]
---

The `fibe` binary can expose Model Context Protocol (MCP) tools to AI clients over stdio or HTTP. The active tool list depends on the selected tool tiers, the target server's edition, and the transport; API key scopes control which operations succeed.

## Run the server

```sh
# Stdio (default) — for local single-tenant clients like Claude Code.
fibe mcp serve

# SSE — Server-Sent Events over HTTP. Supports multiple callers.
fibe mcp serve --http "$MCP_LISTEN_ADDR" --require-auth

# Streamable HTTP — JSON-RPC over HTTP. Supports multiple callers.
fibe mcp serve --http "$MCP_LISTEN_ADDR" --streamable --require-auth
```

By default, the server inherits the active CLI profile. For HTTP transports, set `MCP_LISTEN_ADDR` to the desired bind address (for example `127.0.0.1:8080`). Non-loopback listeners require `--require-auth` (or `FIBE_MCP_REQUIRE_AUTH=1`).

Tool errors reflect the API response from the configured Fibe installation, including the error code so the client can decide whether to retry or adjust inputs.

## Install into a client

`fibe mcp install` writes the client configuration snippet for common MCP hosts:

```sh
fibe mcp install --client claude-code
fibe mcp install --client claude-desktop
fibe mcp install --client cursor
fibe mcp install --client vscode
fibe mcp install --client antigravity
fibe mcp install --client codex
```

`fibe mcp config --client <name>` prints the snippet without modifying files, which is useful when configuring another MCP client by hand.

For stdio clients, `fibe mcp install` records the edition mode in the generated configuration. Pass `--edition full` to disable edition filtering for that client:

```sh
fibe mcp install --client codex --profile default --edition full
```

For URL-backed clients, configure `--edition` when starting the HTTP MCP server and point the client at `MCP_URL`:

```sh
fibe mcp install --client antigravity --transport streamable-http --url "$MCP_URL"
```

### Manual configuration (Claude Code example)

```jsonc
{
  "mcpServers": {
    "fibe": {
      "command": "fibe",
      "args": ["mcp", "serve", "--profile", "default"]
    }
  }
}
```

`--profile` pins the server to a specific saved profile. Avoid placing `FIBE_API_KEY` in the client's `env` on a machine where `fibe login` has already configured a profile: saved profiles take precedence and environment variables are ignored. `FIBE_API_KEY` and `FIBE_DOMAIN` apply only when no profile exists, such as in CI or containers.

Restart the client after updating its configuration; Fibe tools appear as `fibe_*`.

## Tool surface filters

Filter exposed tool tiers with `--tools` or `FIBE_MCP_TOOLS`:

```sh
FIBE_MCP_TOOLS=core fibe mcp serve         # meta, base, greenfield, and brownfield
FIBE_MCP_TOOLS=full fibe mcp serve         # all tiers (default)
FIBE_MCP_TOOLS=meta,base fibe mcp serve    # specific tiers
```

Named tiers are `meta`, `base`, `greenfield`, `brownfield`, `overseer`, `local`, and `other`, plus the shortcuts `core` and `full`. Unknown tier names cause startup to fail. Most assistants work cleanly with `core` for day-to-day deployments and `full` when deeper tools are needed.

## Runtime edition discovery

By default (`--edition auto`), the MCP server reads the target installation's public `/route-manifest.json` on both stdio and HTTP transports. On Community installations, it omits tools and operations whose routes are absent from the manifest (along with Task triggering, which requires Enterprise job-mode Specs). Operations whose route availability cannot be determined statically remain exposed.

Enterprise installations — and servers whose manifest cannot be read — expose all configured tiers. Set `--edition full` or `FIBE_MCP_EDITION=full` to keep the full configured tier set on Community as well:

```sh
fibe mcp serve --profile default --tools core --edition full
```

Edition discovery tracks profile or domain switches. If Community discovery completes after an initial fallback, the server emits a tool-list change notification to connected clients.

## What the tools cover

Every public tool has a detailed page in the [Tools catalog](/sdk/tools-catalog/). At a high level:

| Family | Examples |
| --- | --- |
| **Auth & Meta** | `fibe_auth_set`, `fibe_doctor`, `fibe_status`, `fibe_schema`, `fibe_help`, `fibe_tools_catalog`, `fibe_call`, `fibe_run` |
| **Resource CRUD** | `fibe_resource_list`, `fibe_resource_get`, `fibe_resource_mutate`, `fibe_resource_delete`, `fibe_resource_watch` |
| **Playgrounds** | `fibe_playgrounds_wait`, `fibe_playgrounds_logs`, `fibe_logs_follow`, `fibe_playgrounds_action`, `fibe_playgrounds_debug` (read-only diagnostics), `fibe_playgrounds_switch_template` (Enterprise) |
| **Agents** | `fibe_agents_duplicate`, `fibe_agents_runtime_status`, `fibe_agents_send_message`, `fibe_agents_start_chat` |
| **Launch & Greenfield** | `fibe_launch`, `fibe_greenfield_create`, `fibe_github_repos_create`, `fibe_templates_search` (Enterprise), `fibe_templates_change` (Enterprise), `fibe_gitea_repos_create` (Enterprise) |
| **Monitoring & Library** | `fibe_monitor_list`, `fibe_monitor_follow`, `fibe_artefact_upload` (Enterprise Library Artefacts), `fibe_mutter` (Enterprise), `fibe_mutters_get` (Enterprise), `fibe_feedbacks_*` (Enterprise) |
| **Local dev** | `fibe_local_playgrounds_info`, `fibe_local_playgrounds_link` |
| **Pipelines** | `fibe_pipeline`, `fibe_pipeline_result` |
| **Repositories** | `fibe_find_github_repos`, `fibe_get_github_token`, `fibe_repo_status_check` |

Tools that act on a Host require that Host to be online and reachable. Inspect the returned error and current Host state before retrying failed operations.

## Agent provider usage

On SDK builds with [provider usage support](/concepts/agents/#provider-usage-and-api-token-balance), call `fibe_agents_runtime_status` with `id_or_name` set to the Agent's ID or name. Read `provider_usage` in the returned JSON for remaining percentages and reset times, remaining prepaid balance and currency, or raw API key session usage and provider health. `observed_at` records when the Agent saw the reading.

## Multi-tenant authentication

When hosting the MCP server as a shared HTTP service, isolate credentials per caller and never share a broad Personal API key across independent users.

Credential resolution order:

1. **`fibe_auth_set` tool**: pins credentials for the current MCP session at run time (useful when keys come from a vault).
2. **Per-request HTTP header** (`Authorization: Bearer <fibe-api-key>` or `X-Fibe-API-Key`): supplies a caller's key on each HTTP request. This works on any `--http` server (with or without `--require-auth`).
3. **Default CLI profile fallback**: suitable only for single-tenant local setups.

To prevent any request from falling back to the host's default CLI profile — and to allow binding to non-loopback addresses — enable `--require-auth` or `FIBE_MCP_REQUIRE_AUTH=1`:

```sh
FIBE_MCP_REQUIRE_AUTH=1 fibe mcp serve --http "$MCP_LISTEN_ADDR"
```

With `--require-auth` enabled, calls without a Bearer/`X-Fibe-API-Key` header or prior `fibe_auth_set` are rejected.

## Confirmation gate (`--yolo`)

By default, destructive tools (delete, rollout, switch-template apply) require `confirm: true`. Calls without it fail with `CONFIRM_REQUIRED` so the assistant must explicitly confirm. For trusted automation, disable the gate with:

```sh
FIBE_MCP_YOLO=1 fibe mcp serve   # or pass --yolo
```

Use `--yolo` sparingly, and avoid enabling it on shared multi-tenant servers.

## Progress notifications

Long-running tools (`fibe_logs_follow`, `fibe_monitor_follow`, `fibe_playgrounds_wait`, `fibe_resource_watch`) stream MCP progress notifications while running. Clients that support MCP progress display live status updates instead of a silent wait. (`fibe_pipeline` returns a single result once the full plan completes.)

## Pipelines

`fibe_pipeline` runs multiple Fibe tool calls in sequence, passes outputs between steps via JSONPath, supports `parallel` blocks and `for_each` loops, and caches results for 5 minutes (queryable with `fibe_pipeline_result`).

See [Common workflows → Multi-step pipelines](/sdk/workflows/#multi-step-pipelines) for an example.

## Runtime introspection

An AI assistant can inspect available tools and payload shapes directly:

```text
fibe_tools_catalog        # list available tools with descriptions
fibe_schema               # JSON Schema for a resource operation's payload (resource="list" for the catalog)
fibe_help <command>       # CLI help for the equivalent command
```

On Community with `--edition auto`, the catalog, schema, and help omit known unsupported operations.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Client cannot find `fibe` | Confirm `fibe` is on `PATH` for the client process, or set an absolute path such as `"/usr/local/bin/fibe"` in the client config. |
| Calls fail with `401 Unauthorized` | No valid key was resolved: the configured `--profile` has no saved key, or `FIBE_API_KEY` is missing (or ignored because a profile exists). Run `fibe auth status` in a terminal to check. |
| Tools list is empty | Check `FIBE_MCP_TOOLS`: an empty or mismatched tier selection hides all tools. |
| Assistant stops on `CONFIRM_REQUIRED` | Have the assistant retry with `confirm: true`, or pass `--yolo` / `FIBE_MCP_YOLO=1` in a trusted environment. |
| Server prints vanish in stdio mode | Expected. In stdio mode, `stdout` carries JSON-RPC messages, so logs and panics go to `stderr` (shown in the MCP host's debug logs). Any wrapper script that writes to `stdout` breaks framing and causes parse errors. |
| `Authorization` header is ignored | Confirm the server was started with `--http host:port` (add `--streamable` for Streamable HTTP); stdio mode ignores HTTP headers. Also verify the header is `Authorization: Bearer <key>` (or `X-Fibe-API-Key`) and does not conflict with credentials already pinned via `fibe_auth_set`. |

## Next step

Browse all documented MCP tools and parameters in the [Tools catalog](/sdk/tools-catalog/).
