---
name: recipe-env-file
description: Use to set `fibe.gg/env_file` on dynamic services so Fibe reads default environment values from a Repository's example env file, and understand how it differs from Compose `env_file:`.
---

# Recipe: `fibe.gg/env_file`

`fibe.gg/env_file` tells Fibe which **example** environment file inside the cloned Repository supplies lowest-precedence default environment values. When omitted on a dynamic service, Fibe looks for `.env.example`.

## Difference from Compose `env_file:`

Compose `env_file:` loads a file directly into the container environment at container startup:

```yaml
services:
  web:
    env_file:
      - .env                # loaded by Compose at container start
```

`fibe.gg/env_file` points Fibe to an example file in the Repository whose `KEY=value` pairs seed unset defaults during deployment:

```yaml
services:
  web:
    labels:
      fibe.gg/env_file: env.example
```

The two settings are independent; a service can use either, both, or neither.

## When to set `fibe.gg/env_file`

- The Repository uses a different filename such as `env-beta.example`, `.env.dist`, or `config/env.example`.
- The example file lives in a subdirectory.
- Different templates for the same Repository should read defaults from different example files (for example development vs production).

If the Repository uses `.env.example` at the root, you can omit `fibe.gg/env_file`.

## Schema

Values must match `^[A-Za-z0-9_./-]+$` (or be empty).

## Examples

```yaml
labels:
  fibe.gg/env_file: env-beta.example
```

```yaml
# example file in a subdirectory
labels:
  fibe.gg/env_file: deploy/env.example
```

```yaml
# variable-driven example file path
services:
  web:
    labels:
      fibe.gg/env_file: .env.example

x-fibe.gg:
  variables:
    ENV_FILE:
      name: "Example env file"
      default: ".env.example"
      path: services.web.labels.fibe.gg/env_file
```

## How Fibe uses the file

When preparing a deployment, Fibe reads `KEY=value` entries from the example file at the service's selected branch and applies them as lowest-precedence defaults for unset keys. The example file itself is **not** injected as a Compose `env_file:` mount—higher-precedence values come from the template's `environment:`, Spec overrides, `x-fibe.gg.variables` bindings, and (in Enterprise) ENV packs or Job ENV.

## Static services and `fibe.gg/env_file`

Static services (services without `fibe.gg/repo_url`) do not clone a Repository, so `fibe.gg/env_file` has no effect on them.

## Pitfalls

- **Traversing outside the Repository root**: `fibe.gg/env_file` is resolved relative to the cloned Repository root; do not use `../`.
- **Confusing `fibe.gg/env_file` with Compose `env_file:`**: Compose `env_file:` loads a runtime file from disk, whereas `fibe.gg/env_file` reads default `KEY=value` pairs from Git at deploy time.
- **Expecting live reload**: edits to the example file take effect on the next deploy, not while containers are running.
- **Committing secrets to the example file**: example files live in Git. Supply real credentials through Spec variables, Playground overrides, or (in Enterprise) Secret Vault and Job ENV.

## Related skills

[recipe-extract-env-variables](recipe-extract-env-variables.md), [recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-source-mount](recipe-source-mount.md), [reference-fibe-labels](reference-fibe-labels.md), [decide-secrets-and-randoms](decide-secrets-and-randoms.md).
