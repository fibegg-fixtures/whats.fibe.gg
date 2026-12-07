---
name: recipe-whole-node-paths
description: Use to bind a variable to a whole YAML node (environment scalar, label value, replica count, image, or command element) via `path:` or `paths:`, including typing rules and dotted label keys.
---

# Recipe: `path:` and `paths:` whole-node bindings

Use `path:` or `paths:` when a variable should replace an **entire YAML node**. This is Fibe's primary variable-binding mechanism: the Compose file keeps valid literal defaults (for readability and local Compose parity), and the compiler overwrites each target node with the typed value after inline substitution runs.

## Single path

```yaml
x-fibe.gg:
  variables:
    APP_NAME:
      name: "App name"
      required: true
      default: "demo"
      path: services.web.environment.APP_NAME

services:
  web:
    environment:
      APP_NAME: placeholder        # overwritten during compilation
```

## Multiple paths

```yaml
x-fibe.gg:
  variables:
    RAILS_ENV:
      name: "Rails environment"
      required: true
      default: "production"
      paths:
        - services.setup.environment.RAILS_ENV
        - services.web.environment.RAILS_ENV
        - services.web-for-anycable.environment.RAILS_ENV
        - services.jobs.environment.RAILS_ENV
```

One Spec form input updates all four nodes.

## Automatic value typing

When `path:` or `paths:` writes a value, the compiler converts scalar strings automatically:

| Input matches | Written YAML type |
|---|---|
| `^[0-9]+$` | Integer |
| `^(?i)(true\|false)$` | Boolean |
| Anything else | String |

Examples:

```yaml
WEB_REPLICAS:
  default: "4"
  path: services.web.deploy.replicas               # written as integer 4

PRODUCTION:
  default: "true"
  path: services.web.labels.fibe.gg/production     # written as boolean true

APP_NAME:
  default: "my-app"
  path: services.web.environment.APP_NAME          # written as string "my-app"
```

Because digits-only strings become integers via `path:`, use an inline `$$var__NAME` fragment when you must preserve a numeric string (for example leading zeros inside a flag).

## Path syntax

Paths use dotted segments matching `^[A-Za-z0-9_./\[\]-]+$`:

- `[N]`: array index when traversing an existing YAML sequence.
- **Dotted keys (such as `fibe.gg/subdomain`)**: when traversing a mapping, the path editor matches the **longest contiguous run** of dotted segments against existing keys before descending one segment at a time. Predeclare the dotted key in the YAML (for example `fibe.gg/subdomain: app` under `labels:`) and target it directly as `services.web.labels.fibe.gg/subdomain`. Do **not** use backslash escapes like `fibe\.gg/subdomain`—the Compose schema rejects backslashes (`\`).

See [reference-yaml-paths](reference-yaml-paths.md) for the full path rules.

## Common path patterns

### Environment scalars

```yaml
paths:
  - services.web.environment.RAILS_ENV
  - services.worker.environment.RAILS_ENV
```

### `fibe.gg/*` labels

```yaml
paths:
  - services.web.labels.fibe.gg/port
  - services.web.labels.fibe.gg/subdomain
  - services.web.labels.fibe.gg/production
  - services.web.labels.fibe.gg/branch
```

Because each label key already exists under `services.web.labels`, `fibe.gg/port` is matched as one key rather than split at the dot.

### Replica count

```yaml
WEB_REPLICAS:
  name: "Web replicas"
  required: true
  default: "4"
  path: services.web.deploy.replicas
```

### Whole image reference

```yaml
WEB_IMAGE:
  name: "Web image"
  default: "nginx:alpine"
  path: services.web.image
```

When only the tag varies (`ghcr.io/owner/app:$$var__TAG`), use an inline fragment instead.

### Metadata field

```yaml
DESCRIPTION:
  name: "Description"
  path: x-fibe.gg.metadata.description
```

### Array element

```yaml
COMMAND_ARG:
  name: "Command arg"
  default: "--verbose"
  path: services.web.command.[1]
```

Use array indices sparingly, since reordering the command list shifts indices.

## Edge cases

### Optional variable with no value or default

A path-bound variable with no user input, `default`, or `random: true` writes an empty string (`""`):

```yaml
x-fibe.gg:
  variables:
    POST_URL:
      name: "Post endpoint path"
      required: false
      path: services.web.labels.fibe.gg/path_rule
```

Supplying an explicit `default` usually makes intent clearer.

### Keeping placeholders instead of whole-node `$$var__NAME`

```yaml
x-fibe.gg:
  variables:
    PORT:
      name: "Port"
      default: "3000"
      path: services.web.labels.fibe.gg/port

services:
  web:
    labels:
      fibe.gg/port: "3000"
      fibe.gg/visibility: external
      fibe.gg/subdomain: web
```

Do not write `fibe.gg/port: $$var__PORT` on the same whole node; validation emits a `whole_node_inline_var` warning. Keep a concrete literal placeholder and let `path:` write the node.

### When not to use `path:`

- Numeric-looking strings where exact text formatting (such as leading zeros) matters.
- Nested structures: `path:` writes a single scalar (string, integer, or boolean), not a YAML mapping or array.

## Missing intermediate nodes and compile errors

The compiler creates missing intermediate **mappings** under existing services (`create_missing: true`), so targeting `services.web.environment.APP_NAME` succeeds even if `environment:` was omitted. However:

- Validation rejects paths pointing at nonexistent `services.<name>` roots.
- For arrays, the target array slot must already exist—`path:` does not append new elements.
- If a path cannot be traversed or written (for example, an intermediate segment is a scalar such as `services.web.image.nested.value`, or an array index is out of range), **compilation fails with an error** (`Variable '<key>' path '<path>' could not be written: ...`).

Declaring placeholder mappings and predeclared dotted label keys explicitly keeps path writes predictable:

```yaml
services:
  web:
    environment: {}
    deploy:
      replicas: 1
    labels:
      fibe.gg/port: "3000"
      fibe.gg/visibility: internal
```

## `path:` vs `paths:`

`path:` accepts a single string; `paths:` accepts either a single string or a list of strings:

```yaml
# Single path
APP_NAME:
  path: services.web.environment.APP_NAME

# Multiple paths
APP_NAME:
  paths:
    - services.web.environment.APP_NAME
    - services.worker.environment.APP_NAME
```

## Precedence with inline `$$var__`

If the same variable is referenced both inline and via `path:`:

1. Inline `$$var__NAME` text substitution runs first.
2. `path:` / `paths:` node writes run second and overwrite their destination nodes.

Use `path:`/`paths:` for whole nodes and inline `$$var__NAME` only for fragments inside larger strings (see [recipe-inline-variables](recipe-inline-variables.md)).

## Pitfalls

- **Unexpected integer or boolean coercion**: `default: "0"` writes integer `0` and `default: "true"` writes boolean `true`.
- **Untraversable paths fail compilation**: targeting a key beneath a scalar or an out-of-bounds array index is a compile error, not a silent no-op.
- **Using backslash escapes (`\.`)**: backslashes fail schema regex validation (`^[A-Za-z0-9_./\[\]-]+$`). Predeclare dotted keys such as `fibe.gg/subdomain` and reference them directly without backslashes.
- **Invalid path characters**: no spaces, `=`, `:`, or `\`.
- **Trying to inject a YAML array or mapping**: `path:` writes one scalar value; you cannot inject `[a, b, c]` or `{ k: v }` as a structured node via `path:`.

## Related skills

[recipe-inline-variables](recipe-inline-variables.md), [recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [reference-yaml-paths](reference-yaml-paths.md), [reference-template-variables](reference-template-variables.md).
