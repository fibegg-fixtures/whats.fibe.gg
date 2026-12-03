---
title: MCP server
description: Run the released fibe MCP server and check its available transports and tools.
slug: /sdk/mcp-server
sidebar_position: 6
sidebar_label: MCP server
image: /img/og/sdk-mcp-server.png
keywords: [MCP, Model Context Protocol, Claude Code, Cursor, AI agent, fibe mcp serve, Antigravity, Codex]
---

The `fibe` binary can expose MCP tools to an AI client over stdio or HTTP. The running server’s tool list depends on the configured tool tiers, the API server’s edition and the transport. API credentials determine which operations you can perform.

## Run the server

```sh
# Stdio (default) — for local single-tenant agents like Claude Code.
fibe mcp serve

# SSE — Server-Sent Events over HTTP. Multi-tenant capable.
fibe mcp serve --http "$MCP_LISTEN_ADDR" --require-auth

# Streamable HTTP — JSON-RPC over HTTP. Multi-tenant capable.
fibe mcp serve --http "$MCP_LISTEN_ADDR" --streamable --require-auth
```

The server inherits your active CLI profile by default. For HTTP, set `MCP_LISTEN_ADDR` to the desired listen address. Non-loopback listeners require authentication.

Tool errors reflect the API response from the configured Fibe installation. Use the endpoint contract and returned error code when deciding whether a failed call can be retried.

## Install into a client

The `fibe mcp install` helper writes the right config snippet for popular clients:

```sh
fibe mcp install --client claude-code
fibe mcp install --client claude-desktop
fibe mcp install --client cursor
fibe mcp install --client vscode
fibe mcp install --client antigravity
fibe mcp install --client codex
```

If your client isn't on that list, the snippet is small enough to write by hand. The `mcp install` command also prints what it added: copy-paste it into a config file the client picks up.

For stdio, `fibe mcp install` records the selected edition mode in the client configuration. Use `--edition full` to opt out of edition filtering for that client.

```sh
fibe mcp install --client codex --profile default --edition full
```

For a URL-backed client, configure edition mode when starting the HTTP MCP server. Set `MCP_URL` to that server’s MCP endpoint.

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

`--profile` pins the server to one saved profile, the same way `fibe mcp install` does. Don't put `FIBE_API_KEY` in the client's `env` on a machine where you've run `fibe login`: once any profile exists, the server ignores `FIBE_API_KEY` and `FIBE_DOMAIN`. They only apply where no profile is configured, such as CI or a container.

Restart the client; it picks up the server on start. Tools appear as `fibe_*` in the agent's tool list.

## Tool surface filters

Select tool tiers with `--tools` or `FIBE_MCP_TOOLS`.

```sh
FIBE_MCP_TOOLS=core fibe mcp serve         # meta, base, greenfield and brownfield
FIBE_MCP_TOOLS=full fibe mcp serve         # all tiers (default)
FIBE_MCP_TOOLS=meta,base fibe mcp serve    # specific tiers
```

The tier names are `meta`, `base`, `greenfield`, `brownfield`, `overseer`, `local`, and `other`, plus the shortcuts `core` and `full`. An unknown tier makes the server refuse to start. The categories are listed on the [Tools catalog](/sdk/tools-catalog/) page. Most agents do fine with `core` for everyday work and `full` only when they need the deeper escape hatches.

## Runtime edition discovery

Starting with SDK `v0.3.13`, the default `--edition auto` reads the API server’s public `/route-manifest.json` for both MCP transports. On Community, MCP filters the selected tiers to omit tools and operations when the manifest shows their routes are unavailable. Operations whose routes are uncertain stay available. Generic tools refuse known unavailable operations before sending an API operation request. Since SDK `v0.3.15`, Community also hides Task triggering, which needs Enterprise job-mode Specs, together with its examples in the help text.

Enterprise and servers without a readable manifest offer the complete configured tiers. Set `--edition full` or `FIBE_MCP_EDITION=full` to use the complete configured tiers on Community as well.

```sh
fibe mcp serve --profile default --tools core --edition full
```

Edition discovery follows the API target when a client switches profiles or domains. If Community discovery succeeds after a fallback, MCP sends a tool-list change notification to clients that received the fallback list.

## What the tools cover

Each family has its own group on the [Tools catalog](/sdk/tools-catalog/) page, but the headline:

| Family | Examples |
| --- | --- |
| **Auth & Meta** | `fibe_auth_set`, `fibe_doctor`, `fibe_status`, `fibe_schema`, `fibe_help`, `fibe_tools_catalog`, `fibe_call`, `fibe_run` |
| **Resource CRUD** | `fibe_resource_list`, `_get`, `_mutate`, `_delete`, `_watch` |
| **Playgrounds** | `fibe_playgrounds_wait`, `_logs`, `fibe_logs_follow`, `_action`, `_debug`, `_switch_template` |
| **Agents** | `fibe_agents_duplicate`, `_runtime_status`, `_send_message`, `_start_chat` |
| **Greenfield** | `fibe_launch`, `fibe_greenfield_create`, `fibe_templates_search`, `fibe_templates_change` (Enterprise), `fibe_github_repos_create`, `fibe_gitea_repos_create` (Enterprise) |
| **Monitoring** | `fibe_monitor_list`, `_follow`, `fibe_mutter`, `_mutters_get`, `_feedbacks_*` |
| **Local dev** | `fibe_local_playgrounds_info`, `_link` |
| **Pipelines** | `fibe_pipeline`, `_pipeline_result` (multi-step composition) |
| **Repos** | `fibe_find_github_repos`, `_get_github_token`, `_repo_status_check` |

The [Tools catalog](/sdk/tools-catalog/) lists the tools with public guides and shows how to inspect the runtime catalog.

Tools that act on a Host require that Host to be reachable and enabled for the requested operation. Confirm the server response and current Host state before retrying.

## Multi-tenant auth

When you host the MCP server as a shared process, configure authentication and network access for each caller. Do not share a broad Personal API key across independent users.

Three options stack:

1. **`Authorization: Bearer <fibe-api-key>` HTTP header**: the agent sends its key with each request. Use this when the agent's API key is known up front.
2. **`fibe_auth_set` tool**: the agent calls this tool first to set its credentials for the rest of the session. Useful when the credential is discovered at run time (e.g. fetched from a vault).
3. **Default profile fallback**: single-tenant; not for shared deployments.

Force the multi-tenant model with:

```sh
FIBE_MCP_REQUIRE_AUTH=1 fibe mcp serve --http "$MCP_LISTEN_ADDR"
```

With that env var set, the server refuses any request that doesn't carry credentials. No accidental privilege escalation from the host's default profile.

## The "yolo" flag

By default, destructive tools (delete, rollout, switch-template apply) require a `confirm: true` argument. A call without it returns a `CONFIRM_REQUIRED` error, so the agent must deliberately re-call with `confirm: true`. For known-good automation, you can disable the gate:

```sh
FIBE_MCP_YOLO=1 fibe mcp serve   # or pass --yolo
```

Use this sparingly. The confirm step exists because LLM agents occasionally request more than they should: losing it on a multi-tenant server means a confused agent can delete things.

## Progress notifications

Long-running tools (`fibe_logs_follow`, `fibe_monitor_follow`, `fibe_playgrounds_wait`, `fibe_resource_watch`) emit MCP-protocol progress events while they work. Compatible clients (Claude Code, Cursor) render these as a streaming status indicator in the chat. (`fibe_pipeline` returns one result when the whole plan finishes.)

The agent gets a "still going, here's what I've seen so far" experience instead of a long silent wait.

## Pipelines

`fibe_pipeline` runs multiple Fibe calls in sequence, passes results between them with JSONPath bindings, supports parallel blocks and `for_each` loops, and caches results for 5 minutes.

A typical use: "create a new Repository, then create a Spec from a template against it, then launch a Playground from the Spec, then wait for it to be ready, then return the URL". One tool call, one result, with full backoff and error handling under the hood.

See [Common workflows → Pipelines](/sdk/workflows/) for an example.

## Inspect what's available

The agent itself can introspect:

```
fibe_tools_catalog        # list available tools with descriptions
fibe_schema               # JSON Schema for a resource operation's payload (resource=list for the catalog)
fibe_help <command>       # CLI help for an equivalent command
```

On Community, the catalog, schema and help report the edition and omit known unsupported operations.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| The client can't find `fibe` | Make sure it's on `PATH` for the user the client runs as. `command: "/usr/local/bin/fibe"` in the config is sometimes needed. |
| Calls fail with `401 Unauthorized` | The server found no valid key: the `--profile` it runs with has no saved key, or `FIBE_API_KEY` is missing where no profile exists (or ignored because one does). Run `fibe auth status` outside the client to confirm. |
| Tools list is empty | Check `FIBE_MCP_TOOLS`: it might be set to a tier with no matching tools. |
| Agent gets stuck waiting | The destructive-confirm gate is on. Have the agent retry the tool call with `confirm: true`, or set `FIBE_MCP_YOLO=1` if you trust the workflow. |
| "Where did my print go?": server-side output vanishes in stdio mode | Deliberate. In stdio mode stdout **is** the JSON-RPC channel, so the server reroutes stray writes (prints, log output, panic traces) to stderr to keep the protocol pipe clean: look for them there; most MCP hosts surface stderr as a debug log. Anything else that echoes onto the server's stdout (a wrapper script, for example) corrupts the stream, and the client reports parse errors like `invalid message version tag`. |
| `Authorization` header isn't being honored | Make sure `FIBE_MCP_REQUIRE_AUTH=1` and the server was started with `--http host:port` (stdio is single-tenant). |

## Next step

Find the reviewed input guides and runtime discovery options in the [Tools catalog](/sdk/tools-catalog/).
