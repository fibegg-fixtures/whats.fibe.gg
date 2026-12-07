---
name: glossary
description: Define Fibe's core resource names, edition scope, and Compose terms.
---

# Glossary

Use these product terms consistently when authoring Specs, scripts, and guides for Fibe.

| Term | Edition | Meaning |
| --- | --- | --- |
| Host | Community & Enterprise | A Docker-capable machine (remote SSH or "This server") configured to run Fibe workloads. |
| Repository | Community & Enterprise | A connected Git repository (GitHub in both editions; managed Gitea and mirroring in Enterprise) used as source or build input. |
| Spec | Community & Enterprise | A saved Compose definition and launch configuration used to deploy a Playground or run a Task. |
| Playground | Community & Enterprise | A long-running environment deployed from a Spec on a Host. |
| Agent | Community & Enterprise | An AI coding assistant running on its own Host runtime and controlled through Bridge conversations, mobile/desktop apps, CLI, or MCP. |
| Task | Enterprise | A finite job-mode run (manual, scheduled, or VCS-triggered) that exits when watched services complete. |
| Team | Enterprise | A shared workspace created by installation administrators to own resources collaboratively. |
| Library | Enterprise | Workspace catalog for reusable Import Templates, Agent Presets, ENV packs, Artefacts, Mutters, Feedbacks, Conversations, and Memories. |
| Bazaar | Enterprise | Public catalog where published Templates and Agent Presets can be discovered and launched. |
| Secret Vault | Enterprise | Encrypted owner-bound storage for long-lived credentials referenced by ID. |
| ENV pack | Enterprise | Reusable encrypted environment-variable map stored in the Library and attached to Specs or Playgrounds. |
| Job ENV | Enterprise | Owner-wide or Repository-scoped environment entries (plain, encrypted, or Vault-backed) injected into Task runs. |
| Mutter | Enterprise | A short status, proof, blocker, or problem note posted by an Agent to the Library. |
| Audit Logs | Enterprise | Read-only history of actions and configuration changes across a workspace or installation. |
| Compose service | Community & Enterprise | A single container definition declared under `services:` in a Docker Compose document. |
| Fibe Compose label | Community & Enterprise | A `fibe.gg/*` service label that configures Fibe routing, source builds, zero-downtime rollouts, or Task watching. |

## Relationship at a glance

```
Repository + Compose definition + launch settings → Spec → long-running Playground
Job-mode Spec + trigger or schedule (Enterprise) → Task run
Team (Enterprise) → shared ownership of workspace resources
Host → Docker runtime for Playgrounds, Agents, and Tasks
```

## Related skills

- [fibe-product-map](fibe-product-map.md) for the full resource model.
- [fibe-feature-surface](fibe-feature-surface.md) for feature areas and edition boundaries.
- [reference-fibe-labels](reference-fibe-labels.md) for `fibe.gg/*` Compose labels.
