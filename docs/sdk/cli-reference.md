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

Use the installed CLI to find command names, aliases and flags. `fibe docs`
prints its full command reference.

```sh
fibe --version
fibe --help
fibe playgrounds --help
fibe playgrounds create --help
fibe docs
```

Installation edition and release determine which operations the server exposes.
Check its `/route-manifest.json` and `/openapi.json` when an operation is
unavailable. [API reference](/api/) · [Common workflows](/sdk/workflows/)

## Global flags

| Purpose | Flags |
| --- | --- |
| Select credentials and endpoint | `--profile`, `--domain`, `--api-key` |
| Format and select output fields | `--output table`, `--output json`, `--output yaml`, `--only` |
| Page through list results | `--page`, `--per-page` |
| Load command inputs | `--from-file` or `-f` |
| Inspect a failure | `--explain-errors`, `--debug` |

Flags such as pagination and file input apply to commands that take those
inputs. Use `--explain-errors` when a script needs to handle a specific failure.
[Install and authenticate](/sdk/install/)

## Output formats

Use `--output json` for scripts, then read list items from `Data` and pagination
from `Meta`. `--only` selects fields within JSON and YAML responses.

```sh
fibe playgrounds list --output json | jq '.Data[].id'
fibe playgrounds list --output json --only id,name,status
```

Set `FIBE_OUTPUT` to choose a default format for the current shell.

## Reading commands from a file

Pass a JSON or YAML payload with `--from-file <path>`. Use `--from-file -` to
read the payload from standard input. Check the command's help for flags
that accept whole-file values such as `--compose @compose.yaml`.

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

Use `schema` to inspect the installed client's resource and operation shapes.

## Local Playground inspection

```sh
fibe local playgrounds info --view names
fibe local playgrounds info --view details --playground 42
fibe local playgrounds link --help
```

These commands inspect and link a locally mounted Playground. Use the name or
ID from the `names` view. The `details`, `urls` and `mounts` views accept
`--playground` to select one workload.

## Other clients

Check each client's own operation set. [Go library](/sdk/go-library/) · [MCP server and edition selection](/sdk/mcp-server/) · [MCP tool catalog](/sdk/tools-catalog/)
