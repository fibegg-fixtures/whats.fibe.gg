---
title: Troubleshooting
description: Debug mode, common errors, rate limits, the doctor command, and schema introspection for the Fibe CLI, Go library, and MCP server.
slug: /sdk/troubleshooting
sidebar_position: 9
sidebar_label: Troubleshooting
image: /img/og/sdk-troubleshooting.png
keywords: [fibe debug, fibe doctor, rate limits, circuit breaker, schema introspection, common errors, MCP errors]
---

Diagnostics and common fixes when the CLI, Go library, or MCP server fails or behaves unexpectedly.

## Step one: `fibe doctor`

```sh
fibe doctor
```

Run `fibe doctor` first. It reports:

- Active profile and credential resolution source (including any ignored `FIBE_*` env vars)
- Resolved installation domain and CLI version
- API connectivity, response latency, and authenticated account (`/api/me`)

If `fibe doctor` succeeds, authentication and network setup are healthy — look next at the specific resource, permissions, or payload being sent.

## Verbose logging

Pass `--debug` to log every HTTP request, response, retry, and circuit-breaker event to stderr:

```sh
fibe --debug playgrounds create --name "demo" --spec 5 --host 1
```

In the Go library, enable debug logging on the client:

```go
client := fibe.NewClient(
    fibe.WithDomain("https://fibe.example.net"),
    fibe.WithAPIKey(key),
    fibe.WithDebug(),                          // log HTTP traffic to stderr
    // or: fibe.WithLogger(slog.New(handler))  // route logs to a custom handler
)
```

For the MCP server, pass the same global flag: `fibe --debug mcp serve` (or include `"--debug"` in the client config `args` array).

## Structured errors

Pass `--explain-errors` to emit structured JSON error details instead of a short summary:

```sh
fibe --explain-errors playgrounds get does-not-exist
```

The output includes the error code, HTTP status, request ID, and validation details so scripts and agents can decide whether to retry or modify the request.

## Common errors

### No API key configured

When no key is found, the CLI sends the request unauthenticated and the server returns `401 Unauthorized`. `fibe auth status` reports `not authenticated`. Run `fibe auth login --domain https://fibe.example.net`, or set `FIBE_DOMAIN` and `FIBE_API_KEY` in environments without a saved profile.

### `401 Unauthorized` or `403 Forbidden`

The API key is invalid, revoked, expired, bound to a different installation, or missing a required scope. Check:

```sh
fibe auth status     # active profile, domain, and credential source
fibe doctor          # live check against /api/me
```

If a scope is missing, mint a key with the needed scopes on the [API keys page](/advanced/api-keys/).

### `429 Too Many Requests` (rate limited)

The Fibe API enforces configurable rate limits. The Go library honors `Retry-After` automatically, and the CLI reports the wait window. When hitting limits repeatedly:

- Batch or throttle automation (for example, group multi-step agent work inside `fibe_pipeline`).
- Pause briefly during bursty interactive loops.
- On a self-hosted installation, an installation administrator can adjust rate limits in **Admin › Settings** (Rate limits).

### Circuit breaker open

The Go library's circuit breaker opens after sustained upstream failures and probes periodically to recover. If it remains open for more than a few minutes, check server health and run `fibe doctor`.

### Validation failed: missing required field

Inspect the required fields for the operation in the CLI's built-in schema registry:

```sh
fibe schema spec create | jq '.["spec.create"].properties | keys'
```

Or run `fibe specs create --help` for human-readable flag help.

### Broken pipe or connection reset mid-stream

The Playground or Task stopped emitting output (for `playgrounds logs --follow`, the container usually exited). Run `fibe playgrounds status <id-or-name>` to check current state.

### Sending a message to an Agent fails (`422`)

Run with `--explain-errors` to inspect the error code:

- `AGENT_BUSY`: the Agent is mid-turn. Wait and retry, or send with a queuing busy-policy.
- `NEED_AUTH`: re-authenticate the Agent provider with `fibe agents authenticate <id>`.
- `AGENT_RUNTIME_NOT_RUNNING`: start the Agent runtime first with `fibe agents start-chat <id>`.
- `AGENT_RUNTIME_UNREACHABLE` / `AGENT_RUNTIME_ERROR`: check Host connectivity and `fibe agents runtime-status <id>`.

### MCP: "Authorization required" despite sending a header

Verify the server was started with `--http host:port` (plus `--streamable` for Streamable HTTP): stdio mode ignores HTTP headers and uses the local CLI profile. In HTTP mode, send `Authorization: Bearer <key>` or `X-Fibe-API-Key` (note that HTTP mode honors Bearer headers automatically; `--require-auth` / `FIBE_MCP_REQUIRE_AUTH=1` only rejects calls that carry no explicit credential).

### MCP: tools list is empty

Check:

- `FIBE_MCP_TOOLS` / `--tools` is set to valid tier names.
- The MCP server process started cleanly (inspect the client's MCP logs / stderr).
- The client's MCP config points at the right `fibe` executable path.

## Schema introspection

Inspect the installed CLI's built-in resource schema registry locally (no server call required):

```sh
fibe schema --list                                      # list resource names and operations
fibe schema playground                                  # schemas for all playground operations
fibe schema playground create                           # schema for one operation's payload
fibe schema spec create | jq '.["spec.create"].required'
```

In MCP clients, `fibe_schema` exposes the same built-in schema registry (filtered by `--edition auto` on Community).

## Looking up a specific tool's errors

Each MCP tool guide in the [Tools catalog](/sdk/tools-catalog/) lists its parameters and common errors; `--explain-errors` surfaces structured server errors from the CLI.

## Finding the right command

```sh
fibe docs            # print full CLI help for every command
fibe help            # top-level CLI help
fibe schema --list   # local resource and operation catalog
fibe doctor          # auth and connectivity check
```

The matching MCP tools are `fibe_help`, `fibe_schema`, `fibe_doctor`, and `fibe_tools_catalog`.

## Reporting an SDK bug

If `fibe doctor` passes, scopes are valid, `--debug` and a fresh `fibe auth login` did not resolve the issue, and the same action works in the web UI, open an issue with:

- `fibe version`
- `fibe doctor` output
- `--debug` output from the failing command (with the API key redacted)
- Expected vs actual behavior

## Asking an assistant for help

When debugging with an AI assistant connected to the MCP server, [`fibe_doctor`](/reference/tools/doctor/), [`fibe_status`](/reference/tools/status/), [`fibe_schema`](/reference/tools/schema/), and [`fibe_help`](/reference/tools/help/) let it inspect auth, resource state, and payload shapes directly alongside the [reference library](/reference/intro/).

## Related

- [Authentication](/sdk/authentication/): profiles, keys, and environment variables.
- [Tools catalog](/sdk/tools-catalog/): MCP tools and error references.
- [Common problems & fixes](/operate/common-problems/): template and Playground runtime troubleshooting.
