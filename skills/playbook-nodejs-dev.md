---
name: playbook-nodejs-dev
description: "Use to convert a Node.js dev-mode docker-compose (live source mount and hot reload via Vite, Next.js, or nodemon) into a Fibe template using `working_dir` and `fibe.gg/production: false`."
---

# Playbook: Node.js dev mode with hot reload

Use this pattern to iterate on a Node.js application live, with the Repository cloned and mounted into the container and the dev server reloading on file changes.

## Input (typical Node dev Compose file)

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
      fibe.gg/env_file: .env.example
      fibe.gg/start_command: sh -c "npm install && npm run dev -- --host 0.0.0.0"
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
| `image: node:22` (no `build:`) | The stock image provides the Node runtime; no Dockerfile is required for source-mounted dev mode |
| `volumes: app_node_modules:/app/node_modules` | Named volume layered over `/app/node_modules` keeps dependencies separate from the Git checkout |
| `working_dir: /app` | Sets the working directory and default target for the Repository source mount |
| `fibe.gg/start_command` | Installs dependencies into the named volume and runs the dev server bound to `0.0.0.0` |
| `fibe.gg/production: "false"` | Enables source-mounted development mode instead of building a production image |
| `fibe.gg/port: 5173` + `fibe.gg/visibility: external` | Vite's default port; change for Next.js (`3000`), Express (`8080`), or another framework |

## Keep `node_modules` out of Git

List `node_modules/` in the Repository's `.gitignore`. If `node_modules/` is committed, the checkout conflicts with the named volume and can introduce platform-mismatched binary modules.

Two clean setups work well:

- **Image-only dev service (`image: node:22`)**: ignore `node_modules/` in Git, mount `app_node_modules:/app/node_modules`, and run `npm install` (or `npm ci`) before the dev server in `fibe.gg/start_command`.
- **Dockerfile-backed service (`build: .`)**: ignore `node_modules/` in Git, run `npm ci` in a Dockerfile layer so the initial image starts populated, and keep `app_node_modules:/app/node_modules` across restarts.

## Vite 6+ allowed hosts

Vite checks the HTTP `Host` header forwarded by Traefik. Add the Playground hostname or custom domain to `server.allowedHosts` in `vite.config.js`:

```js
export default {
  server: {
    host: '0.0.0.0',
    allowedHosts: ['dev.example.com'],
  },
};
```

Provide the hostname without a scheme or port. See [Vite's allowed host settings](https://vite.dev/config/server-options#server-allowedhosts).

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

### Polling for filesystem events

If a container environment does not propagate inotify events across bind mounts, enable polling for chokidar-based watchers (Vite, nodemon):

```yaml
services:
  app:
    environment:
      NODE_ENV: development
      CHOKIDAR_USEPOLLING: "true"
```

## Switching between dev and production in one template

To let a Spec switch between dev mode and a built production image, declare `build: .` (with a Dockerfile in the Repository) and expose `PRODUCTION`, `PORT`, and `START_COMMAND` as path-bound variables:

```yaml
services:
  app:
    build: .
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/dockerfile: Dockerfile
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

## Adding a database

For a Node app with Postgres:

```yaml
services:
  app:
    # ... app configuration as above ...
    environment:
      NODE_ENV: development
      DATABASE_URL: postgres://app:$$var__DB_PASS@db:5432/app
    depends_on:
      db:
        condition: service_healthy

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
      path: services.db.environment.POSTGRES_PASSWORD
    # ... other variables ...
```

## Pitfalls

- **`node_modules` committed to the Repository**: the checkout collides with the mounted volume and can leave stale dependencies behind. Keep `node_modules/` in `.gitignore`.
- **Binding only to `localhost`**: the container appears healthy, but Traefik requests hang or return 502. Pass `--host 0.0.0.0` (or `-H 0.0.0.0` for Next.js).
- **Vite returning 403 for an unconfigured hostname**: add the Playground hostname to `server.allowedHosts`.
- **Adding a Dockerfile when none is needed**: an image-based dev service (`image:` without `build:`) does not need a Dockerfile. A Dockerfile is only needed when the service declares `build:` for image builds.
- **Mixing production mode with an automatic source mount**: production services keep user-authored volumes, but Fibe does not add an automatic source bind mount. Use either development mode or production mode.
- **Setting `fibe.gg/start_command: npm start` when `start` runs a one-off build**: the container exits immediately. Point `fibe.gg/start_command` at the long-running dev server command.

## Related skills

[recipe-source-mount](recipe-source-mount.md), [recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-named-volumes](recipe-named-volumes.md), [convert-compose-to-fibe](convert-compose-to-fibe.md).
