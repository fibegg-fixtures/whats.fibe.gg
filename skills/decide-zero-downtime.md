---
name: decide-zero-downtime
description: Use to decide whether to enable `fibe.gg/zerodowntime` on a service - the prerequisites, what to remove, optional healthcheck tuning labels, and when NOT to enable it.
---

# Decide: zero-downtime rollouts

`fibe.gg/zerodowntime: "true"` switches a service to rolling updates: Fibe starts new replicas, waits for them to pass an HTTP readiness check, shifts traffic, and stops old replicas.

## When to enable

Enable only when all of these hold:

1. The service is exposed via `fibe.gg/port`.
2. The service speaks HTTP and serves a real readiness endpoint.
3. Multiple replicas can run concurrently without data corruption (stateless or using shared external storage/sessions).
4. The service does not define `container_name:`.
5. The template does not preserve raw Compose `ports:` for this service (`x-fibe.gg.metadata.preserve_ports: true`).

If any condition is false, leave `fibe.gg/zerodowntime` unset (default single-instance restart).

## When NOT to enable

| Service | Reason |
| --- | --- |
| Postgres, MySQL, SQLite | Stateful singleton; overlapping replicas corrupt or split writes. |
| Redis, memcached | Stateful or cache singleton; simple restart is safer. |
| RabbitMQ, Kafka brokers | Stateful cluster nodes. |
| Sidekiq, Celery, background workers | Not HTTP; no HTTP healthcheck path. |
| Private internal RPC service | Not exposed over HTTP via `fibe.gg/port`. |
| Service with `ports:` and `preserve_ports: true` | Validation rejects preserved host ports on zero-downtime services. |
| Single-instance admin consoles (Sidekiq Dashboard) | Marginal benefit for added complexity. |

## Required and optional labels

Only `fibe.gg/port` and `fibe.gg/zerodowntime: "true"` are required (visibility defaults to `external`):

```yaml
services:
  web:
    image: ghcr.io/owner/app:latest
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/zerodowntime: "true"
```

Add `fibe.gg/healthcheck_*` labels only when the built-in defaults (`/up`, `10s` interval, `5s` timeout, `3` retries, `30s` start period) do not match the app's readiness endpoint or startup time:

| Label | Value format | Notes |
| --- | --- | --- |
| `fibe.gg/healthcheck_path` | HTTP path starting with `/` | Must return HTTP 2xx only when ready. |
| `fibe.gg/healthcheck_interval` | Duration `Nms\|Ns\|Nm` | Default `10s`. |
| `fibe.gg/healthcheck_timeout` | Duration `Nms\|Ns\|Nm` | Default `5s`; keep shorter than `interval` so probes do not overlap. |
| `fibe.gg/healthcheck_retries` | Positive integer (`[1-9][0-9]*`) | Default `3`; marks unhealthy after N consecutive failures. |
| `fibe.gg/healthcheck_start_period` | Duration `Nms\|Ns\|Nm` | Default `30s`; boot grace window before failures count. |

The label parser validates duration syntax (`Nms`, `Ns`, `Nm`) and positive integer retries. Choose values that fit actual boot time: a slow framework app may need `start_period: 120s`, while a static nginx container can use `start_period: 5s`.

## What to remove

- `container_name:`: rejected on zero-downtime services because fixed names block scaling.
- `ports:` when `x-fibe.gg.metadata.preserve_ports: true`: rejected on zero-downtime services. Without `preserve_ports: true`, Fibe strips raw `ports:` automatically (with a warning).

Keep:
- Compose `healthcheck:` (used by `depends_on` startup ordering). Fibe's `fibe.gg/healthcheck_*` labels tune rollout probes separately.
- `deploy.replicas:`: recommended so multiple replicas serve traffic during rollouts.

## Scaling

Set `deploy.replicas` to a literal integer or bind it with a variable:

```yaml
services:
  web:
    deploy:
      replicas: 4
```

Or parameterize with `path:`:

```yaml
x-fibe.gg:
  variables:
    WEB_REPLICAS:
      name: "Web replicas"
      required: true
      default: "4"
      path: services.web.deploy.replicas
```

## Example

```yaml
services:
  web:
    image: ghcr.io/owner/app:latest
    deploy:
      replicas: 4
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /up
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "12"
      fibe.gg/healthcheck_start_period: 120s
```

Here, `12` retries at a `10s` interval gives up to 2 minutes after the `120s` start period before a replica is marked unhealthy, while the `5s` timeout stays safely below the `10s` interval.

## Common pitfalls

- **Healthcheck returns 200 before dependencies are ready**: old replicas terminate early and traffic fails. Verify database and cache connectivity in the readiness handler.
- **Replica-local file writes**: files written inside a container diverge across replicas. Store shared files on external storage or a shared store.
- **In-memory sessions**: rolling replacements log users out. Store sessions in Redis, Postgres, or signed cookies.
- **Abrupt termination of in-flight requests**: handle `SIGTERM` cleanly in the application server to drain active requests before exit.

## Related skills

[recipe-zero-downtime-healthcheck](recipe-zero-downtime-healthcheck.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [decide-exposure-strategy](decide-exposure-strategy.md), [playbook-rails-app](playbook-rails-app.md).
