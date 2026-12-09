---
title: Hosted fibe.gg and Cloud Marketplaces
description: Start using Fibe without running a control-plane server via hosted fibe.gg early access, or prepare for upcoming one-click Community and Enterprise cloud marketplace images.
slug: /getting-started/hosted-and-cloud
sidebar_position: 7
sidebar_label: Hosted fibe.gg & Cloud
image: /img/og/getting-started-hosted-and-cloud.png
keywords: [hosted fibe.gg, early access, cloud marketplaces, AWS, DigitalOcean, coming soon]
---

Running a self-hosted control plane is optional. Operators who want to try Fibe without managing Docker Compose for the control plane can start on hosted **`fibe.gg`**, or watch for upcoming one-click cloud marketplace images.

## Hosted `fibe.gg` (Early access)

Hosted [`fibe.gg`](https://fibe.gg/) runs the Fibe control plane while workloads still execute on connected [Hosts](/concepts/hosts/) under the operator's control—each workspace stays isolated and private projects are never shared.

1. **Request access:** subscribe on [Early access](/early-access/) for the next invite wave, or send a short note to [`beta@fibe.gg`](mailto:beta@fibe.gg?subject=Beta%20access%20request) describing the project or workflow.
2. **Sign in:** once approved, sign in at [`https://fibe.gg/`](https://fibe.gg/).
3. **Connect a Host and launch:** follow [First Playground & Agent](/getting-started/first-playground-and-agent/) to connect a Linux server via **Hosts → Autoconnect**, deploy a Compose app, and start an Agent.
4. **Connect the CLI:** run `fibe login` (no `--domain` flag required—`fibe.gg` is the default) to manage the workspace from a terminal or MCP client.

## Cloud Marketplaces (Coming soon)

:::info[Coming soon]

One-click **Fibe Community** and **Fibe Enterprise** virtual-machine images on major cloud marketplaces—including **AWS** and **DigitalOcean**—are coming soon.

:::

Cloud marketplace images are planned to launch a pre-configured Linux server running Fibe in minutes with minimal manual setup, complementing the [Docker Compose (Community)](/getting-started/docker-compose-community/), [Docker Compose (Enterprise)](/getting-started/docker-compose-enterprise/), and [Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/) installation paths.

Subscribe on [Early access](/early-access/) to receive release updates when cloud marketplace images and the [Kubernetes Helm Chart](/getting-started/helm-chart/) become available.
