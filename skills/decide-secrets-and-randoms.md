---
name: decide-secrets-and-randoms
description: Decide when a Fibe Compose Spec should use a template variable, generated value, Secret Vault entry, ENV pack, or Job ENV entry.
---

# Decide: variables, Vault Secrets, ENV packs, and Job ENV

Use this guide when a Compose definition needs a launch-time setting, a generated password, or a sensitive credential.

## Decision table

| Need | Use | Edition | Why |
| --- | --- | --- | --- |
| Non-sensitive launch-time setting | Declared `x-fibe.gg.variables.<NAME>` with `path` or `paths` | Community & Enterprise | Keeps the Compose file reusable and makes launch inputs explicit. |
| One-time generated password or signing key | Declared variable with `random: true` | Community & Enterprise | Spec workflows generate missing values once (32 lowercase hex characters), store them encrypted with the Spec, and reuse them on later compiles and template-version switches. |
| Long-lived owner-bound credential | Secret Vault entry | Enterprise | Encrypted at rest; ordinary API reads return metadata rather than plaintext. |
| Credential or setting for a Task (owner-wide or per Repository) | Job ENV entry (direct or referencing a Vault Secret) | Enterprise | Captured when a Task starts; secret entries override plain entries; within the same secrecy level, Repository-scoped entries override owner-wide entries. |
| Reusable environment-variable map for a Spec or Playground | ENV pack attached to the Spec or Playground | Enterprise | Stored encrypted in the Library and attachable to all or selected services. |

Flags such as `secret: true` and `sensitive: true` on template variables are form masking hints. They do not encrypt literal values written in Compose YAML or replace the Secret Vault.

## Generated password for a database

Keep a concrete placeholder in the Compose file and bind the variable through `path:` or `paths:` (avoid putting whole-node `$$var__DB_PASSWORD` directly as the value, which triggers a `whole_node_inline_var` warning):

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: placeholder

x-fibe.gg:
  variables:
    DB_PASSWORD:
      name: Database password
      random: true
      secret: true
      path: services.db.environment.POSTGRES_PASSWORD
```

In saved Spec imports, launches, and template-version switches, Fibe generates a 32-character lowercase hex value when no value is supplied, stores it encrypted with the Spec, and reuses the same value across all references and subsequent compiles. Standalone compile calls do not retain generated values across calls, so pass the stored value whenever a database password must stay stable across redeploys.

## Vault credential used by a Task (Enterprise)

Create an owner-bound Secret in the Secret Vault, then create a secret Job ENV entry referencing its Secret ID. Scope the entry to a Repository when only that Repository's Tasks should receive it. Values are captured when the Task is created, and secret entries are withheld from pull-request-triggered Tasks.

The API rejects Job ENV keys starting with `FIBE_`. Consult the [OpenAPI contract](https://whats.fibe.gg/native/openapi.json) for exact request fields and scopes.

## ENV pack for reusable settings (Enterprise)

Create an ENV pack in the Library for reusable environment maps, then attach it to a Spec or Playground and optionally choose which service names receive it. Keep high-privilege credentials in the Secret Vault or scoped Job ENV rather than in broadly attached packs.

## Docker Compose `secrets:`

Docker Compose also supports top-level and service-level `secrets:` for mounting secret files into containers. Use Compose `secrets:` when an application expects a mounted file and the deployment provides that secret source; this is separate from Fibe's Secret Vault.

## Avoid

- Putting provider API keys or passwords in image names, labels, URLs, `default:` values, or committed `.env` files.
- Treating `secret: true` or `sensitive: true` form hints as encrypted storage.
- Reusing one generated database password across unrelated Specs.
- Exposing a database with `fibe.gg/port` to work around private credential wiring.

## Related skills

- [recipe-random-and-secrets](recipe-random-and-secrets.md) for detailed variable and secret examples.
- [reference-template-variables](reference-template-variables.md) for declaration and binding rules.
- [fibe-security-access-and-integrations](fibe-security-access-and-integrations.md) for Secret Vault, Job ENV, and ENV packs.
