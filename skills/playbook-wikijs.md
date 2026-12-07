---
name: playbook-wikijs
description: Use to convert a Wiki.js docker-compose.yml (Node app + Postgres) into a Fibe template, with labels, variables, healthchecks, and metadata explained end to end.
---

# Playbook: Wiki.js

[Wiki.js](https://js.wiki/) is a Node-based wiki platform. Its standard Compose file has two services: `db` (Postgres) and `wiki` (Wiki.js). This playbook walks through converting it into a Fibe template.

## Input (typical Wiki.js `docker-compose.yml`)

```yaml
version: "3"
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: wiki
      POSTGRES_PASSWORD: wikijsrocks
      POSTGRES_USER: wikijs
    logging:
      driver: "none"
    restart: unless-stopped
    volumes:
      - db-data:/var/lib/postgresql/data

  wiki:
    image: ghcr.io/requarks/wiki:2
    depends_on:
      - db
    environment:
      DB_TYPE: postgres
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: wikijs
      DB_PASS: wikijsrocks
      DB_NAME: wiki
    restart: unless-stopped
    ports:
      - "8080:3000"

volumes:
  db-data:
```

## Conversion steps

1. **Expose `wiki` through Traefik**: replace `ports: ["8080:3000"]` with `fibe.gg/port: 3000` and `fibe.gg/visibility: external` (using the container port, not the host port).
2. **Keep `db` internal**: omit `ports:` and `fibe.gg/port`; `wiki` reaches Postgres over Compose DNS at `db:5432`.
3. **Replace the hardcoded `wikijsrocks` password**: use a `random: true` variable bound to both `db` and `wiki`.
4. **Keep fixed constants hardcoded**: values like `DB_TYPE: postgres` and `DB_NAME: wiki` do not need variables.
5. **Add `x-fibe.gg.metadata`**: set `description` and `category`.
6. **Add `x-fibe.gg.variables`**: expose `SUBDOMAIN` and generate `DB_PASSWORD`.
7. **Keep both services static**: neither service uses `build:` or `fibe.gg/repo_url`.

## Output (Fibe template)

```yaml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: wiki
      POSTGRES_USER: wikijs
      POSTGRES_PASSWORD: placeholder        # overwritten by path binding
    logging:
      driver: "none"
    restart: unless-stopped
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U wikijs -d wiki"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s

  wiki:
    image: ghcr.io/requarks/wiki:2
    depends_on:
      db:
        condition: service_healthy
    environment:
      DB_TYPE: postgres
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: wikijs
      DB_NAME: wiki
      DB_PASS: placeholder                  # overwritten by path binding
    restart: unless-stopped
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: wiki

volumes:
  db_data:

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "wiki"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.wiki.labels.fibe.gg/subdomain
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      secret: true
      sensitive: true
      paths:
        - services.db.environment.POSTGRES_PASSWORD
        - services.wiki.environment.DB_PASS
  metadata:
    description: "Wiki.js collaborative documentation server with Postgres"
    category: "Productivity"
```

## What changed

| Before | After | Why |
|---|---|---|
| `ports: ["8080:3000"]` on `wiki` | `fibe.gg/port: 3000` + `fibe.gg/visibility: external` | Routes HTTPS through Traefik on a subdomain instead of binding a host port |
| `POSTGRES_PASSWORD: wikijsrocks` | `POSTGRES_PASSWORD: placeholder` + `paths:` binding | Generates a unique password and stores it encrypted with the Spec |
| `DB_PASS: wikijsrocks` | `DB_PASS: placeholder` + `paths:` binding | Shares the same generated password with `wiki` |
| `depends_on: - db` | `depends_on: { db: { condition: service_healthy } }` + `healthcheck:` | Waits until Postgres accepts connections before starting `wiki` |
| `volumes: - db-data:...` | `db_data` | Underscore naming is conventional and avoids identifier friction |
| No metadata | `x-fibe.gg.metadata.{description,category}` | Populates Spec forms and template catalog entries |
| No subdomain | `fibe.gg/subdomain: wiki` + `SUBDOMAIN.path` | Lets the launcher pick a subdomain while keeping a valid default |

## Optional additions

### Enable zero-downtime for `wiki`

Wiki.js supports multiple replicas. Opt in to zero-downtime rollouts using its `/healthz` endpoint:

```yaml
services:
  wiki:
    deploy:
      replicas: 2
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: wiki
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /healthz
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "5"
      fibe.gg/healthcheck_start_period: 60s
```

### Variable-driven image tag

```yaml
services:
  wiki:
    image: ghcr.io/requarks/wiki:$$var__WIKI_VERSION

x-fibe.gg:
  variables:
    WIKI_VERSION:
      name: "Wiki.js version"
      default: "2"
      validation: "/^[A-Za-z0-9_.-]+$/"
```

### S3-compatible object storage for uploads

```yaml
services:
  wiki:
    environment:
      UPLOADS_STORAGE: s3
      S3_ENDPOINT: https://s3.example.com
      S3_ACCESS_KEY_ID: key-id
      S3_SECRET_ACCESS_KEY: placeholder
      S3_BUCKET: wiki-uploads

x-fibe.gg:
  variables:
    S3_ENDPOINT:
      name: "S3 endpoint URL"
      required: false
      path: services.wiki.environment.S3_ENDPOINT
    S3_KEY:
      name: "S3 access key"
      secret: true
      path: services.wiki.environment.S3_ACCESS_KEY_ID
    S3_SECRET:
      name: "S3 secret"
      secret: true
      sensitive: true
      path: services.wiki.environment.S3_SECRET_ACCESS_KEY
    S3_BUCKET:
      name: "S3 bucket"
      default: "wiki-uploads"
      path: services.wiki.environment.S3_BUCKET
```

## Validate and launch

Check the template against Fibe's Compose validator before launching:

```text
fibe_schema(
  resource: "compose",
  operation: "validate",
  payload: {
    "compose_yaml": "<the template above>"
  }
)
```

Once validation succeeds with no errors, deploy the Spec with `fibe_launch`.

## Related skills

[playbook-postgres-app](playbook-postgres-app.md), [recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [recipe-add-subdomain](recipe-add-subdomain.md), [recipe-named-volumes](recipe-named-volumes.md), [recipe-depends-on](recipe-depends-on.md), [recipe-add-metadata](recipe-add-metadata.md), [convert-compose-to-fibe](convert-compose-to-fibe.md).
