---
name: recipe-add-subdomain
description: Use to set the public hostname label via `fibe.gg/subdomain`, including root domain `@`, defaults, allowed characters, and variable bindings.
---

# Recipe: `fibe.gg/subdomain`

An exposed service's public URL is `https://<subdomain>.<host-root-domain>`. The Host provides its `root_domain` (for example `apps.example.test`), and the template chooses the subdomain with `fibe.gg/subdomain`.

## Allowed values

| Value | Effect | Notes |
|---|---|---|
| omitted | Uses the **service name** as the subdomain | Service `web` → `web.<root>` |
| `<name>` | Uses `<name>` as the subdomain | Lowercase ASCII letters, digits, and hyphens; cannot start or end with a hyphen |
| `@` | Binds the route at the Host's **root domain** | `<root>` |
| empty string | Treated as default | Same as omitting `fibe.gg/subdomain` |
| variable-driven | Bound via `x-fibe.gg.variables.<NAME>.path` | Keeps a valid local literal and overwrites it at compile time |
| integer | Numeric label | For example `1234` |

Schema regex: `^(?:|@|[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)$`. Single-character labels (`a`–`z`, `0`–`9`) are valid.

## Examples

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      # omitted → web.<root>

  api:
    labels:
      fibe.gg/port: 8080
      fibe.gg/visibility: external
      fibe.gg/subdomain: api               # api.<root>

  docs:
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
      fibe.gg/subdomain: documentation     # documentation.<root>

  front_door:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: "@"               # root domain itself
```

## Variable-driven subdomain

Let users pick the subdomain at launch:

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: demo

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "demo"
      validation: "/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/"
      path: services.web.labels.fibe.gg/subdomain
```

Avoid writing whole-node `$$var__SUBDOMAIN` directly in the label—Fibe emits a validation warning for whole-node inline variables. Use a concrete default with `path: services.web.labels.fibe.gg/subdomain` instead (see [recipe-whole-node-paths](recipe-whole-node-paths.md)).

## Using `@` for the root domain

Use `"@"` when a service should answer directly on the Host's root domain (`https://my-app.example.com` instead of `https://web.my-app.example.com`):

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: "@"
```

Always quote `"@"` so YAML does not treat `@` as a reserved indicator. Only one service on a Host can serve `@` without a disambiguating `fibe.gg/path_rule`.

## Sharing a subdomain with `fibe.gg/path_rule`

Two services can share a single subdomain by routing specific paths to one service and leaving the other as the catch-all (see [recipe-add-path-rule](recipe-add-path-rule.md)):

```yaml
services:
  web:
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: demo
      # catch-all — no path_rule

  ws:
    labels:
      fibe.gg/port: 8081
      fibe.gg/visibility: external
      fibe.gg/subdomain: demo
      fibe.gg/path_rule: Path(`/cable`) || Path(`/health`)

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: Subdomain
      default: demo
      paths:
        - services.web.labels.fibe.gg/subdomain
        - services.ws.labels.fibe.gg/subdomain
```

## How Traefik routing is generated

For each exposed service:

1. Fibe sets `traefik.enable=true` and attaches Traefik to the `{COMPOSE_PROJECT_NAME}_default` network.
2. The HTTP `web` router matches `` Host(`<subdomain>.<root>`) ``.
3. The HTTPS `websecure` router matches the same hostname with ACME TLS.
4. Services with `fibe.gg/visibility: internal` also require Basic Auth using the Playground's internal-access credentials (shown in Playground details).
5. Any `fibe.gg/path_rule` is ANDed with the hostname rule.

See [reference-fibe-labels](reference-fibe-labels.md) for the full label reference.

## Pitfalls

- **Uppercase characters**: `MyApp` fails validation; use lowercase only.
- **Leading or trailing hyphens**: `-staging` and `staging-` fail validation; use `staging`.
- **Underscores**: not allowed in DNS labels; use hyphens instead.
- **Exceeding the 63-character DNS label limit**: template validation does not reject overly long labels, so keep subdomains under 63 characters.
- **Duplicate subdomains without `fibe.gg/path_rule`**: Traefik routes only one matching service. Add `fibe.gg/path_rule` whenever multiple services share a subdomain.
- **Unquoted `@`**: YAML can reject or misparse an unquoted `@`. Always write `fibe.gg/subdomain: "@"`.

## Related skills

[recipe-add-path-rule](recipe-add-path-rule.md), [decide-exposure-strategy](decide-exposure-strategy.md), [recipe-inline-variables](recipe-inline-variables.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [reference-fibe-labels](reference-fibe-labels.md).
