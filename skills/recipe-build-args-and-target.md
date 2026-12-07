---
name: recipe-build-args-and-target
description: Use to map Compose `build.args` and `build.target` into Fibe `fibe.gg/build_args` (comma-separated KEY=value pairs) and `fibe.gg/build_target`, including variable bindings and parsing rules.
---

# Recipe: `fibe.gg/build_args` and `fibe.gg/build_target`

Map Docker Compose `build.args` and `build.target` into Fibe service labels. Both labels are strings, with multiple build arguments flattened into one comma-separated list.

## `fibe.gg/build_target`

Set `fibe.gg/build_target` to the name of the Dockerfile stage to build:

```yaml
labels:
  fibe.gg/build_target: production
```

The Dockerfile must define a matching `FROM ... AS production` stage. If omitted, Docker builds the final stage.

## `fibe.gg/build_args`

Set `fibe.gg/build_args` to a comma-separated string of `KEY=value` pairs:

```yaml
labels:
  fibe.gg/build_args: "RAILS_ENV=production,NODE_VERSION=20,RUBY_VERSION=3.3"
```

Parsing rules:

- Entries are split on `,`.
- Each entry is split on the first `=`.
- Whitespace around the key and value is trimmed.
- Empty keys are skipped.
- Empty values are preserved as empty strings.

For example, `"K1=,K2=value,, K3 = v3 "` parses to `{ K1: "", K2: "value", K3: "v3" }`.

## Using template variables

Embed `$$var__NAME` inside a comma-separated `build_args` string when only individual values are configurable:

```yaml
services:
  web:
    labels:
      fibe.gg/build_args: "NODE_VERSION=$$var__NODE_VERSION,RAILS_ENV=$$var__RAILS_ENV"
      fibe.gg/build_target: production
```

To replace the entire `fibe.gg/build_args` or `fibe.gg/build_target` label at launch, keep a valid literal default and bind a variable with `path:`:

```yaml
services:
  web:
    labels:
      fibe.gg/build_args: "NODE_VERSION=20"
      fibe.gg/build_target: production

x-fibe.gg:
  variables:
    BUILD_ARGS:
      name: "Build args (KEY=value,...)"
      default: "NODE_VERSION=20"
      path: services.web.labels.fibe.gg/build_args
    BUILD_TARGET:
      name: "Dockerfile target stage"
      default: "production"
      path: services.web.labels.fibe.gg/build_target
```

## Mapping from Compose

```yaml
# BEFORE (Compose)
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
      target: production
      args:
        RAILS_ENV: production
        NODE_VERSION: "20"
        DEBIAN_FRONTEND: noninteractive

# AFTER (Fibe)
services:
  web:
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/dockerfile: Dockerfile
      fibe.gg/build_target: production
      fibe.gg/build_args: "RAILS_ENV=production,NODE_VERSION=20,DEBIAN_FRONTEND=noninteractive"
```

## When values contain commas

Because `fibe.gg/build_args` splits on `,` with no escape syntax, avoid commas inside argument values. Encode or split them when needed:

```yaml
# BAD — comma inside value breaks splitting
fibe.gg/build_args: "ALLOWED_HOSTS=a.com,b.com,LANG=en_US.UTF-8"

# GOOD — base64-encode or split into separate args
fibe.gg/build_args: "ALLOWED_HOSTS_B64=YS5jb20sYi5jb20=,LANG=en_US.UTF-8"
```

## When values contain `=`

Only the first `=` separates the key from the value; subsequent `=` characters stay in the value. `K=foo=bar` parses cleanly as `{ K: "foo=bar" }`.

## Confirming build arguments

After launching, inspect the build output with `fibe_playgrounds_logs` or `fibe_playgrounds_debug` to confirm each `--build-arg KEY=VALUE` pair was passed to the build.

## Pitfalls

- **Unquoted strings with special characters**: wrap `fibe.gg/build_args` in double quotes so YAML does not misinterpret colons or spaces:
  ```yaml
  fibe.gg/build_args: "RAILS_ENV=production,NODE_VERSION=20"
  ```
- **Commas inside values**: the parser splits on every comma. Encode the value or split it into multiple args.
- **Misspelled stage name**: a typo in `fibe.gg/build_target` fails during `docker build` with a stage-not-found error.
- **Missing `ARG` declaration in the Dockerfile**: Docker ignores build args that are not declared with `ARG NAME` in the target stage.
- **Multi-stage Dockerfiles**: `ARG` declarations are scoped per stage. Re-declare `ARG NAME` in every stage that reads it.
- **Overriding `build_target` dynamically**: there is no `fibe.gg/target_env` label; bind a template variable to `services.<name>.labels.fibe.gg/build_target` with `path:`.

## Related skills

[recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-source-mount](recipe-source-mount.md), [recipe-inline-variables](recipe-inline-variables.md), [decide-static-vs-dynamic](decide-static-vs-dynamic.md), [reference-fibe-labels](reference-fibe-labels.md).
