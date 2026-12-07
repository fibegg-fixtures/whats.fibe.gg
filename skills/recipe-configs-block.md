---
name: recipe-configs-block
description: Use Docker Compose top-level `configs:` to embed small configuration files (init scripts, nginx or Postgres configs) directly inside a Fibe template instead of bind-mounting local host files.
---

# Recipe: Compose `configs:` for inline content

Docker Compose's top-level `configs:` block embeds small text files directly inside the template and mounts them into containers at runtime. Because the content travels with the template, it works identically on every Host without relying on pre-existing local host files.

## When to use `configs:`

- Small text snippets (roughly 5–50 lines): `nginx.conf`, `postgresql.conf`, `init.sh`.
- Configuration that belongs with the deployment template rather than the application Repository.
- Avoiding local bind mounts whose files do not exist on remote Hosts.

For larger files, binary assets, or files you want to manage outside the Compose YAML, attach **Mounted Files** directly to the Spec or Agent in the Fibe UI or CLI (note: `fibe_artefact_upload` uploads Enterprise Library Artefacts, not Spec/Agent Mounted Files).

## Pattern

Define the file under top-level `configs:` and reference it from a service:

```yaml
services:
  postgres:
    image: postgres:17.5
    command: postgres -c config_file=/etc/postgresql/postgresql.conf
    configs:
      - source: pg_conf
        target: /etc/postgresql/postgresql.conf

configs:
  pg_conf:
    content: |
      listen_addresses = '*'
      shared_buffers = 1GB
      effective_cache_size = 3GB
      max_connections = 200
```

## Inline shell script via `configs:`

```yaml
services:
  gitea-init:
    image: gitea/gitea:1.23
    configs:
      - source: init_script
        target: /init.sh
    command: ["/bin/sh", "/init.sh"]

configs:
  init_script:
    content: |
      if [ -f /data/gitea-admin-token ]; then
        echo "Already initialized." && exit 0
      fi
      gitea admin user create --admin --username admin --password "$$ADMIN_PWD"
      gitea admin user generate-access-token --username admin --raw > /data/gitea-admin-token
```

Notes:
- Double the dollar sign (`$$ADMIN_PWD`) for runtime shell variables so Docker Compose writes a literal `$ADMIN_PWD` into the file instead of interpolating it from the Compose host environment.
- Use `$$var__NAME` for Fibe template variables substituted at compile time.

## `configs:` vs `secrets:`

Compose's `secrets:` mounts sensitive files into containers, whereas `configs:` is for non-sensitive configuration. Both are standard Compose features and are separate from Enterprise Secret Vault entries and Library ENV packs. Never commit real credentials inside a Spec's `configs:` or `secrets:` inline content.

## Target paths

Set `target:` to the exact absolute path inside the container where the application expects the file.

## File permissions (`mode`)

Specify an explicit octal file mode so permissions do not depend on Docker version defaults:

```yaml
configs:
  pg_conf:
    content: |
      listen_addresses = '*'
    mode: 0o644
```

## Variable-driven content

Fibe substitutes inline `$$var__NAME` markers inside `configs:` content at compile time:

```yaml
configs:
  app_conf:
    content: |
      app_name = $$var__APP_NAME
      port = $$var__PORT

x-fibe.gg:
  variables:
    APP_NAME:
      name: "App name"
      default: "demo"
    PORT:
      name: "Port"
      default: "3000"
```

## When not to use `configs:`

- The file is larger than ~10 KB: use a Spec Mounted File or bake it into the image.
- The file is binary: use a Spec Mounted File.
- You want to update the file without editing the Compose YAML: use a Spec Mounted File.
- The file is application source code: keep it in the Repository and use a source mount or image build.

## Pitfalls

- **Omitting the block scalar pipe `|`**: newlines collapse and YAML or config syntax breaks.
- **Unescaped `$VAR` in shell scripts**: Docker Compose interpolates `$VAR` from its startup environment before mounting the config, producing empty strings for unset variables. Escape runtime shell variables as `$$VAR`.
- **Huge inline blocks**: maintaining hundreds of lines inside indented YAML is error-prone. Move large configs to Mounted Files or the Dockerfile.
- **Omitting `target:`**: Compose defaults to `/<config_name>`, which rarely matches where the application looks.

## Related skills

[recipe-anchors-and-aliases](recipe-anchors-and-aliases.md), [recipe-inline-variables](recipe-inline-variables.md), [playbook-rails-app](playbook-rails-app.md), [playbook-postgres-app](playbook-postgres-app.md).
