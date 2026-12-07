---
name: fibe-resource-lifecycles
description: Use to explain how Fibe resources relate, change, run, and are removed across Community and Enterprise.
---

# Fibe resource lifecycles

Use this guide to trace how Fibe resources depend on one another and how changes take effect. Consult the API reference for exact status strings, preconditions, and deletion cascades.

## Host

A Host is a Docker-capable machine registered with Fibe — either a remote SSH server (manual setup or guided Autoconnect) or "This server" (the installation server itself). Confirm the Host is connected and healthy before deploying a Playground, Agent, or Task.

Use the Host connection test after changing SSH or access settings, and inspect Host runtime status when a workload fails to start. Before removing a Host, check running Playgrounds, Agents, and persistent volumes stored on it.

## Repository

A Repository links Git source (GitHub in both editions; managed Gitea and repository mirroring in Enterprise) to Fibe so Specs can build images or mount source trees. If credentials, branch names, or permissions change, verify the Repository connection and any Specs that reference it before redeploying.

## Spec

A Spec defines the Compose document, template variables, mounted files, and registry credentials used to launch workloads. Enterprise Specs also hold ENV pack attachments, `job_mode` settings, schedules, and VCS triggers.

Editing a Spec updates its saved definition for future deploys and explicit rollouts; an already-running Playground keeps its current deployment until rolled out or updated.

## Playground

A Playground is a long-running deployment of a Spec on a Host. Inspect its status, service readiness, container logs, and read-only debug diagnostics (`fibe playgrounds debug`) to verify runtime behavior.

Lifecycle actions (rollout, hard restart, stop, start, retry compose, maintenance mode) run asynchronously. Poll or wait on service readiness (`--readiness services`) after triggering an action rather than assuming an accepted request is already serving traffic.

Before deleting a Playground or switching its Spec, check whether persistent volumes hold data that must survive. Files written only inside a container's ephemeral layer are lost on recreation.

## Task (Enterprise)

A Task is a finite job-mode run created from a Spec with `job_mode: true`, at least one service marked `fibe.gg/job_watch: "true"`, and no exposed services. Tasks run until all watched services exit, record exit status and logs, and tear down the ephemeral runtime. A long-running server belongs in a Playground, not a Task.

Tasks can be triggered manually, rerun, canceled, scheduled (with cron or plain-language expressions), or triggered by Repository push and pull-request events. Job ENV values are captured when a Task is created, so later edits affect future runs. Stateful Tasks (`persist_volumes: true`) queue overlapping runs one at a time instead of running them concurrently.

## Team ownership (Enterprise)

Installation administrators create Teams to give members a shared workspace. Every resource belongs to either a Personal workspace or one Team; cross-owner references (such as a Personal Host referenced by a Team Spec) are rejected. Review Audit Logs to track changes across shared resources.

## Agent and Library

- **Agent** (Community & Enterprise): runs on its own Host runtime and communicates via Bridge conversations. An Agent manages its own provider credentials, configuration, mounted files, and conversation history. Inspect runtime status before rotating credentials or purging volumes.
- **Library** (Enterprise): stores reusable Import Templates, Agent Presets, ENV packs, Artefacts, Mutters, Feedbacks, Conversations, and Memories. Attaching or detaching an ENV pack on a Spec or Playground takes effect on the next compile or rollout and keeps the pack scoped to its owner.

## Safe change sequence

1. Confirm the workspace owner (Personal or Team) and current resource state.
2. Check dependent Hosts, Repositories, Specs, Playgrounds, or Tasks.
3. Verify whether persistent volumes or credentials will be affected.
4. Apply the change through the UI, CLI, API, or MCP tool.
5. Re-read the resource and wait for readiness or completion.

## Related skills

- [fibe-product-map](fibe-product-map.md) for resource relationships.
- [fibe-security-access-and-integrations](fibe-security-access-and-integrations.md) for ownership and credential handling.
- [common-errors-and-fixes](common-errors-and-fixes.md) for Compose and runtime troubleshooting.
