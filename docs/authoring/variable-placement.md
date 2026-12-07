---
title: Variable placement (paths)
description: When a variable is bound to a location with path or paths, the location is a dotted reference into the template body.
slug: /authoring/variable-placement
sidebar_position: 6
image: /img/og/authoring-variable-placement.png
keywords: [path, paths, YAML path, dotted notation, array index, fibe.gg/port]
---

When a variable is bound with `path:` or `paths:`, the location is a dotted path into the template body.

## Typical paths

```text
services.web.environment.RAILS_ENV
services.web.deploy.replicas
services.web.labels.fibe.gg/port
services.web.labels.fibe.gg/subdomain
x-fibe.gg.metadata.description
services.web.environment.[0]
services.web.command.[2]
```

Write array indexes as their own dot-separated segment: `services.web.environment.[0]` and `services.web.command.[2]` (or `.0` and `.2`). A bracket attached directly to a key name, such as `command[2]`, is treated as a literal key name rather than an array index.

Dotted label keys such as `fibe.gg/port` and `fibe.gg/subdomain` are matched as single keys only when that label already exists under `labels:`. Put the label in the template first (even with an empty or placeholder value), then point `path:` at it. Do not try to escape dots with backslashes (`\.`): the template schema rejects backslashes in `path` and `paths`.

## Same value, many destinations

```yaml
DB_PASSWORD:
  name: "Database password"
  required: true
  random: true
  paths:
    - services.postgres.environment.POSTGRES_PASSWORD
    - services.pgbouncer.environment.DB_PASSWORD
    - services.web.environment.FIBE_DB_PASS
    - services.jobs.environment.FIBE_DB_PASS
```

One generated value is written to all four destinations at compile time.

## How writes are typed

Fibe infers the YAML type of the written value:

- All-digit strings → integers.
- `true` / `false` (any letter case) → booleans.
- Everything else → strings.

If a value such as `"3"` must stay a string rather than becoming an integer, substitute it inside a string with inline `$$var__NAME` rather than a whole-node path write.

## Key behaviors

- **Path writes run after inline substitution.** If both target the same node, the path write wins.
- **Missing intermediate maps are created automatically** as ordinary nested maps; they do not create new dotted label keys under `labels:`.
- **Missing leaf keys under an existing service can be created**, while a path aimed at a missing `services.<name>` root fails validation. Any path-write failure aborts compilation with an error, so double-check paths against the template's actual structure.

## Related

- [Launch variables](/authoring/variables/): variable options and defaults.
- Reference: [`reference-yaml-paths`](/reference/reference-yaml-paths/).
