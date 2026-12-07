---
title: Agent Presets
description: Personal reusable starter configurations for Agents, published in Bazaar and managed in Library.
slug: /concepts/agent-presets
sidebar_position: 12
image: /img/og/concepts-agent-presets.png
keywords: [Agent Preset, revision, capture, recipient, setup, Bazaar, Library]
---

:::info[Enterprise]
Agent Presets live in Library and Bazaar and are Enterprise-only; Community installations do not have them.
:::

An **Agent Preset** is a reusable starter configuration for creating new [Agents](/concepts/agents/). Manage personal presets in **Library → Agent Presets** and browse published presets in **Bazaar → Agent Presets**.

Save an immutable private revision, review what it captures, and publish a selected revision when ready. Other users can inspect, remix (fork), or create an independent Agent from a published revision.

## What a revision captures

When a preset revision is saved, Fibe captures only the authored configuration:

- Provider and model settings
- System prompt and runtime options
- Explicitly selected mounted files and skills
- Declared recipient inputs and optional setup script

Capture **excludes** runtime and account state: provider credentials, API keys, Secret Vault references, conversations, repository checkouts, runtime images, container volumes, ENV-pack values, and prior setup output.

:::warning Review prose and attached files before publishing
Automated checks strip structured credentials, but cannot catch every secret typed directly into prompts, notes, or attached files. Review every file and field before publishing a revision.
:::

## Recipient inputs and authentication

When someone creates an Agent from a preset, they supply values for its declared inputs and connect their own provider credentials:

- **Secret inputs** can bind only to environment variables or MCP server authentication.
- **Setup scripts** receive input values through `FIBE_PRESET_INPUT_<NAME>` environment variables rather than interpolating raw input into shell source.
- **Secret Vault references** must belong to the recipient's active workspace and are copied once into separately encrypted bindings on the new Agent.

## Creating an independent Agent

Creating an Agent from a preset produces an independent Personal or Team Agent after workspace permission, quota, and authentication checks pass.

- The new Agent keeps the preset revision's concrete values (including empty strings, empty maps, and `false` flags) independently of later edits to the preset or account defaults.
- Workspace permissions and the installation's configured Agent runtime remain governed by current installation checks.
- Any [ENV packs](/concepts/env-packs/) selected at creation stay separate from the preset itself.
- Retrying a creation request with the same idempotency key returns the original result; reusing that key with different inputs fails.

## Setup scripts

If a preset includes a setup script, setup reports one of four states: **pending**, **running**, **succeeded**, or **failed**.

- A preset with no script requires no setup step.
- A failed or timed-out script stays **failed** until retried.
- Retrying runs the preserved recipient script in a fresh attempt.
- Setup output is never captured into a preset revision.

## Publishing and unpublishing

- **Unpublishing** revokes public access to the preset revision and its attached assets without affecting Agents already created from it.
- **Republishing** starts a new publication cycle exposing only the explicitly selected revision.

## API and authorship scope

- Author and manage presets through `/api/agent_presets` (requires preset read/write scopes).
- Create recipient Agents through `/api/agents` with a preset revision, declared input and authentication bindings, and a scoped idempotency key.
- Preset authorship is Personal. Team service accounts can create Team Agents from published presets.

## Related

- [Agents](/concepts/agents/): how configured Agents run and authenticate.
- [Bazaar](/concepts/bazaar/): browse published Templates and Agent Presets.
- [Library](/concepts/library/): manage personal Agent Presets and saved outputs.
