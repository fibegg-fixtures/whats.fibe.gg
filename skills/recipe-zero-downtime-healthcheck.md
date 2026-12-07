---
name: recipe-zero-downtime-healthcheck
description: "Use to tune the five optional `fibe.gg/healthcheck_*` labels for `fibe.gg/zerodowntime: \"true\"`, covering path, interval, timeout, retries, and start_period with practical profiles."
---

# Recipe: zero-downtime healthcheck labels

When `fibe.gg/zerodowntime: "true"` is set, Fibe generates rolling-update healthchecks automatically. The five `fibe.gg/healthcheck_*` labels are **optional overrides** for the defaults (`/up`, `10s`, `5s`, `3`, `30s`) when your application uses a different readiness path or startup profile.

## The five optional labels

```yaml
labels:
  fibe.gg/zerodowntime: "true"
  fibe.gg/healthcheck_path: /up
  fibe.gg/healthcheck_interval: 10s
  fibe.gg/healthcheck_timeout: 5s
  fibe.gg/healthcheck_retries: "3"
  fibe.gg/healthcheck_start_period: 30s
```

| Label | Format | Notes |
|---|---|---|
| `fibe.gg/healthcheck_path` | Absolute HTTP path starting with `/` | Readiness endpoint hit during rolling updates (default `/up`) |
| `fibe.gg/healthcheck_interval` | Duration (`Nms`, `Ns`, `Nm`) | Time between health probes |
| `fibe.gg/healthcheck_timeout` | Duration (`Nms`, `Ns`, `Nm`) | Per-probe timeout (keep shorter than `interval` in practice so a slow probe finishes before the next one starts) |
| `fibe.gg/healthcheck_retries` | Positive integer (quoted string) | Consecutive failures before marking a replica unhealthy |
| `fibe.gg/healthcheck_start_period` | Duration (`Nms`, `Ns`, `Nm`) | Boot grace period during which failed probes do not count toward `retries` |

Validation checks duration syntax (`^\d+(?:s|m|ms)$`) on the three duration labels and positive integers on `retries`; it does not reject `timeout >= interval`, though keeping `timeout < interval` avoids overlapping probes.

## Practical timing profiles

Choose timings based on cold boot time and endpoint latency:

### Fast-boot static site or proxy

```yaml
fibe.gg/healthcheck_path: /healthz
fibe.gg/healthcheck_interval: 5s
fibe.gg/healthcheck_timeout: 2s
fibe.gg/healthcheck_retries: "3"
fibe.gg/healthcheck_start_period: 10s
```

### Typical web app (Node, Python, Go)

```yaml
fibe.gg/healthcheck_path: /health
fibe.gg/healthcheck_interval: 10s
fibe.gg/healthcheck_timeout: 5s
fibe.gg/healthcheck_retries: "5"
fibe.gg/healthcheck_start_period: 30s
```

### Slow-boot framework

```yaml
fibe.gg/healthcheck_path: /up
fibe.gg/healthcheck_interval: 10s
fibe.gg/healthcheck_timeout: 5s
fibe.gg/healthcheck_retries: "12"
fibe.gg/healthcheck_start_period: 120s
```

## Healthcheck endpoint requirements

The readiness endpoint should:

- Return `2xx` only once the replica can serve real traffic.
- Answer on the same port as `fibe.gg/port`.
- Stay lightweight because every replica is probed on every interval.
- Require no application login. Probes bypass Fibe's internal-visibility Basic Auth, but they cannot authenticate through an app's own session middleware.

Common framework endpoints:

| Framework | Typical path |
|---|---|
| Rails | `/up` |
| Node / Express | Custom route, typically `/healthz` |
| Next.js | Custom route, typically `/api/health` |
| Django | Custom view (for example `django-health-check`) |
| FastAPI | Custom route, typically `/healthz` |
| Flask | Custom route, typically `/healthz` |
| Phoenix | `/health` or custom route |
| nginx | Static `location = /healthz { return 200; }` |

Add a readiness endpoint before enabling `fibe.gg/zerodowntime: "true"`.

## Variable-driven healthcheck labels

Most templates hardcode a tested endpoint and timing profile. Expose them as variables only when Spec users genuinely need to tune rollout timings:

```yaml
services:
  web:
    labels:
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /up
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "5"
      fibe.gg/healthcheck_start_period: 30s

x-fibe.gg:
  variables:
    HEALTHCHECK_PATH:
      name: "Healthcheck path"
      required: true
      default: "/up"
      path: services.web.labels.fibe.gg/healthcheck_path
    HEALTHCHECK_INTERVAL:
      name: "Healthcheck interval"
      required: true
      default: "10s"
      validation: "/^[0-9]+(ms|s|m)$/"
      path: services.web.labels.fibe.gg/healthcheck_interval
    HEALTHCHECK_TIMEOUT:
      name: "Healthcheck timeout"
      required: true
      default: "5s"
      validation: "/^[0-9]+(ms|s|m)$/"
      path: services.web.labels.fibe.gg/healthcheck_timeout
    HEALTHCHECK_RETRIES:
      name: "Healthcheck retries"
      required: true
      default: "5"
      validation: "/^[1-9][0-9]*$/"
      path: services.web.labels.fibe.gg/healthcheck_retries
    HEALTHCHECK_START_PERIOD:
      name: "Healthcheck start period"
      required: true
      default: "30s"
      validation: "/^[0-9]+(ms|s|m)$/"
      path: services.web.labels.fibe.gg/healthcheck_start_period
```

## Total rollout budget

Approximate maximum time before an unhealthy replica fails rollout:

```text
start_period + (retries × interval)
```

For the slow-boot profile above, `120s + (12 × 10s) = 240s` (4 minutes). Size the budget for your slowest expected cold start.

## Compose `healthcheck:` vs `fibe.gg/healthcheck_*`

Docker Compose's `healthcheck:` block drives `depends_on: condition: service_healthy`. The `fibe.gg/healthcheck_*` labels configure Fibe's rolling-update health probes. Both can be present on the same service:

```yaml
services:
  web:
    healthcheck:                       # Compose: used by depends_on
      test: ["CMD", "curl", "-f", "http://localhost:3000/up"]
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 120s
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /up    # Fibe: used by rolling-update gate
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "12"
      fibe.gg/healthcheck_start_period: 120s
```

## Pitfalls

- **Omitting all five labels**: completely valid—Fibe uses its built-in defaults (`/up`, `10s`, `5s`, `3`, `30s`). Override only what your app needs.
- **Unquoted `retries`**: quote positive integers (`"3"`) so YAML passes a clean string label value.
- **Using `h` or `d` duration units**: validation accepts only `ms`, `s`, and `m`. Convert hours to minutes (for example `60m` instead of `1h`).
- **Returning `200` before the app is ready**: traffic switches to the new replica too early. Check real readiness (such as database connectivity) in the health handler.
- **Putting the health endpoint behind app authentication**: keep the healthcheck route exempt from application login middleware even when `fibe.gg/visibility: internal` is set.

## Related skills

[decide-zero-downtime](decide-zero-downtime.md), [recipe-strip-incompatible-keys](recipe-strip-incompatible-keys.md), [reference-fibe-labels](reference-fibe-labels.md), [playbook-rails-app](playbook-rails-app.md).
