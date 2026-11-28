---
title: "Agents Create Conversation"
description: "Create or upsert an agent conversation."
slug: /reference/tools/agents-create-conversation
sidebar_label: "Agents Create Conversation"
image: /img/og/reference-tools-agents-create-conversation.png
keywords: ["Fibe", "Tool", "fibe", "tool", "agents", "create", "conversation"]
tags: ["reference", "tool", "tool"]
format: md
---

Create or upsert an agent conversation.

This guide uses the released SDK **v0.3.13** input contract. The installation’s Native API routes and authorization determine which server operations are available.

## Inputs

| Input | Required | Type | Meaning |
| --- | --- | --- | --- |
| `conversation_id` | Yes | string | Specific conversation/thread ID. |
| `id_or_name` | Yes | integer or string | Agent ID or name. |
| `only` | No | array of string | Fields to keep in each result item. Example: ["uuid","title","project"]. Envelope metadata remains. |
| `output_path` | No | string | JSONPath into the tool result, not a filesystem path. Example: "$.conversations[0].uuid" returns the first UUID; "$.conversations" returns only the array. |
| `title` | No | string | Human-readable conversation title. Optional. |

The [complete tool schemas](https://whats.fibe.gg/native/sdk-tool-schemas.json) include nested fields and constraints. Fields marked optional can still be required by a particular resource, mode, or source selection.

## Notes

- `conversation_id` is caller-supplied and required. This operation creates or upserts that conversation; `title` is optional.

Read-only: **no**. Destructive: **no**. Idempotent: **no**. These are the released tool’s annotations; operation-specific guards still apply.
