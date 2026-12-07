---
name: decide-exposure-strategy
description: Use to decide how a service should be reachable - external public HTTPS via subdomain, internal Basic-Auth-protected HTTPS, sharing a subdomain via path rule, root subdomain, or not exposed at all.
---

# Decide: exposure strategy

This decision selects `fibe.gg/port`, optional `fibe.gg/visibility`, and optional `fibe.gg/subdomain` and `fibe.gg/path_rule`.

## Step 1: Should this service be reachable over HTTP?

| Service kind | Reachable? |
| --- | --- |
| Public web app | Yes: `fibe.gg/port: PORT` and `fibe.gg/visibility: external` |
| Internal admin, metrics, or status UI | Yes: `fibe.gg/port: PORT` and `fibe.gg/visibility: internal` |
| Background worker (Sidekiq, RQ, Celery) | No: omit `fibe.gg/port` |
| Database, cache, or message queue | No: omit `fibe.gg/port` (containers communicate on the Compose network) |
| Auxiliary setup or migration service | No: omit `fibe.gg/port` |
| Internal WebSocket/RPC service called only by another container | No: omit `fibe.gg/port` |

Services communicate over the Compose `default` network using service names as DNS (`db`, `redis`, `ws`). Never expose databases or internal dependencies just so the web container can reach them.

## Step 2: Pick external vs internal visibility

- **`fibe.gg/visibility: external`** (default when `fibe.gg/port` is set): public HTTPS route via Traefik at `https://<subdomain>.<host-root-domain>` with no Fibe Basic Auth layer. Use for user-facing apps.
- **`fibe.gg/visibility: internal`**: same HTTPS routing, protected by HTTP Basic Auth using the Playground's internal access credentials (shown on the Playground page). Use for admin consoles (Sidekiq Dashboard, Grafana, pgAdmin) that need browser access without public exposure.

To keep a service private to the Compose network, omit `fibe.gg/port` entirely.

## Step 3: Pick the subdomain

The subdomain is the leftmost label of the public hostname. By default it matches the Compose service name; override it with `fibe.gg/subdomain`.

| `fibe.gg/subdomain` value | Resulting host |
| --- | --- |
| omitted | `<service-name>.<host-root-domain>` |
| `api` | `api.<host-root-domain>` |
| `@` | `<host-root-domain>` (Host root domain) |
| `demo` + `x-fibe.gg.variables.SUBDOMAIN.path` | Configured at launch via Spec form |

Subdomain pattern: `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$` (lowercase alphanumeric and hyphens; cannot start or end with a hyphen).

To let the launch form pick the subdomain without triggering a `whole_node_inline_var` warning, keep a concrete placeholder such as `fibe.gg/subdomain: demo` and bind `x-fibe.gg.variables.SUBDOMAIN.path: services.<name>.labels.fibe.gg/subdomain`.

Use `@` when a service should answer at the Host's root domain. Only one service per Host can claim `@` for a given path; conflicts surface at launch.

## Step 4: Share a subdomain with `fibe.gg/path_rule`

When two services share one hostname on different paths (for example, a Rails web app and a WebSocket service serving `/cable` and `/health`), set the same subdomain on both and add `fibe.gg/path_rule` on the path-scoped service:

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      # no path_rule → catch-all
  ws:
    labels:
      fibe.gg/port: 8081
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/path_rule: Path(`/cable`) || Path(`/health`)

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      default: "demo"
      paths:
        - services.web.labels.fibe.gg/subdomain
        - services.ws.labels.fibe.gg/subdomain
```

Both services must share the same subdomain value. Use one `SUBDOMAIN` variable with `paths:` to update both labels cleanly; avoid `${VAR:-default}` inside `fibe.gg/*` labels and avoid whole-node inline `$$var__SUBDOMAIN`.

Allowed path-rule matchers: `Path`, `PathPrefix`, `PathRegexp`. Forbidden matchers (owned by Fibe): `Host`, `HostRegexp`, `HostSNI`, `HostSNIRegexp`, `Headers`, `HeadersRegexp`, `Method`, `Query`, `ClientIP`.

See [recipe-add-path-rule](recipe-add-path-rule.md).

## Step 5: Pick the container port

`fibe.gg/port` is the **container** port the process listens on (`1..65535`), not a host port. Omitting `fibe.gg/visibility` defaults to `external`.

```yaml
fibe.gg/port: 80      # nginx static
fibe.gg/visibility: external
fibe.gg/port: 3000    # rails / node
fibe.gg/visibility: external
fibe.gg/port: 5173    # vite dev
fibe.gg/visibility: external
fibe.gg/port: 8000    # python
fibe.gg/visibility: external
fibe.gg/port: 9000    # admin console
fibe.gg/visibility: internal
fibe.gg/port: "8080"  # placeholder updated via x-fibe.gg.variables.PORT.path
fibe.gg/visibility: external
```

## Step 6: Bind `0.0.0.0` inside the container

Exposed services must listen on `0.0.0.0`, not `127.0.0.1` or `localhost`, so Traefik can reach them over the Compose network:

| Stack | Correct bind |
| --- | --- |
| Rails | `bundle exec puma -b tcp://0.0.0.0:3000` |
| Node/Express | `app.listen(PORT, '0.0.0.0')` |
| Next.js | `next dev -H 0.0.0.0` |
| Vite | `vite --host 0.0.0.0` |
| Django dev server | `python manage.py runserver 0.0.0.0:8000` |
| FastAPI / uvicorn | `uvicorn app:main --host 0.0.0.0` |
| Flask dev | `flask run --host 0.0.0.0` |

For Vite 6+, add the Playground hostname to [`server.allowedHosts`](playbook-nodejs-dev.md#vite-6-allowed-hosts).

## Step 7: Do not route HTTP with Compose `ports:`

Compose `ports:` publishes raw host ports. Fibe strips `ports:` by default (emitting a warning) so local-dev bindings do not break multi-Playground deploys, and `ports:` never creates a Traefik HTTPS route. When preserved explicitly via `x-fibe.gg.metadata.preserve_ports: true`, raw host bindings:

- Bypass Traefik and receive no automatic TLS.
- Receive no Host root-domain URL.
- Are rejected on any service with `fibe.gg/zerodowntime: "true"`.

Always use `fibe.gg/port` for HTTP routing. See [recipe-ports-to-expose](recipe-ports-to-expose.md).

## Decision tree summary

```
Should the service be reachable over HTTP?
├─ No  → omit fibe.gg/port
└─ Yes
   ├─ Public user-facing → fibe.gg/port: PORT + fibe.gg/visibility: external
   │  ├─ Default service-name subdomain?       → no extra labels
   │  ├─ Custom subdomain?                     → fibe.gg/subdomain: <name>
   │  ├─ Host root domain?                     → fibe.gg/subdomain: "@"
   │  └─ Sharing subdomain with another service? → same subdomain + fibe.gg/path_rule
   └─ Internal / admin only → fibe.gg/port: PORT + fibe.gg/visibility: internal
      (Basic Auth with Playground internal credentials applied automatically)
```

## Related skills

[recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-add-subdomain](recipe-add-subdomain.md), [recipe-add-path-rule](recipe-add-path-rule.md), [decide-zero-downtime](decide-zero-downtime.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [reference-fibe-labels](reference-fibe-labels.md).
