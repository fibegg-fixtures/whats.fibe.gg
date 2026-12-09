---
title: Deploy Fibe Enterprise with Helm Chart (Coming soon)
description: Upcoming Kubernetes Helm chart for Fibe Enterprise—planned architecture for API and worker Deployments, migration Hooks, external PostgreSQL/Redis/S3, and anonymous signed image pulls.
slug: /getting-started/helm-chart
sidebar_position: 4
sidebar_label: Helm Chart (Coming soon)
image: /img/og/getting-started-helm-chart.png
keywords: [Fibe Enterprise, Kubernetes, Helm, Helm Chart, coming soon, PostgreSQL, Redis, S3, Deployment]
---

:::info[Coming soon]

An official Helm chart for deploying **Fibe Enterprise** on Kubernetes is planned and not yet released. To deploy Fibe Enterprise today, use [Docker Compose (Enterprise)](/getting-started/docker-compose-enterprise/) or [Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/). Subscribe on [Early access](/early-access/) to hear when the chart ships.

:::

## Planned chart architecture

The official Helm chart is designed for engineering and platform teams running the Fibe Enterprise control plane inside an existing Kubernetes cluster:

- **Anonymous public image pulls:** pins digest-verified `docker.io/viktorvsk/fibe-enterprise` multi-architecture images (`linux/amd64`, `linux/arm64`) pulled directly by the kubelet with no `imagePullSecrets` required.
- **Separate API and worker Deployments:** runs `serve --role http` and `serve --role worker` as independent Kubernetes `Deployment` workloads with separate replica counts, health probes (`/health/live`, `/health/ready`), and graceful `SIGTERM` drain windows (`terminationGracePeriodSeconds: 45`).
- **Ordered schema migrations:** coordinates install and upgrade rollouts so `api` and `worker` stop or gate on a single `setup-enterprise-postgres prepare` Hook Job before serving traffic against the updated schema.
- **Managed backing services first:** connects cleanly to external **PostgreSQL** (such as AWS RDS with `sslmode=verify-full`), **Redis** (such as ElastiCache over `rediss://`), and **S3-compatible object storage** through Kubernetes Secrets mounted as read-only `*_FILE` inputs, alongside a persistent volume for `/installation/identity`.
- **License-aware upgrade checks:** respects the active Enterprise license entitlement and build ceiling before admitting a rollout, matching the behavior of the Compose Host updater.
- **Ingress and TLS:** exposes the `api` Service through standard Kubernetes Ingress or Gateway API controllers with `FIBE_PUBLIC_ORIGIN` bound to the cluster's HTTPS hostname.

## Control plane vs. workload Hosts

Kubernetes runs the **Fibe Enterprise control plane** (`api`, `worker`, and migration Jobs). Workload **[Hosts](/concepts/hosts/)** remain Linux machines with Docker Engine reached over SSH—in the same VPC, on cloud VMs, or on bare-metal servers—so Playgrounds and AI coding Agents run with standard Docker Compose isolation outside the cluster's kubelet.

## Deploy Enterprise today

| Option | Best for | Link |
| --- | --- | --- |
| **Docker Compose (Enterprise)** | Running the full Enterprise stack today with bundled services or external RDS, ElastiCache, and S3 | [Deploy Enterprise with Docker Compose](/getting-started/docker-compose-enterprise/) |
| **Fibe Hosts + Fibe Agents** | One-tap Enterprise installation over SSH with automatic signed updates | [Start with Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/) |
| **Early access updates** | Release announcements for the Helm chart and cloud marketplace images | [Subscribe on Early access](/early-access/) |
