---
title: Teams
description: Shared Team workspaces with owner-scoped resources, membership, workspace security, and GitHub organization connections.
slug: /concepts/teams
sidebar_position: 7
image: /img/og/concepts-teams.png
keywords: [Team, workspace, owner context, membership, workspace security, service account, GitHub organization]
---

:::info[Enterprise]
Teams are Enterprise-only; Community installations have a Personal workspace only.
:::

A **Team** is a shared workspace with its own owner scope. Hosts, Repositories, Specs, Playgrounds, Tasks, Agents, Library items, ENV packs, and credentials created inside a Team belong to the Team rather than to the individual who created them.

## Creating and selecting a Team

- **Only installation administrators can create Teams** (from **Teams → New Team**).
- Use the workspace switcher in the navigation bar to switch between the Personal workspace and any Team the account belongs to.
- New resources are created under the currently selected workspace. Switching workspaces never moves or transfers existing resources.

## Membership, security, and administration

Open **Teams**, select a Team, and open **Settings** (or use the gear next to the Team selector). Team Settings has three tabs for Team admins: **Members**, **Service accounts**, and **GitHub**.

- **Members & invitations:** Team admins invite members, change roles, transfer Team leadership, remove members, and review removed-member restoration requests. Removing a member revokes their Team access immediately.
- **Workspace security:** Any accepted Team admin can require two-factor authentication and identity verification for sensitive actions across the Team workspace.
- **GitHub organization linking:** Under **Team Settings → GitHub**, a Team admin who has linked their personal GitHub verification identity can connect an eligible GitHub App organization installation to the Team in one click (**Connect to Team**), or link an installation by installation ID.
- **Installation administrators are not automatic Team members:** access to a Team workspace always depends on accepted Team membership.
- **Leaving or closing:** Members can leave a Team (subject to leadership rules), and Team admins can close a Team once its resources and pending operations are cleared.

## Resources, credentials, and service accounts

Every resource has one owner. Cross-resource references stay within the same workspace unless an explicit grant flow (such as an ENV pack attachment) applies. Personal Repositories and credentials never act as an implicit fallback for Team workloads — connect GitHub installations, Secrets, and Hosts directly under the Team.

API keys are bound to both an owner and a principal. For durable CI or automation that should outlive individual member accounts, create a Team service account under **Team Settings → Service accounts** rather than relying on a personal API key.

## Quotas

Personal and Team workspaces have separate quota allowances. Creating a Team resource counts toward the Team's quota, not the creator's Personal quota. See [Limits & Quotas](/advanced/limits/).

## Related

- [Hosts](/concepts/hosts/), [Repositories](/concepts/repositories/), [Specs](/concepts/specs/).
- [API Keys](/advanced/api-keys/): scoped credentials and Team service accounts.
- [Self-hosted operation](/concepts/self-hosted/): installation administration and quota controls.
