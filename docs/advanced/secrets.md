---
title: Secret Vault & Job ENV
description: Encrypted credential storage on Enterprise. Secret Vault for long-lived shared secrets; Job ENV for credentials Tasks need at run time.
slug: /advanced/secrets
sidebar_position: 7
image: /img/og/advanced-secrets.png
keywords: [secret vault, secrets, credentials, encrypted storage, Job ENV, environment variables, Enterprise]
---

:::info[Enterprise]
Secret Vault and Job ENV are Enterprise-only; Community installations do not include them.
:::

Fibe Enterprise provides two encrypted stores for credentials, depending on whether a value is shared across integrations and Agents or injected into Task runs.

## Secret Vault

Secret Vault is an encrypted store for long-lived credentials that must never appear in source code or Template bodies—such as external API tokens, third-party credentials, or signing secrets rotated periodically and reused across multiple workflows.

Authorized API clients can address a Secret by its key or ID. Supported Agent credentials and Job ENV entries can reference a same-owner Vault Secret explicitly. Vault entries are never substituted automatically into arbitrary Playground launches or Compose variables.

### Common uses

- An LLM provider API key used by Agents.
- A payment or third-party API key consumed by a scheduled Task.
- A webhook signing secret for an external service.
- An OAuth client secret for a custom integration.

### Security properties

- Values are encrypted at rest and listed by name; plaintext is shown only on explicit reveal.
- The value and description can be updated or deleted from the Vault page; the key name stays fixed.
- Creating, deleting, and revealing entries requires [recent authentication](/advanced/security/) under the account's password or enrolled security-factor policy. Updating a value or description checks active owner authority.

## Job ENV entries

Job ENV injects environment variables into **Task runs** so credentials reused across many runs do not need to be supplied on every launch.

Each Job ENV entry has one of two scopes:

- **Owner-wide**: injected into Task runs in the selected Personal or Team workspace (for example, a shared Slack webhook URL).
- **Repository-scoped**: injected only into Task runs linked to that specific Repository under the same owner (for example, separate deploy keys for Repository A and Repository B so neither sees the other's credentials).

When keys overlap, secret entries take precedence over plain entries; within the same secrecy class, a Repository-scoped entry overrides an owner-wide entry with the same key.

A Job ENV entry can store an encrypted value directly or reference a same-owner Vault Secret. Secret entries are always withheld from pull-request-triggered runs. Edits apply to future Task runs without altering inputs already captured by a running Task. Variable names beginning with `FIBE_` are reserved.

### Common uses

- A deploy token needed by a CI Task on every push.
- Cloud storage credentials used by a nightly backup Task.
- A webhook URL posted to by a scheduled summary Task.

## Where to keep each kind of value

| Value | Home |
| --- | --- |
| App-level launch configuration (app name, environment label) | Template variable |
| Generated database password retained with one Spec | Variable with `random: true` (reusing the Spec's saved value) |
| External API token (LLM provider, third-party API) | **Secret Vault** |
| Credential reused across Task runs | **Job ENV entry** (optionally referencing a Vault Secret) |
| Sensitive value supplied manually per launch | Variable marked `sensitive` |

## Anti-patterns

- **Never put a real secret in a Template `default:` field.** Source-linked Templates commit their contents to Git.
- **Never re-randomize a database password on every launch.** Existing persistent volumes become unreachable.
- **Avoid asking launchers to re-enter long-lived API keys.** Store them in Secret Vault instead.
- **Avoid duplicating a shared secret across multiple Job ENV entries.** Store it once in Secret Vault and reference it from each Job ENV entry.

## Audit

Creating, updating, deleting, and revealing a Vault Secret are recorded in [Audit Logs](/advanced/audit-log/). Ordinary metadata reads stay masked and do not expose plaintext. Explicit reveals re-check owner authority, permissions, and recent authentication before releasing the value; audit entries never contain secret values.

## FAQ

<details>
<summary>Can an Agent read arbitrary Vault secrets?</summary>

No. An Agent can use a same-owner Vault credential explicitly referenced in its supported credential configuration after permission checks pass. Normal Agent settings display only the reference, not the secret value, and referencing one secret does not grant access to other Vault entries.
</details>

<details>
<summary>Can Job ENV values appear in Task logs?</summary>

Task logs record whatever a job writes to stdout or stderr, so scripts must not echo credentials. Secret Job ENV entries are withheld from pull-request-triggered runs; push, scheduled, and manual runs capture their values when the run starts.
</details>

<details>
<summary>Are Vault values included in Data Backup exports?</summary>

No. [Data Backup](/advanced/backup/) exports Secret names and descriptions only—never plaintext values. After importing an archive, re-enter each Secret's value in **Secret Vault** before workloads relying on it run.
</details>

## Related

- [API Keys](/advanced/api-keys/): credentials for calling Fibe itself, separate from external service secrets.
- [Webhooks](/advanced/webhooks/) (Enterprise): outbound endpoints manage their own encrypted signing secrets.
- [Tasks](/concepts/tasks/) (Enterprise): workloads that consume Job ENV.
- Reference: [`decide-secrets-and-randoms`](/reference/decide-secrets-and-randoms/), [`recipe-random-and-secrets`](/reference/recipe-random-and-secrets/).
