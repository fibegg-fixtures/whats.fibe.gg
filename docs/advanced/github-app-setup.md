---
title: Set up the GitHub App
description: "For installation owners: register a GitHub App for a self-hosted Fibe, enter it in Installation settings, and let members install it. Step by step, with every URL and permission."
slug: /advanced/github-app-setup
sidebar_position: 8
sidebar_label: GitHub App setup
image: /img/og/advanced-github-app-setup.png
keywords: [GitHub App, register GitHub App, GitHub setup, callback URL, setup URL, webhook secret, private key, Fibe Community, self-hosted]
---

A self-hosted Fibe installation, Community or Enterprise, has no GitHub App until an administrator registers one. Until then, members see "The GitHub App is not set up on this installation" under **Profile → Git connections**, and private GitHub repositories need a [personal access token](#without-a-github-app) instead.

This page is for the installation's owner or another administrator. It takes about ten minutes:

1. [Check the prerequisites](#before-you-start).
2. Register the App on GitHub, [with one tap from the iPhone app](#option-a-register-from-the-fibe-iphone-app) or [by hand](#option-b-register-the-app-on-github).
3. [Enter it in Installation settings](#enter-the-app-in-fibe) (by-hand registration only).
4. [Install it](#install-the-app) on the GitHub accounts and organizations whose repositories Fibe should use.

In the examples, the installation's address is `https://fibe.example.com`. Replace it with the real address everywhere.

## Before you start

- **A public HTTPS address.** GitHub sends people back to Fibe and delivers webhooks there, so it must reach the installation over HTTPS on a public host name. Set it in **Installation settings → Domains & network → Public URL**. `localhost`, plain HTTP and private network addresses do not work with github.com.
- **An administrator account** on the installation.
- **A GitHub account that will own the App**: a personal account, or an organization where the person registering is an owner.

### Choose the App's owner

A GitHub App is private by default, and a private App can only be installed on the account that owns it. Pick the owner from where the repositories live:

| Repositories live in | Register the App on |
| --- | --- |
| One organization | That organization |
| One personal account | That personal account |
| Several accounts or organizations | Any of them, then make the App public (below) |

To use the App on several accounts, open the App's settings on GitHub after registering it, go to **Advanced → Make public**. Anyone on GitHub can then install it on their own account, and that account's repository events are sent to the installation. Keep it private when one account is enough.

## Option A: register from the Fibe iPhone app

Administrators who use Fibe for iPhone can let Fibe fill in GitHub's form:

1. In the app, open the installation's settings and choose **GitHub App**.
2. To register the App for an organization, enter its login under **Organization**. Leave it empty for a personal account.
3. Tap **Register on GitHub**, check the details GitHub shows, and create the App.

GitHub sends Fibe the App ID, keys and secrets, and Fibe tests and saves them. Nothing needs copying. Continue with [Install the App](#install-the-app). The start link expires after 10 minutes. Registration is refused when the installation already has an App; replace an App by hand instead.

## Option B: register the App on GitHub

### 1. Open GitHub's form

- For a personal account: [github.com/settings/apps/new](https://github.com/settings/apps/new)
- For an organization: `https://github.com/organizations/<organization>/settings/apps/new`

### 2. Fill in the form

| GitHub field | Value |
| --- | --- |
| GitHub App name | Any unique name of up to 34 characters, for example `Fibe fibe.example.com` |
| Homepage URL | `https://fibe.example.com` |
| Callback URL | `https://fibe.example.com/auth/github/callback` |
| Expire user authorization tokens | Leave on |
| Request user authorization (OAuth) during installation | Leave off |
| Enable Device Flow | Leave off |
| Setup URL | `https://fibe.example.com/git_connections/github/install` |
| Redirect on update | On |
| Webhook: Active | On |
| Webhook URL | `https://fibe.example.com/webhooks/github` |
| Webhook secret | A long random value. Generate one with `openssl rand -hex 32` and keep it for [Enter the App in Fibe](#enter-the-app-in-fibe) |
| SSL verification | Enabled |
| Where can this GitHub App be installed? | **Only on this account**, unless the App must be [public](#choose-the-apps-owner) |

**Permissions.** These are the permissions Fibe requests when it registers the App itself:

| Group | Permission | Access |
| --- | --- | --- |
| Repository | Administration | Read and write |
| Repository | Contents | Read and write |
| Repository | Metadata | Read-only (GitHub requires it) |
| Organization | Administration | Read and write |
| Account | Email addresses | Read-only |

Fibe Enterprise also requests **Organization → Members: Read-only**, which lets a Team prove it owns a GitHub organization.

Smaller sets work for fewer features: cloning and reading needs only Contents read and Metadata, pushing from Playgrounds and Agents needs Contents write, and creating repositories needs Administration write.

**Subscribe to events:** Create, Delete, Fork, Public, Push and Repository. GitHub sends installation events to every App without a subscription.

Click **Create GitHub App**.

### 3. Collect the App's values

GitHub opens the new App's settings page (**General**). Gather six values:

| Value | Where it is on GitHub |
| --- | --- |
| App ID | Top of the page, under **About** |
| Client ID | Under **About** |
| Client secret | **Generate a new client secret**. GitHub shows it once: copy it now |
| Private key | **Private keys → Generate a private key**. A `.pem` file downloads |
| App slug | The last part of the App's public link `https://github.com/apps/<slug>` |
| Webhook secret | The value generated in step 2 |

The client secret, private key and webhook secret are secrets: paste them only into Fibe and keep the `.pem` file safe, or delete it after saving.

## Enter the App in Fibe

1. Open **Installation settings → Source control** (`https://fibe.example.com/admin/settings/source_control`) and find **GitHub App**.
2. Fill in **App slug**, **App ID**, **Client ID**, **Client secret** and **Webhook secret**.
3. Open the `.pem` file in a text editor and paste all of it into **Private key**, including the `-----BEGIN` and `-----END` lines. Where a multi-line value is awkward, paste the file as one Base64 line into **Private key (Base64)** under the advanced fields instead (`base64 < key.pem | tr -d '\n'`); it takes precedence over **Private key**.
4. Leave **GitHub App connection** at its default.
5. Click **Test connection**. Fibe signs in to GitHub as the App and checks that the App ID, private key and Client ID belong together. It does not check the client secret or the webhook secret.
6. Click **Review & save**, check the changes, then click **Save**.

For GitHub Enterprise Server, also set **API base URL** (for example `https://github.example.com/api/v3`) and **Web base URL** (`https://github.example.com`) under the advanced fields. Turn on **Allow private network GitHub** only when that server has a private address.

## Install the App

Each member installs the App on the GitHub accounts and organizations whose repositories they use. The owner does this too.

1. Open **Profile → Git connections** (`https://fibe.example.com/git_connections`).
2. Click **Install GitHub App**. GitHub asks where to install it and which repositories to grant.
3. Choose the account or organization and the repositories, then click **Install**.
4. GitHub sends the browser back to Fibe, which shows "GitHub App installation linked." and lists the installation under **App installations**.

If an organization owner installed the App earlier, or the installation was made from GitHub, click **Connect GitHub account** to find it and link it. Installing on an organization needs an owner of that organization, or their approval. More about installations, permissions and removal: [GitHub Apps](/advanced/github-apps/).

From the CLI, `fibe github apps connect` prints the install link.

## Check that it works

- **Repositories:** add a [Repository](/concepts/repositories/) for a private repository the installation covers. Fibe saves it and can clone it.
- **Webhooks:** on GitHub, open the App's settings, then **Advanced → Recent Deliveries**. Deliveries to `/webhooks/github` should show a green check. A push to a covered repository adds one.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| "GitHub must reach this installation at a public HTTPS address" | Set **Domains & network → Public URL** to the public `https://` address. |
| **Test connection** fails | The App ID and private key do not belong together, or the Client ID belongs to another App. Copy the values again from the App's General page, or generate a new private key. For GitHub Enterprise Server, check both base URLs. |
| Members see "The GitHub App is not set up on this installation" | App ID or App slug is missing, the settings were not saved, or **Source control → GitHub → GitHub access** is Off. |
| GitHub says the redirect URI is not associated with the App | The Callback URL on GitHub does not match `https://fibe.example.com/auth/github/callback` exactly. |
| After installing, GitHub does not return to Fibe | The Setup URL is missing or wrong. Fix it on GitHub, then use **Connect GitHub account** under Git connections to link the installation. |
| Fibe cannot verify an installation | Connect the GitHub account that has access to it; see [GitHub Apps](/advanced/github-apps/#install). |
| Webhook deliveries fail with 401 or 403 | The webhook secret on GitHub and in Fibe differ. Set the same value in both places. |
| The App cannot be installed on an organization | The App is private and owned by another account. Make it [public](#choose-the-apps-owner) or register a new App on that organization. |
| The App ID was replaced | Fibe now uses a different App. Installations of the old App stop working: members install the new App. |

### Rotate the webhook secret

Generate a new secret and set it on GitHub. In Fibe, set it as **Webhook secret** and put the old one in **Previous webhook secret**, with **Previous secret valid until** a short time ahead (both under the advanced fields). Fibe accepts both until then, so no deliveries are lost.

## Without a GitHub App

Public repositories clone without any GitHub setup. For private repositories without an App:

- paste a [personal access token on each Repository](/concepts/repositories/#3-paste-a-personal-access-token-per-repository), or
- set one shared token for the installation in **Source control → GitHub → Personal access token**.

Tokens do not deliver webhooks, so push events do not reach Fibe.

## Guide an owner through this (AI assistants)

An owner may ask an assistant "how do I configure GitHub?" with a link to this page. The browser steps are theirs. Assistants can guide them like this:

1. Get the installation's address, as in [step 1 of the start instructions](https://whats.fibe.gg/llms.txt), and confirm it answers `https://<address>/up.json` with `"status":"ok"`. Use that address in every URL above.
2. Confirm they are an administrator: they can open `https://<address>/admin/settings`.
3. Ask whether they use Fibe for iPhone. If yes, Option A is quickest. Otherwise help them [choose the App's owner](#choose-the-apps-owner) and fill in Option B, giving them each field value with their real address filled in.
4. Never ask them to paste the client secret, private key or webhook secret into the chat. To make a webhook secret, run `openssl rand -hex 32` on their computer only if the output goes straight to their clipboard (macOS: `openssl rand -hex 32 | pbcopy`), or let them run it.
5. Walk them through [Enter the App in Fibe](#enter-the-app-in-fibe), **Test connection** and [Install the App](#install-the-app), then [check that it works](#check-that-it-works). Use [Troubleshooting](#troubleshooting) for any message they report.
