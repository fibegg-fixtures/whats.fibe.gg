---
title: Start with Fibe Hosts + Fibe Agents
description: Provision a Linux VM or connect an SSH server in Fibe Hosts, hand it off to Fibe Agents for one-tap installation, and steer Playgrounds and coding Agents from iPhone, iPad, or Mac.
slug: /getting-started/hosts-and-agents
sidebar_position: 1
sidebar_label: Fibe Hosts + Fibe Agents
image: /img/og/getting-started-hosts-and-agents.png
keywords: [Fibe Hosts, Fibe Agents, iPhone, iPad, Mac, SSH, Incus, Lima, Tart, one-tap install, getting started]
---

**Fibe Hosts** and **Fibe Agents** pair together on iPhone, iPad, and Mac to take a bare server—or a fresh virtual machine—all the way to a running Fibe Community or Enterprise installation with automatic updates and mobile Agent control, without editing Compose files by hand.

:::info[Early access]

Fibe Hosts (iPhone, iPad, Mac) and Fibe Agents (iPhone, Mac) are available through Early Access. Request access on [Early access](/early-access/) before following these steps.

:::

## Prerequisites

- **Fibe Hosts** and **Fibe Agents** installed on iPhone, iPad, or Mac.
- A reachable machine over SSH:
  - A **Linux Host** (Ubuntu or Debian, `x86-64` or `arm64`) to run Incus virtual machines or host Fibe directly, or
  - A **Mac Host** running Lima or Tart to host Linux virtual machines.
- An **OpenSSH private key** (Ed25519 or RSA) that can connect to the Host.
- *(Optional for public HTTPS)* A domain with `domain` and `*.domain` pointing to the server or its public relay, and TCP ports `80` and `443` reachable. For private networks, **LAN HTTP** or **Local HTTPS** works with no public domain.

## 1. Add an SSH key and Host in Fibe Hosts

1. Open **Fibe Hosts**, go to **Settings → SSH Keys**, and tap **Add SSH Key → Import Private Key**. Import from Files, the clipboard, or Apple Passwords—private keys stay encrypted in Apple Keychain and never leave the device unencrypted.
2. Add the physical or cloud machine under **Hosts** with its SSH address, user, and key, then confirm its SSH host-key fingerprint on first connect.
3. On a Linux Host that does not yet have Incus configured, open **Readiness** and choose **Prepare This Host for VMs**. Fibe Hosts lists every planned change first, configures Incus with an isolated bridge network outside Docker subnets, and leaves existing Docker services untouched.

<figure className="screenshot screenshot--phone">
  <img src="/img/ecosystem/hosts-machines.jpg" alt="Fibe Hosts on iPhone showing the machine inventory with CPU, memory totals, and running virtual machines" width="460" height="1000" loading="lazy" />
  <figcaption>Fibe Hosts tracks Hosts, Linux virtual machines, domains, DNS providers, relays, and SSH keys in one place.</figcaption>
</figure>

## 2. Create a Linux virtual machine (or pick an existing server)

1. Tap **New Machine** on the Host and choose a Linux guest (for example, Ubuntu on Incus or Lima) with at least **10 GiB** disk on Incus.
2. Configure optional **Domain & DNS** settings or choose **Connect Through a Public Relay** if the Host sits behind NAT or ports `80` and `443` are already occupied.
3. Wait for the machine to boot and pass readiness checks. Fibe Hosts handles SSH keys, guest setup, and relay routing automatically.

## 3. Hand the machine to Fibe Agents

1. Open the Linux machine in **Fibe Hosts** and choose **Install Fibe**.
   - **Same device:** Fibe Hosts hands the server details, verified host key, SSH route, and preselected defaults straight to **Fibe Agents** through the shared Keychain.
   - **Another device:** Open **Install Fibe** in **Fibe Agents**, tap **Scan from Fibe Hosts**, and scan the handoff QR code shown by Fibe Hosts.
2. Review the prefilled installation options in **Fibe Agents**:
   - **Edition:** **Community** (free, single container) or **Enterprise** (PostgreSQL, Redis, SeaweedFS).
   - **Access mode:** **Public · Let's Encrypt** (automatic HTTPS when a public domain is set), **LAN HTTP** (default for IP addresses or `.local` names), **Local HTTPS**, or **Public · Custom certificate**.
   - **Run Agents and Playgrounds Here:** keep enabled on public installations to enroll the same server as a Fibe **Host** via **This server** (requires `root` or passwordless `sudo`).
   - **Install Updates Automatically:** keep enabled to enroll the persistent Host updater so signed official releases install unattended.
3. Enter the first administrator email and tap **Install**.

Fibe Agents runs the verified official installer kit over SSH, pulls the newest signed release anonymously from Docker Hub (no registry login or license key required during install), starts the stack, creates the first administrator account, and stores the generated password on device (temporarily copied to the clipboard for sign-in).

## 4. Approve sign-in and activate Enterprise (if chosen)

1. When installation finishes, Fibe Agents opens browser device approval for the new installation. Sign in with the administrator credentials, confirm the code, and tap **Approve**.
2. **Enterprise only:** open **Open Installation License Settings** (**Admin → Installation → License** at `/admin/installation/license`) and enter the Enterprise license key to activate Playguard background work, Teams, and automatic updates.

Once complete, Fibe Hosts also records the installation's web address and release alongside the machine.

## 5. Create an Agent and launch a Playground

<figure className="screenshot screenshot--phone">
  <img src="/img/ecosystem/agents-rich.jpg" alt="Fibe Agents on iPhone displaying an Agent response with a Playground status table, disk chart, and activity timeline" width="460" height="1000" loading="lazy" />
  <figcaption>Fibe Agents streams replies, renders Playground tables and charts, and manages Agents from iPhone or Mac.</figcaption>
</figure>

1. In **Fibe Agents**, create an **Agent** (`⇧⌘N` on Mac, or **Create Agent** on iPhone), select a provider (**Claude Code**, **OpenAI Codex**, **Gemini**, **Antigravity**, or **OpenCode**), and authenticate it with an API key, credential file, or provider browser login.
2. Start the Agent on the newly attached Host and open a conversation—ask it to inspect the Host, validate a Compose file, or launch a [Playground](/getting-started/first-playground-and-agent/).
3. To manage the same installation from the web dashboard or terminal, sign in at the installation's HTTPS URL or connect the [`fibe` CLI](/getting-started/cli-and-ai-assistants/).

## Next steps

- [Launch a first Playground and Agent](/getting-started/first-playground-and-agent/): deploy a Compose service with three `fibe.gg/*` labels.
- [Explore the Fibe Ecosystem](/ecosystem/): full overview of Fibe Hosts, Fibe Agents, the CLI, and open-source tools.
- [Self-hosted operation](/concepts/self-hosted/): automatic updates, backups, and Host maintenance.
