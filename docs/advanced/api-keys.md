---
title: API Keys
description: Create owner-scoped bearer credentials with granular permissions for scripts, the CLI, and the Fibe SDK.
slug: /advanced/api-keys
sidebar_position: 6
image: /img/og/advanced-api-keys.png
keywords: [API keys, authentication, scopes, programmatic access, CLI, integration]
---

API keys authenticate HTTP requests from scripts, CI jobs, the `fibe` CLI, and the Go SDK. Treat each key like a password, issue a dedicated key per integration, and grant only the scopes that workflow requires.

## Owner and authority

Every API key belongs to the workspace selected when it is created: Personal on Community and Enterprise, or a Team workspace on Enterprise. A key's scopes never bypass resource-owner checks, and switching workspaces in a client cannot widen the key's access. On Enterprise, Team keys also check active Team membership or service-principal authority.

## Available scopes

The exact scope required by each endpoint is declared in the installation's OpenAPI specification and shown in the key creation form.

### Community and Enterprise scopes

| Area | Scopes |
| --- | --- |
| Hosts and workloads | `hosts:read`, `hosts:write`, `hosts:delete`, `hosts:manage`; `playgrounds:read`, `playgrounds:write`, `playgrounds:delete`, `playgrounds:manage`; `launch:write` |
| Source and definitions | `repositories:read`, `repositories:write`, `repositories:delete`; `specs:read`, `specs:write`, `specs:delete`; `import_templates:read`; `git_credentials:read` |
| Agents and monitoring | `agents:read`, `agents:write`, `agents:delete`; `monitor:read` |
| Key management | `keys:manage` |

### Enterprise-only scopes

:::info[Enterprise]
These scopes are available on Enterprise installations; Community installations reject them when creating a key.
:::

| Area | Scopes |
| --- | --- |
| Templates | `import_templates:write` |
| Library, conversations, and presets | `artefacts:read`, `artefacts:write`, `artefacts:delete`; `mutters:read`, `mutters:write`; `feedbacks:read`, `feedbacks:write`, `feedbacks:delete`; `conversations:read`, `conversations:write`, `conversations:delete`, `conversations:manage`; `memories:read`, `memories:write`, `memories:delete`, `memories:manage`; `agent_presets:read`, `agent_presets:write` |
| Credentials and integrations | `webhooks:read`, `webhooks:write`, `webhooks:delete`; `secrets:read`, `secrets:write`, `secrets:delete`, `secrets:manage`; `job_env:read`, `job_env:write`, `job_env:delete`, `job_env:manage`; `env_packs:read`, `env_packs:write`, `env_packs:delete`, `env_packs:manage` |

`:manage` scopes expand to `read`, `write`, and `delete` for their resource family (`hosts:manage` and `playgrounds:manage` on both editions; `secrets:manage`, `job_env:manage`, `env_packs:manage`, `conversations:manage`, and `memories:manage` on Enterprise). The wildcard scope `*` is reserved for installation administrators.

## Create and manage a key

1. Open **Profile → Advanced Settings → API Keys** and confirm the active workspace (Personal, or Team on Enterprise).
2. Enter a descriptive label, choose the minimum scopes required, and set an expiry if the integration has a fixed lifetime.
3. Create the key and store the returned secret in a password manager or secret store. Regular key values are shown only once.
4. Use **Rotate** to issue a replacement secret (invalidating the previous secret immediately), **Expire** to disable a key without deleting its record, or **Delete** to remove it permanently. Check connected automation before rotating.

Keys marked for Agent use store an encrypted value that can be attached to an Agent runtime and revealed only after a recent-authentication check. Enable Agent access only on keys intended for Agents.

On Enterprise, Personal accounts have a default quota of 20 undeleted API keys, including expired keys. Deleting a key frees a slot, and administrators can inspect or adjust owner quotas under [Limits & Quotas](/advanced/limits/). Community installations do not apply API key quotas.

<figure className="screenshot">
  <img src="/img/screens/community/api-key.jpg" alt="Create API Key dialog with label, expiry and per-resource scopes" loading="lazy" />
  <figcaption>Create API Key: grant only the scopes an integration needs.</figcaption>
</figure>

## Use a key

Send the key in the HTTP `Authorization` header:

```http
Authorization: Bearer <FIBE_API_KEY>
```

For CLI profiles and environment variables, see [SDK authentication](/sdk/authentication/). Never place API keys in URLs, client-side browser code, logs, or source control.

## Related

- [Security & Sessions](/advanced/security/): recent authentication and session controls.
- [Secret Vault & Job ENV](/advanced/secrets/) (Enterprise): workload credentials, separate from Fibe API authentication.
- [API reference](/api/): endpoint contracts and authentication requirements.
