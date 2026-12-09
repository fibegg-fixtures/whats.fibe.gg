---
title: CLI reference
description: Discover commands in the installed Fibe CLI and use profiles, structured output and file inputs.
slug: /sdk/cli-reference
sidebar_position: 4
sidebar_label: CLI reference
image: /img/og/sdk-cli-reference.png
keywords: [fibe CLI, command help, profiles, JSON output, schema]
---

## Command help

Use the installed `fibe` binary to inspect available commands, aliases, and flags. `fibe docs` prints the complete command reference.

```sh
fibe --version
fibe --help
fibe playgrounds --help
fibe playgrounds create --help
fibe docs
```

Which server operations succeed depends on the target installation's edition (Community vs Enterprise) and the API key's scopes. Inspect the server's `/route-manifest.json` or `/openapi.json` to confirm available routes. See the [API reference](/api/) and [Common workflows](/sdk/workflows/).

## Global flags

| Purpose | Flags |
| --- | --- |
| Select credentials and target installation | `--profile`, `--domain`, `--api-key` |
| Format and filter output fields | `--output table`, `--output json`, `--output yaml`, `--only` |
| Paginate list results | `--page`, `--per-page` |
| Load structured command payloads | `--from-file` or `-f` |
| Diagnose failures | `--explain-errors`, `--debug` |

Pagination and file-input flags apply to commands that accept them. Pass `--explain-errors` in scripts to get structured JSON error details. See [Install](/sdk/install/) and [Authentication](/sdk/authentication/) for initial setup.

## Output formats

Use `--output json` in scripts, then read list items from `Data` and pagination details from `Meta`. Pass `--only` to select specific fields in JSON and YAML output.

```sh
fibe playgrounds list --output json | jq '.Data[].id'
fibe playgrounds list --output json --only id,name,status
```

Set `FIBE_OUTPUT` to choose a default output format for the current shell.

## Agent provider usage

On CLI builds with [provider usage support](/concepts/agents/#provider-usage-and-api-token-balance), read the Agent's latest snapshot as JSON:

```sh
fibe agents runtime-status builder --output json
```

The `provider_usage` field has `windows` with `remaining_percent` and `resets_at`, a prepaid `balance` with `remaining` and `currency`, or `session_usage` and `status` for a raw API key, depending on what the provider reports. `observed_at` records when the Agent observed the snapshot. An absent field means the CLI or installation lacks support, or the Agent has yet to report usage.

## Reading inputs from a file

Pass a JSON or YAML payload with `--from-file <path>`, or `--from-file -` to read from standard input. Many commands also accept `@path` file syntax on text flags such as `--compose @compose.yaml`; check the command's `--help` for details.

```sh
fibe playgrounds create --from-file payload.json
fibe agents update sys-op --from-file - < patch.yaml
```

## Schema introspection

```sh
fibe schema --list
fibe schema playground
fibe schema playground create
```

`fibe schema` reads the installed CLI's built-in resource and operation schema registry locally without making a network request.

## Local Playground inspection

```sh
fibe local playgrounds info --view names
fibe local playgrounds info --view details --playground 42
fibe local playgrounds link --help
```

These commands inspect and link a locally mounted Playground checkout. Pass a name or ID from the `names` view to `--playground` when using `details`, `urls`, or `mounts`.

## Other clients

- [Go library](/sdk/go-library/): embed Fibe directly in Go programs.
- [MCP server](/sdk/mcp-server/): run `fibe mcp serve` for AI assistants.
- [Tools catalog](/sdk/tools-catalog/): inspect MCP tools and parameter guides.
