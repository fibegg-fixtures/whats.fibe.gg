---
name: playbook-nodejs-dev
description: "Use to convert a Node.js dev-mode docker-compose (live source mount + hot reload via Vite, Next.js, nodemon) into a Fibe template using `working_dir` and `fibe.gg/production: false`."
---

# Playbook: Node.js dev mode with hot reload

For developers who want to iterate on a Node app live, with the source tree mounted from the repo and the dev server reloading on save.

## Input (typical Node dev compose)

```yaml
version: "3"
services:
  app:
    image: node:22
    working_dir: /app
    volumes:
      - .:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    command: npm run dev -- --host 0.0.0.0
    environment:
      NODE_ENV: development
```

## Output (Fibe template)

```yaml
services:
  app:
    image: node:22
    working_dir: /app
    volumes:
      - app_node_modules:/app/node_modules
    environment:
      NODE_ENV: development
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/env_file: .env.example
      fibe.gg/start_command: npm run dev -- --host 0.0.0.0
      fibe.gg/port: 5173
      fibe.gg/visibility: external
      fibe.gg/production: "false"
      fibe.gg/subdomain: dev

volumes:
  app_node_modules:

x-fibe.gg:
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      default: "https://github.com/owner/repo"
      path: services.app.labels.fibe.gg/repo_url
    BRANCH:
      name: "Branch"
      required: true
      default: "main"
      path: services.app.labels.fibe.gg/branch
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "dev"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.app.labels.fibe.gg/subdomain
  metadata:
    description: "Node.js dev mode with live source mount and hot reload"
    category: "Development"
    source_defaults: true
```

## Key choices explained

| Decision | Reason |
|---|---|
| `image: node:22` (not built) | Source-mounted dev: image just provides the runtime |
| `volumes: app_node_modules:/app/node_modules` | Named volume layered on top of the source mount so `node_modules/` doesn't leak into the repo |
| `working_dir: /app` | Bind-mount cloned repo into `/app` |
| `fibe.gg/start_command: npm run dev -- --host 0.0.0.0` | Dev server with watcher; binds 0.0.0.0 |
| `fibe.gg/production: "false"` | Source-mounted mode (no built image) |
| `fibe.gg/port: 5173` + `fibe.gg/visibility: external` | Vite's default; change for Next.js (3000), Express (8080), etc. |

## Critical: `node_modules` not in repo

The repo's `.gitignore` MUST list `node_modules/`. Otherwise the cloned source tree ships its own (probably wrong) `node_modules`, which conflicts with the named volume.

The recommended pattern is:

1. `.gitignore` ignores `node_modules/`.
2. Dockerfile runs `npm ci` in a layer (so initial container has them).
3. Named volume `app_node_modules:/app/node_modules` keeps them across restarts.

## Vite-specific (essential for Vite 6+)

Vite checks the hostname forwarded to the development server. Set
`server.allowedHosts` to the Playground hostname or custom domain
in use. For example, in `vite.config.js`:

```js
export default {
  server: {
    host: '0.0.0.0',
    allowedHosts: ['dev.example.com'],
  },
};
```

Use the hostname without a scheme or port. See [Vite's allowed host settings](https://vite.dev/config/server-options#server-allowedhosts).

## Framework variants

### Next.js dev

```yaml
labels:
  fibe.gg/start_command: npm run dev -- -H 0.0.0.0
  fibe.gg/port: 3000
  fibe.gg/visibility: external
```

### Express + nodemon

```yaml
labels:
  fibe.gg/start_command: npx nodemon --inspect=0.0.0.0:9229 -- app.js
  fibe.gg/port: 3000
  fibe.gg/visibility: external
```

### Polling for filesystem events (rare)

Some Docker setups don't propagate inotify across bind mounts; the watcher misses changes. Enable polling:

```yaml
services:
  app:
    environment:
      NODE_ENV: development
      CHOKIDAR_USEPOLLING: "true"       # for Vite, nodemon (chokidar-based)
```

## Production variant in same template

```yaml
services:
  app:
    image: node:22
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/start_command: npm run dev -- --host 0.0.0.0
      fibe.gg/port: "5173"
      fibe.gg/visibility: external
      fibe.gg/production: "false"

x-fibe.gg:
  variables:
    PRODUCTION:
      name: "Production mode (built image)"
      default: "false"
      path: services.app.labels.fibe.gg/production
    PORT:
      name: "Container port"
      default: "5173"
      validation: "/^[0-9]+$/"
      path: services.app.labels.fibe.gg/port
    START_COMMAND:
      name: "Start command"
      default: "npm run dev -- --host 0.0.0.0"
      path: services.app.labels.fibe.gg/start_command
```

Launcher picks dev vs production.

## Adding a database

For a Node app + Postgres:

```yaml
services:
  app:
    # ... as above ...
    environment:
      NODE_ENV: development
      DATABASE_URL: postgres://app:$$var__DB_PASS@db:5432/app

  db:
    image: postgres:17
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: app
      POSTGRES_PASSWORD: placeholder
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s

volumes:
  app_node_modules:
  db_data:

x-fibe.gg:
  variables:
    DB_PASS:
      name: "Database password"
      required: true
      random: true
      secret: true
      sensitive: true
      paths:
        - services.db.environment.POSTGRES_PASSWORD
    # ... other variables ...
```

## Pitfalls

- **`node_modules` committed to repo**: clone pulls them; volume layers underneath; old versions stick around. Always `.gitignore`.
- **No `0.0.0.0` bind**: container appears running, requests hang. Always add `--host 0.0.0.0` to dev command.
- **Vite returns 403 for an unknown Host**. Add the exact Playground hostname to `server.allowedHosts`.
- **Dockerfile not needed for image-based dev services**: a dev service that declares `image:` and has no `build:` section needs no Dockerfile: the image provides the runtime and the source is cloned and mounted. A Dockerfile is only needed if the service has a `build:` section (production build workflow).
- **Production mode with a development source bind**: production services preserve user-authored volumes but do not receive Core's generated `working_dir` bind. Use one mode or the other.
- **`fibe.gg/start_command: npm start`** when `start` is a build, not a dev server: container exits. Use `npm run dev` or the project's actual watcher.

## Related skills

[recipe-source-mount](recipe-source-mount.md), [recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-named-volumes](recipe-named-volumes.md), [convert-compose-to-fibe](convert-compose-to-fibe.md). Platform skill `fibe-live-reload` for runtime debugging.
