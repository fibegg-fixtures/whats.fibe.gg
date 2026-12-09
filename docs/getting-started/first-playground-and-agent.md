---
title: Launch a first Playground and Agent
description: Five-minute walkthrough once Fibe is running—connect a Docker Host, launch a Docker Compose app with three fibe.gg labels, and start a first AI coding Agent.
slug: /getting-started/first-playground-and-agent
sidebar_position: 5
sidebar_label: First Playground & Agent
image: /img/og/getting-started-first-playground-and-agent.png
keywords: [Playground, Agent, Host, Docker Compose, fibe.gg labels, Bridge, getting started]
---

Once a Fibe installation is running—whether self-hosted Community, self-hosted Enterprise, or hosted `fibe.gg`—going from an empty workspace to a live HTTPS Playground and a running AI coding Agent takes four steps.

## 1. Connect a Host

Open **Hosts → New Host** and connect a Linux Docker machine using the option that fits the server:

- **This server (self-host):** on installations prepared by the official installer kit or Fibe Agents, flip the **This server** switch to run workloads on the same machine hosting Fibe.
- **Automatic connection (Autoconnect):** for any remote Linux server with Docker and SSH, open **Hosts → Autoconnect**, enter the server's address, root domain, and TLS mode (HTTPS with a certificate email, or HTTP without HTTPS for local networks), and run the generated one-time command on that machine as `root` or a user with passwordless `sudo`.
- **Manual SSH:** enter SSH details, root domain, and ingress settings manually, then click **Test connection** to verify SSH and Docker readiness.

See [Hosts](/concepts/hosts/) for full Host and DNS requirements.

## 2. Launch a first Playground from Compose

Open **Launch → Docker Compose**, choose the connected Host, and paste a minimal Compose file with three `fibe.gg/*` labels:

```yaml title="compose.yaml"
services:
  web:
    image: nginx:alpine
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
      fibe.gg/subdomain: hello
```

<figure className="screenshot">
  <img src="/img/screens/community/launch.jpg" alt="Launch Docker Compose form showing Host selection, Source, and a Compose file with fibe.gg routing labels" loading="lazy" />
  <figcaption>Launch → Docker Compose: three labels turn a plain Compose service into a routed Playground.</figcaption>
</figure>

Click **Launch**. Fibe saves a [Spec](/concepts/specs/), deploys the [Playground](/concepts/playgrounds/) on the Host, configures Traefik HTTPS routing, and surfaces the live URL (`https://hello.<host-domain>`) alongside live container logs and a browser terminal.

### Build from a Git Repository instead of a prebuilt image

To deploy application source from GitHub (or Enterprise's managed Gitea), finish [GitHub App setup](/advanced/github-app-setup/) once, then add `fibe.gg/repo_url` to any dynamic service:

```yaml
services:
  web:
    image: ghcr.io/owner/app:latest
    labels:
      fibe.gg/repo_url: https://github.com/owner/app
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
```

See [Compose → Fibe](/authoring/compose-to-fibe/) and [Playbooks](/authoring/playbooks/) for multi-service apps, databases, and launch variables.

## 3. Configure and start an AI coding Agent

1. Open **Bridge** and click **Create Agent**.
2. Choose a provider (**Claude Code**, **OpenAI Codex**, **Gemini**, **Antigravity**, or **OpenCode**) and give the Agent a name.
3. Attach a dedicated, least-privilege [Fibe API key](/advanced/api-keys/) so the Agent can inspect or operate only the workspace resources it needs.
4. Click **Authenticate** and complete provider sign-in (OAuth/device flow, API key, credential bundle, or an OpenCode local-model endpoint such as Ollama or vLLM).
5. Optionally add a system prompt, mounted files (`AGENTS.md`, `CLAUDE.md`, docs), a `post_init` setup script, or extra MCP servers.

<figure className="screenshot">
  <img src="/img/screens/community/configure-agent.jpg" alt="Configure AI Agent dialog with Gemini, Antigravity, Claude, Codex, and OpenCode providers alongside a Fibe API key selector" loading="lazy" />
  <figcaption>Bridge → Create Agent: pick a provider, credentials, and a resource-scoped Fibe API key.</figcaption>
</figure>

Start the Agent on the connected Host. Once running, open a Conversation in **Bridge** (or in **Fibe Agents** on iPhone or Mac) and ask the Agent to inspect the running Playground, read its logs, or update a Spec.

## 4. Next steps

- [CLI & AI assistants](/getting-started/cli-and-ai-assistants/): drive the same installation from a terminal or local assistant.
- [Fibe Templates](/authoring/overview/): convert existing `docker-compose.yml` stacks with variables, zero-downtime rollouts, and recipes.
- [Tasks (Enterprise)](/concepts/tasks/): run finite CI tests, cron schedules, and Git-triggered jobs.
