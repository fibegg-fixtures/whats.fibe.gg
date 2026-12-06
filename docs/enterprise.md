---
title: Fibe Enterprise
description: Fibe Enterprise adds Teams, the Library, Tasks with schedules and triggers, ENV packs, the Secret Vault, webhooks and Audit Logs to the shared Fibe core.
slug: /enterprise
sidebar_position: 0
sidebar_label: Enterprise overview
keywords: [Fibe Enterprise, Teams, Tasks, Library, Bazaar, ENV packs, Vault, webhooks, Audit Logs, PostgreSQL]
---

Fibe Enterprise is the edition for organisations. It runs on PostgreSQL, Redis and S3-compatible storage, and it includes everything in [Fibe Community](/community/): Hosts, Repositories, Specs, Playgrounds, Agents, Fibe Templates and the SDK. The pages in this section cover what Enterprise adds.


## What Enterprise adds

| Area | Result | Read |
| --- | --- | --- |
| Teams | Shared ownership of Hosts, Specs, Playgrounds and Agents, with roles and invitations. | [Teams](/concepts/teams/) |
| Tasks | Finite jobs that run once, on a schedule or on a repository event, and record a watched result. | [Tasks](/concepts/tasks/) |
| Library | Versioned templates, files, conversations and work activity in one place. | [Library](/concepts/library/) |
| Bazaar | Published template versions others can discover and copy. | [Bazaar](/concepts/bazaar/) |
| ENV packs | Reusable environment values attached to Playgrounds and Tasks. | [ENV packs](/concepts/env-packs/) |
| Agent presets | Reusable Agent configurations with immutable revisions. | [Agent presets](/concepts/agent-presets/) |
| Secret Vault and Job ENV | Credentials kept out of templates and injected at run time. | [Secrets](/advanced/secrets/) |
| Webhooks and Inbox | Outgoing events and in-app notification groups. | [Webhooks](/advanced/webhooks/), [Notifications](/advanced/notifications/) |
| Audit Logs | Recorded changes and their actors. | [Audit Logs](/advanced/audit-log/) |
| Access | Google sign-in with Team domains, quotas and limits. | [Google sign-in](/advanced/google-sign-in/), [Limits](/advanced/limits/) |

<figure className="screenshot">
  <img src="/img/screens/enterprise/library.jpg" alt="Library overview with Templates, ENV packs, Artefacts, Mutters, Feedbacks, Messages, Memories, Activity, Raw Providers and Agent Presets" loading="lazy" />
  <figcaption>The Library collects templates, ENV packs, Agent output and Agent Presets for a Team.</figcaption>
</figure>

## Automate with Tasks

1. Write a job-mode Spec: a finite command plus the services it needs. See [Job configuration](/operate/job-configuration/).
2. Choose how it starts: manually, on a schedule or on a repository event. See [Execution modes](/authoring/execution-modes/).
3. Keep credentials in the [Secret Vault](/advanced/secrets/) and attach shared values with [ENV packs](/concepts/env-packs/).
4. Read the watched exit result, and send events to other systems with [webhooks](/advanced/webhooks/).

<figure className="screenshot">
  <img src="/img/screens/enterprise/schedule.jpg" alt="Schedule and Triggers dialog with Git event trigger, branch, repository, Host, Agent and prompt template" loading="lazy" />
  <figcaption>Spec → Schedule & Triggers: start a Task on a schedule or on a Git push, and hand failures to an Agent.</figcaption>
</figure>

An accepted Task request, its run state, the watched exit result and its cleanup are separate results. A completed run can still report a failed check.

## Share templates

Publish template versions to the [Bazaar](/concepts/bazaar/) with the [publishing checklist](/reference/templates-publish-checklist/). Withdrawing a version does not recall copies that were already made. See [Publishing](/operate/publishing/).

## Bring the team

Anyone who knows the installation's address can work with Fibe from Claude, Codex or a similar AI assistant. Administrators send them this message to start a new chat with, filling in the installation's address:

```text
Hey, help me start working with https://fibe.example.com using whats.fibe.gg/llms.txt
```

The assistant installs the newest fibe CLI, signs them in through their browser with their usual sign-in and saves it for later chats. Then it answers questions such as "how many playgrounds are running?". They approve each step. The assistant reads only whats.fibe.gg, so this also works for an installation on a private network, as long as their computer can open it.

Their sign-in covers their personal workspace. To work in a Team, they sign in with `fibe login --team` and choose the Team in the browser; the CLI saves it under its own profile. See [Team sign-in](/sdk/authentication/#team-workspaces-enterprise).

## Operate the installation

Enterprise data moves by manual export rather than a single stopped-directory copy. See [Backup](/advanced/backup/) and [Self-hosted operation](/concepts/self-hosted/).
