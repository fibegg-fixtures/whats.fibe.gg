---
title: "Agents Start Chat"
description: "Start or reconnect an agent chat on host_id_or_name, or on the current Host."
slug: /reference/tools/agents-start-chat
sidebar_label: "Agents Start Chat"
image: /img/og/reference-tools-agents-start-chat.png
keywords: ["Fibe", "Tool", "fibe", "tool", "agents", "start", "chat"]
tags: ["reference", "tool", "tool"]
format: md
---

Start or reconnect an agent chat on host_id_or_name, or on the current Host.

This guide uses the released SDK **v0.3.13** input contract. The installation’s Native API routes and authorization determine which server operations are available.

## Inputs

| Input | Required | Type | Meaning |
| --- | --- | --- | --- |
| `id_or_name` | Yes | integer or string | Agent ID or name. |
| `host_id_or_name` | No | integer or string | Target Host ID or name. Optional; defaults to the current Host from FIBE_HOST_ID. |
| `only` | No | array of string | Fields to keep in each result item. Example: ["uuid","title","project"]. Envelope metadata remains. |
| `output_path` | No | string | JSONPath into the tool result, not a filesystem path. Example: "$.conversations[0].uuid" returns the first UUID; "$.conversations" returns only the array. |

The [complete tool schemas](https://whats.fibe.gg/native/sdk-tool-schemas.json) include nested fields and constraints. Fields marked optional can still be required by a particular resource, mode, or source selection.

## Notes

- Use `host_id_or_name` to select the Host. If omitted, the tool uses `FIBE_HOST_ID`. Start the chat, then use `fibe_agents_send_message` to send text.

Read-only: **no**. Destructive: **no**. Idempotent: **no**. These are the released tool’s annotations; operation-specific guards still apply.
