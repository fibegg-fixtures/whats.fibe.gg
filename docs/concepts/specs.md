---
title: Specs
description: Specs hold launch settings; Templates provide reusable environment definitions.
slug: /concepts/specs
sidebar_position: 3
image: /img/og/concepts-specs.png
keywords: [Spec, blueprint, launch, Template, Template Version, variables, Bazaar, reproducibility, bulk upgrade, fork, publish, source-linked]
---

A **Spec** stores one launch configuration. A **Template** (Enterprise) supplies a reusable environment recipe. Many Specs can share one Template while keeping their own variable values, mounted files, and target Hosts.

## Specs

A Spec stores a Compose definition (either raw YAML or a reference to an Enterprise Template version), its variable values, and any mounted files. Launching a Spec creates a [Playground](/concepts/playgrounds/) on the Host selected at launch.

### What a Spec stores

| Field | What it holds |
| --- | --- |
| **Template version** (Enterprise) | The immutable Template snapshot to launch from (omitted when launched from raw YAML). |
| **Variable values** | Inputs requested by the Compose definition or Template. |
| **Host** | Chosen at launch rather than fixed on the Spec; each Playground records which Host it runs on. Scheduled and CI-triggered Enterprise Tasks name their target Host in automation settings. |
| **Mounted files** | Optional files uploaded and mounted into containers at launch (for example seed data or config files). |
| **Schedules & triggers** (Enterprise) | Optional cron/plain-language schedule or Git push/PR automation for job-mode Specs (Tasks). |
| **ENV packs for scheduled runs** (Enterprise) | Job-mode Specs only, configured in the Triggers modal. Service Specs never store ENV packs; pick [ENV packs](/concepts/env-packs/) when creating each Playground. |

Relaunching a Spec produces an equivalent environment because its Compose definition and variable values stay fixed while the target Host is chosen per launch.

<figure className="screenshot">
  <img src="/img/screens/community/spec.jpg" alt="Spec editor showing an example web service and Compose, Registry, Files, Playgrounds and Diff controls" loading="lazy" />
  <figcaption>An example Spec with one web service. Compose, Registry, Files and Diff are one click away.</figcaption>
</figure>

### Launching

Choose a Template (or paste Docker Compose YAML), select a Host, fill in any required variables, and launch. Fibe saves the Spec for repeat runs and future rollouts.

### Editing a Spec

Saving edits to a Spec does not touch running Playgrounds immediately. Apply changes when ready:

- **Rollout:** apply updates with minimal disruption.
- **Hard restart:** stop and start every service.

Automatic repairs also apply the latest saved Spec.

### Switch to a newer Template version

:::info[Enterprise]
Template versions and version switching are Enterprise-only; Community installations have operator templates only.
:::

When a newer version of a Template is published, any Spec bound to that Template can switch to it:

1. Open the Spec.
2. Review the version diff preview Fibe presents.
3. Apply the switch. By default, Fibe rolls out running Playgrounds immediately, with options to target a single Playground or defer the rollout for later.

Job-mode (Task) Specs bound to a Template can be **bulk-upgraded** to a new version in one step. Service Specs switch one at a time from each Spec page. Specs created from raw YAML have no upstream Template to switch to.

### Launch without a Template

Paste a Compose file directly into a new Spec and fill in any variables. Skip Templates for one-off environments; use Templates (Enterprise) for versioned reuse, automatic updates from a [Repository](/concepts/repositories/), or [Bazaar](/concepts/bazaar/) sharing.

## Templates

:::info[Enterprise]
User-managed Templates, immutable versions, source-linked auto-publishing, `source_defaults`, and publishing to the Bazaar are Enterprise-only. Community installations include operator templates only.
:::

A **Template** is a Docker Compose definition with Fibe labels and an optional `x-fibe.gg` settings block. Keep Templates private in [Library](/concepts/library/) or publish selected versions to the [Bazaar](/concepts/bazaar/). Two launches of the same Template version start from the exact same environment definition.

For conversion guides, labels, settings, recipes, and playbooks, see [Fibe Templates](/authoring/overview/).

### Lifecycle

1. **Create:** paste a Compose file, import one from a connected [Repository](/concepts/repositories/), fork an existing Template, or launch one from the [Bazaar](/concepts/bazaar/).
2. **Publish a version:** each saved version freezes the Compose body, variables, metadata, and automation settings. New launches default to the latest version.
3. **Existing Specs** stay on the version they launched from until switched explicitly (see [Switch to a newer Template version](#switch-to-a-newer-template-version)).
4. **Source-linked Templates** publish a new version automatically whenever the tracked Repository file changes.
5. **Forking** creates an independent private Template that does not track later changes to the original.

### Versions are immutable

Published versions never mutate in place. Every edit creates a new version with its own ID, so every Spec records the exact revision it launched from.

### Source-linked Templates

A Template can link directly to a Compose file inside a [Repository](/concepts/repositories/) so the environment definition lives in version control beside the application code.

Configure a source-linked Template with:

- A connected **Repository**.
- A **file path** (typically `docker-compose.yml` or `fibe.yml` at the repository root).
- An optional **branch** (defaults to the repository's default branch).

Once linked:

- Commits modifying that file automatically publish a new Template version containing the file at that commit.
- Enabling the **CI** toggle creates a dedicated Task that runs against the latest version on push or pull request.

This keeps environment definitions under normal Git review and branch protection without manual copy-paste.

### `source_defaults`

Setting `source_defaults: true` in a Template's `x-fibe.gg.metadata` tells Fibe to pre-fill the importing Repository's URL and branch into dynamic services and any `trigger_config` when launching from a Repository.

File-linking and `source_defaults` serve different roles:

- **File-linking** controls *where the Template body lives* (inside a Repository file).
- **`source_defaults`** controls *how launch-time values are populated* (from the importing Repository).

Use either, both, or neither. See [Fibe Templates → Settings block](/authoring/settings-block/).

### Test before sharing

Before publishing a version to the [Bazaar](/concepts/bazaar/), test it from a clean setup with no leftover state, confirm every required variable is declared cleanly, capture screenshots as artefacts or Mutters, and walk through [Before publishing](/operate/publishing/).

## FAQ

<details>
<summary>What is the difference between a Template and a Spec?</summary>

A **Template** (Enterprise) is a reusable Compose recipe with version history. A **Spec** is one configured launch holding concrete variable values, mounted files, and (optionally) a pinned Template version. Many Specs can launch from one Template.
</details>

<details>
<summary>Can two Specs share the same launch values?</summary>

Yes. Two Specs can point at the same Template version with identical variable values and launch independent Playgrounds.
</details>

<details>
<summary>Can two Playgrounds run from one stateful Spec?</summary>

No. A Spec with **Stateful (Persist Volumes)** enabled allows only **one active Playground** at a time so two instances cannot contend over the same named volumes. Create a second Spec from the same Template (each gets its own volumes), or stop/destroy the first Playground first.
</details>

<details>
<summary>How is a Spec deleted?</summary>

Destroy every Playground launched from the Spec first, then delete the Spec.
</details>

<details>
<summary>How is a Template deleted? (Enterprise)</summary>

A Template can be deleted at any time. Existing Specs keep their copied Compose body and continue running, but lose the upstream Template link for future version diffs and upgrades.
</details>

<details>
<summary>How does a Template relate to a Compose file in a Repository? (Enterprise)</summary>

When a Template is source-linked, the Repository file *is* the source of truth and commits touching it publish new Template versions automatically. Otherwise, the Template body is stored and edited directly inside Fibe.
</details>

## Related

- [Repositories](/concepts/repositories/): where source-linked Template files live.
- [Playgrounds](/concepts/playgrounds/): running environments launched from Specs.
- [Hosts](/concepts/hosts/): machines where Playgrounds run.
- [Bazaar](/concepts/bazaar/) (Enterprise): public catalog of published Templates.
- [Tasks](/concepts/tasks/) (Enterprise): Specs configured as one-shot jobs.
- **[Fibe Templates](/authoring/overview/)**: complete authoring guide covering labels, settings, variables, recipes, and playbooks.
- Reference: [`fibe-resource-lifecycles`](/reference/fibe-resource-lifecycles/), [`convert-compose-to-fibe`](/reference/convert-compose-to-fibe/), [`recipe-add-metadata`](/reference/recipe-add-metadata/).
