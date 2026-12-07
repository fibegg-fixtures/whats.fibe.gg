---
name: recipe-source-mount
description: "Use to set up live source mounting via `working_dir` (or `fibe.gg/source_mount`) with `fibe.gg/repo_url` and `fibe.gg/production: false`, including framework watch commands and dependency volume layering."
---

# Recipe: source mounting for live development

In development mode (`fibe.gg/production: "false"` or unset), Fibe bind-mounts the cloned Repository into the container so file edits appear immediately without rebuilding the image. Pair it with a framework dev server or watcher so changes reload automatically.

## Required fields and labels

| Field | Value |
|---|---|
| `fibe.gg/repo_url` | GitHub HTTPS or configured Gitea Repository URL (marks the service as dynamic) |
| `working_dir` or `fibe.gg/source_mount` | Absolute container path where Fibe mounts the checkout (for example `/app`) |
| `fibe.gg/production` | `"false"` (source-mounted development mode) |
| `fibe.gg/start_command` | Long-running dev/watch command rather than a one-off build |

`working_dir` alone on a service without `fibe.gg/repo_url` behaves as ordinary Docker Compose. When `fibe.gg/repo_url` is set, Fibe chooses the container mount target in this order:

1. `fibe.gg/source_mount` (requires `fibe.gg/repo_url`)
2. `working_dir`
3. `/app` (default fallback when neither is set)

Setting `fibe.gg/source_mount` lets you mount the Repository at a different path than `working_dir` when needed (for example a monorepo mounted at `/workspace` while `working_dir` is `/workspace/apps/web`).

## Defaults

- Always set an explicit absolute `working_dir` (or `fibe.gg/source_mount`) so the checkout does not silently mount over `/app` if your image puts files there.
- When `fibe.gg/production` is unset, Fibe treats a source-backed service as development mode. Set `"false"` explicitly for clarity, or `"true"` to build and run the production image with no automatic source bind mount.

## Checkout and mount semantics

Fibe groups checkouts by normalized Repository and exact branch. Services in the same Playground using the same Repository and branch share a checkout; different branches get separate checkouts. Fibe chooses the checkout directory on the Host and exposes it via `FIBE_SERVICES_<SERVICE_TOKEN>_PATH` when another Compose field needs the checkout path (see [Fibe-managed environment variables](reference-fibe-managed-env.md)).

For each non-production dynamic service, Fibe replaces any existing Compose mount whose normalized container target matches the resolved source target (`fibe.gg/source_mount`, `working_dir`, or `/app`) with a read-write bind mount of the checkout. Short syntax, long syntax, anonymous volumes, and interpolated sources at that exact path are replaced, while mounts at parent, child (such as `/app/node_modules`), or unrelated paths stay untouched.

## App-side requirements

For live development to work smoothly, the application should:

1. **Bind to `0.0.0.0`** instead of `localhost`.
2. **Run a watcher or dev server** (Vite, webpack-dev-server, nodemon, Rails `bin/dev`, `flask --debug run`, `uvicorn --reload`).
3. **Listen on `fibe.gg/port`.**
4. **Allow the Playground hostname** when the framework checks HTTP `Host` headers.
5. **Enable polling if needed** when filesystem events do not cross bind mounts (for example `CHOKIDAR_USEPOLLING=true` for Node watchers).
6. **Keep dependency directories out of Git** (`node_modules`, `__pycache__`, `tmp`, build outputs) and mount them in named volumes instead.

## Layering named volumes for dependencies

For Node.js, keep `node_modules/` in `.gitignore` and layer a named volume at `/app/node_modules` on top of the `/app` source mount:

```yaml
services:
  web:
    image: node:24
    working_dir: /app
    volumes:
      - web_node_modules:/app/node_modules
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/start_command: sh -c "npm install && npm run dev -- --host 0.0.0.0"
      fibe.gg/port: 5173
      fibe.gg/visibility: external
      fibe.gg/production: "false"

volumes:
  web_node_modules:
```

Because `/app/node_modules` is a child path of `/app`, Fibe preserves the named volume while mounting the Repository checkout at `/app`.

For Python:

```yaml
services:
  web:
    image: python:3.12
    working_dir: /app
    volumes:
      - pip_cache:/root/.cache/pip
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/start_command: sh -c "pip install -r requirements.txt && uvicorn app:main --host 0.0.0.0 --reload"
      fibe.gg/port: 8000
      fibe.gg/visibility: external
      fibe.gg/production: "false"

volumes:
  pip_cache:
```

For Ruby/Rails, install gems in the image or a dedicated volume rather than committing vendor directories into the checkout.

## Framework cheatsheet

| Framework | `fibe.gg/start_command` |
|---|---|
| Rails dev (`bin/dev`) | `bin/dev` (typically runs Vite + Puma via `Procfile.dev`) |
| Rails dev (Puma only) | `bundle exec puma -b tcp://0.0.0.0:3000` |
| Node Express dev | `npm run dev` (with nodemon) |
| Next.js dev | `npm run dev -- -H 0.0.0.0` |
| Vite SPA | `npm run dev -- --host 0.0.0.0` |
| Django dev | `python manage.py runserver 0.0.0.0:8000` |
| FastAPI (uvicorn) | `uvicorn app:main --host 0.0.0.0 --reload` |
| Flask dev | `flask run --host 0.0.0.0 --debug` |
| Go (air) | `air -c .air.toml` |
| PHP / Laravel | `php artisan serve --host=0.0.0.0 --port=8000` |

## Vite 6+ allowed hosts

Add the Playground hostname to Vite's `server.allowedHosts`. See the [Vite configuration example](playbook-nodejs-dev.md#vite-6-allowed-hosts).

## Production mode (no automatic source mount)

Switch to a built image for production or zero-downtime rollouts:

```yaml
services:
  web:
    build: .
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/production: "true"       # built image; no automatic source mount
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/zerodowntime: "true"
      # ... optional healthcheck labels ...
```

In production mode, Fibe does not inject a source bind mount. Any user-authored Compose volume is preserved as written—including a volume at `working_dir`, which would mask files baked into the image.

## Toggling development and production via a variable

Declare `build: .` (with a Dockerfile in the Repository) when a template should support switching between source-mounted dev mode and a built production image:

```yaml
services:
  web:
    build: .
    working_dir: /app
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/start_command: npm run dev -- --host 0.0.0.0
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/production: "false"

x-fibe.gg:
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      path: services.web.labels.fibe.gg/repo_url
    START_COMMAND:
      name: "Start command"
      default: "npm run dev -- --host 0.0.0.0"
      path: services.web.labels.fibe.gg/start_command
    PRODUCTION:
      name: "Production mode (built image)"
      default: "false"
      path: services.web.labels.fibe.gg/production
```

## Pitfalls

- **Omitting both `working_dir` and `fibe.gg/source_mount`**: Fibe falls back to `/app`, which can hide files already installed at `/app` in the base image. Set an explicit target path.
- **Setting `fibe.gg/source_mount` without `fibe.gg/repo_url`**: fails validation (`has source_mount but no repo_url`).
- **Committing `node_modules` to Git**: slows clones and conflicts with the mounted volume. Keep `node_modules/` in `.gitignore`.
- **Using a one-off build in `fibe.gg/start_command`**: commands like `npm run build` exit immediately. Use the long-running dev server command instead.
- **Combining source mounts with `fibe.gg/zerodowntime: "true"`**: zero-downtime rollouts are designed for built production images, not live source mounts.
- **Compiled languages without hot reload**: for slow compile cycles (Rust, Java), use production mode or run automated builds in an Enterprise job-mode Task template.

## Related skills

[recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-build-args-and-target](recipe-build-args-and-target.md), [decide-static-vs-dynamic](decide-static-vs-dynamic.md), [playbook-nodejs-dev](playbook-nodejs-dev.md), [playbook-rails-app](playbook-rails-app.md), [reference-fibe-labels](reference-fibe-labels.md).
