---
title: Git connections
description: Connect GitHub App installations, GitHub accounts, personal access tokens, and (on Enterprise) Team GitHub organizations and the built-in Git service.
slug: /advanced/github-apps
sidebar_position: 9
sidebar_label: Git connections
image: /img/og/advanced-github-apps.png
keywords: [Git connections, GitHub, GitHub Apps, integration, private repos, CI, webhooks, Gitea]
---

Open **Profile → Advanced Settings → Git connections** (`/git_connections`) to manage how Fibe accesses private Git repositories, receives repository webhooks, and authenticates runtime Git operations.

## What a GitHub App installation grants

- **Private repository cloning**: Fibe mints a short-lived installation token when cloning, reuses it for up to 50 minutes, and refreshes it automatically with no manual token rotation.
- **Repository webhooks**: push events, and pull-request events when the App [subscribes to them](/advanced/github-app-setup/#change-the-apps-permissions), flow into Fibe to trigger Tasks (Enterprise), refresh source-linked Template versions (Enterprise), and post [commit notifications](/advanced/notifications/) (Enterprise).
- **Runtime Git operations**: Playgrounds and Agents can push code through an attached installation, and creating repositories through Fibe uses the installation's write permissions.
- **Agent GitHub access**: Agents receive the installation's token with every permission the App holds, for `git`, the `gh` CLI and the GitHub MCP server. They can reach every repository the installation covers.

Public repositories clone without any Git connection. Private repositories require one valid credential path: a GitHub App installation covering the repository, a [Personal Access Token](/concepts/repositories/#3-paste-a-personal-access-token-per-repository) (on the Repository or under **Personal access tokens** in Git connections), or—on Enterprise—the matching built-in Fibe Git service (managed Gitea) connection. Fibe refuses to save a private Repository without one of those credential paths.

## Install

A self-hosted installation needs a registered GitHub App before members can install it. If **Git connections** displays "The GitHub App is not set up on this installation", an administrator registers one first; see [Set up the GitHub App](/advanced/github-app-setup/).

1. Open **Profile → Advanced Settings → Git connections**.
2. Click **Install GitHub App**. GitHub asks which personal account or organization and which repositories to grant.
3. Choose the target account and repositories, then complete installation on GitHub. Installing the App ends with GitHub user authorization so the installation links automatically upon returning to Fibe.

Multiple installations are supported per account—for example, one per organization or repository set. The Fibe username does not have to match the connected GitHub account.

Repository selection is scoped to each installation: an installation on a personal GitHub account does not cover repositories owned by another organization. If an organization owner installed the App earlier (or installed it directly from GitHub), click **Connect GitHub account** to discover and link installations the GitHub account can access.

If GitHub reports the App is installed but Fibe cannot verify access, reconnect the GitHub identity that administers or accesses that installation. Fibe preserves the pending installation in the browser session and retries linking after OAuth completes. New GitHub authorizations store encrypted refresh tokens and renew automatically before expiry (see GitHub's [Refreshing user access tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens)); older authorizations saved without a refresh token show a **Needs reconnect** badge and require one renewal via **Renew GitHub authorization**.

## Permissions

Cloning and reading source require **Repository Contents: Read-only** plus GitHub's mandatory **Metadata: Read-only** permission. Pushing code from Playgrounds or Agents requires **Contents: Read and write**, and creating repositories through Fibe requires **Administration: Read and write**. On Enterprise, verifying Team ownership of a GitHub organization also uses **Organization Members: Read-only**.

Opening pull requests, working with issues and reading CI results need more, such as **Pull requests**, **Issues**, **Actions** and **Checks**. The installation administrator sets these on the App; see [Agent permissions](/advanced/github-app-setup/#agent-permissions). Installing the App grants all of its permissions, so the choice left when installing is which repositories to grant. After the App gains permissions, an owner of each account where it is installed must accept them on GitHub before they apply; see [Change the App's permissions](/advanced/github-app-setup/#change-the-apps-permissions).

An installation token acts as the App, not as a person. Calls about a signed-in user, such as the GitHub MCP server's `get_me`, fail with "Resource not accessible by integration" whatever the permissions. Fibe and every Agent using an installation share its hourly GitHub API limit.

## Managing installations

Each linked installation appears under **App installations** with its GitHub account or organization name, installation ID, install date, and connection status (`Connected` or `Needs reconnect`). Two actions are available on each entry:

- **Configure on GitHub**: opens GitHub's installation page to adjust repository selection or permissions; Fibe picks up changes from GitHub events.
- **Unlink**: disconnects the installation from Fibe without uninstalling the App on GitHub. Repositories using it lose GitHub access, while already-running Playgrounds continue running.

## Revoking or uninstalling

Unlinking in Fibe or uninstalling the App on GitHub stops Fibe from using the installation. If the App is uninstalled on GitHub, Fibe removes every linked connection for that installation and clears it as a default:

- Token minting stops immediately, so private clones and syncs fail with an authentication error.
- Push and pull-request webhooks stop arriving: no branch refreshes, no push-triggered Tasks (Enterprise), and no commit notifications (Enterprise).
- Public repositories continue cloning, and private Repositories with their own Personal Access Token remain unaffected.

To recover, reinstall the App and grant the same repositories—affected Repositories resume automatically—or supply a [Personal Access Token](/concepts/repositories/#3-paste-a-personal-access-token-per-repository).

## Personal access tokens

When a GitHub App is not used (for example, against a GitHub Enterprise Server instance), add a token under **Personal access tokens** on the **Git connections** page, optionally expanding **GitHub Enterprise and network options** to set a custom GitHub API URL or private-network access.

## Team GitHub organizations and built-in Git (Enterprise)

:::info[Enterprise]
Team GitHub organization installations and the built-in Fibe Git service (managed Gitea) are Enterprise-only; Community installations support Personal GitHub connections and personal access tokens only.
:::

- **Team GitHub organizations**: Team administrators open **Team settings → GitHub** to link GitHub organizations where they have already installed the Fibe GitHub App with one click (**Connect to Team**). Fibe verifies organization administration with GitHub before linking. Administrators can also link an organization installation created by someone else by entering its **Organization installation ID** and selecting a verified GitHub identity.
- **Fibe Git service**: when configured by the installation administrator, Enterprise maintains a built-in managed Gitea account on the **Git connections** page, with options to reveal or reset Git credentials.

## Related

- [Set up the GitHub App](/advanced/github-app-setup/): register the installation's GitHub App (administrators).
- [Repositories](/concepts/repositories/): attaching repositories and per-Repository tokens.
- [Tasks](/concepts/tasks/) (Enterprise): push and pull-request automation consumers.
