---
title: Deploy Fibe Community with Docker Compose
description: Complete, self-contained Docker Compose setup for Fibe Community on a Linux server—single container, built-in SQLite storage, setup token, HTTPS proxy, and safe upgrades.
slug: /getting-started/docker-compose-community
sidebar_position: 2
sidebar_label: Docker Compose (Community)
image: /img/og/getting-started-docker-compose-community.png
keywords: [Fibe Community, Docker Compose, self-hosted, SQLite, install, setup token, reverse proxy, HTTPS]
---

Fibe Community runs as a single application container (`docker.io/viktorvsk/fibe-community`) with built-in SQLite and local blob storage under `/data`—no external database, Redis, or object store to manage. Images are public multi-architecture (`linux/amd64`, `linux/arm64`) builds on Docker Hub and require no login or license key.

## Prerequisites

- A Linux server (`x86-64` or `arm64`) with **Docker Engine** and the **Docker Compose** plugin (`docker compose version`).
- Port `8080` available locally (or ports `80` and `443` when fronting Fibe with a reverse proxy for HTTPS).

## 1. Create the directory and `.env`

Create a dedicated directory for the installation, look up the newest published Community release tag on [Docker Hub](https://hub.docker.com/r/viktorvsk/fibe-community/tags), and write `.env`.

```sh
mkdir -p ~/fibe-community && cd ~/fibe-community

# Resolve the newest published Community release tag from Docker Hub
FIBE_TAG=$(
  curl -fsSL 'https://hub.docker.com/v2/repositories/viktorvsk/fibe-community/tags?page_size=20' \
    | grep -oE '"name":\s*"[0-9]+\.[0-9]+\.[0-9]+"' | head -n 1 | cut -d'"' -f4
)

cat <<EOF > .env
FIBE_IMAGE=docker.io/viktorvsk/fibe-community:${FIBE_TAG}
# Set to the exact browser URL used to reach Fibe:
#   - Production behind HTTPS proxy: https://fibe.example.com
#   - Local / LAN HTTP trial:        http://192.168.1.20:8080
FIBE_PUBLIC_ORIGIN=http://127.0.0.1:8080
FIBE_HTTP_BIND=127.0.0.1
FIBE_HTTP_PORT=8080
EOF
chmod 600 .env
```

:::note[Choose `FIBE_PUBLIC_ORIGIN` before setup]

Fibe uses `--public-origin` for CSRF checks, session cookies, and passkeys. For LAN access without a reverse proxy, set `FIBE_PUBLIC_ORIGIN=http://<LAN-IP>:8080` and `FIBE_HTTP_BIND=0.0.0.0`. For HTTPS behind a reverse proxy on the same machine, keep `FIBE_HTTP_BIND=127.0.0.1` and set `FIBE_PUBLIC_ORIGIN=https://fibe.example.com`.

:::

## 2. Create `compose.yaml`

Save the following file as `compose.yaml` in the same directory. The one-shot `setup` service applies schema migrations before `api` starts, and `api` serves both the web UI and the API on port `8080`.

```yaml title="compose.yaml"
services:
  setup:
    image: ${FIBE_IMAGE:?set FIBE_IMAGE in .env}
    command: [setup, migrate, --lock-wait, '300']
    volumes:
      - data:/data
    restart: 'no'
    healthcheck:
      disable: true

  api:
    image: ${FIBE_IMAGE:?set FIBE_IMAGE in .env}
    command:
      - serve
      - --require-migrated
      - --listen
      - 0.0.0.0:8080
      - --public-origin
      - ${FIBE_PUBLIC_ORIGIN:?set FIBE_PUBLIC_ORIGIN in .env}
      - --frontend-dir
      - /usr/local/share/fibe/frontend
    depends_on:
      setup:
        condition: service_completed_successfully
    volumes:
      - data:/data
    ports:
      - ${FIBE_HTTP_BIND:-127.0.0.1}:${FIBE_HTTP_PORT:-8080}:8080
    restart: unless-stopped
    stop_grace_period: 45s

volumes:
  # Holds SQLite, encryption keys, installation identity, and local blobs (/data/files/blobs).
  data: {}
```

## 3. Start Fibe and create the first administrator

Start the stack and wait until `api` reports `healthy`:

```sh
docker compose up -d
docker compose ps
curl -fsS "http://127.0.0.1:${FIBE_HTTP_PORT:-8080}/health/ready"
```

Generate a one-time setup token inside the running container:

```sh
docker compose exec -e RUST_LOG=off api fibe-community --data-dir /data setup token
```

Open `<FIBE_PUBLIC_ORIGIN>/setup` in a browser, enter the token, and register the first administrator account.

## 4. Enable HTTPS in production

Terminate TLS in front of `127.0.0.1:8080` with any reverse proxy (Caddy, Traefik, or Nginx) and set `FIBE_PUBLIC_ORIGIN=https://fibe.example.com` in `.env` before restarting (`docker compose up -d`).

A minimal [Caddy](https://caddyserver.com/) configuration with automatic Let's Encrypt certificates:

```text title="/etc/caddy/Caddyfile"
fibe.example.com {
  reverse_proxy 127.0.0.1:8080
}
```

:::tip[Want automatic HTTPS, This server, and unattended updates?]

Installing via [Fibe Hosts + Fibe Agents](/getting-started/hosts-and-agents/) uses the official installer kit, which configures Traefik TLS, prepares the machine for the **This server** Host switch, and enrolls the Host updater (**Admin → Installation → Updates**).

:::

## 5. Back up and upgrade

SQLite, installation identity, encryption keys, and local blobs all live in the `data` volume. Always take a stopped backup before upgrading because migrations move forward only:

```sh
# 1. Stop the API so SQLite is idle and nothing holds /data/installation.lock
docker compose stop api

# 2. Archive the entire data volume to a private backup file
docker compose run --rm --no-deps --entrypoint /bin/sh api \
  -c 'tar -czf - -C /data .' > fibe-community-backup-$(date -u +%Y%m%dT%H%M%SZ).tar.gz

# 3. Update FIBE_IMAGE in .env to the new release tag, then start
docker compose up -d
```

On startup, `setup` runs any pending migrations and exits `0`, after which `api` starts automatically. See [Data Backup](/advanced/backup/#back-up-a-community-installation) for full restore steps.

## Next steps

- [Launch a first Playground and Agent](/getting-started/first-playground-and-agent/): connect a Linux Docker Host via **Hosts → Autoconnect** and deploy a Compose app.
- [CLI & AI assistants](/getting-started/cli-and-ai-assistants/): connect the `fibe` CLI or MCP server to the new installation.
- [Community guide](/community/): full reference for Hosts, Specs, Repositories, Playgrounds, and Agents.
