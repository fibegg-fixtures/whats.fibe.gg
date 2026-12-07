---
title: Repositories
description: A Repository is a connected Git repository. Fibe reads branches and files from it, mounts source into containers, and reacts to pushes.
slug: /concepts/repositories
sidebar_position: 2
image: /img/og/concepts-repositories.png
keywords: [Repository, Git repository, GitHub, GitHub App, Gitea, PAT, Personal Access Token, source control, branches, webhook, Compose detection]
---

A **Repository** is a connected Git repository. Fibe clones it for container builds, mounts source into development services, and on Enterprise triggers Tasks and source-linked Template versions on push.

Image-only Specs and Templates do not require a Repository. Connecting a Repository adds branch discovery, live source mounts, in-browser Git workflows, and push-triggered automation (Enterprise).

## What a Repository provides

| Capability | Detail |
| --- | --- |
| **Branch discovery** | Lists repository branches so launchers can pick any branch. |
| **Source for builds** | Services using `fibe.gg/repo_url` clone the repository at launch. |
| **Live source mount** | Development services mount the working tree so edits appear live. |
| **Compose detection** | Detects `fibe.yml`, `fibe.yaml`, `docker-compose.yml`, `docker-compose.yaml`, and `.env.example` at the repository root as Spec or Template candidates. |
| **Push notifications** | Refreshes branches, pulls clean updates into running dev Playgrounds, and on Enterprise updates source-linked Templates and triggers Tasks. |
| **In-browser Git** | Stage, diff, commit, and push directly from the Playground console. |
| **Commit history** | Tracks branch commits synced from the Git provider. |

## Supported providers

| Provider | URL format | Authentication |
| --- | --- | --- |
| **GitHub** | `https://github.com/owner/repo` (attaching a Repository also normalizes `owner/repo`, `git@github.com:owner/repo`, and `ssh://git@github.com/owner/repo`; inside Compose files, `fibe.gg/repo_url` requires `https://github.com/...`) | GitHub App installation, or a per-Repository Personal Access Token. |
| **Gitea** (Enterprise) | A repository hosted on the installation's configured Fibe Git service | Managed Gitea account credentials configured for the owner. |

Other Git hosts (GitLab, Bitbucket, and arbitrary Git servers) are not supported by the Repository URL validator. On Enterprise, mirror external repositories into the configured Fibe Git service to bring in code from another provider.

## Connect a GitHub repository

Three ways, in order of preference:

### 1. Connect the configured GitHub integration

Best when an individual or Team manages multiple private repositories in an organization and wants centralized webhooks and CI without maintaining per-Repository tokens.

On a self-hosted installation, an administrator first registers the installation's GitHub App: see [Set up the GitHub App](/advanced/github-app-setup/).

1. Open **Profile → Advanced Settings → Git connections** (or, on Enterprise, **Team Settings → GitHub** for a Team-owned Repository).
2. Connect a GitHub identity and install the configured GitHub App on the target account or organization.
   - On Enterprise Teams, once a Team admin has linked a personal GitHub verification identity, **Team Settings → GitHub** lists eligible organization installations for one-click connection (**Connect to Team**), or allows linking by installation ID.
3. Grant access to the desired repositories.
4. Return to **Repositories** and attach the repository. Check its status if Fibe cannot read the source.

Multiple installations per account are supported (one per organization or repository set). See [Advanced → GitHub Apps](/advanced/github-apps/).

### 2. Link a GitHub account

Open **Profile → Advanced Settings → Git connections** and choose **Connect GitHub**. Linking a GitHub identity verifies the account without granting private repository access by itself. Public repositories can be read without an App installation; private repositories require installing the GitHub App or supplying a Personal Access Token.

Registering a GitHub Repository also verifies write access: Personal owners need a connected GitHub identity with push access or a per-Repository PAT with push access, and Enterprise Team Repositories require a verified Team GitHub installation. Being able to read a public repository alone does not authorize registering it.

### 3. Paste a Personal Access Token (per-Repository)

Best for one-off integrations or when organization permissions are unavailable to install the GitHub App.

When creating a Repository on the **GitHub Repository** tab:

- **Repo URL:** `https://github.com/owner/repo` (short `owner/repo` and GitHub SSH URLs are normalized on save; remember to use `https://github.com/owner/repo` in Compose `fibe.gg/repo_url` labels).
- **Default branch:** defaults to the repository's default branch.
- **Credentials (Personal Access Token):** paste a token:
  - **Classic PAT** (`ghp_…`) with `repo` scope, **or**
  - **Fine-grained PAT** (`github_pat_…`) scoped to the repository with contents read/write and metadata read permissions.
  - Stored encrypted on the Repository and used for cloning and GitHub API calls.

PATs are scoped to one Repository and are not shared across Repositories. Rotate expired tokens from the Repository's settings page.

When both a GitHub App installation and a PAT are present, the PAT takes precedence; leaving the `credentials` field blank falls back to the App installation token.

<figure className="screenshot">
  <img src="/img/screens/community/attach-github.jpg" alt="Attach GitHub Repository form with name, repository URL, default branch and token fields" loading="lazy" />
  <figcaption>Repositories → New Repository: attach a GitHub repository by URL.</figcaption>
</figure>

## Use the Fibe Git service

:::info[Enterprise]
The Fibe Git service (managed Gitea) is Enterprise-only; Community installations do not have it.
:::

When an installation administrator configures the external Gitea integration, Fibe can provision Gitea accounts and credentials for owners. From **Repositories → New Repository**, users can create a new Gitea repository directly or import a public GitHub repository into the private Fibe Git service.

### Account provisioning

When managed provisioning is enabled, account creation queues Gitea provisioning in the background without blocking sign-up; administrators can also queue existing accounts. Failed provisioning attempts retry automatically with bounded backoff.

### Where Gitea credentials live

Once provisioned, **Profile** displays a **Gitea account** card showing:

- **Username:** matches the Fibe username.
- **Password:** generated at provisioning (hidden until revealed).
- **Profile** and **Sign in** links to Gitea (Gitea uses a separate session from Fibe).

Use these credentials to clone or push directly to Gitea over HTTPS or browse its web UI.

### Reset credentials

To recover or rotate a Gitea password:

1. Open **Profile → Advanced Settings → Git connections** and choose **Reset Git credentials** on the Fibe Git service card.
2. Confirm identity verification if required by the workspace security policy.
3. Fibe generates a new password and access token (`write:repository`, `read:repository`, `write:user`, `read:user`). All Gitea Repositories pick up the rotated token automatically, while any custom token pasted into an individual Repository's Credentials field remains untouched.

### Creating a Gitea repository

In **Repositories → New Repository**, choose the **New Repository** tab:

- **Repo name:** letters, digits, dashes, underscores, or dots; must be unique in the Gitea account (for example `my-new-app`).
- **Private:** toggle visibility (defaults to private).
- Click **Create Repository**. Fibe creates the repository in Gitea and registers it in Fibe.

Push over HTTPS using the Gitea credentials or access token; the managed Fibe Git service does not expose SSH access.

### Provisioning failures

If Gitea provisioning stays pending after retries, open **Profile → Advanced Settings → Git connections** and click **Retry connection** on the Fibe Git service card. Uncertain remote mutations are held for administrator review rather than blindly repeated.

## What happens on connect

When a Repository is registered, Fibe:

1. Validates and normalizes the repository URL.
2. Discovers available branches.
3. Scans root Compose files (`fibe.yml`, `fibe.yaml`, `docker-compose.yml`, `docker-compose.yaml`) and `.env.example`.
4. Enables push event delivery: the Fibe Git service delivers events automatically for its repositories, while GitHub push and pull-request events require the GitHub App (a PAT-only Repository does not receive GitHub webhooks).

## Pushes

When a push arrives, Fibe:

1. Refreshes the branch list.
2. Auto-publishes new Template versions for any source-linked Template tracking a modified file (Enterprise).
3. Fires matching push or pull-request Tasks (Enterprise).
4. Sends a commit notification when the Repository's **Notifications** toggle is on (Enterprise; see [Inbox Notifications](/advanced/notifications/)).
5. Pulls the new commit into running development Playgrounds tracking the same branch without a full rollout, skipping services with local uncommitted changes. One-shot Tasks are never live-updated.

## Editing source from a Playground

Playground terminals include full Git tooling, and the Playground UI provides a diff view, commit message box, and push action. Commits pushed back to the Repository trigger normal push handling (including Enterprise source-linked Templates and Tasks).

## Repositories are owner-scoped

Each owner (Personal, or a Team on Enterprise) maintains its own Repository records and Git credentials. Two workspaces can connect the same upstream URL independently, and Enterprise Team workloads use Team-owned Git connections.

Forking a Template that points at someone else's Repository does not grant access to that Repository. Connect a separate Repository (or a fork of it) instead.

## Source-linked Templates

:::info[Enterprise]
Templates and their versions are Enterprise-only; Community installations have operator templates only.
:::

A Template can point to a Compose file inside a Repository so that:

1. Commits changing that file **auto-publish a new Template version** from the file at that commit.
2. Enabling **CI** creates a Task that runs against the latest version on push or pull request.

See [Specs → Source-linked Templates](/concepts/specs/#source-linked-templates) for details.

## FAQ

<details>
<summary>Which is better: GitHub App or PAT?</summary>

Prefer the GitHub App whenever it can be installed: installation tokens are short-lived, scoped per installation, and include automatic webhook delivery. Use a PAT for one-off repositories or organizations where installing the App is not possible.
</details>

<details>
<summary>Can a PAT be used for GitLab, Bitbucket, or another Git host?</summary>

No. Repository credentials only accept GitHub URLs. On Enterprise, push or import a mirror into the configured Fibe Git service to use code hosted elsewhere.
</details>

<details>
<summary>Fine-grained vs. classic PAT?</summary>

Both work. Prefer a fine-grained PAT scoped to the single repository with contents read/write and metadata read permissions. A classic PAT with `repo` scope grants broader access across all repositories.
</details>

<details>
<summary>What happens when a PAT expires?</summary>

Clones and GitHub API calls fail, and the Repository reports an authentication error on the next sync. Paste a fresh PAT into the Repository's Credentials field to restore access.
</details>

<details>
<summary>How are credentials rotated on a Repository?</summary>

Re-authenticate the connection or paste a new PAT in Repository settings, then revoke the old token on GitHub.
</details>

<details>
<summary>Where is the Gitea password if it was never saved? (Enterprise)</summary>

Open **Profile** and reveal the password on the Gitea account card. If no password is stored ("Password is not saved for this account"), click **Reset Git credentials** under **Profile → Advanced Settings → Git connections** to generate a new one.
</details>

<details>
<summary>Can SSH be used with Gitea? (Enterprise)</summary>

No. The configured Fibe Git service uses HTTPS. Clone and push with the credentials shown on Profile or Git connections.
</details>

<details>
<summary>Are repositories created through Fibe public or private?</summary>

Controlled by the **Private** toggle in the creation form. New Fibe Git service (Enterprise) repositories default to private; attached GitHub repositories keep their upstream visibility. See the SDK [greenfield workflow](/sdk/workflows/).
</details>

<details>
<summary>Why can't a Repository be deleted?</summary>

A Repository cannot be deleted while a Spec still references it. The error lists every blocking Spec; remove or repoint those Specs first.
</details>

## Related

- [Advanced → GitHub Apps](/advanced/github-apps/): manage GitHub App installations and Git connections.
- [Hosts](/concepts/hosts/): where repository source builds and runs.
- [Specs](/concepts/specs/): Templates and the launches they produce.
- [Tasks](/concepts/tasks/) (Enterprise): push- and PR-triggered runs.
- Reference: [`recipe-build-to-repo-url`](/reference/recipe-build-to-repo-url/), [`recipe-source-mount`](/reference/recipe-source-mount/), [`mode-trigger-vcs`](/reference/mode-trigger-vcs/).
