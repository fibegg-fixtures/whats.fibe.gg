---
name: reference-template-variables
description: Use as the definitive reference for Fibe template variable mechanics - declaration shape, `path`/`paths` whole-node binding, inline `$$var__NAME` / `$$root_domain` interpolation, validation regex, literal defaults, and random secret generation.
---

# Reference: Template variables

Fibe templates declare launch-time inputs in two parts:

1. **Declaration** under `x-fibe.gg.variables.<NAME>`.
2. **Binding** via `path:` / `paths:` for whole YAML nodes (primary pattern), or inline `$$var__NAME` for fragments inside larger strings.

Missing required variables without a default or `random: true` fail compilation.

## Declaration shape

```yaml
x-fibe.gg:
  variables:
    APP_NAME:
      name: "App name"
      required: true
      random: false
      default: "demo"
      validation: "/^[a-z0-9-]+$/"
      path: services.web.environment.APP_NAME
      paths:
        - services.web.labels.fibe.gg/subdomain
        - services.worker.environment.APP_NAME
```

For whole-node paths into dotted label keys such as `services.web.labels.fibe.gg/subdomain`, keep a concrete placeholder label value in the Compose file so the path editor matches the existing dotted key and local `docker compose up` remains valid. Validation rejects paths targeting a non-existent `services.<name>` root; missing leaf keys under an existing service can be created.

Variable key regex: `^[A-Za-z0-9_]+$`.

| Field | Compile-time effect |
| --- | --- |
| `name` | Required non-empty display label for launch forms (`missing_name` error if absent or blank). |
| `required: true` | Fails compilation with `Variable '<key>' is required` if no value, default, or `random: true` produces a value. |
| `random: true` | Saved Spec imports, launches, and template-version switches generate a 32-character lowercase hex value when missing/blank, store it encrypted with the Spec, and reuse it on later compiles. Standalone compile calls check a non-empty `default` before generating and do not persist generated values. |
| `default` | Literal fallback value (`string`, `number`, `integer`, `boolean`, or `null`). Template tokens (`$$var__*`, `$$random__*`, `$$root_domain`) are rejected inside `default`. |
| `validation` | Empty string (disabled) or a `/.../`-wrapped regex. Non-empty values that fail to match fail compilation (`fails validation pattern`). |
| `path` / `paths` | Whole-node YAML replacement applied after inline substitution. See [reference-yaml-paths](reference-yaml-paths.md). |

## Two binding mechanisms

### 1. Whole-node `path:` / `paths:` (preferred)

Replaces an entire YAML node (string, integer, or boolean) at each target path **after** inline substitution. Use this for labels, environment scalars, replica counts, booleans, ports, and public URLs so the source Compose YAML stays valid for local runs:

```yaml
x-fibe.gg:
  variables:
    REPLICAS:
      name: "Web replicas"
      default: 2
      path: services.web.deploy.replicas
    DEBUG:
      name: "Debug mode"
      default: false
      paths:
        - services.web.environment.DEBUG
        - services.worker.environment.DEBUG
    SUBDOMAIN:
      name: "Subdomain"
      default: app
      path: services.web.labels.fibe.gg/subdomain
```

Values matching `^[0-9]+$` are written as YAML integers; values matching `^(?i)(true|false)$` are written as YAML booleans; everything else is written as a string.

### 2. Inline `$$var__NAME` (string fragments only)

Pattern: `$$var__([A-Za-z0-9_]+)`. Substituted as text before YAML reparsing. Use inline syntax only when embedding a variable inside a larger string (using `$$var__NAME` as the entire value of a YAML node triggers a `whole_node_inline_var` warning).

Never author `$$random__NAME`: it is recognized only by declared/unused checks for older templates and is **not** substituted at compile time. Always use `$$var__NAME` (or `path:` / `paths:`) together with `random: true` in the declaration.

```yaml
services:
  web:
    image: ghcr.io/acme/app:$$var__TAG
    environment:
      DATABASE_URL: "postgres://user:$$var__DB_PASSWORD@db:5432/app"
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/path_rule: "PathPrefix(`/$$var__PATH_PREFIX`)"
```

Inline behavior:
- When a variable has no supplied value, no default, and no `random: true`, inline substitution inserts the literal `placeholder` (and fails if `required: true`).
- All occurrences of the same variable receive the same resolved value within a compile pass.

See [recipe-whole-node-paths](recipe-whole-node-paths.md) and [recipe-inline-variables](recipe-inline-variables.md).

## Choosing the right binding

| Usage pattern | Recommended form | Example |
| --- | --- | --- |
| Full scalar value (env var, label value, replica count, port) | `path:` / `paths:` | `fibe.gg/port: 3000` + `path: services.web.labels.fibe.gg/port` |
| Fragment inside a larger string (image tag, connection URL, path prefix) | Inline `$$var__NAME` | `image: registry/app:$$var__TAG` |
| Existing `${VAR}` from local Compose that launch forms should override | Local placeholder + `path:` / `paths:` | `RAILS_ENV: development` + `path: services.web.environment.RAILS_ENV` |

## Resolution matrix

| Declaration | Binding | Compile-time result |
| --- | --- | --- |
| `default: "1.2.3"` | Inline | Supplied value → `"1.2.3"` |
| `required: true` + `default` | Inline or `path` | Passes required check using `default` when input is omitted |
| `required: true` (no `default`, no `random`) | Inline or `path` | Compile error (`Variable '<key>' is required`) if omitted |
| `random: true` | Inline or `path` | 32-char lowercase hex reused across all references in the compile (persisted encrypted in Spec workflows) |
| No `default`, no `random`, no input | Inline | Substitutes literal `placeholder` |
| No `default`, no `random`, no input | `path:` / `paths:` | Writes empty string `""` at each bound path |

## Complete examples

### Standard whole-node + inline mix

```yaml
x-fibe.gg:
  variables:
    TAG:
      name: Image tag
      required: true
      default: latest
    SUBDOMAIN:
      name: Subdomain
      required: true
      default: demo
      path: services.web.labels.fibe.gg/subdomain
    PATH_PREFIX:
      name: URL path prefix
      default: "app"
    APP_PORT:
      name: App port
      default: "3000"
      path: services.web.labels.fibe.gg/port
    PUBLIC_URL:
      name: Public URL
      default: https://app.example.com
      path: services.web.environment.PUBLIC_URL
    REPLICAS:
      name: Web replicas
      required: false
      default: "4"
      path: services.web.deploy.replicas

services:
  web:
    image: ghcr.io/acme/app:$$var__TAG
    environment:
      PUBLIC_URL: https://app.example.com
      APP_PORT: "3000"
    deploy:
      replicas: 1
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/subdomain: demo
      fibe.gg/path_rule: "PathPrefix(`/$$var__PATH_PREFIX`)"
```

### One variable bound to both a whole node and a separate inline fragment

```yaml
x-fibe.gg:
  variables:
    TAG:
      name: Image tag
      required: true
      default: latest
    PATH_PREFIX:
      name: URL path prefix
      required: false
      default: app
      path: services.web.environment.PATH_PREFIX
    REPLICAS:
      name: Web replicas
      default: "4"
      path: services.web.deploy.replicas

services:
  web:
    image: ghcr.io/acme/app:$$var__TAG
    environment:
      PATH_PREFIX: app
    deploy:
      replicas: 2
    labels:
      fibe.gg/port: 3000
      fibe.gg/visibility: external
      fibe.gg/path_rule: "PathPrefix(`/$$var__PATH_PREFIX`)"
```

Using `path:` on one node and inline `$$var__` inside a different node works cleanly. Avoid combining both on the exact same node because the `path:` pass overwrites the entire node.

## `$$root_domain`

Built-in token (**not** declared under `variables`). Replaced at compile time with the launching Host's root domain (for example `apps.example.test`). Use only as an inline fragment when a derived hostname cannot be expressed as a standalone path-bound URL variable.

## Random values and credential scoping

- In saved Spec imports, launches, and template-version switches, `random: true` generates 32 lowercase hex characters whenever a variable is absent, null, or blank — before falling back to `default` — and stores the value encrypted with the Spec for reuse on later compiles.
- When both `random: true` and `required: true` are set, random generation runs before the required check, so omitted input succeeds.
- `secret: true` and `sensitive: true` are UI form hints. For persistent owner-bound credentials use the Secret Vault (Enterprise), for Task credentials use Job ENV (Enterprise), and for reusable environment maps use ENV packs (Enterprise).

```yaml
x-fibe.gg:
  variables:
    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      path: services.db.environment.POSTGRES_PASSWORD
    JWT_SECRET:
      name: "JWT signing secret"
      random: true
      paths:
        - services.web.environment.JWT_SECRET
        - services.worker.environment.JWT_SECRET
```

## Validation regex

`validation` must be empty (`""`) or wrapped in `/.../` delimiters:

```yaml
validation: ""                                # no validation
validation: "/^[a-z][a-z0-9-]*$/"             # slug
validation: "/^[0-9]+$/"                      # integer string
validation: "/^[A-Za-z0-9_.-]+$/"             # image tag
validation: "/^(?=.*\\d).{10,}$/"             # 10+ chars containing a digit
```

Validation runs after default/random resolution and is skipped on blank values.

## Literal defaults only

Defaults are never recursively expanded. `default: "api-$$var__SUBDOMAIN"` and `default: "https://$$root_domain"` fail validation (`template_token_in_default`). Declare separate explicit variables with literal defaults for derived values.

## Unused and undeclared rules

- **Unused (`unused_var`)**: a variable declared under `x-fibe.gg.variables` with no `path`/`paths` binding and no inline `$$var__NAME` reference fails validation.
- **Undeclared (`undeclared_var`)**: any `$$var__NAME` reference without a declaration under `x-fibe.gg.variables` fails validation.

## Precedence order

Saved Spec workflows first reuse supplied or stored values, generating and persisting missing `random: true` values before `default` is considered.

During compilation, each variable resolves in order:
1. Supplied or stored value.
2. Non-empty `default`.
3. `random: true` generated 32-char lowercase hex.
4. Compile error if `required: true`.
5. Otherwise `""` for `path:`/`paths:` writes or literal `placeholder` for inline substitution.

## Related skills

[reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [reference-yaml-paths](reference-yaml-paths.md), [recipe-inline-variables](recipe-inline-variables.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [decide-secrets-and-randoms](decide-secrets-and-randoms.md).
