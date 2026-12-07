---
title: Reference (skills)
description: Compact, task-focused reference guides for authoring Fibe Compose Specs, using the resource model, and calling Fibe tools.
slug: /reference/intro
sidebar_label: Overview
sidebar_position: 1
image: /img/og/reference-intro.png
keywords: [Fibe, reference, skills, LLM, authoring, recipes, playbooks]
---

The reference section is a collection of concise, task-focused **skill files** for authoring Fibe Compose Specs, understanding the resource model, and calling CLI and MCP tools.

They serve two audiences:

- **Human authors**: fast lookups while writing, converting, or debugging a Compose Spec or Template.
- **AI assistants working with Fibe**: agents can discover these pages through [`llms.txt`](https://whats.fibe.gg/llms.txt) and load the exact guide needed using the filename prefix (`recipe-`, `playbook-`, `decide-`, `reference-`, `mode-`).

## How the reference is organized

| Group | What it covers |
| --- | --- |
| **Foundations** | Product map, feature surface, glossary, ownership model, and resource lifecycles. |
| **Compose conversion** | Adapting a standard `compose.yaml` into a Fibe Spec, plus validation and troubleshooting. |
| **References** | Authoritative specs for labels, the `x-fibe.gg` block, variables, YAML paths, Fibe-managed environment variables, implied runtime semantics, and the validation pipeline. |
| **Decision guides** | Short frameworks for authoring choices (static vs. dynamic services, external vs. internal exposure, zero-downtime rollouts, and Task mode). |
| **Execution modes** | Task configuration, schedules, and Repository triggers (Enterprise). |
| **Recipes** | Copyable Compose patterns for routing, variables, source mounts, named volumes, build arguments, and healthchecks. |
| **App playbooks** | Complete worked examples for Node.js, Python, Rails, databases, static sites, and multi-service stacks. |
| **Tools** | Per-tool reference pages generated from the Fibe SDK schemas. |

## Structure of each skill file

1. **Frontmatter `description`**: a one-line summary for scanning or agent selection.
2. **Focused body**: exact rules, examples, and edge cases without filler.
3. **Related skills**: links to adjacent guides for the next step.

## Using these with AI assistants

The public tool reference pages are generated directly from the Fibe SDK tool schemas, published in [machine-readable JSON](https://whats.fibe.gg/native/sdk-tool-schemas.json). Internal Agent runtime prompts are excluded from this public documentation.

Point any assistant or agent at:

- [`whats.fibe.gg/llms.txt`](https://whats.fibe.gg/llms.txt) for the quickstart and full index,
- [`whats.fibe.gg/llms-full.txt`](https://whats.fibe.gg/llms-full.txt) for the complete concatenated guide, or
- [`whats.fibe.gg/llm-skills.txt`](https://whats.fibe.gg/llm-skills.txt) for a compact `name: description` catalog of every skill and tool.

## Where to start

- New to Fibe? Read [`fibe-product-map`](/reference/fibe-product-map/) and [`glossary`](/reference/glossary/).
- Converting an existing Compose file? Start with [`convert-compose-to-fibe`](/reference/convert-compose-to-fibe/).
- Debugging a validation or deploy error? Check [`common-errors-and-fixes`](/reference/common-errors-and-fixes/).
- Publishing a Template on Enterprise? Walk through [`templates-publish-checklist`](/reference/templates-publish-checklist/).
