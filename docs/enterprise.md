---
title: Fibe Enterprise
description: Fibe Enterprise adds Teams, the Library, Bazaar, Tasks with schedules and triggers, ENV packs, Agent Presets, the Secret Vault, webhooks and Audit Logs to the shared Fibe core.
slug: /enterprise
sidebar_position: 0
sidebar_label: Enterprise overview
image: /img/og/enterprise.png
keywords: [Fibe Enterprise, Teams, Tasks, Library, Bazaar, ENV packs, Vault, webhooks, Audit Logs, PostgreSQL]
---

Fibe Enterprise is built for teams and organizations. It runs on PostgreSQL, Redis, and S3-compatible storage (bundled SeaweedFS or external S3), and includes everything in [Fibe Community](/community/)—Hosts, Repositories, Specs, Playgrounds, Agents, Fibe Templates, and the SDK—plus shared Team workspaces, automation, and governance.

:::tip[Handbook]

Prefer a printable walkthrough? Download the [Fibe Enterprise handbook](pathname:///handbooks/fibe-enterprise-handbook.pdf) (PDF, 35 pages): set up a Team workspace, launch and reuse templates, automate with Tasks, run 24/7 cloud Agents across web, iPhone, and Mac, and operate the installation.

:::

## What Enterprise adds

| Area | Result | Read |
| --- | --- | --- |
| Teams | Shared workspaces created by installation administrators, with roles, invitations and shared ownership of Hosts, Specs, Playgrounds and Agents. | [Teams](/concepts/teams/) |
| Tasks | Finite jobs that run once, on a cron or plain-language schedule, or on a repository event, and record a watched exit result. | [Tasks](/concepts/tasks/) |
| Library | Versioned templates, files, conversations, raw provider traces, memories and work activity in one place. | [Library](/concepts/library/) |
| Bazaar | Published template versions others can discover and copy. | [Bazaar](/concepts/bazaar/) |
| ENV packs | Reusable environment values attached to Playgrounds and Tasks. | [ENV packs](/concepts/env-packs/) |
| Agent Presets & Defaults | Reusable Agent configurations with immutable revisions, plus workspace-level Agent defaults. | [Agent Presets](/concepts/agent-presets/), [Agent Defaults](/advanced/agent-defaults/) |
| Secret Vault and Job ENV | Credentials kept out of templates and injected at run time. | [Secrets](/advanced/secrets/) |
| Webhooks and Inbox | Outgoing events and in-app notification groups. | [Webhooks](/advanced/webhooks/), [Notifications](/advanced/notifications/) |
| Audit Logs | Recorded changes and their actors. | [Audit Logs](/advanced/audit-log/) |
| Access & governance | Google sign-in with Team domains, resource quotas, Setup guide and Data Backup. | [Google sign-in](/advanced/google-sign-in/), [Limits](/advanced/limits/) |

<figure className="screenshot">
  <img src="/img/screens/enterprise/library.jpg" alt="Library overview with Templates, ENV packs, Artefacts, Mutters, Feedbacks, Messages, Memories, Activity, Raw Providers and Agent Presets" loading="lazy" />
  <figcaption>The Library collects templates, ENV packs, Agent output and Agent Presets for a Team.</figcaption>
</figure>

## Automate with Tasks

1. Write a job-mode Spec: a finite command with `fibe.gg/job_watch: "true"` on at least one service and no exposed services. See [Job configuration](/operate/job-configuration/).
2. Choose how it starts: manually, on a cron or plain-language schedule, or on a repository event. Stateful Tasks queue overlapping runs one at a time. See [Execution modes](/authoring/execution-modes/).
3. Keep credentials in the [Secret Vault](/advanced/secrets/) and attach shared values with [ENV packs](/concepts/env-packs/).
4. Read the watched exit result, and send events to other systems with [webhooks](/advanced/webhooks/).

<figure className="screenshot">
  <img src="/img/screens/enterprise/schedule.jpg" alt="Schedule and Triggers dialog with Git event trigger, branch, repository, Host, Agent and prompt template" loading="lazy" />
  <figcaption>Spec → Schedule & Triggers: start a Task on a schedule or on a Git push, and hand failures to an Agent.</figcaption>
</figure>

Task acceptance, run state, watched exit status and cleanup are tracked separately, so a completed run can still record a failed check.

## Share templates

Publish template versions to the [Bazaar](/concepts/bazaar/) with the [publishing checklist](/reference/templates-publish-checklist/). Withdrawing a version does not recall copies that were already made. See [Publishing](/operate/publishing/).

## Bring the team

Anyone with access to the installation's address can connect Claude, Codex or another local AI assistant to Fibe. Administrators share this starter prompt with teammates, substituting the installation's URL:

```text
Hey, help me start working with https://fibe.example.com using whats.fibe.gg/llms.txt
```

The assistant installs the newest `fibe` CLI, guides the browser sign-in flow and saves a local profile for later chats while asking approval before each step. Because the assistant reads documentation only from `whats.fibe.gg`, the same setup works for installations on a private network reachable from the user's computer.

Standard browser sign-in covers the Personal workspace. To work in a Team workspace, teammates sign in with `fibe login --team` and choose the Team in the browser; the CLI saves each workspace under its own profile. See [Team sign-in](/sdk/authentication/#team-workspaces-enterprise).

## Activate the Enterprise license

An Enterprise installation can complete setup and open the administrator's Personal workspace before activation. Playguard, new Teams, and automatic updates require a verified license.

Sign in as an installation administrator and open **Admin → Installation → License** (`/admin/installation/license`). After recent authentication, paste the license key and select **Activate**. Fibe stores the key encrypted and uses the key's Keygen issuer to register and validate the installation. The License page tracks the request and shows the verified terms, Host and Team usage, overage deadlines, and any Playguard pause reason.

Fibe refreshes the license daily. **Refresh now** requests an immediate check. Automatic updates honor the verified license’s optional build ceiling. During a licensing outage, a cached verification remains in force until the earlier of the license expiry and seven days after the last signed validation. See [Team capacity](/concepts/teams/#enterprise-license-capacity) and [Playguard recovery](/operate/automatic-recovery/#enterprise-playguard-pauses).

The [Enterprise Platform API](/api/platform/?edition=enterprise) lists the license operations. `GET /admin-api/v1/license` reads status. `POST /admin-api/v1/license/activate` accepts `{"license_key":"…"}` and `POST /admin-api/v1/license/refresh` requests revalidation. Both writes use an administrator browser session, CSRF, and recent authentication. They return HTTP `202` with status for polling. Status responses never include the key.

### Daily usage reports

Fibe sends its first aggregate usage report to the Fibe-managed PostHog project after successful activation and sends another every 24 hours, including during Playguard pauses. The report includes an opaque installation reporting ID, license ID, build number, current and peak Host and Team counts, verified limits, overage start times, and Playguard status. Reports exclude the license key, installation fingerprint, names, email addresses, and Host addresses. PostHog discards client IP data.

The License page shows **Last report**, and **Admin → Jobs** shows queued, retrying, and failed reports in `enterprise-usage`. A PostHog outage leaves license validation and Playguard operating under the current license while the worker retries delivery.

## Operate the installation

- **Deploy:** run Enterprise with [Docker Compose (Enterprise)](/getting-started/docker-compose-enterprise/) or over SSH via [Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/).
- **Hosts:** connect this server with the **This server** switch, enroll remote Linux servers through **Hosts → Automatic connection**, or register SSH Hosts manually. See [Hosts](/concepts/hosts/).
- **Automatic updates:** official installations enrolled with `--automatic-updates` run the Host updater and report update status in **Admin → Installation → Updates**.
- **Backups:** Enterprise data moves by manual PostgreSQL and object-storage export rather than a single stopped-directory copy. See [Backup](/advanced/backup/) and [Self-hosted operation](/concepts/self-hosted/).
