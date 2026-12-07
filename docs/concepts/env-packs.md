---
title: ENV packs
description: Reusable readable environment-variable maps stored in Library, attached per Playground or job-mode Spec, with ordered grants and applied runtime snapshots.
slug: /concepts/env-packs
sidebar_position: 11
image: /img/og/concepts-env-packs.png
keywords: [ENV pack, environment variables, Library, Playground, scheduled runs, grant, applied snapshot]
---

:::info[Enterprise]
ENV packs are Enterprise-only; Community installations do not have them.
:::

An **ENV pack** is a named Personal or Team map of plain, readable environment variables. Every value is stored as a string, preserving empty strings, quotes, and newlines. ENV packs are **not** for secrets — store sensitive credentials in the [Secret Vault](/advanced/secrets/) or Job ENV instead. Deleting a pack stops new attachments from using it while keeping existing references identifiable.

Manage packs in **Library → ENV packs** (`/library/env_packs`), scoped to the active owner selected in the Team switcher (the owner column shows Personal or the Team name). Old `/env_packs` links redirect to Library.

## Attaching ENV packs

Attach packs when creating a Playground: the Playground, Template-launch, and Greenfield forms each include an ENV pack picker. After creation, open the **ENV packs** link on a Playground card to reorder packs, detach them, target specific services, renew grants, and compare desired versus applied state.

Service Specs and job-mode Specs handle packs differently:

- **Service Specs** never store ENV packs, and new service Playgrounds do not inherit packs from their Spec. Attempting to attach packs to a service Spec returns `422 env_pack_spec_job_mode_required`.
- **Job-mode Specs** store **ENV packs for scheduled runs** inside the Triggers modal (opened from the gear icon on a `/tasks` row). Scheduled, triggered, and manual Task runs created from that Spec inherit those packs. A job-mode Spec with attached packs cannot switch back to service mode until the packs are detached.

### Ordering and service targeting

- Attachments are ordered; when two packs define the same key, the later pack wins.
- Leaving services unselected applies the pack to all current and future services. Selecting specific services applies the pack only to those services; an empty selected-service list is invalid, and referencing a service that does not exist blocks fresh launches.

### Creation, update, and rerun semantics

- **On creation:** omitting attachments (or passing `null`) attaches nothing on a service Spec and inherits the Spec's packs on a job-mode Spec.
- **On update:** omitting attachments (or passing `null`) keeps existing attachments, passing `[]` detaches or opts out, and passing a list replaces the attachments.
- **On rerun:** rerunning a Playground or Task keeps the source run's pack attachments rather than re-reading later Spec defaults.
- **Template and Greenfield launches:** recipient pack selections stay separate from the authored Template.

## Grants and visibility

When a pack is attached to a Playground or job-mode Spec, Fibe checks that the caller has access to both the source pack and the target, then records that person (or Team service account) as the grantor. Client-supplied grantor fields are ignored.

- Reordering existing attachments keeps their grants; adding, retargeting, or renewing an attachment re-checks current permissions.
- A Team service account cannot attach a Personal pack or another Team's pack.
- Anyone who can manage the target Playground or Spec can read the granted values in its ENV view, along with provenance showing pack name, version, order, targeted services, and grant status.
- If a grantor loses access to the source pack, fresh launches and explicit restarts fail until an authorized member renews or replaces the attachment.

## Runtime behavior

Fibe merges environment variables in this order (later entries override earlier ones):

1. Repository defaults (skipped for static services)
2. Ordered ENV packs
3. Global overrides
4. Shared Job ENV
5. Spec system ENV
6. Explicit service overrides
7. Computed Fibe values

An explicit start, restart, or rollout captures a snapshot of the pack values before applying changes. Retries of that operation reuse the same snapshot, and confirmed success promotes it to the applied snapshot. Editing a pack or its attachments never restarts running containers on its own and never copies inherited values into explicit overrides.

Automatic repair reuses the last applied snapshot, even if the pack was later deleted or its grantor left the workspace. An explicit start, restart, or rollout checks current grants and captures fresh values. A target that never completed an initial apply has no applied snapshot for automatic repair to reuse.

## Clients, API, and portability

- Manage packs in **Library → ENV packs** (`/library/env_packs`), via the `fibe env-packs` CLI commands, or through `/api/env_packs` and the attachment endpoints on Playgrounds and job-mode Specs. Pack scopes (`read`, `write`, `delete`, `manage`) and target permissions are checked independently.
- Data exports include readable pack definitions and service-targeting references. Imports create Personal copies with new IDs granted by the importing user; exported owner and grantor fields are never treated as authority, missing pack definitions remain explicitly marked unavailable, and applied runtime snapshots are not imported.

## Related

- [Library](/concepts/library/): where ENV packs are created and managed.
- [Playgrounds](/concepts/playgrounds/): attaching and managing ENV packs per environment.
- [Tasks](/concepts/tasks/): configuring ENV packs for scheduled and triggered runs.
- [Secret Vault & Job ENV](/advanced/secrets/): encrypted storage for sensitive credentials.
