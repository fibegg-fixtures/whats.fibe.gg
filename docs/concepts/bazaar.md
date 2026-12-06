---
title: Bazaar
description: The public Template marketplace. Browse, fork, launch Templates other users have published.
slug: /concepts/bazaar
sidebar_position: 2
image: /img/og/concepts-bazaar.png
keywords: [Bazaar, marketplace, public templates, discovery, fork, launch]
---

The **Bazaar** is the public catalog for [Templates](/concepts/specs/#templates) exposed by the installation. Browse, fork, or launch a published version.

## What's in the Bazaar

A Template version is listed when it is public and has the metadata required by the catalog. The Bazaar listing is the view filter: Templates aren't a separate codebase, the same Templates power private launches and the public marketplace.

## Browse

The Bazaar page lets users:

- Search by name, description, or keyword.
- Filter by category (CI, web app, database, dev environment, etc.).
- Listings are ordered by last update; searching ranks by match (closest name first) and returns at most 10 results. No match? Up to 5 Fibe-maintained Templates instead of an empty page.
- Open a Template's detail page for the description, cover image, and version history with changelogs. The variables it asks for appear at launch.

## Launch from the Bazaar

Pick a Template, click Launch:

1. Fibe creates a fresh Spec bound to the Template's latest version.
2. Fill in variables the Template asks for.
3. Pick a target Host.
4. Launch.

The result is a normal [Playground](/concepts/playgrounds/) the user fully owns. The original Template stays where it was: the user's Spec carries a reference to the version launched.

## Fork from the Bazaar

Forking makes a private copy of the Template in the user's account. The fork is independent: future updates to the original don't flow into the fork.

Use forking to:

- Customize a published Template without publishing a separate version.
- Hold a known-good snapshot even if the publisher updates theirs.
- Modify a Template to point at its own [Repository](/concepts/repositories/) instead of the publisher's.

## Publish to the Bazaar

From a Template the user owns:

1. Fill in publish-ready metadata: description, category, default values that work without a specific environment.
2. Walk the [publishing checklist](/operate/publishing/).
3. Mark a version public (the **Make public** action on the version).

That version becomes public immediately. Anyone can find it in search, open its direct link, and fork or launch it; there is no review queue. Publishing applies per version, so private drafts and published versions can share one Template. A version can be unpublished without affecting the others, and existing forks keep working.

## Quality bar

The Bazaar is a public surface. Before publishing:

- Real test launch from a fresh setup. No leftover state.
- Variables are honest about what launchers must provide. No hidden hardcoded values.
- Screenshots in the launch's mutters so future launchers see success.
- Description states the Template's purpose and contents.

See [Before publishing](/operate/publishing/) for the full checklist.

## Public profile

Public Template versions may appear on the publisher's profile and in the installation’s Bazaar. Visibility follows the Template version’s public setting.

## FAQ

<details>
<summary>Is the Bazaar moderated?</summary>

Fibe staff can take down Templates that are malicious, broken, or misleading. Anyone who finds one can report it to support: there's no in-product report button yet.
</details>

<details>
<summary>How many Templates can a user publish?</summary>

Template and version admission is governed by the installation’s quota policy where implemented. See [Limits & Quotas](/advanced/limits/).
</details>

<details>
<summary>What happens to running Playgrounds if the publisher unpublishes?</summary>

Nothing. Running Playgrounds keep running. The Template version is already cloned into the Spec. It just can't pull future versions from a Template that's no longer public.
</details>

## Related

- [Specs & Templates](/concepts/specs/): Template authoring lifecycle, and what a Bazaar launch produces.
- [Library](/concepts/library/): manage templates and choose which versions to publish.
- [Before publishing](/operate/publishing/): publishing checklist.
- **[Fibe Templates](/authoring/overview/)**: full authoring guide.
