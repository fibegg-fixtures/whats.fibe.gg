---
title: Launch variables
description: Use path/paths for whole-node launch variables and inline $$var__ only as a fragment tool inside larger strings.
slug: /authoring/variables
sidebar_position: 5
image: /img/og/authoring-variables.png
keywords: [variables, $$var__, path, paths, random, default, validation, secret]
---

Use **`path`/`paths` whole-node replacement** for most launch variables. Reserve **inline `$$var__NAME`** for fragments embedded inside a larger string.

## Inline: `$$var__NAME`

Use `$$var__NAME` when the variable fills part of a string, such as an image tag, a connection URL, or a Traefik path prefix. Avoid using `$$var__NAME` as the entire value of an environment entry or label — validation warns (`whole_node_inline_var`) and recommends `path:` / `paths:` instead.

```yaml
services:
  web:
    image: ghcr.io/acme/app:$$var__TAG
    environment:
      DATABASE_URL: "postgres://user:$$var__DB_PASSWORD@db:5432/app"
    labels:
      fibe.gg/visibility: external
      fibe.gg/path_rule: PathPrefix(`/$$var__PATH_PREFIX`)
```

`$$root_domain` is built in: Fibe always replaces it with the launching Host's root domain without needing a variable declaration.

Every declared variable must be referenced inline with `$$var__NAME` or bound with `path:` / `paths:`. An unused declaration fails validation with `unused_var`.

## Whole-node: `path:` / `paths:`

Bind a variable directly to one or more YAML locations so the entire value at each location is replaced at compile time:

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
```

See [Variable placement](/authoring/variable-placement/) for path syntax and typing behavior.

## Which form to choose

| Usage | Recommended form |
| --- | --- |
| Whole scalar value (env entry, replica count, label value) | `path:` / `paths:` |
| Fragment inside a larger string (image tag, connection string, path prefix) | `$$var__NAME` |
| Replacing an existing Compose `${VAR}` whole-node reference | Concrete placeholder plus `path:` / `paths:` |
| Same value written to multiple destinations | `paths:` with an array |

## Defaulting and resolution order

Saved Spec imports, launches, and Enterprise template-version switches resolve variable values in this order:

1. Reuse any supplied or already-stored value.
2. If a `random: true` variable is absent, null, or empty, generate and store a new value (even when a non-empty `default` is declared).
3. If still missing, fall back to a non-empty `default`, or fail validation when `required: true`.

When compiling a template standalone outside a saved Spec, resolution checks supplied values first, then non-empty defaults, then random generation, and finally `required: true`, without persisting generated values between compiles.

Defaults must be literal values. Putting `$$var__*`, `$$random__*`, or `$$root_domain` inside `default` fails validation.

## Random values

- Set `random: true` when Fibe should generate a secret automatically on first launch.
- Saved Spec workflows generate missing random values once and store them encrypted with the Spec, reusing them across later compiles and template-version switches. Outside a saved Spec, generated values are reused only within a single compile run, so pass the value explicitly if it needs to remain stable across runs.
- Mark passwords and tokens with `secret: true` or `sensitive: true` so the launch form masks them.

## Validation patterns

Constrain launcher input with a slash-wrapped regular expression:

```yaml
validation: "/^[a-z][a-z0-9-]*$/"     # slug-like
validation: "/^[0-9]+$/"               # integer-as-string
validation: "/^[A-Za-z0-9_.-]+$/"      # image tag
```

Omit `validation` when any non-empty value is acceptable.

## An example

```yaml
x-fibe.gg:
  variables:
    APP_NAME:
      name: "Application name"
      required: true
      default: "myapp"
      validation: "/^[a-z][a-z0-9-]*$/"
      paths:
        - services.web.environment.APP_NAME
        - services.worker.environment.APP_NAME

    SUBDOMAIN:
      name: "Subdomain"
      default: "demo"
      validation: "/^[a-z][a-z0-9-]*$/"
      path: services.web.labels.fibe.gg/subdomain

    DB_PASSWORD:
      name: "Database password"
      required: true
      random: true
      secret: true
      paths:
        - services.web.environment.DB_PASS
        - services.db.environment.POSTGRES_PASSWORD

    REPLICAS:
      name: "Web replicas"
      default: 2
      path: services.web.deploy.replicas

    DEBUG:
      name: "Debug mode"
      default: false
      paths:
        - services.web.environment.DEBUG
```

When a `path:` targets a dotted label key such as `services.web.labels.fibe.gg/subdomain`, keep that label key in the Compose file with a concrete placeholder rather than escaping dots with backslashes (the template schema rejects backslashes in paths). Validation rejects paths aimed at missing `services.<name>` roots, and path-write failures abort compilation with an error. See [Variable placement](/authoring/variable-placement/).

## Related

- [Variable placement](/authoring/variable-placement/): syntax and rules for `path:` / `paths:`.
- [Settings block](/authoring/settings-block/): where `variables:` lives.
- Reference: [`reference-template-variables`](/reference/reference-template-variables/), [`recipe-random-and-secrets`](/reference/recipe-random-and-secrets/).
