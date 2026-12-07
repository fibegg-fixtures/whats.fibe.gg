---
title: Library
description: Search and manage Templates, ENV packs, Artefacts, Mutters, Feedbacks, Messages, Memories, Activity, Raw Providers, and Agent Presets.
slug: /concepts/library
sidebar_position: 9
image: /img/og/concepts-library.png
keywords: [Library, artefacts, mutters, memories, Templates, ENV packs, Agent Presets, provider traces, raw logs]
---

:::info[Enterprise]
Library is Enterprise-only; Community installations do not have it.
:::

**Library** collects everything saved or produced inside a workspace: Templates, ENV packs, artefacts, Mutters, feedback, messages, memories, activity, raw provider traces, and Agent Presets. Browse by section, open saved notes and files, inspect raw provider logs when debugging an AI session, or manage reusable Templates and presets.

## What lives in Library

| Section | What it holds |
| --- | --- |
| **Templates** | Reusable Docker Compose definitions with immutable versions. |
| **ENV packs** | Named maps of readable environment values attached to Playgrounds and job-mode Specs. |
| **Artefacts** | Files and documents created by users or Agents: reports, screenshots, mockups, CSVs, snippets, and interactive previews. |
| **Mutters** | Short progress notes capturing what happened, what broke, and what remains. |
| **Feedbacks** | Ratings and comments attached to Agent outputs or source excerpts. |
| **Messages** | Synced conversation messages surfaced outside individual chats. |
| **Memories** | Tagged durable facts remembered across conversations, with links to source conversations. |
| **Activity** | Timeline of command traces, Task runs, rollouts, and other lifecycle events. |
| **Raw Providers** | Captured provider requests, responses, and metadata for debugging AI sessions. |
| **Agent Presets** | Personal reusable starter configurations for creating new Agents. |

<figure className="screenshot">
  <img src="/img/screens/enterprise/library.jpg" alt="Library overview with Templates, ENV packs, Artefacts, Mutters, Feedbacks, Messages, Memories, Activity, Raw Providers and Agent Presets" loading="lazy" />
  <figcaption>Library: workspace templates, packs, presets, and Agent outputs in one place.</figcaption>
</figure>

## Authoring artefacts

Create a manual artefact directly from **Library → Artefacts → New artefact**:

- **Title:** reference name shown in lists and timelines.
- **Description:** optional short summary.
- **Body:** Markdown content.

Agent-created artefacts appear in the same list with a creator badge and read-only body. While the creating Agent still exists, users can toggle an artefact's Skill and Enabled switches; attached files can also be downloaded.

## Raw Providers

**Library → Raw Providers** displays captured provider requests, responses, and metadata. Depending on an Agent's capture configuration, traces may redact or truncate fields or omit request/response bodies. Use these traces to diagnose wrong answers, refused tool calls, or context-window failures.

Treat raw provider traces as sensitive because they may contain prompts, replies, and session data.

## Templates

Open **Library → Templates** to manage Templates for the Personal workspace or the active Team:

- Edit the Template's name, description, cover image, or category.
- Create an immutable version whenever the Compose body changes.
- Launch a version into a new [Spec](/concepts/specs/) or publish a version to the [Bazaar](/concepts/bazaar/).

## ENV packs

**Library → ENV packs** lists packs for the active workspace selected in the Team switcher, with an owner column showing Personal or the Team name. Create, edit, and delete packs here, then attach them when creating a Playground or configuring scheduled runs on a job-mode Spec. See [ENV packs](/concepts/env-packs/).

## Agent Presets

**Library → Agent Presets** lists personal starter configurations authored or forked in the account. Edit drafts, save immutable revisions, and publish or unpublish revisions in the Bazaar. See [Agent Presets](/concepts/agent-presets/).

## Memories

A **Memory** is a tagged note retained for future conversations — such as a project constraint, preference, or decision. Memories are recorded explicitly by a user or stored by an Agent when instructed, and can link back to the source conversation view.

## Search and filtering

- The search bar on the Library overview searches **Artefacts** by title and content.
- Each section provides its own search and filter bar (Memories also supports filtering by tags, project, and date).
- The **Agent filter** is available in **Artefacts**, **Mutters**, **Feedbacks**, **Messages**, **Activity**, and **Raw Providers**. It does not apply to **Memories**, **Templates**, **ENV packs**, or **Agent Presets**.

## FAQ

<details>
<summary>How does Library differ from Agent Conversations?</summary>

A Conversation in Bridge is a live chat thread with one Agent. Library aggregates durable outputs, notes, traces, templates, packs, and presets across all Agents and Playgrounds in the workspace.
</details>

<details>
<summary>Where do Agent artefacts live?</summary>

Artefacts live in **Library → Artefacts** for the owning Personal or Team workspace. Use the Agent filter to narrow the list to one Agent or to manually authored artefacts.
</details>

<details>
<summary>Are Library Templates public?</summary>

No. Templates stay private to their workspace until a specific version is published. Publishing puts that version in the [Bazaar](/concepts/bazaar/) while keeping unpublished drafts private.
</details>

## Related

- [Agents](/concepts/agents/): where artefacts, Mutters, memories, and provider traces originate.
- [Agent Presets](/concepts/agent-presets/): reusable Agent starter configurations.
- [Bazaar](/concepts/bazaar/): browse published Template versions and Agent Presets.
- [ENV packs](/concepts/env-packs/): attaching environment-variable packs to Playgrounds and Tasks.
- [Specs & Templates](/concepts/specs/): Template versioning and launches.
