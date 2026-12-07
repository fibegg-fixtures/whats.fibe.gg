---
title: Recipes
description: Pattern-level building blocks. Each one is a small set of changes that solve a single authoring question.
slug: /authoring/recipes
sidebar_position: 9
image: /img/og/authoring-recipes.png
keywords: [recipes, patterns, ports to expose, subdomain, path_rule, build, source mount, variables]
---

Focused building blocks for common template authoring tasks. Each link opens the full recipe in the [Reference](/reference/intro/) section with copy-pasteable YAML.

## Routing & exposure

- [Replace `ports:` with the `port` label](/reference/recipe-ports-to-expose/): Compose port publishing → `fibe.gg/port` + `fibe.gg/visibility` HTTPS routing.
- [Pick a subdomain](/reference/recipe-add-subdomain/): set `fibe.gg/subdomain`, or use `@` for the Host root domain.
- [Share a subdomain with a path rule](/reference/recipe-add-path-rule/): route multiple services behind one subdomain.

## Source & build

- [Convert `build:` to repo labels](/reference/recipe-build-to-repo-url/): Compose builds → dynamic Fibe services.
- [Live source mount](/reference/recipe-source-mount/): dev-mode templates with hot reload.
- [Build args & targets](/reference/recipe-build-args-and-target/): multi-stage Dockerfiles and custom build arguments.
- [Env file pointer](/reference/recipe-env-file/): point Fibe to a non-default environment example file (defaults to `.env.example`).

## Variables & secrets

- [Lift Compose `${VAR}`](/reference/recipe-extract-env-variables/): turn Compose interpolations into launch variables.
- [Inline a variable into a string](/reference/recipe-inline-variables/): `$$var__NAME` inside image tags, URLs, and partial strings.
- [Bind a whole node with a path](/reference/recipe-whole-node-paths/): `path:` / `paths:` for whole values.
- [Generate & mark sensitive](/reference/recipe-random-and-secrets/): `random: true` for generated secrets stored encrypted with the Spec.

## Compose hygiene

- [Strip incompatible keys](/reference/recipe-strip-incompatible-keys/): remove keys such as `container_name` and review raw `ports:`.
- [Use named volumes](/reference/recipe-named-volumes/): persistent storage with named volumes and relative bind mounts.
- [Order with `depends_on`](/reference/recipe-depends-on/): start dependent services in the right order.
- [Share with anchors](/reference/recipe-anchors-and-aliases/): YAML anchors for repeated configuration.
- [Inline config files](/reference/recipe-configs-block/): `configs:` for small init scripts and configuration files.
- [Fill in metadata](/reference/recipe-add-metadata/): `description`, `category`, `source_defaults`, and `preserve_ports`.

## Scaling & healthchecks

- [Healthcheck labels for rolling updates](/reference/recipe-zero-downtime-healthcheck/): the five `fibe.gg/healthcheck_*` labels.

## Related

- [App playbooks](/authoring/playbooks/): end-to-end conversions by application stack.
- [Compose → Fibe](/authoring/compose-to-fibe/): the nine-step conversion flow.
