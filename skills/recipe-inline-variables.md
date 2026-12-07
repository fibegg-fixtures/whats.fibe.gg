---
name: recipe-inline-variables
description: Use to embed `$$var__NAME` inside Compose string fragments (image tags, URLs, build args, path rules) and understand when inline substitution is required instead of `path:` bindings.
---

# Recipe: inline `$$var__NAME` interpolation

`$$var__NAME` performs string-level substitution **before** Fibe reparses the Compose YAML. Use `path:`/`paths:` for whole YAML nodes (environment values, labels, replica counts), and reserve inline `$$var__NAME` for fragments inside larger strings—such as image tags, composite URLs, `build_args` entries, or `path_rule` segments.

## Syntax

```text
$$var__NAME
```

`NAME` must match `[A-Za-z0-9_]+` and be declared under `x-fibe.gg.variables`. Always write `$$var__NAME`. Older `$$random__NAME` syntax is recognized only for declared/unused checks and is **not** substituted at compile time—never author `$$random__NAME`.

## Where inline `$$var__NAME` is allowed

- **Compose string values**: image tags, environment strings, commands, volume mount targets, healthcheck commands.
- **Known `fibe.gg/*` label fragments**: allowed inside string fragments such as `fibe.gg/path_rule` or `fibe.gg/build_args`. Whole-label `$$var__NAME` values trigger a `whole_node_inline_var` warning; use `path:`/`paths:` instead.
- **`x-fibe.gg.variables.*.default`**: **not allowed**—defaults must be literal values (`$$var__*`, `$$random__*`, and `$$root_domain` are rejected inside defaults).
- **`path:` / `paths:` targets**: **not allowed**—paths are static dotted identifiers.

## Examples

### Image tag

```yaml
services:
  web:
    image: ghcr.io/owner/app:$$var__TAG

x-fibe.gg:
  variables:
    TAG:
      name: "Image tag"
      default: "latest"
      validation: "/^[A-Za-z0-9_.-]+$/"
```

### Composite URL in `environment:`

```yaml
services:
  app:
    environment:
      DATABASE_URL: "postgres://user:$$var__DB_PASSWORD@db:5432/$$var__DB_NAME"
      CALLBACK_URL: "https://api.$$root_domain/callback"
```

`$$root_domain` is a built-in marker that resolves to the Host's root domain. When an entire environment variable is a configurable URL, prefer a literal default with a `path:`/`paths:` binding.

### Label fragment

```yaml
services:
  web:
    labels:
      fibe.gg/visibility: external
      fibe.gg/path_rule: PathPrefix(`/$$var__PATH_PREFIX`)
```

### Build args

```yaml
services:
  web:
    labels:
      fibe.gg/build_args: "RUBY_VERSION=$$var__RUBY_VERSION,NODE_VERSION=$$var__NODE_VERSION"
```

### Command line

```yaml
services:
  app:
    command:
      - /bin/sh
      - -c
      - "echo Starting $$var__APP_NAME && exec ./serve --port $$var__PORT"
```

## How compilation resolves inline variables

1. Fibe reads the template body as raw text.
2. For each declared variable, it resolves the value in order: user-supplied value → non-empty `default` → generated 32-char hex string (if `random: true`) → empty string (failing if `required: true`).
3. For every `$$var__NAME` occurrence, it substitutes the resolved value—or the literal string `placeholder` if an optional, non-random variable resolved to empty.
4. `$$root_domain` is replaced with the Host's root domain.
5. Fibe parses the resulting YAML and applies `path:`/`paths:` writes on top.

Because inline substitution runs before YAML parsing, `$$var__NAME` works inside YAML anchors too.

### Inline vs `path:` resolution matrix

| Declaration | Binding style | Output when Spec form omits input |
|---|---|---|
| `default` provided | Inline only | Substitutes the default value |
| `required: true`, no `default`, no `random` | Inline only | Compile error (`Variable '<name>' is required`) |
| `random: true`, no `default` | Inline only | Generates one 32-char lowercase hex string reused at every occurrence in the pass |
| No `default`, no `random`, not required | Inline only | Substitutes literal `placeholder` |
| No `default`, no `random`, not required | `path:`/`paths:` | Writes empty string (`""`) to the target node |

### Edge cases

#### Numeric-looking defaults stay strings inline

```yaml
services:
  web:
    environment:
      START_FLAGS: "--external-port=$$var__EXT_PORT"

x-fibe.gg:
  variables:
    EXT_PORT:
      name: "External port"
      default: "08080"
```

Because `$$var__EXT_PORT` sits inside a string fragment, leading zeros (`08080`) stay intact as text.

#### Mixed inline and `path:` on the same variable

```yaml
services:
  web:
    environment:
      API_URL: "https://api.example.$$var__DOMAIN/api"
    labels:
      fibe.gg/subdomain: example

x-fibe.gg:
  variables:
    DOMAIN:
      name: "Subdomain label"
      default: "dev"
      path: services.web.labels.fibe.gg/subdomain
```

`API_URL` renders as `https://api.example.dev/api`, and the `path:` step sets `services.web.labels.fibe.gg/subdomain` to `dev`.

#### Optional path-bound empty string

```yaml
x-fibe.gg:
  variables:
    BASE_PATH:
      name: "Optional base path"
      path: services.web.labels.fibe.gg/path_rule

services:
  web:
    labels:
      fibe.gg/path_rule: ""
```

With no default or user input, `fibe.gg/path_rule` is written as `""`.

## Inline vs `path:` quick guide

| Scenario | Recommended binding |
|---|---|
| `services.web.environment.RAILS_ENV` (whole value) | `path:` |
| `services.web.image: ghcr.io/x/y:$$var__TAG` (fragment) | Inline `$$var__TAG` |
| `services.web.labels.fibe.gg/port` (whole value) | `path:` |
| `services.web.labels.fibe.gg/subdomain` (whole value) | `path:` |
| `services.web.deploy.replicas` (typed integer) | `path:` |

## Inline `$$var__NAME` vs Compose `${VAR:-default}`

`${VAR:-default}` is evaluated by Docker Compose at container startup from Compose's own environment. `$$var__NAME` is evaluated by Fibe during template compilation before Docker sees the file:

- `$$var__NAME` participates in `x-fibe.gg.variables` defaults, `required` checks, regex validation, and `random` generation.
- `$$var__NAME` is resolved before Compose runs, so Docker never tries to expand it from the Host's shell environment.
- Because Compose treats `$$` as an escaped `$`, `$$var__` syntax does not collide with Compose's `${...}` interpolation.

## Escaping literal `$` for Compose

Outside Fibe markers, Docker Compose treats `$$` as a literal `$`, so `$$VAR` in a Compose value becomes `$VAR` inside the container. Fibe only intercepts `$$var__NAME` (and `$$root_domain`).

To keep a literal `$$` in the final value passed to a container (for example in a shell command), write `$$$$`: Fibe leaves it alone because `var__` does not follow, and Compose unescapes it by one level to `$$`.

## Pitfalls

- **Undeclared `$$var__NAME`**: fails validation with `undeclared_var`.
- **Whole-node inline values**: writing `fibe.gg/subdomain: $$var__SUBDOMAIN` triggers a `whole_node_inline_var` warning. Use a concrete placeholder plus `path:`/`paths:` instead.
- **Template markers inside `default:`**: `default: "https://$$var__SUBDOMAIN.$$root_domain"` fails validation. Keep defaults literal.
- **Wrapping a marker across folded YAML lines**: keep `$$var__NAME` unbroken on one line and quote strings when needed.
- **Using `$VAR` instead of `$$var__VAR`**: `$VAR` is handled by Docker Compose, not Fibe's template compiler.
- **Inconsistent casing**: mixed-case names work (`[A-Za-z0-9_]+`), but uppercase `SNAKE_CASE` keeps templates consistent.

## Related skills

[recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [reference-template-variables](reference-template-variables.md), [reference-yaml-paths](reference-yaml-paths.md).
