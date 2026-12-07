---
name: reference-fibe-managed-env
description: Use to identify Fibe-managed environment variables reserved for Compose interpolation, image builds, Enterprise Task runs, and Agent containers.
---

# Reference: Fibe-managed environment variables

Fibe injects specific `FIBE_*` values into Compose interpolation, Docker builds, Enterprise Task runs, and Agent containers. Treat these names as platform-owned: do not declare Spec variables or service `environment:` entries that overwrite them. Use application-specific names for app configuration.

## Compose interpolation

| Variable | Scope | Purpose |
| --- | --- | --- |
| `FIBE_SERVICES_<SERVICE_TOKEN>_PATH` | Compose interpolation for source-backed services | Absolute path to a service's checked-out source on the Host. `<SERVICE_TOKEN>` is the service name uppercased with non-alphanumeric characters replaced by `_`. |

This value is expanded during Compose interpolation and is not automatically exposed inside a running container unless passed explicitly to another application variable.

## Task run context (Enterprise)

Enterprise Task runs receive these environment variables when the corresponding run context is present:

| Variable | Meaning |
| --- | --- |
| `FIBE_REPOSITORY_URL` | Resolved Repository URL. |
| `FIBE_REPOSITORY_OWNER` | Repository owner parsed from the URL. |
| `FIBE_REPOSITORY_NAME` | Repository name. |
| `FIBE_REPOSITORY_ID` | Fibe Repository ID. |
| `FIBE_SPEC_ID` | Fibe Spec ID. |
| `FIBE_PLAYGROUND_ID` | Task Playground ID. |
| `FIBE_BRANCH` | Resolved source branch. |
| `FIBE_COMMIT_SHA` | Commit SHA associated with the run, when available. |
| `FIBE_TRIGGER_EVENT` | Event that started the run (for example `push`, `pull_request`, or schedule). |

Job ENV entries cannot define keys starting with `FIBE_`. Use Secret Vault and Job ENV for private Task credentials.

## Image build arguments

| Build argument | Purpose |
| --- | --- |
| `FIBE_BUILD_TIME` | Timestamp associated with the image build. |
| `FIBE_BUILD_GIT_COMMIT_SHA` | Source commit SHA associated with the image build. |

Declare matching `ARG` instructions in the `Dockerfile` to read these during builds. Build arguments do not automatically become runtime container `ENV` variables.

## Agent container identity

Agent containers receive managed runtime values including:

| Variable | Purpose |
| --- | --- |
| `FIBE_DOMAIN` | Control origin URL for the Fibe installation. |
| `FIBE_AGENT_ID` | Agent ID. |
| `FIBE_HOST_ID` | Host ID where the Agent runs. |
| `FIBE_API_KEY` | Linked API key provisioned for the Agent, when configured. |
| `FIBE_WORKSPACE_PATH` | Managed Agent workspace path on the container filesystem. |

Do not override these in custom Agent environment variables.

## Validation

Compose validation warns whenever a service `environment:` block defines any of the reserved `FIBE_*` keys above or matches `FIBE_SERVICES_<TOKEN>_PATH`. Unrelated application keys (such as `FIBE_DB_PASS`) do not trigger that warning. See the [Fibe Compose schema](https://whats.fibe.gg/reference/json-schema/) and [OpenAPI contract](https://whats.fibe.gg/native/openapi.json).

## Related skills

- [mode-job-task](mode-job-task.md) for Enterprise Task configuration.
- [reference-validation-pipeline](reference-validation-pipeline.md) for Compose validation stages.
- [fibe-agents-and-automation](fibe-agents-and-automation.md) for Agents and automation workflows.
