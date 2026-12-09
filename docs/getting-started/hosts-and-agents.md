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
- An **OpenSSH private key** (Ed25519 or RSA; older `BEGIN RSA PRIVATE KEY` and OpenSSL PKCS#8 `BEGIN PRIVATE KEY` keys also import directly) that can connect to the Host.
- *(Optional for automatic domains and wildcard HTTPS)* A DNS provider API token for **Cloudflare**, **AWS Route 53**, or **DigitalOcean** so Fibe Hosts can create `domain` and `*.domain` records and hand off DNS-01 wildcard TLS setup to Fibe Agents.
- *(Optional for relayed VMs)* A **Public Relay Host** from any Fibe installation that already has a public Host (for example, your own Fibe server or hosted `fibe.gg`) when VMs run behind NAT or share a server whose ports `80` and `443` are already in use. The relay Host's firewall should allow incoming TCP ports `2333–2499` (relay tunnels) and `2222–2329` (relayed SSH), in addition to `22`, `80`, and `443`.
- For private networks with no public domain, **LAN HTTP** or **Local HTTPS** works out of the box.

## 1. One-time setup in Fibe Hosts

1. **Import your SSH key:** open **Fibe Hosts**, go to **Settings → SSH Keys**, and tap **Add SSH Key → Import Private Key**. Import from Files, the clipboard, or **Fill from Passwords** (single-line keys saved in Apple Passwords and older PEM/PKCS#8 formats import directly). Private keys stay encrypted in Apple Keychain.
2. *(Optional, for automatic DNS and wildcard HTTPS)* **Connect a DNS provider:** go to **Settings → DNS Providers → Add DNS Provider**, pick **Cloudflare**, **AWS Route 53**, or **DigitalOcean**, and enter or AutoFill your API token from Passwords. Fibe Hosts automatically discovers available zones after AutoFill/paste (or tap **Find Available Zones**), then pick your zone and tap **Save**.
3. *(Optional, for relayed VMs)* **Configure a Public Relay Host:** go to **Settings → Relays → Add Fibe Account**, enter your relay Fibe installation URL (such as your own Fibe server or `https://fibe.gg`), and sign in with **Approve in Browser**. Open **Public Relay Host** — public Hosts load automatically (private-IP Hosts such as a Docker-bridge **This server** Host are marked so you pick a Host with a public IP). Pick your SSH key, tap **Verify Host Fingerprint**, and tap **Save**.
4. **Add and prepare your compute Host:**
   - If the same public server will also run isolated Linux VMs, tap **Also Use as VM Compute Host** right on the saved **Public Relay Host** screen. Fibe Hosts adds it under **Hosts** with the same SSH key and already-verified fingerprint and opens **Readiness** automatically.
   - Otherwise, open **Hosts → Add Host**, enter the machine's SSH address, user, and key, and save—Fibe Hosts navigates straight to **Readiness** to verify its SSH host-key fingerprint.
   - On a Linux Host without Incus, choose **Prepare This Host for VMs**. Fibe Hosts lists every planned change first, configures Incus with an isolated bridge network outside Docker subnets, and leaves existing Docker services untouched.

<figure className="screenshot screenshot--phone">
  <img src="/img/ecosystem/hosts-machines.jpg" alt="Fibe Hosts on iPhone showing the machine inventory with CPU, memory totals, and running virtual machines" width="460" height="1000" loading="lazy" />
  <figcaption>Fibe Hosts tracks Hosts, Linux virtual machines, domains, DNS providers, relays, and SSH keys in one place.</figcaption>
</figure>

## 2. Create a Linux virtual machine (or pick an existing server)

1. Tap **New Machine**, choose your compute Host and a Linux guest (for example, Ubuntu VM on Incus with at least **10 GiB** boot disk, or Lima on Mac).
2. Under **Networking**, choose a **DNS Zone** (for automatic `<name>.<zone>` and `*.<name>.<zone>` records) or **Custom Domain (Manual DNS)**.
   - When a **Public Relay Host** is already configured, **Connect Through a Public Relay** turns on automatically (showing the relay Host) and validates before starting the job. Turn it off if the VM has its own public IP and free ports `80` and `443`.
3. Under **Fibe**, turn on **Then Install Fibe** to hand off automatically once the VM is ready:
   - **Access** defaults to **Public HTTPS**, **Run Agents Here** defaults to on, and with a managed DNS zone **Wildcard HTTPS in Fibe** defaults to on. Fibe Hosts hides the separate VM-level `/opt/fibe-vm/tls` certificate option so you don't end up running two competing certificate setups.
   - If you are creating a standalone Linux VM without installing Fibe, you can still turn on **Issue Wildcard Certificate on VM** to place an automatic wildcard certificate in `/opt/fibe-vm/tls`.
4. Tap **Create Machine**. Fibe Hosts provisions the VM, sets up SSH keys, creates DNS records, attaches the relay tunnel if enabled, and opens the **Install Fibe** handoff when the machine is ready.

## 3. Hand the machine to Fibe Agents

1. On the **Install Fibe** sheet (opened automatically after VM creation, or from any running Linux machine in **Fibe Hosts**):
   - **Same device:** tap **Continue in Fibe Agents**. Fibe Hosts passes the server details, verified host key, SSH route, preselected options, and—when **Wildcard HTTPS in Fibe** is enabled—a one-time copy of the domain's DNS-01 credentials straight to **Fibe Agents** through the shared Keychain.
   - **Another device (or standalone server):** open **Install Fibe** in **Fibe Agents**, tap **Scan from Fibe Hosts** to scan the QR code, or enter a server manually and import its SSH key from Files, the clipboard, or **Fill from Passwords**.
2. Review the prefilled installation options in **Fibe Agents**:
   - **Edition:** **Community** (free, single container) or **Enterprise** (PostgreSQL, Redis, SeaweedFS).
   - **Access mode:** **Public · Let's Encrypt** (automatic HTTPS when a public domain is set), **LAN HTTP** (default for IP addresses or `.local` names), **Local HTTPS**, or **Public · Custom certificate**.
   - **Run Agents and Playgrounds Here:** keep enabled on public installations to enroll the same server as a Fibe **Host** via **This server** (requires `root` or passwordless `sudo`). When DNS-01 credentials were handed off from Fibe Hosts, **Wildcard HTTPS** shows the DNS provider right below the toggle.
   - **Install Updates Automatically:** keep enabled to enroll the persistent Host updater so signed official releases install unattended.
3. Enter the first administrator email and tap **Install**.

Fibe Agents runs the verified official installer kit over SSH, pulls the newest signed release anonymously from Docker Hub (no registry login or license key required during install), starts the stack, creates the first administrator account, connects **This server**, configures DNS-01 wildcard HTTPS automatically when handed off, verifies `*.<domain>` TLS, removes the one-time DNS credentials from disk and memory, and stores the generated admin password on device (temporarily copied to the clipboard for sign-in).

## 4. Approve sign-in and activate Enterprise (if chosen)

1. When installation finishes, confirm **Wildcard HTTPS: Ready** (if configured via DNS-01 handoff) and tap **Sign In**. Fibe Agents opens browser device approval for the new installation—sign in with the administrator credentials, confirm the code, and tap **Approve**.
2. **Enterprise only:** open **Open Installation License Settings** (**Admin → Installation → License** at `/admin/installation/license`) and enter the Enterprise license key to activate Playguard background work, Teams, and automatic updates.

Once complete, Fibe Hosts records the installation's web address, release, and **Wildcard HTTPS: Ready** status alongside the machine.

:::tip[Configuring Wildcard HTTPS later]

If you installed Fibe before adding a DNS provider—or turned off **Wildcard HTTPS in Fibe** during handoff—open the machine in **Fibe Hosts** and tap **Configure Fibe Wildcard HTTPS** directly from the machine detail screen. You can approve browser sign-in to `https://<domain>` inline without leaving the sheet, and Fibe Hosts loads the installation's Host automatically.

:::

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
