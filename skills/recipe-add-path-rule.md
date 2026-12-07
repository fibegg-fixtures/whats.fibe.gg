---
name: recipe-add-path-rule
description: Use to write `fibe.gg/path_rule` Traefik path matchers (`Path`, `PathPrefix`, `PathRegexp`) when multiple services share a subdomain while avoiding forbidden matchers.
---

# Recipe: `fibe.gg/path_rule`

`fibe.gg/path_rule` lets two or more exposed services share one subdomain by splitting HTTP traffic by URL path. A common setup routes `/cable` and `/health` to a WebSocket service while sending all other traffic to the main web service.

## Allowed matchers

Use only these three Traefik path matchers, optionally combined with `&&` and `||`:

- `` Path(`/exact/url`) ``
- `` PathPrefix(`/prefix`) ``
- `` PathRegexp(`/users/[0-9]+`) ``

Schema validation checks that the value contains `\b(?:Path|PathPrefix|PathRegexp)\s*\(`, and the label parser rejects any disallowed matcher kinds.

## Forbidden matchers

Because Fibe owns the hostname matcher, the label parser rejects these Traefik matchers:

- `Host(...)`, `HostRegexp(...)`, `HostSNI(...)`, `HostSNIRegexp(...)`
- `Headers(...)`, `HeadersRegexp(...)`
- `Method(...)`, `Query(...)`, `ClientIP(...)`

Using any of them fails validation with: `must only contain path matchers, not Host/Headers/Method/Query/ClientIP`.

## Examples

### One path-matched service and one catch-all

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      # no fibe.gg/path_rule — catch-all on app.<root>

  api:
    labels:
      fibe.gg/port: 8080
      fibe.gg/visibility: external
      fibe.gg/subdomain: app                       # same subdomain
      fibe.gg/path_rule: PathPrefix(`/api`)
```

Requests to `https://app.<root>/api/...` go to `api`; everything else goes to `web`.

### Multiple paths combined

```yaml
services:
  ws:
    labels:
      fibe.gg/port: 8081
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/path_rule: Path(`/cable`) || Path(`/health`) || PathPrefix(`/ws`)
```

This routes `/cable`, `/health`, and `/ws...` to `ws` while keeping the rest of the subdomain on the main web service.

### Path regex

```yaml
services:
  legacy:
    labels:
      fibe.gg/port: 5000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/path_rule: PathRegexp(`/v[0-9]+/legacy/.*`)
```

## Use backticks around path literals

Traefik syntax requires backticks around path arguments: `` Path(`/foo`) ``. Single or double quotes are not valid Traefik rule delimiters.

In YAML, the label value is a plain string so backticks need no escaping:

```yaml
fibe.gg/path_rule: Path(`/cable`) || Path(`/health`)
```

To interpolate a template variable inside the path literal, embed `$$var__NAME` as a string fragment:

```yaml
fibe.gg/path_rule: PathPrefix(`/$$var__PATH_PREFIX`)
```

## Boolean combinations

| Combination | Meaning |
|---|---|
| `` Path(`/a`) \|\| Path(`/b`) `` | Matches `/a` OR `/b` |
| `` Path(`/a`) && PathPrefix(`/sub`) `` | Matches `/a` AND URL starting with `/sub` (rarely needed) |
| `` (Path(`/a`) \|\| Path(`/b`)) && PathPrefix(`/`) `` | Grouped expression supported by Traefik |

In practice, `||` between `Path`, `PathPrefix`, and `PathRegexp` covers almost all routing rules.

## Pattern: catch-all `web` + specific `ws`

```yaml
services:
  web:                                  # default catch-all route
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      # no path_rule

  ws:                                   # specific routes
    labels:
      fibe.gg/port: 8081
      fibe.gg/visibility: external
      fibe.gg/subdomain: app
      fibe.gg/path_rule: Path(`/cable`) || Path(`/health`)

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: Subdomain
      default: app
      paths:
        - services.web.labels.fibe.gg/subdomain
        - services.ws.labels.fibe.gg/subdomain
```

Traefik prioritizes more specific rules, so `ws` handles `/cable` and `/health` while `web` serves everything else.

## Pitfalls

- **Missing a path matcher**: values like `` Host(`foo.bar`) `` are rejected; the rule must use `Path`, `PathPrefix`, or `PathRegexp`.
- **Using quotes instead of backticks**: `Path('/api')` and `Path("/api")` are invalid Traefik syntax. Always use backticks.
- **Confusing `Path` with `PathPrefix`**: `` PathPrefix(`/api`) `` matches `/api` and `/api/x`, whereas `` Path(`/api`) `` matches only `/api`.
- **Routing by hostname, headers, or HTTP method**: Fibe owns the hostname matcher and rejects non-path matchers. Handle method or header routing inside the application.
- **Duplicate `path_rule` on two services**: overlapping identical rules create ambiguous routing. Keep rules disjoint.
- **Omitting `fibe.gg/path_rule` when sharing a subdomain**: `fibe.gg/path_rule` is optional on a single exposed service, so validation does not force it. Set it explicitly whenever two or more services share the same subdomain.

## Related skills

[recipe-add-subdomain](recipe-add-subdomain.md), [decide-exposure-strategy](decide-exposure-strategy.md), [recipe-inline-variables](recipe-inline-variables.md), [reference-fibe-labels](reference-fibe-labels.md), [playbook-rails-app](playbook-rails-app.md).
