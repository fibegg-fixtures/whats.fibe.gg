---
title: What deleting or disabling affects
description: Before disabling or deleting a Host, Agent, Repository, Playground, or API key — what cascades, what is blocked for safety, and what touches data.
slug: /operate/cleanup-and-cascades
sidebar_position: 2
image: /img/og/operate-cleanup-and-cascades.png
keywords: [delete, disable, cleanup, cascade, Host, Agent, Repository, API key, data safety, destroy]
---

Fibe guards destructive operations against accidental data loss. Actions that would break running dependencies are **blocked** until those dependencies are cleared, and operations that permanently remove data ask for confirmation first.

## At a glance

| Action | Effect | Data |
| --- | --- | --- |
| **Disable a Host** | Blocks new launches, schedules, and triggered runs (Enterprise), and pauses automatic repair. Running Playgrounds and Agent chats stay on the Host until stopped or removed. | Kept |
| **Delete a Host** | **Blocked** while Playgrounds or Tasks (Enterprise) remain attached — move or destroy them first. Agent chats on the Host are removed automatically and do not block deletion. On a **This server** self-host, deleting the Host frees the switch to be re-attached later. The underlying machine and external data are never erased. | Kept |
| **Stop an Agent** | Shuts down the Agent container while keeping its Host workspace. Restarting resumes it. | Kept |
| **Clean up / purge an Agent** | Stops the Agent container and permanently deletes its workspace, volumes, and local message history. | **Deleted** |
| **Delete an Agent** | Stops and removes its chat runtime, workspace, and message history. Playgrounds are independent and unaffected. | Chat workspace deleted; Playgrounds unaffected |
| **Rotate / revoke an API key** | Running Agents linked to that key **redeploy** to pick up the change (or fall back to stored provider credentials). Nothing is deleted. | Kept |
| **Delete a Repository** | **Blocked** while any Spec still references it. Enterprise Templates imported from the Repository are *not* blockers: they keep working but lose their source link, so repoint or detach them first if needed. | n/a |
| **Expire a Playground** | Clean working tree → destroyed (containers, non-persisted volumes, and record). Uncommitted Git changes → **parked in `has changes` state, not destroyed**. | Volumes kept only if persistence is enabled |
| **Destroy a Playground** | Always tears down containers, non-persisted volumes, and the Playground record — **including uncommitted Git changes**. Commit or push before destroying. | Volumes kept only if persistence is enabled |

## What happens to named volumes

Routine lifecycle actions never remove named volumes. During teardown, the Spec's **Stateful (Persist Volumes)** setting controls retention:

| Action | Named volumes |
| --- | --- |
| Stop | Always kept |
| Rollout / Hard restart | Always kept |
| Destroy or expiration | Kept only when **Stateful (Persist Volumes)** is enabled |

## Three safety rules

- **Running dependencies block deletion.** A Host cannot be deleted while Playgrounds or Tasks live on it, and a Repository cannot be deleted while a Spec references it. Fibe lists the blocking resources so they can be cleared first.
- **Disabling is reversible; deleting and purging are not.** Re-enabling a Host restores placement and maintenance. **Clean up / Purge Volumes** and **Destroy** permanently remove container data after confirmation.
- **Configuration outlives any runtime.** Agent settings, mounted files, credentials, and Enterprise Templates live in Fibe rather than inside containers. Stopping, restarting, or purging a runtime never deletes saved configuration.

## See also

- [Agents: Stop or clean up](/concepts/agents/#stop-or-clean-up): what an Agent keeps versus deletes.
- [Hosts](/concepts/hosts/): Host maintenance, disabling, and safe removal.
- [Playgrounds: Data durability](/concepts/playgrounds/#data-durability): what survives a restart or rollout.
- [What Fibe recovers on its own](/operate/automatic-recovery/): transient states that clear automatically.
