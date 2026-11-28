---
title: "Agents Runtime Status"
description: "Check agent reachability, authentication, queue, and processing state."
slug: /reference/tools/agents-runtime-status
sidebar_label: "Agents Runtime Status"
image: /img/og/reference-tools-agents-runtime-status.png
keywords: ["Fibe", "Tool", "fibe", "tool", "agents", "runtime", "status"]
tags: ["reference", "tool", "tool"]
format: md
---

Check agent reachability, authentication, queue, and processing state.

This guide uses the released SDK **v0.3.13** input contract. The installation’s Native API routes and authorization determine which server operations are available.

## Inputs

| Input | Required | Type | Meaning |
| --- | --- | --- | --- |
| `id_or_name` | Yes | integer or string | Agent ID or name. |
| `only` | No | array of string | Fields to keep in each result item. Example: ["uuid","title","project"]. Envelope metadata remains. |
| `output_path` | No | string | JSONPath into the tool result, not a filesystem path. Example: "$.conversations[0].uuid" returns the first UUID; "$.conversations" returns only the array. |

The [complete tool schemas](https://whats.fibe.gg/native/sdk-tool-schemas.json) include nested fields and constraints. Fields marked optional can still be required by a particular resource, mode, or source selection.

## Notes

- Live runtime checks depend on the Agent’s Host being reachable.

Read-only: **yes**. Destructive: **no**. Idempotent: **yes**. These are the released tool’s annotations; operation-specific guards still apply.
