---
title: Fibe Community
description: Fibe Community runs Docker Compose applications on Hosts the operator controls, from a Personal workspace, with Agents, Repositories, Specs and long-running Playgrounds.
slug: /community
sidebar_position: 0
sidebar_label: Community overview
keywords: [Fibe Community, self-hosted, Docker Compose, Host, Spec, Playground, Agent, SQLite]
---

Fibe Community is the self-hosted edition for one person or a small group sharing an installation. It ships as one application image with built-in SQLite storage. Every page in this section also applies to Fibe Enterprise, which adds Team and automation features on top.


## The useful path

| Step | Result | Read |
| --- | --- | --- |
| 1. Install and finish **Setup** | The first account and operator access exist. | [Self-hosted operation](/concepts/self-hosted/) |
| 2. Connect a Host | A Docker machine reachable over SSH is ready for workloads. | [Hosts](/concepts/hosts/) |
| 3. Attach source | The GitHub App is set up and GitHub Repositories are available to Specs. | [GitHub App setup](/advanced/github-app-setup/), [Repositories](/concepts/repositories/) |
| 4. Describe the app | A Spec records a Compose definition and its launch inputs. | [Specs](/concepts/specs/) |
| 5. Launch | A long-running Playground serves the app at its own URLs. | [Playgrounds](/concepts/playgrounds/) |
| 6. Add an Agent | An assistant works inside a Playground or on its own Host runtime. | [Agents](/concepts/agents/) |
| 7. Automate | The CLI, Go library and MCP server drive the same workflows. | [SDK, CLI & MCP](/sdk/intro/) |

<figure className="screenshot">
  <img src="/img/screens/community/playgrounds-list.jpg" alt="Playgrounds list with status, Host, Spec, expiry and actions columns" loading="lazy" />
  <figcaption>Playgrounds in a Community installation: each one runs a Spec on a Host.</figcaption>
</figure>

## Write Fibe Templates

A Fibe Template is a Compose file with Fibe service labels and launch variables. Start from the smallest working Compose example, then add routing labels, inline `$$var__NAME` values and whole-field `path` bindings.

- [Compose to Fibe](/authoring/compose-to-fibe/): convert an existing `docker-compose.yml`.
- [Service labels](/authoring/service-labels/) and [Variables](/authoring/variables/): the syntax.
- [Recipes](/authoring/recipes/) and [Playbooks](/authoring/playbooks/): copyable shapes for common apps.

<figure className="screenshot">
  <img src="/img/screens/community/launch.jpg" alt="Launch Docker Compose form with Host, Source and a Compose file using fibe.gg labels" loading="lazy" />
  <figcaption>Launch → Docker Compose: a Compose file with three fibe.gg labels becomes a running Playground.</figcaption>
</figure>

## Bring the team

Anyone who knows the installation's address can work with Fibe from Claude, Codex or a similar AI assistant. Administrators send them this message to start a new chat with, filling in the installation's address:

```text
Hey, help me start working with https://fibe.example.com using whats.fibe.gg/llms.txt
```

The assistant installs the newest fibe CLI, signs them in through their browser with their usual sign-in and saves it for later chats. Then it answers questions such as "how many playgrounds are running?". They approve each step. The assistant reads only whats.fibe.gg, so this also works for an installation on a private network, as long as their computer can open it.

## Operate the installation

- [Settings](/advanced/overview/): security, API keys, GitHub connections, Agent defaults and preferences.
- [Backup](/advanced/backup/): back up the complete stopped data directory before upgrades.
- [Automatic recovery](/operate/automatic-recovery/) and [Common problems](/operate/common-problems/).

## Need Teams or Tasks?

Teams, the Library, Bazaar, ENV packs, Tasks with schedules and triggers, the Secret Vault, webhooks and Audit Logs are part of [Fibe Enterprise](/enterprise/).
