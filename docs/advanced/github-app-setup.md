---
title: Set up the GitHub App
description: "For installation administrators: register a GitHub App for a self-hosted Fibe installation, save it in Admin Settings, and link it to accounts and organizations."
slug: /advanced/github-app-setup
sidebar_position: 10
sidebar_label: GitHub App setup
image: /img/og/advanced-github-app-setup.png
keywords: [GitHub App, register GitHub App, GitHub setup, callback URL, setup URL, webhook secret, private key, Fibe Community, self-hosted]
---

A self-hosted Fibe installation (Community or Enterprise) has no GitHub App until an administrator registers one. Until then, **Profile → Advanced Settings → Git connections** displays "The GitHub App is not set up on this installation", and private GitHub repositories require a [personal access token](#without-a-github-app).

This walkthrough is for installation administrators and takes about ten minutes:

1. [Check the prerequisites](#prerequisites) and [choose the permissions](#choose-the-permissions).
2. Register the App on GitHub, either [with one tap from the Fibe app (iPhone and Mac)](#option-a-register-from-the-fibe-app-iphone-and-mac) or [manually on GitHub](#option-b-register-the-app-on-github).
3. [Enter the App credentials in Fibe](#enter-the-app-in-fibe) (manual registration only).
4. [Install the App](#install-the-app) on the GitHub accounts and organizations whose repositories Fibe should access.

The examples below use `https://fibe.example.com`. Replace it with the installation's actual address everywhere.

## Prerequisites

- **A public HTTPS address**: GitHub redirects browsers back to Fibe and delivers webhooks over HTTPS, so the installation must be reachable at a public HTTPS hostname configured under **Admin → Settings → Domains & network → Public URL**. `localhost`, plain HTTP, and private-network addresses do not work with `github.com`.
- **An installation administrator account**.
- **A GitHub account that will own the App**: either a personal GitHub account or an organization owned by the administrator.

### Choose the App's owner

A GitHub App is private by default and can only be installed on its owning account:

| Repositories live in | Register the App on |
| --- | --- |
| One organization | That organization |
| One personal account | That personal account |
| Multiple accounts or organizations | Any of them, then make the App public (below) |

To install the App across multiple accounts or organizations, open the App's settings on GitHub after creation and choose **Advanced → Make public**. Anyone on GitHub can then install it on their account, and events for those installations flow to the Fibe installation. Keep the App private when one account or organization is enough.

### Choose the permissions

GitHub grants an installation every permission the App holds: the person installing it chooses the repositories, not the permissions. The App's permissions therefore decide what Fibe, and every Agent using one of its installations, can do on GitHub.

#### Core permissions

Fibe needs these for cloning, pushing and creating repositories:

| Group | Permission | Access |
| --- | --- | --- |
| Repository | Administration | Read and write |
| Repository | Contents | Read and write |
| Repository | Metadata | Read-only (required by GitHub) |
| Organization | Administration | Read and write |
| Account | Email addresses | Read-only |

Fibe Enterprise also requests **Organization → Members: Read-only** so a Team can verify ownership of a GitHub organization when linking it, and **Repository → Pull requests: Read-only** with the **Pull request** event so [pull-request Tasks](/reference/mode-trigger-vcs/) start.

Smaller permission sets work for narrower use cases: cloning and reading requires only **Contents: Read-only** and **Metadata**, pushing from Playgrounds and Agents requires **Contents: Read and write**, and creating repositories requires **Administration: Read and write**.

#### Agent permissions

Agents use the installation's token through `git`, the `gh` CLI and the GitHub MCP server. With only the core permissions they can push branches but cannot open pull requests, work with issues or read CI results. To give Agents full access to the organizations where the App is installed, add:

| Group | Permission | Access | Lets Agents |
| --- | --- | --- | --- |
| Repository | Pull requests | Read and write | Open, review, comment on and merge pull requests |
| Repository | Issues | Read and write | Read, open, label and comment on issues |
| Repository | Actions | Read and write | Read workflow runs and logs; rerun or cancel them |
| Repository | Checks, Commit statuses | Read and write | Read and report CI results |
| Repository | Workflows | Read and write | Push changes to files under `.github/workflows/` |
| Repository | Secrets, Variables, Environments, Deployments | Read and write | Configure Actions and deployments |
| Repository | Discussions, Projects, Pages, Packages, Webhooks, Merge queues, Custom properties | Read and write | Manage the rest of the repository |
| Repository | Code scanning alerts, Dependabot alerts, Dependabot secrets, Secret scanning alerts, Repository security advisories | Read and write | Read and triage security alerts |
| Organization | Members | Read and write | Manage teams and memberships |
| Organization | Projects, Issue Types, Issue Fields | Read and write | Plan work across repositories |
| Organization | Secrets, Variables, Dependabot secrets, Self-hosted runners, Webhooks | Read and write | Manage organization-wide CI settings |
| Organization | Events, Plan | Read-only | Read organization activity and plan |

Leave out any row an organization does not want Agents to have. Choose **Read-only** or **Read and write** only: some permissions, such as Projects, also offer **Admin**, and Fibe cannot verify an installation that holds an Admin-level permission.

To limit Agents to some repositories instead of fewer permissions, install the App with **Only select repositories**.

## Option A: register from the Fibe app (iPhone and Mac)

Administrators using the Fibe app on iPhone or Mac can let Fibe pre-fill GitHub's manifest form automatically:

1. Open the installation's settings in the app and choose **GitHub App**.
2. To register the App under a GitHub organization, enter its login under **Organization**; leave it blank for a personal account.
3. To give Agents full access where the App is installed, turn on **Agent permissions**.
4. Choose **Register on GitHub**, review the details on GitHub, and confirm creation.

GitHub returns the App ID, client credentials, private key, and webhook secret directly to Fibe, which validates and saves them automatically. Continue with [Install the App](#install-the-app). The registration link expires after 10 minutes. Manifest registration is refused if the installation already has a GitHub App configured; replace an existing App manually instead.

This registration requests the [core permissions](#core-permissions) and, with **Agent permissions** on, every row of the [Agent permissions](#agent-permissions) table. On Enterprise it also requests **Pull requests: Read-only** and subscribes to the **Pull request** event. To leave out some Agent permissions, or to add them later, [change the App's permissions](#change-the-apps-permissions). Fibe app versions without the **Agent permissions** switch never request the Agent permissions.

## Option B: register the App on GitHub

### 1. Open GitHub's form

- For a personal account: [github.com/settings/apps/new](https://github.com/settings/apps/new)
- For an organization: `https://github.com/organizations/<organization>/settings/apps/new`

### 2. Fill in the form

| GitHub field | Value |
| --- | --- |
| GitHub App name | Any unique name up to 34 characters, e.g. `Fibe fibe.example.com` |
| Homepage URL | `https://fibe.example.com` |
| Callback URL | `https://fibe.example.com/auth/github/callback` |
| Expire user authorization tokens | Enabled |
| Request user authorization (OAuth) during installation | Disabled |
| Enable Device Flow | Disabled |
| Setup URL | `https://fibe.example.com/git_connections/github/install` |
| Redirect on update | Enabled |
| Webhook: Active | Enabled |
| Webhook URL | `https://fibe.example.com/webhooks/github` |
| Webhook secret | A long random hex string (for example `openssl rand -hex 32`); keep it for [Enter the App in Fibe](#enter-the-app-in-fibe) |
| SSL verification | Enabled |
| Where can this GitHub App be installed? | **Only on this account**, unless the App must be [public](#choose-the-apps-owner) |

**Permissions**: set the [core permissions](#core-permissions) and, if Agents should work with pull requests, issues and CI, the [Agent permissions](#agent-permissions) too.

**Subscribe to events**: Create, Delete, Fork, Public, Push, and Repository. On Enterprise, also tick **Pull request** so [pull-request Tasks](/reference/mode-trigger-vcs/) start; it requires **Pull requests: Read-only** or higher. GitHub sends installation lifecycle events to every App automatically.

Click **Create GitHub App**.

### 3. Collect the App's credentials

On the new App's **General** page on GitHub, collect six values:

| Value | Where to find it on GitHub |
| --- | --- |
| App ID | Top of **General**, under **About** |
| Client ID | Under **About** |
| Client secret | Click **Generate a new client secret** (shown once; copy immediately) |
| Private key | Under **Private keys**, click **Generate a private key** (downloads a `.pem` file) |
| App slug | Last path segment of the App's public link `https://github.com/apps/<slug>` |
| Webhook secret | The random secret generated in step 2 |

Treat the client secret, private key, and webhook secret as secrets: paste them only into Fibe and delete or securely store the `.pem` file afterward.

## Enter the App in Fibe

1. Open **Admin → Settings → Source control** (`https://fibe.example.com/admin/settings/source_control`) and locate **GitHub App**.
2. Enter **App slug**, **App ID**, **Client ID**, **Client secret**, and **Webhook secret**.
3. Open the downloaded `.pem` file in a text editor and paste the full PEM block—including the `-----BEGIN` and `-----END` lines—into **Private key**. If single-line input is easier, encode it with `base64 < key.pem | tr -d '\n'` and paste into **Private key (Base64)** under the advanced fields instead; Base64 takes precedence over **Private key**.
4. Leave **GitHub App connection** at its default mode.
5. Click **Test connection**. Fibe authenticates to GitHub as the App and verifies that the App ID, private key, and Client ID match. (This probe does not check the client secret or webhook secret.)
6. Click **Review & save**, review the diff, and click **Save**.

For GitHub Enterprise Server, expand the advanced fields and set **API base URL** (for example `https://github.example.com/api/v3`) and **Web base URL** (`https://github.example.com`). Enable **Allow private network GitHub** only when that server runs on a private network.

## Install the App

Each user (including the installation owner) installs the App on the GitHub accounts and organizations whose repositories they need:

1. Open **Profile → Advanced Settings → Git connections** (`https://fibe.example.com/git_connections`).
2. Click **Install GitHub App**.
3. Select the GitHub account or organization and the repositories to grant, then click **Install**.
4. GitHub returns the browser to Fibe, which confirms "GitHub App installation linked." and lists the installation under **App installations**.

If an organization owner already installed the App or installed it directly from GitHub, click **Connect GitHub account** to discover and link it. Organization installations require an owner of that organization (or owner approval). For details on permissions, unlinking, and Enterprise Team organization linking, see [Git connections](/advanced/github-apps/).

From the CLI, `fibe github apps connect` prints the installation link.

## Change the App's permissions

An App registered with fewer permissions, including one registered from the Fibe app, can be widened at any time:

1. Open the App's permissions on GitHub: `https://github.com/settings/apps/<slug>/permissions` for an App on a personal account, or `https://github.com/organizations/<organization>/settings/apps/<slug>/permissions` for one owned by an organization. GitHub may first ask to confirm access with a passkey or code.
2. Set each permission, tick any new events (such as **Pull request**), and click **Save changes**.
3. Accept the change on every installation. Each one keeps its old permissions until an owner of that account accepts: open `https://github.com/organizations/<organization>/settings/installations` (for a personal account, **Settings → Applications → Installed GitHub Apps**), find the App marked "Permission updates requested", choose **Review request**, then **Accept new permissions**. A public App installed by other organizations needs an owner of each one to accept.

A token keeps the permissions it was minted with and lasts up to an hour. Fibe and running Agents renew their tokens on their own, so accepted permissions reach Agents within about an hour.

## Verify the setup

- **Repositories**: add a private [Repository](/concepts/repositories/) covered by the installation and confirm Fibe saves and clones it.
- **Webhooks**: open the App's settings on GitHub, go to **Advanced → Recent Deliveries**, and push a commit to a covered repository; deliveries to `/webhooks/github` should return HTTP 2xx.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| "GitHub must reach this installation at a public HTTPS address" | Set **Admin → Settings → Domains & network → Public URL** to the public `https://` address. |
| **Test connection** fails | The App ID and private key do not match, or the Client ID belongs to a different App. Re-copy values from the App's **General** page or generate a fresh private key. For GitHub Enterprise Server, verify both base URLs. |
| Members see "The GitHub App is not set up on this installation" | App ID or App slug is missing, the draft was not saved, or **Source control → GitHub → GitHub access** is turned off. |
| GitHub reports the redirect URI is not associated with the App | Verify the Callback URL on GitHub matches `https://fibe.example.com/auth/github/callback` exactly. |
| GitHub does not redirect back to Fibe after installing | Verify the Setup URL on GitHub, then click **Connect GitHub account** under **Git connections** to link the installation. |
| Fibe cannot verify an installation | Connect the GitHub account with access to that installation; see [Git connections → Install](/advanced/github-apps/#install). |
| Webhook deliveries fail with 401 or 403 | The webhook secret in GitHub and Fibe do not match; update both to the same value. |
| The App cannot be installed on an organization | The App is private and owned by another account. Make it [public](#choose-the-apps-owner) or register a dedicated App on that organization. |
| The App ID was replaced | Fibe now targets a different GitHub App; installations of the old App stop working and members must install the new App. |
| An Agent's GitHub call fails with 403 "Resource not accessible by integration" | The App lacks the [permission](#agent-permissions) for that call, or the installation has not accepted it yet; [change the App's permissions](#change-the-apps-permissions). Calls about a signed-in user always fail, whatever the permissions: an installation token acts as the App, not as a person. The GitHub MCP server's `get_me`, notifications, gists and stars are such calls, so that error from `get_me` alone is expected. |
| A push is refused with "refusing to allow a GitHub App to create or update workflow" | The push changes a file under `.github/workflows/`. Add **Workflows: Read and write**. |
| An Agent cannot push to a protected branch or merge a pull request | Branch protection rules and rulesets apply to the App. Add the App to their bypass list, or let Agents push branches and open pull requests. Pull requests an Agent opens are authored by `<slug>[bot]`, and GitHub does not let an author approve their own pull request, so a required review needs a person. |
| Pull-request Tasks never start (Enterprise) | The App is not subscribed to the **Pull request** event, which requires **Pull requests: Read-only** or higher. Add both. |
| Fibe cannot verify an installation after its permissions changed | One permission is set to **Admin**. Change it to **Read and write**, save, and accept the change on the installation. |
| Agents or syncs hit GitHub's rate limit | Fibe and every Agent using an installation share its hourly API limit (at least 5,000 requests). Wait for the hourly reset, or run fewer Agents against that organization at once. |

### Rotate the webhook secret

Generate a new secret and update it on GitHub. In Fibe's **Source control → GitHub App** settings, set the new value as **Webhook secret**, move the old value into **Previous webhook secret**, and set **Previous secret valid until** to a short future window (both under advanced fields). Fibe accepts both secrets until that timestamp so in-flight deliveries succeed without interruption.

## Without a GitHub App

Public repositories clone without any GitHub App setup. For private repositories without a GitHub App:

- paste a [personal access token on each Repository](/concepts/repositories/#3-paste-a-personal-access-token-per-repository),
- add a personal access token under **Profile → Advanced Settings → Git connections**, or
- configure one shared token for the installation under **Admin → Settings → Source control → GitHub → Personal access token**.

Personal access tokens do not receive GitHub webhooks, so push and pull-request events do not trigger automatically.

## Guide an owner through this (AI assistants)

When an administrator shares this page and asks how to configure GitHub, the browser interactions belong to the administrator. Guide them in order:

1. Obtain the installation's public address (as in [step 1 of the quickstart](https://whats.fibe.gg/llms.txt)) and confirm `https://<address>/up.json` returns `"status":"ok"`. Substitute that address into every URL above.
2. Confirm administrator access: the user can open `https://<address>/admin/settings`.
3. Ask whether they use the Fibe app on iPhone or Mac. If yes, Option A is fastest. Otherwise help choose the App's owner and provide every Option B field pre-filled with their real installation address. Ask whether Agents should work with pull requests, issues and CI; if so, include the [Agent permissions](#agent-permissions): turn on **Agent permissions** in Option A, or set them in Option B.
4. Never ask the administrator to paste the client secret, private key, or webhook secret into chat. To generate a webhook secret locally without echoing it, copy directly to the clipboard (for example `openssl rand -hex 32 | pbcopy` on macOS) or let the administrator run `openssl rand -hex 32` themselves.
5. Walk through [Enter the App in Fibe](#enter-the-app-in-fibe), **Test connection**, [Install the App](#install-the-app), and [Verify the setup](#verify-the-setup), using [Troubleshooting](#troubleshooting) for any error reported.
