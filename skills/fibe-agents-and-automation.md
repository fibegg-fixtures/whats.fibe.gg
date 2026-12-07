---
name: fibe-agents-and-automation
description: Use to explain Fibe Agents (Community and Enterprise) and Enterprise Tasks, schedules, and Repository-triggered automation.
---

# Fibe Agents and automation

Use this guide when a workflow uses an AI coding Agent or runs finite automated work instead of a long-lived Playground.

## Agents (Community & Enterprise)

An Agent is an AI coding assistant running on its own Host runtime and driven through Bridge conversations (in the web app, iPhone/Mac app, CLI, or MCP). Agents run independently on a Host rather than inside a Playground side panel, and can inspect or operate resources the workspace authorizes through their scoped API key.

Store LLM provider API keys and CLI OAuth credentials in Fibe's Agent credential settings — never inside Compose files, Repository source, or logs.

Enterprise adds:
- **Agent Defaults**: personal configuration overrides layered over installation defaults.
- **Agent Presets**: reusable Agent configurations stored in the Library.
- **Library records**: Artefacts, Mutters (short Agent status/proof/blocker notes), Feedbacks, Conversations, and Memories.

## Tasks (Enterprise)

Use a Task for finite work such as CI test runs, database migrations, or backups. A Task runs a job-mode Spec (`x-fibe.gg.metadata.job_mode: true` with at least one `fibe.gg/job_watch: "true"` service and no exposed services). Every watched service must exit when its work completes so Fibe can record pass/fail status and tear down the run.

Use a Playground for applications and dev servers that should remain running. See [mode-job-task](mode-job-task.md) for full Task rules.

## Scheduled and Repository-triggered Tasks (Enterprise)

Enterprise Tasks can start automatically from:

- **Schedules** (`schedule_config`): 5-field POSIX cron expressions, standard macros (`@daily`, `@hourly`), or plain-language schedules (`every day at 9am`, `every 5 minutes`, `every weekday at 17:30`), with UTC default or an explicit timezone.
- **Repository triggers** (`trigger_config`): GitHub or Gitea `push` events on a configured branch, or `pull_request` events (opened, synchronized, reopened) matching the pull request's head branch.

Stateless Tasks (`persist_volumes: false`) may run overlapping firings in parallel; stateful Tasks (`persist_volumes: true`) queue overlapping runs one at a time so shared volumes stay consistent.

Confirm the Repository connection, branch or schedule expression, target Host, and Spec before enabling automation. Automation executes with the owner's scoped credentials and records activity in Audit Logs.

## Related skills

- [fibe-product-map](fibe-product-map.md) for the core resource model.
- [mode-job-task](mode-job-task.md) for finite Task configuration.
- [mode-schedule-cron](mode-schedule-cron.md) for scheduled Tasks.
- [mode-trigger-vcs](mode-trigger-vcs.md) for Repository-triggered Tasks.
- [fibe-security-access-and-integrations](fibe-security-access-and-integrations.md) for credential handling.
