---
title: Hosts
description: Connect and operate Docker machines that run Fibe Playgrounds, Agents, and Enterprise Tasks.
slug: /concepts/hosts
sidebar_position: 1
image: /img/og/concepts-hosts.png
keywords: [Host, Docker, SSH, self-hosted, This server, Autoconnect, capacity, routing, TLS]
---

A **Host** is a Docker machine that Fibe reaches over SSH to run [Playgrounds](/concepts/playgrounds/), [Agents](/concepts/agents/), and (on Enterprise) [Tasks](/concepts/tasks/). Operators supply and maintain the machine, Docker Engine, disk storage, network access, DNS, and TLS routing.

## Before adding a remote Host

Prepare a Linux machine with Docker Engine and an SSH account Fibe can reach. Choose the root domain for workload routes and point DNS and ingress at that machine. Provision enough CPU, memory, disk, and Docker capacity for the planned workloads; Fibe does not provision cloud machines or proxy compute capacity.

## Add and verify a Host

Select the active owner in the UI first (Personal, or a Team on Enterprise), then connect a Host using one of three flows:

### 1. This server (self-host)

On installations prepared for self-hosting, an installation administrator can run workloads on the same server that hosts Fibe:

1. Open **Hosts → New Host** and flip the **This server** switch.
2. Fibe registers the local machine as a Host for the current workspace and opens its Host page.

The light installer prepares the machine automatically when run as root or a user with passwordless `sudo`. To prepare an existing installation later, run `deploy/prepare-self-host.sh` (or check readiness with `operator self-host status`).

- Fibe manages the self-host SSH key automatically, so manual SSH key editing, regeneration, and downloads are disabled on that Host.
- Only one workspace can attach **This server** at a time. Removing the Host like any other Host frees the switch so it can be enabled again.
- Anyone who can run Playgrounds or Agents in that workspace controls the server running Fibe.

### 2. Automatic connection (Autoconnect)

For a remote Linux machine, guided setup prepares the machine in one step:

1. Open **Hosts → Autoconnect** (or **Automatic connection** on the New Host page).
2. Enter the server address, root domain, and TLS mode (HTTPS with a certificate email, or HTTP without HTTPS for local networks).
3. Run the generated one-time connection script on the target machine as root or as the SSH user with passwordless `sudo`. The script prepares `/opt/fibe`, authorizes the SSH key, and connects the Host back to Fibe.

<figure className="screenshot">
  <img src="/img/screens/community/host-autoconnect.jpg" alt="Automatic connection dialog with certificate email, domain and Host IPv4 address fields" loading="lazy" />
  <figcaption>Hosts → Autoconnect: the Server step generates a one-time connection command.</figcaption>
</figure>

### 3. Manual setup

1. Open **Hosts → New Host** and enter the SSH connection details, root domain, and routing/TLS settings.
2. Save the Host, then click **Test connection** to verify SSH reachability, permissions, and Docker prerequisites. Fix any reported issue on the machine and test again.
3. Confirm the Host status and runtime details before targeting it for a Playground, Agent, or Enterprise Task.

Hosts can also be managed through the API (create, update, delete, connection tests, runtime inspection and reconciliation, SSH keys, ingress, and registry credentials). See the [API reference](/api/).

## Routing and service URLs

A routed Compose service declares its container port and visibility through Fibe labels, and Fibe configures ingress under the Host's root domain. Public exposure makes a service reachable at its assigned URL; internal exposure requires Basic Auth credentials. Confirm DNS, certificates, firewall rules, and the Host's ingress settings before expecting routes to resolve.

On HTTPS Hosts that also serve as a public relay for private VMs, enabling the opt-in **Relay HTTP-01 ACME passthrough** setting under **Domains and TLS** excludes `/.well-known/acme-challenge/` from Traefik's port-80 HTTPS redirect (`allowACMEByPass`) so downstream relayed VMs can complete HTTP-01 challenges while normal HTTP traffic still redirects to HTTPS.

Avoid publishing container ports directly with Compose `ports:` unless the installation's Compose policy explicitly preserves them. See [Service labels](/authoring/service-labels/) for label rules and [Common problems](/operate/common-problems/) for connection diagnostics.

## Capacity and maintenance

Host capacity comes directly from the underlying machine and Docker Engine. Fibe inspects runtime state, but it does not reserve CPU, memory, disk, or network bandwidth — monitor system resources directly on the Host as well as in Fibe.

Disable a Host before planned maintenance to stop new placements, schedules, and automatic repair. Existing containers stay on the machine until stopped or removed; inspect attached Playgrounds (and Enterprise Tasks) before changing or deleting a Host. Deleting a Host record in Fibe does not erase or decommission the physical machine or external volumes.

## Related

- [Repositories](/concepts/repositories/): connect Git source repositories.
- [Specs](/concepts/specs/): store Compose definitions and launch inputs.
- [Playgrounds](/concepts/playgrounds/): run long-lived services.
- [Tasks](/concepts/tasks/) (Enterprise): run finite one-shot work.
- [Self-hosted operation](/concepts/self-hosted/): installation, automatic updates, and operator responsibilities.
