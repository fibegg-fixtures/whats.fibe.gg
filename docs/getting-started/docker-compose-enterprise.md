---
title: Deploy Fibe Enterprise with Docker Compose
description: Complete Docker Compose deployment for Fibe Enterprise with PostgreSQL, Redis, S3-compatible storage (bundled SeaweedFS or AWS RDS/ElastiCache/S3), separate API and worker roles, and license activation.
slug: /getting-started/docker-compose-enterprise
sidebar_position: 3
sidebar_label: Docker Compose (Enterprise)
image: /img/og/getting-started-docker-compose-enterprise.png
keywords: [Fibe Enterprise, Docker Compose, PostgreSQL, Redis, SeaweedFS, S3, RDS, ElastiCache, self-hosted, license]
---

Fibe Enterprise separates HTTP serving (`api`) from background job processing (`worker`) and runs on **PostgreSQL**, **Redis**, and **S3-compatible object storage**. The official Enterprise image (`docker.io/viktorvsk/fibe-enterprise`) is a public multi-architecture (`linux/amd64`, `linux/arm64`) build on Docker Hub—no registry login or license key is required to pull or run initial setup.

## Architecture at a glance

| Service | Role |
| --- | --- |
| `setup` | One-shot bootstrap (`setup-enterprise-postgres prepare`): pins `/installation/identity`, validates PostgreSQL, Redis, and S3, and runs schema migrations. |
| `api` | Serves the web UI and HTTP API (`serve --role http --require-migrated`). Scales horizontally behind a reverse proxy or load balancer. |
| `worker` | Runs Playguard background jobs—deployments, builds, Agents, Tasks, webhooks, and maintenance (`serve --role worker --require-migrated`). |
| `postgres` | Bundled PostgreSQL over a private Unix socket (or external PostgreSQL / AWS RDS over verified TLS TCP). |
| `redis` | Bundled ACL-authenticated Redis for transient cross-process wakeups (or external Redis / AWS ElastiCache). |
| `seaweedfs` + `s3-bootstrap` | Bundled S3-compatible object store with bucket `fibe` (or external AWS S3 / compatible S3 endpoint). |

## Prerequisites

- A Linux server (`x86-64` or `arm64`) with **Docker Engine 26 or newer** and the **Docker Compose** plugin (`docker compose version`).
- At least 4 GiB RAM recommended for the full bundled stack (or less when using external PostgreSQL, Redis, and S3).

## 1. Create the directory and `.env`

Create an installation directory, generate strong random credentials for the bundled backing services, and resolve the newest published Enterprise tag from [Docker Hub](https://hub.docker.com/r/viktorvsk/fibe-enterprise/tags).

```sh
mkdir -p ~/fibe-enterprise && cd ~/fibe-enterprise

# Resolve the newest published Enterprise release tag from Docker Hub
FIBE_TAG=$(
  curl -fsSL 'https://hub.docker.com/v2/repositories/viktorvsk/fibe-enterprise/tags?page_size=20' \
    | grep -oE '"name":\s*"[0-9]+\.[0-9]+\.[0-9]+"' | head -n 1 | cut -d'"' -f4
)

gen_hex() { od -An -N"$1" -tx1 /dev/urandom | tr -d ' \n'; }

umask 077
cat <<EOF > .env
FIBE_IMAGE=docker.io/viktorvsk/fibe-enterprise:${FIBE_TAG}
# Set to the exact browser URL used to reach Fibe:
#   - Production behind HTTPS proxy: https://fibe.example.com
#   - Local / LAN HTTP trial:        http://192.168.1.30:8080
FIBE_PUBLIC_ORIGIN=http://127.0.0.1:8080
FIBE_HTTP_BIND=127.0.0.1
FIBE_HTTP_PORT=8080

# Generated once for bundled PostgreSQL, Redis, and SeaweedFS—keep these with the data volumes
POSTGRES_PASSWORD=$(gen_hex 32)
REDIS_PASSWORD=$(gen_hex 32)
S3_ACCESS_KEY_ID=$(gen_hex 16)
S3_SECRET_ACCESS_KEY=$(gen_hex 32)
EOF
chmod 600 .env
```

:::warning[Preserve `.env` and the `installation` volume]

Keep `.env` (and its generated service credentials) backed up alongside the PostgreSQL, SeaweedFS, and `installation` volumes. Regenerating `POSTGRES_PASSWORD` against an existing PostgreSQL volume breaks authentication, and `/installation/identity` binds the database and Enterprise license to the installation.

:::

## 2. Create `compose.yaml`

Save this complete stack as `compose.yaml`. Bundled PostgreSQL communicates over a private Unix socket (`pg-socket`) with SCRAM authentication and no TCP listener, Redis enforces a scoped ACL, and `s3-bootstrap` ensures the `fibe` bucket exists before `setup` verifies storage.

```yaml title="compose.yaml"
x-service-environment: &service-environment
  FIBE_IDENTITY_DIRECTORY: /installation/identity
  RUST_LOG: fibe_api=info
  FIBE_POSTGRES_URL: postgres://fibe:${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD in .env}@localhost/fibe?host=%2Fvar%2Frun%2Fpostgresql
  FIBE_REDIS_URL: redis://fibe:${REDIS_PASSWORD:?set REDIS_PASSWORD in .env}@redis:6379/0
  FIBE_S3_URL: s3://${S3_ACCESS_KEY_ID:?set S3_ACCESS_KEY_ID in .env}:${S3_SECRET_ACCESS_KEY:?set S3_SECRET_ACCESS_KEY in .env}@fibe?region=us-east-1&endpoint=http%3A%2F%2Fseaweedfs%3A8333&path_style=true

services:
  setup:
    image: ${FIBE_IMAGE:?set FIBE_IMAGE in .env}
    working_dir: /
    entrypoint: [/sbin/tini, --, /usr/local/bin/setup-enterprise-postgres]
    command: [prepare]
    environment: *service-environment
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      s3-bootstrap:
        condition: service_completed_successfully
    volumes:
      - pg-setup:/data
      - installation:/installation
      - pg-socket:/var/run/postgresql:ro
    restart: 'no'
    read_only: true
    tmpfs: ['/tmp:size=256m,mode=1777']
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    healthcheck:
      disable: true

  api:
    image: ${FIBE_IMAGE:?set FIBE_IMAGE in .env}
    working_dir: /
    command:
      - serve
      - --require-migrated
      - --role
      - http
      - --listen
      - 0.0.0.0:8080
      - --public-origin
      - ${FIBE_PUBLIC_ORIGIN:?set FIBE_PUBLIC_ORIGIN in .env}
      - --frontend-dir
      - /usr/local/share/fibe/frontend
    environment: *service-environment
    depends_on: &serving-dependencies
      setup:
        condition: service_completed_successfully
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      seaweedfs:
        condition: service_healthy
    volumes: &serving-volumes
      - installation:/installation
      - pg-socket:/var/run/postgresql:ro
    ports:
      - ${FIBE_HTTP_BIND:-127.0.0.1}:${FIBE_HTTP_PORT:-8080}:8080
    restart: unless-stopped
    stop_grace_period: 45s
    read_only: true
    tmpfs: &serving-tmpfs
      - /data:size=512m,mode=0700,uid=10001,gid=10001
      - /tmp:size=256m,mode=1777
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    healthcheck:
      test: [CMD, curl, -fsS, -o, /dev/null, 'http://127.0.0.1:8080/health/ready']
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 60s

  worker:
    image: ${FIBE_IMAGE:?set FIBE_IMAGE in .env}
    working_dir: /
    command:
      - serve
      - --require-migrated
      - --role
      - worker
      - --public-origin
      - ${FIBE_PUBLIC_ORIGIN:?set FIBE_PUBLIC_ORIGIN in .env}
    environment: *service-environment
    depends_on: *serving-dependencies
    volumes: *serving-volumes
    restart: unless-stopped
    stop_grace_period: 45s
    read_only: true
    tmpfs: *serving-tmpfs
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    healthcheck:
      disable: true

  postgres:
    image: postgres:17-bookworm
    read_only: true
    cap_drop: [ALL]
    cap_add: [CHOWN, DAC_OVERRIDE, FOWNER, SETGID, SETUID]
    security_opt: [no-new-privileges:true]
    entrypoint: [/bin/sh, -eu, -c]
    command:
      - |
        unset PGHOST
        POSTGRES_PASSWORD="$$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')"
        export POSTGRES_PASSWORD
        if [ ! -s "$${PGDATA:?}/PG_VERSION" ]; then
          cat > /docker-entrypoint-initdb.d/10-fibe.sh <<'INIT'
        (
          docker_process_sql <<'SQL'
        \set ON_ERROR_STOP on
        \getenv app_password FIBE_APP_PASSWORD
        SET log_min_error_statement = 'panic';
        CREATE ROLE fibe LOGIN PASSWORD :'app_password';
        CREATE DATABASE fibe OWNER fibe;
        SQL
        )
        INIT
        fi
        exec docker-entrypoint.sh postgres -c listen_addresses='' -c unix_socket_directories=/var/run/postgresql
    environment:
      POSTGRES_INITDB_ARGS: --auth-local=scram-sha-256 --auth-host=scram-sha-256
      FIBE_APP_PASSWORD: ${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD in .env}
    volumes:
      - pg-data:/var/lib/postgresql/data
      - pg-socket:/var/run/postgresql
    tmpfs:
      - /docker-entrypoint-initdb.d:mode=0755
      - /tmp:mode=1777
    restart: unless-stopped
    stop_grace_period: 45s
    healthcheck:
      test: [CMD-SHELL, 'test "$$(cat /proc/1/comm)" = postgres && PGPASSWORD="$$FIBE_APP_PASSWORD" psql -h /var/run/postgresql -U fibe -d fibe -Atqc "SELECT 1"']
      interval: 5s
      timeout: 5s
      retries: 24

  redis:
    image: redis:7-alpine
    user: '10001:10001'
    read_only: true
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    entrypoint: [/bin/sh, -eu, -c]
    command:
      - |
        set +x
        umask 077
        digest=$$(printf '%s' "$$FIBE_REDIS_PASSWORD" | sha256sum)
        {
          printf '%s\n' 'user default off resetpass'
          printf 'user fibe on #%s ~fibe:* &fibe:* %s\n' "$${digest%% *}" \
            '+auth +ping +select +get +set +del +exists +unlink +scan +eval +evalsha +time +publish +subscribe +hget +hmget +hset +hincrby +incr +expire +expireat +pexpire +pttl +sadd +sismember +zadd +zrangebyscore +zremrangebyscore'
        } > /data/users.acl
        unset FIBE_REDIS_PASSWORD
        exec redis-server --bind 0.0.0.0 --aclfile /data/users.acl --save '' --appendonly no
    environment:
      FIBE_REDIS_PASSWORD: ${REDIS_PASSWORD:?set REDIS_PASSWORD in .env}
    tmpfs:
      - /data:mode=1777
    restart: unless-stopped
    healthcheck:
      test:
        - CMD-SHELL
        - |
          reply=$$(printf 'AUTH fibe %s\nPING\n' "$$FIBE_REDIS_PASSWORD" |
            redis-cli -h 127.0.0.1 --raw 2>/dev/null) &&
          test "$$reply" = "$$(printf 'OK\nPONG')"
      interval: 5s
      timeout: 5s
      retries: 24

  seaweedfs:
    image: chrislusf/seaweedfs:4.44
    user: '0:0'
    cap_drop: [ALL]
    cap_add: [DAC_READ_SEARCH, DAC_OVERRIDE]
    security_opt: [no-new-privileges:true]
    entrypoint: [/bin/sh, -eu, -c]
    command:
      - |
        umask 077
        printf '{"identities":[{"name":"fibe","credentials":[{"accessKey":"%s","secretKey":"%s"}],"actions":["Admin","Read","Write","List","Tagging"]}]}\n' \
          "$$FIBE_S3_ACCESS_KEY_ID" "$$FIBE_S3_SECRET_ACCESS_KEY" > /run/seaweedfs/s3.json
        unset FIBE_S3_ACCESS_KEY_ID FIBE_S3_SECRET_ACCESS_KEY
        exec weed server -dir=/data -ip=127.0.0.1 -ip.bind=127.0.0.1 -master.telemetry=false \
          -s3 -s3.ip.bind=0.0.0.0 -s3.port=8333 -s3.port.iceberg=0 -s3.port.lance=0 \
          -s3.autoCreateBucket=false -s3.config=/run/seaweedfs/s3.json
    environment:
      FIBE_S3_ACCESS_KEY_ID: ${S3_ACCESS_KEY_ID:?set S3_ACCESS_KEY_ID in .env}
      FIBE_S3_SECRET_ACCESS_KEY: ${S3_SECRET_ACCESS_KEY:?set S3_SECRET_ACCESS_KEY in .env}
    volumes:
      - s3-data:/data
    tmpfs:
      - /run/seaweedfs:mode=0700
    restart: unless-stopped
    healthcheck:
      test:
        - CMD-SHELL
        - |
          response=$$(wget -T 3 -S -O /dev/null http://127.0.0.1:8333/ 2>&1) || :
          printf '%s\n' "$$response" | grep -Eq 'HTTP/[0-9.]+ 403( |$$)'
      interval: 5s
      timeout: 5s
      retries: 24

  s3-bootstrap:
    image: curlimages/curl:8.12.1
    user: '10001:10001'
    read_only: true
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    entrypoint: [/bin/sh, -eu, -c]
    command:
      - |
        request() {
          printf 'user = "%s:%s"\n' "$$FIBE_S3_ACCESS_KEY_ID" "$$FIBE_S3_SECRET_ACCESS_KEY" |
            curl -q --config - --aws-sigv4 aws:amz:us-east-1:s3 \
              --noproxy '*' --silent --max-time 15 --output /dev/null --write-out '%{http_code}' \
              "$$@" http://seaweedfs:8333/fibe
        }
        for attempt in 1 2 3 4 5 6; do
          status=$$(request --head) || status=
          case $$status in
            200) exit 0 ;;
            404) request --request PUT --data-binary '' >/dev/null || : ;;
          esac
          sleep 2
        done
        if [ "$$(request --head)" != 200 ]; then
          echo 'Bundled S3 bucket bootstrap failed.' >&2
          exit 1
        fi
    environment:
      FIBE_S3_ACCESS_KEY_ID: ${S3_ACCESS_KEY_ID:?set S3_ACCESS_KEY_ID in .env}
      FIBE_S3_SECRET_ACCESS_KEY: ${S3_SECRET_ACCESS_KEY:?set S3_SECRET_ACCESS_KEY in .env}
    depends_on:
      seaweedfs:
        condition: service_healthy
    restart: 'no'

volumes:
  pg-data: {}
  pg-socket: {}
  pg-setup: {}
  installation: {}
  s3-data: {}
```

## 3. Start Enterprise, create the administrator, and activate the license

Start the stack and wait until `setup` exits `0` and `api` reports `healthy`:

```sh
docker compose up -d
docker compose ps -a setup api worker
curl -fsS "http://127.0.0.1:${FIBE_HTTP_PORT:-8080}/health/ready"
```

Generate the first-administrator setup token via a one-off container on the initialized `setup` volume:

```sh
docker compose run --rm --no-deps -T -e RUST_LOG=off \
  --entrypoint /usr/local/bin/fibe-enterprise setup --data-dir /data setup token
```

1. Open `<FIBE_PUBLIC_ORIGIN>/setup`, paste the token, and create the first administrator account.
2. Open **Admin → Installation → License** (`/admin/installation/license`), paste the Enterprise license key, and select **Activate**. Activation requires recent authentication. Wait for the page to show a verified license.
3. Open **Settings → Storage** and click **Test connection** to verify S3 storage readiness.

Setup and the administrator's Personal workspace are available before activation. A verified license enables new Teams within the [licensed capacity](/concepts/teams/#enterprise-license-capacity), Playguard background work within its allowed capacity window, and eligible automatic updates. After activation, the License page shows the last [daily usage report](/enterprise/#daily-usage-reports).

Preserve `/installation/identity` with the database when moving or restoring the stack. The identity keeps the same installation fingerprint and Keygen machine registration. See [Enterprise activation](/enterprise/#activate-the-enterprise-license) and [Playguard recovery](/operate/automatic-recovery/#enterprise-playguard-pauses).

## 4. Production options

### HTTPS and scaling replicas

Put a TLS-terminating reverse proxy (Traefik, Caddy, or Nginx) in front of `api` and set `FIBE_PUBLIC_ORIGIN=https://fibe.example.com`. When scaling `api` beyond one replica, remove `ports:` from `api` and route from the proxy directly to the `api` service on port `8080`; `worker` replicas scale independently with no port publishing.

### Use external PostgreSQL, Redis, or S3 (AWS RDS, ElastiCache, AWS S3)

Any bundled backing service can be replaced independently before first enrollment by pointing `FIBE_POSTGRES_URL`, `FIBE_REDIS_URL`, or `FIBE_S3_URL` (or their `*_FILE` variants for secret files mounted read-only inside `/run/fibe`) at external endpoints and removing the corresponding bundled service from `compose.yaml`:

| Service | Example URL | Optional separate inputs |
| --- | --- | --- |
| **PostgreSQL / AWS RDS** | `postgresql://fibe@writer.example:5432/fibe?sslmode=verify-full` | `FIBE_POSTGRES_PASSWORD` / `_FILE`, `FIBE_POSTGRES_CA_FILE` |
| **Redis / ElastiCache** | `rediss://cache.example:6379/0` | `FIBE_REDIS_USERNAME` / `_FILE`, `FIBE_REDIS_PASSWORD` / `_FILE`, `FIBE_REDIS_CA_FILE` |
| **AWS S3 / S3-compatible** | `s3://customer-fibe/prefix?region=eu-west-1` | `FIBE_S3_ACCESS_KEY_ID` / `_FILE`, `FIBE_S3_SECRET_ACCESS_KEY` / `_FILE`, `FIBE_S3_CA_FILE` |

TCP PostgreSQL connections strictly require `sslmode=verify-full`. Choose backing service endpoints before first enrollment and keep the database target, S3 bucket, and prefix stable across releases.

### Safe upgrades

Pending PostgreSQL schema migrations require exclusive database access. Before updating `FIBE_IMAGE`:

```sh
# 1. Stop API and worker replicas while keeping PostgreSQL running for backup
docker compose stop api worker

# 2. Export PostgreSQL, back up S3/SeaweedFS, and retain the installation volume and .env
# 3. Update FIBE_IMAGE in .env to the new release tag, then bring the stack up
docker compose up -d
docker compose ps -a setup api worker
```

See [Data Backup](/advanced/backup/#back-up-an-enterprise-installation) for full Enterprise backup and restore procedures.

## Next steps

- [Launch a first Playground and Agent](/getting-started/first-playground-and-agent/): connect a Host and launch a first Compose workload.
- [Enterprise guide](/enterprise/): set up Teams, the Library, Bazaar, scheduled and Git-triggered Tasks, ENV packs, Secret Vault, and Audit Logs.
