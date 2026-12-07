---
name: reference-yaml-paths
description: Use as the definitive reference for the dotted-path syntax used by `x-fibe.gg.variables.*.path` and `paths` to write whole YAML nodes during template compilation.
---

# Reference: YAML path syntax for `path` / `paths` bindings

The `path` and `paths` fields on a variable declaration address YAML nodes in the Compose document. After inline `$$var__` substitution runs, the compiler writes each variable's typed value to its bound path(s).

Schema-enforced character pattern: `^[A-Za-z0-9_./\[\]-]+$` (maximum depth: 64 segments). Note that backslashes (`\`) are **not** permitted by the schema.

## Segment rules

Paths split on `.` with two key behaviors:

1. **Longest existing key match**: when traversing a YAML mapping, the path editor tries the longest contiguous run of dot-separated segments that matches an **existing** key before descending one segment at a time. That is why `services.web.labels.fibe.gg/subdomain` resolves to the `fibe.gg/subdomain` label key when `fibe.gg/subdomain` is already declared in the Compose YAML. Do **not** write `fibe\.gg/subdomain` — backslashes fail JSON Schema validation.
2. **Bracketed array index `[N]`**: normalized to index `N` when traversing an array. Write it as its own dot-separated segment (`.[0]` or `.0`), not attached to the key name (`command[0]` would address a literal mapping key named `"command[0]"`).

## Practical path examples

### Environment scalar

```yaml
paths:
  - services.web.environment.RAILS_ENV
  - services.web.environment.DEBUG
```

### Replica count (`deploy` block)

```yaml
path: services.web.deploy.replicas
```

### A `fibe.gg/*` label key

Predeclare a placeholder value under `services.<name>.labels` (such as `fibe.gg/subdomain: demo`) so longest-key matching resolves the dotted label name directly:

```yaml
paths:
  - services.web.labels.fibe.gg/port
  - services.web.labels.fibe.gg/subdomain
  - services.api.labels.fibe.gg/subdomain
```

### A namespace-level field

```yaml
path: x-fibe.gg.metadata.description
```

### An array element

```yaml
paths:
  - services.web.environment.[0]
  - services.web.command.[2]
```

Verify the parent node is actually a YAML sequence (array), not a mapping. Targeting `services.web.environment.[0]` when `environment:` is a mapping writes a literal `"0"` key instead of indexing a list.

### A top-level `configs` block

```yaml
path: configs.app_config.content
```

## Automatic value typing

Path writes infer YAML types from the resolved string value:

| Resolved value pattern | YAML type written |
| --- | --- |
| `^[0-9]+$` | integer |
| `^(?i)(true|false)$` | boolean |
| anything else | string |

For example, `default: 3` targeting `deploy.replicas` writes YAML integer `3`, and `default: "true"` writes YAML boolean `true`. There is no type override to force a pure-digit string to remain a quoted string during path writes.

## Sharing one variable across multiple paths

```yaml
DB_PASSWORD:
  name: "Database password"
  required: true
  random: true
  paths:
    - services.postgres.environment.POSTGRES_PASSWORD
    - services.pgbouncer.environment.DB_PASSWORD
    - services.setup.environment.FIBE_DB_PASS
    - services.web.environment.FIBE_DB_PASS
    - services.jobs.environment.FIBE_DB_PASS
```

## Single string vs array in `paths`

`paths` accepts either a single path string or a list of paths; prefer `path:` for a single destination and `paths:` (list form) for multiple destinations:

```yaml
path: services.web.environment.APP_NAME

paths:
  - services.web.environment.APP_NAME
  - services.worker.environment.APP_NAME
```

## Missing nodes and error behavior

- **Missing service root (`services.<name>`)**: rejected during template-variable validation (`invalid_path_service`).
- **Missing leaf or intermediate mapping under an existing service**: created automatically during compilation (`create_missing: true`), though declaring parent blocks (such as `environment: {}`) and predeclaring dotted label keys (such as `fibe.gg/subdomain: demo`) avoids surprises.
- **Unwritable path (compile error)**: if compilation cannot traverse or write a bound path (for example, descending through a scalar like `services.web.image.nested`, targeting a non-numeric key on an array, or exceeding 64 segments), compilation **fails with an error**: `Variable '<key>' path '<path>' could not be written: ...`. Path-write failures are never ignored silently.

Valid vs invalid declaration examples:

```yaml
x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      default: "demo"
      path: services.web.labels.fibe.gg/subdomain   # predeclare fibe.gg/subdomain under web.labels

    APP_PREFIX:
      name: "Path prefix"
      default: "app"
      paths:
        - services.web.environment.APP_PREFIX
        - services.worker.environment.APP_PREFIX
```

Avoid targeting a non-traversable scalar or wrong container type (such as `services.web.image.tag` when `image:` is a string, or `services.web.environment.[0]` when `environment:` is a map).

## Mixing inline `$$var__` and `path:`

Inline `$$var__NAME` substitution runs first, then `path:`/`paths:` writes run on the parsed YAML. Never combine both on the **same** YAML node, because the path write replaces the whole node and discards surrounding text. Use inline `$$var__NAME` only for fragments inside a larger string (such as `image: repo/app:$$var__TAG`), and `path:`/`paths:` for whole-node values.

## Related skills

[reference-template-variables](reference-template-variables.md), [recipe-whole-node-paths](recipe-whole-node-paths.md), [recipe-inline-variables](recipe-inline-variables.md), [recipe-extract-env-variables](recipe-extract-env-variables.md).
