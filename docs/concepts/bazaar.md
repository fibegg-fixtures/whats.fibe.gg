---
title: Bazaar
description: The installation's public catalog of Templates and Agent Presets. Browse, fork, and launch published versions.
slug: /concepts/bazaar
sidebar_position: 10
image: /img/og/concepts-bazaar.png
keywords: [Bazaar, catalog, public templates, Agent Presets, discovery, fork, launch]
---

:::info[Enterprise]
The Bazaar is Enterprise-only; Community installations do not have it.
:::

The **Bazaar** is the installation's public catalog for published [Templates](/concepts/specs/#templates) and [Agent Presets](/concepts/agent-presets/). Switch between the **Templates** and **Agent Presets** tabs to browse, fork, or launch published versions.

## What appears in the Bazaar

A Template version appears in the Bazaar when it is marked public and includes the metadata required by the catalog. Bazaar listings are a view over the same Templates stored in [Library](/concepts/library/), not a separate system. Published [Agent Presets](/concepts/agent-presets/) appear under the **Agent Presets** tab with a shortcut back to personal presets in Library.

## Browse

From the Bazaar page:

- Search by name, description, or keyword.
- Filter Templates by category (CI, web app, database, dev environment, and more).
- Listings sort by last update by default; searching ranks by name match first and returns up to 10 results. When a search returns no match, the catalog shows up to 5 installation-maintained Templates instead of an empty state.
- Open any Template detail page to read its description, cover image, and version history with changelogs. Declared variables are prompted at launch time.

## Launch from the Bazaar

Pick a Template and click **Launch**:

1. Fibe creates a fresh [Spec](/concepts/specs/) bound to the Template's latest published version.
2. Fill in the variables the Template requests.
3. Choose a target [Host](/concepts/hosts/).
4. Launch.

The result is a normal [Playground](/concepts/playgrounds/) owned by the active workspace. The original Template stays untouched; the new Spec keeps a reference to the launched version.

## Fork from the Bazaar

Forking copies a published Template into the active workspace as a private Template. The fork is independent: later updates to the original do not affect it.

Use forking to:

- Customize a published Template without publishing a public version.
- Pin a known-good snapshot even if the original publisher changes theirs.
- Point the Template at a different [Repository](/concepts/repositories/).

## Publish to the Bazaar

From a Template owned by the active workspace:

1. Fill in publish-ready metadata: a clear description, an appropriate category, and safe defaults that work on a clean Host.
2. Walk through [Before publishing](/operate/publishing/).
3. Mark a version public using **Make public** on that version.

That version appears in the Bazaar immediately with no review queue; anyone on the installation can search for it, open its link, fork it, or launch it. Visibility is per version, so private drafts and published versions can coexist on one Template. Unpublishing a version leaves other versions and existing forks intact.

## Quality expectations

Because public versions go live immediately, test every Template from a clean setup with no hardcoded secrets or leftover state, ensure required variables are declared honestly, and verify the description matches what the Template launches. Walk the complete [Before publishing](/operate/publishing/) checklist before clicking **Make public**.

## Public profile

Public Template versions can appear on the publisher's public profile as well as in the installation's Bazaar, following each version's visibility setting.

## FAQ

<details>
<summary>How is the Bazaar moderated?</summary>

Installation administrators moderate the Bazaar from **Admin → Templates**. Administrators can review Template versions, approve or unpublish catalog listings, and designate system Templates.
</details>

<details>
<summary>How many Templates can an owner publish?</summary>

Template and version creation are governed by the installation's quota policy (defaults: 20 Templates per owner and 100 versions per Template). See [Limits & Quotas](/advanced/limits/).
</details>

<details>
<summary>What happens to running Playgrounds if a publisher unpublishes a Template?</summary>

Nothing. Running Playgrounds keep running because the Template version was already copied into each Spec. Those Specs simply cannot switch to future versions from a Template that is no longer public.
</details>

## Related

- [Specs & Templates](/concepts/specs/): Template authoring lifecycle and what a Bazaar launch produces.
- [Agent Presets](/concepts/agent-presets/): reusable Agent starter configurations published in Bazaar.
- [Library](/concepts/library/): manage Templates and choose which versions to publish.
- [Before publishing](/operate/publishing/): full pre-publication checklist.
- **[Fibe Templates](/authoring/overview/)**: complete authoring guide.
