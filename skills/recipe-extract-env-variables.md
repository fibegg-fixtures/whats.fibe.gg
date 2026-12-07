---
name: recipe-extract-env-variables
description: Use to lift `${VAR}` and `${VAR:-default}` Compose interpolations into `x-fibe.gg.variables` so Spec launch forms can configure them with defaults, validation, and path bindings.
---

# Recipe: `${VAR}` to `x-fibe.gg.variables`

Docker Compose interpolates `${VAR}`, `${VAR:-default}`, and `${VAR:?error}` from a local `.env` file or shell environment. On Fibe, launch-time variables are applied during template compilation (`path:`/`paths:` bindings or inline `$$var__` markers), not through Compose's startup environment.

For every configurable `${VAR...}` in the source Compose file, declare an entry under `x-fibe.gg.variables`. Keep a concrete placeholder (or local `${VAR:-default}`) on whole YAML nodes and attach a `path:`/`paths:` binding so Fibe overwrites that node at compile time. Use inline `$$var__VAR` only when the variable is a fragment inside a larger string.

## Two binding styles

| Style | Where substitution runs | When to use |
|---|---|---|
| `${VAR:-default}` + `path:`/`paths:` | Fibe writes the whole node at compile time; local `docker compose up` uses `${VAR:-default}` | Primary choice for whole nodes (env vars, labels, replica counts, URLs) |
| `$$var__VAR` | Fibe template compiler (text substitution before YAML reparsing) | Only for fragments embedded inside larger strings (image tags, connection URLs, path rules) |

Launch variables are **not** passed into Compose's `${VAR}` environment. Without a `path:`/`paths:` binding, `${VAR:-default}` deploys as the literal default or an empty string.

## Mapping table

| Compose | Fibe variable declaration | Binding |
|---|---|---|
| `${PORT}` | `PORT: { name: Port, required: true }` | `path:` for whole nodes; `$$var__PORT` inside string fragments |
| `${PORT:-3000}` | `PORT: { name: Port, default: "3000" }` | `path:` for whole nodes; `$$var__PORT` inside string fragments |
| `${PORT:?required}` | `PORT: { name: Port, required: true }` | `path:` for whole nodes; `$$var__PORT` inside string fragments |
| `${RAILS_ENV:-development}` across services | Declare once with `paths:` listing each service | `paths:` for every whole env node (`$$var__RAILS_ENV` only inside string fragments) |

## Step-by-step

1. **Find all Compose interpolations**: scan the Compose file for `\$\{[A-Z_][A-Z_0-9]*[-:?]?[^}]*\}` and list every variable name.
2. **Decide which ones belong in the Spec form**:
   - Extract app configuration, credentials, subdomains, and image tags.
   - Leave fixed infrastructure constants (like `POOL_MODE: transaction`) hardcoded.
   - Decide defaults, required status, and whether `random: true` or `secret: true` applies.
3. **Declare each variable** under `x-fibe.gg.variables`.
4. **Pick the binding style**:
   - Whole YAML node (env scalar, label, replica count, URL) → `path:` or `paths:`.
   - Fragment inside a larger string (image tag, `DATABASE_URL`, `path_rule` segment) → inline `$$var__NAME`.
5. **Update the service nodes** to use placeholders (or `${VAR:-default}` for local Compose compatibility) paired with `path:`/`paths:`, or inline `$$var__NAME` for fragments.

## Whole-node `path:` binding (preferred)

```yaml
# BEFORE
services:
  web:
    environment:
      RAILS_ENV: ${RAILS_ENV:-development}
      DB_PASSWORD: ${DB_PASSWORD}

# AFTER
services:
  web:
    environment:
      RAILS_ENV: development         # placeholder; overwritten by path binding
      DB_PASSWORD: ""                # placeholder

x-fibe.gg:
  variables:
    RAILS_ENV:
      name: "Rails environment"
      required: true
      default: "development"
      paths:
        - services.web.environment.RAILS_ENV
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      paths:
        - services.web.environment.DB_PASSWORD
        - services.db.environment.POSTGRES_PASSWORD
```

Fibe replaces the placeholder values with the resolved variable values before generating the runtime Compose file.

## Inline `$$var__` binding (fragments only)

```yaml
# BEFORE
services:
  web:
    image: ghcr.io/owner/app:${TAG:-latest}
    environment:
      DATABASE_URL: postgres://user:${DB_PASSWORD}@db:5432/app

# AFTER
services:
  web:
    image: ghcr.io/owner/app:$$var__TAG
    environment:
      DATABASE_URL: postgres://user:$$var__DB_PASSWORD@db:5432/app

x-fibe.gg:
  variables:
    TAG:
      name: "Image tag"
      default: "latest"
      validation: "/^[A-Za-z0-9_.-]+$/"
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
```

Inline substitution is necessary here because `TAG` is part of the `image:` string and `DB_PASSWORD` is embedded inside `DATABASE_URL`. For whole nodes, prefer `path:`/`paths:` so validation does not emit a `whole_node_inline_var` warning.

## Combining `path:` and inline on one variable

A single variable can bind whole nodes with `path:`/`paths:` (for example `services.db.environment.POSTGRES_PASSWORD`) while also being referenced inline in a fragment elsewhere (such as `DATABASE_URL: "postgres://app:$$var__DB_PASSWORD@db:5432/app"`). Both receive the same resolved value in one compile pass. Avoid targeting the exact same node with both inline and `path:`, because the `path:` write runs second and overwrites the node.

## Common `required`, `default`, and `random` combinations

```yaml
# Required — must be supplied in the Spec form
APP_NAME:
  name: "App name"
  required: true

# Required with default — form pre-fills "demo"
APP_NAME:
  name: "App name"
  required: true
  default: "demo"

# Optional — empty string if omitted
APP_NAME:
  name: "App name"

# Required and generated automatically
DB_PASSWORD:
  name: "Database password"
  required: true
  random: true
  path: services.db.environment.POSTGRES_PASSWORD
```

See [recipe-random-and-secrets](recipe-random-and-secrets.md).

## Input validation regexes

Constrain user input with `/.../` regular expressions:

```yaml
SUBDOMAIN:
  name: "Subdomain"
  required: true
  default: "demo"
  validation: "/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/"

PORT:
  name: "Port"
  default: "3000"
  validation: "/^[0-9]+$/"

EMAIL:
  name: "Admin email"
  required: true
  validation: "/^[^@]+@[^@]+\\.[a-z]{2,}$/"
```

## Values not to extract

Leave these hardcoded instead of cluttering the Spec form:

- Fixed infrastructure settings (`POOL_MODE: transaction`, `POSTGRES_HOST_AUTH_METHOD: trust`).
- Internal Compose service hostnames (`db`, `redis`, `pgbouncer`).
- Static runtime flags (`RAILS_LOG_TO_STDOUT: "1"`).

## Pitfalls

- **Referencing an undeclared variable**: `$$var__X` without `x-fibe.gg.variables.X` triggers an `undeclared_var` error.
- **Declaring an unused variable**: a variable with no `path`/`paths` and no inline `$$var__` reference triggers `unused_var`.
- **Mismatched defaults between `${VAR:-default}` and `x-fibe.gg.variables`**: keep both defaults identical if you retain `${VAR:-default}` for local Compose use.
- **Template expressions inside `default:`**: `default: "$$var__OTHER.$$root_domain"` is rejected; defaults must be literal values.

## Related skills

[recipe-inline-variables](recipe-inline-variables.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [decide-secrets-and-randoms](decide-secrets-and-randoms.md), [reference-template-variables](reference-template-variables.md), [reference-yaml-paths](reference-yaml-paths.md).
