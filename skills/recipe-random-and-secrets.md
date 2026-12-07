---
name: recipe-random-and-secrets
description: "Use to generate random values during Compose compilation (`random: true`), bind Enterprise Vault Secrets into Tasks with Job ENV, and handle credentials safely."
---

# Recipe: random values and sensitive configuration

Fibe template variables can set `random: true` to generate a value during Compose compilation. Spec workflows generate missing random values once, store them encrypted with the Spec, and reuse them across later compiles and template-version switches. When compiling a template standalone outside a saved Spec, generated values are not persisted between calls, so pass the chosen value explicitly if you need stability.

## `random: true` semantics

When a variable declares `random: true`:

1. Saved Spec imports, launches, and template-version switches reuse any supplied or stored value. If the value is absent, null, or empty, Fibe generates 32 lowercase hexadecimal characters before consulting `default:` and stores that value encrypted with the Spec.
2. Standalone template compilation tries the supplied value, then any non-empty `default:`, and then random generation without persisting the output across separate calls.
3. All inline references (`$$var__NAME`) and `path:`/`paths:` bindings for that variable receive the exact same value within a single compile pass.
4. Combined with `required: true`, random generation runs **before** the required check so compilation succeeds automatically.

```yaml
DB_PASSWORD:
  name: "Database password"
  required: true
  random: true
  path: services.db.environment.POSTGRES_PASSWORD
```

## Sharing one generated value across services

```yaml
x-fibe.gg:
  variables:
    PGPASSWORD:
      name: "Postgres password"
      required: true
      random: true
      paths:
        - services.postgres.environment.POSTGRES_PASSWORD
        - services.pgbouncer.environment.DB_PASSWORD
        - services.setup.environment.DB_PASSWORD
        - services.web.environment.DB_PASSWORD
        - services.jobs.environment.DB_PASSWORD
```

Every listed path receives the same generated hex string.

## Combining `random: true` with inline fragments

A random variable can also appear inline inside composite strings such as `DATABASE_URL`:

```yaml
services:
  app:
    environment:
      DATABASE_URL: "postgres://postgres:$$var__PGPASSWORD@pgbouncer:5432/app"

x-fibe.gg:
  variables:
    PGPASSWORD:
      name: "Postgres password"
      required: true
      random: true
      paths:
        - services.postgres.environment.POSTGRES_PASSWORD
        - services.pgbouncer.environment.DB_PASSWORD
```

Both the inline reference and every listed path resolve to the same 32-character hex value within the compile pass.

## Display hints (`secret` and `sensitive`)

Configuration forms recognize these optional metadata hints:

- `secret: true`: asks the UI form to mask the input field.
- `sensitive: true`: marks the variable as sensitive for display and handling.

These are form hints rather than access controls. Never hardcode real credentials into a Compose file just because the variable sets `secret: true`.

Example:

```yaml
SLACK_WEBHOOK_URL:
  name: "Slack Incoming Webhook URL"
  required: false
  secret: true
  sensitive: true
  default: ""
  paths:
    - services.notify-start.environment.SLACK_WEBHOOK_URL
    - services.notify-finish.environment.SLACK_WEBHOOK_URL
    - services.notify.environment.SLACK_WEBHOOK_URL
```

Combining `required: false`, `default: ""`, and `secret: true` makes an optional masked input.

## Choosing between random values, Secret Vault, ENV packs, and Job ENV

| Need | Fibe feature | Edition |
|---|---|---|
| Per-Spec generated password or token | `random: true` template variable (stored encrypted with the Spec) | Community & Enterprise |
| Long-lived owner-scoped credential | Secret Vault (encrypted at rest; ordinary reads return metadata only) | Enterprise |
| Credential injected into Task runs | Job ENV entry, optionally backed by a Vault Secret (secret entries override plain entries; Repository-scoped entries override owner-wide entries) | Enterprise |
| Reusable non-secret environment map for Specs or Playgrounds | Library ENV pack | Enterprise |

In Enterprise, secret Job ENV entries are automatically withheld from pull-request-triggered Task runs, and Fibe rejects Job ENV keys beginning with `FIBE_`.

## Rotating a generated password

To rotate a stored random password, save a replacement value on the Spec and coordinate the credential update with the database and every dependent service. Changing a database password in Compose without updating an already-initialized database volume breaks connections.

## When not to use `random: true`

- **Credentials shared outside the Spec**: store them in the Enterprise Secret Vault (or supply them explicitly via Spec configuration) so every consumer uses the same value.
- **Long-lived third-party API keys**: never generate these randomly; supply them through Secret Vault, Job ENV (Enterprise), or masked Spec inputs.
- **User-chosen values**: declare a normal variable with `path:`/`paths:` without `random: true`.

## Common credential patterns

### Database password

```yaml
DB_PASSWORD:
  name: "Database password"
  required: true
  random: true
  secret: true
  sensitive: true
  paths:
    - services.db.environment.POSTGRES_PASSWORD
    - services.app.environment.DATABASE_PASSWORD
```

### Application master key (existing secret, not generated)

```yaml
RAILS_MASTER_KEY:
  name: "Application master key"
  required: true
  secret: true
  sensitive: true
  paths:
    - services.setup.environment.RAILS_MASTER_KEY
    - services.web.environment.RAILS_MASTER_KEY
    - services.jobs.environment.RAILS_MASTER_KEY
```

Omit `random: true` so the user provides the key that decrypts existing application credentials.

### Optional webhook URL

```yaml
SLACK_WEBHOOK_URL:
  name: "Slack webhook URL"
  required: false
  secret: true
  sensitive: true
  default: ""
  paths:
    - services.notify.environment.SLACK_WEBHOOK_URL
```

### Generated app-only signing secret

```yaml
JWT_SECRET:
  name: "JWT signing secret"
  required: true
  random: true
  secret: true
  paths:
    - services.web.environment.JWT_SECRET
    - services.worker.environment.JWT_SECRET
```

## Pitfalls

- **Regenerating a random value during a template-version switch**: template switches allow regenerating selected random variables. Only opt into regeneration when the database or application is ready for the password change.
- **Format mismatch**: `random: true` always produces 32 lowercase hex characters. If an app requires a specific format (such as 64-byte Base64 or an asymmetric key), supply the value explicitly instead.
- **Treating `secret: true` as vault storage**: `secret: true` is a form display hint. Store reusable owner-scoped credentials in the Enterprise Secret Vault.
- **Omitting `paths:` when a variable is only used inline**: if a variable appears inline as `$$var__NAME`, omitting `path:`/`paths:` is valid. Validation only flags `unused_var` when a declared variable has neither an inline reference nor a `path:`/`paths:` binding.

## Related skills

[decide-secrets-and-randoms](decide-secrets-and-randoms.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-inline-variables](recipe-inline-variables.md), [reference-template-variables](reference-template-variables.md).
