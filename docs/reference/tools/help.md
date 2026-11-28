---
title: "Help"
description: "Display detailed CLI help documentation for a specific Fibe command path. Extremely useful to look up flag descriptions or expected payload shapes."
slug: /reference/tools/help
sidebar_label: "Help"
image: /img/og/reference-tools-help.png
keywords: ["Fibe", "Tool", "fibe", "tool", "help"]
tags: ["reference", "tool", "tool"]
format: md
---

Display detailed CLI help documentation for a specific Fibe command path. Extremely useful to look up flag descriptions or expected payload shapes.

This guide uses the released SDK **v0.3.13** input contract. The installation’s Native API routes and authorization determine which server operations are available.

## Inputs

| Input | Required | Type | Meaning |
| --- | --- | --- | --- |
| `only` | No | array of string | Fields to keep in each result item. Example: ["uuid","title","project"]. Envelope metadata remains. |
| `output_path` | No | string | JSONPath into the tool result, not a filesystem path. Example: "$.conversations[0].uuid" returns the first UUID; "$.conversations" returns only the array. |
| `path` | No | string | Space-separated command path, e.g. "playgrounds create". Empty = root help. |

The [complete tool schemas](https://whats.fibe.gg/native/sdk-tool-schemas.json) include nested fields and constraints. Fields marked optional can still be required by a particular resource, mode, or source selection.

## Notes

- `path` is a space-separated CLI command path such as `playgrounds create`; omit it for root help. In Community edition mode, help reports the edition and omits known unsupported operations.

Read-only: **yes**. Destructive: **no**. Idempotent: **yes**. These are the released tool’s annotations; operation-specific guards still apply.
