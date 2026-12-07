---
name: fibe-security-access-and-integrations
description: Use for Fibe resource ownership, API access, Secret Vault, ENV packs, Job ENV entries, and safe credential handling across Community and Enterprise.
---

# Fibe security, access, and integrations

Use this guide when a workflow depends on resource ownership, API authorization, or where credentials should live.

## Personal and Team ownership

- **Community** runs a single Personal workspace created during initial `/setup`, with API keys, session management, and Git connections.
- **Enterprise** supports multiple user accounts and **Teams**. Installation administrators create Teams to provide shared workspaces; Team ownership shares resources only with Team members and never makes them public.

Every Host, Repository, Spec, Playground, Agent, Task, Vault Secret, and ENV pack belongs to one owner (a Personal workspace or a Team). Cross-owner references are rejected; verify both the workspace owner and API key scopes before referencing an ID.

## Secret Vault (Enterprise)

The Secret Vault stores owner-bound credentials encrypted at rest. Each Secret has a key and optional description; ordinary reads return metadata without exposing the plaintext value.

Use the Secret Vault for long-lived credentials needed by Tasks or integrations. Secret Job ENV entries can reference a Vault Secret by ID when the caller holds the `secrets:read` scope. Keep raw credentials out of Compose files, source Repositories, and logs.

## Job ENV (Enterprise)

Job ENV entries supply named environment variables to Task runs. An entry can apply across an owner or be scoped to a single Repository, and can hold either a direct encrypted value or a Vault Secret reference.

Precedence and safety rules:
- Secret entries override plain entries with the same key.
- Within the same secrecy level, Repository-scoped entries override owner-wide entries.
- Secret entries are withheld from pull-request-triggered runs; push, scheduled, and manual runs receive configured secret entries.
- Keys beginning with `FIBE_` are rejected because that prefix is reserved for Fibe run context.
- Values are captured when a Task is created, so later edits apply to subsequent runs.

## ENV packs (Enterprise)

ENV packs are reusable environment-variable maps stored encrypted at rest in the Library and scoped to their owner. Attach an ENV pack to a Spec or Playground and optionally restrict which service names receive it.

Choose the right storage mechanism:
- **Job ENV**: Task-specific or Repository-scoped values and credentials.
- **ENV pack**: reusable configuration attached to Specs or Playgrounds.
- **Secret Vault**: long-lived owner-bound credentials referenced by ID.

## Compose variables and form hints

Template variables under `x-fibe.gg.variables` parameterize Specs and bind to YAML paths. Flags such as `secret: true` and `sensitive: true` control form masking; they do not encrypt literals written in a Compose document or replace Vault storage. See [reference-template-variables](reference-template-variables.md) and [recipe-random-and-secrets](recipe-random-and-secrets.md).

## Audit Logs (Enterprise)

Audit Logs provide a read-only history of actions across the workspace or installation. Secret values are excluded from audit metadata.

## Related skills

- [fibe-feature-surface](fibe-feature-surface.md) for Community and Enterprise feature areas.
- [fibe-resource-lifecycles](fibe-resource-lifecycles.md) for resource lifecycle rules.
- [decide-secrets-and-randoms](decide-secrets-and-randoms.md) for choosing credential storage.
- [recipe-random-and-secrets](recipe-random-and-secrets.md) for Compose variable examples.
