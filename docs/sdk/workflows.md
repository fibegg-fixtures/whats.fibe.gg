---
title: Common workflows
description: Launch, greenfield, template switching, pipelines, monitoring, and CI workflows.
slug: /sdk/workflows
sidebar_position: 8
sidebar_label: Common workflows
image: /img/og/sdk-workflows.png
keywords: [launch, greenfield, switch-template, pipeline, monitor, CI, GitHub Actions, fibe_launch, fibe_greenfield_create, fibe_playgrounds_switch_template]
---

Common workflows for the [CLI](/sdk/cli-reference/), [Go library](/sdk/go-library/), and [MCP tools](/sdk/tools-catalog/).

## Launch: existing source to running Playground

Use this when you already have a template, Spec, Compose file, or GitHub repo config. `fibe launch` starts from exactly one source; use `fibe_greenfield_create` only when Fibe should create new app-owned repo destinations from a snapshot.

### Via the CLI

```sh
fibe github apps connect

fibe launch --template demo --name demo --host 1 --version 1
fibe launch --spec starter --name demo --host next
fibe launch --compose @docker-compose.yml --name demo --host next
fibe launch owner/repo --host 1
fibe launch https://github.com/owner/repo --ref main --file deploy/fibe.yml
```

Bare positional sources resolve as repositories when they look like `owner/repo`, a full URL, or `.git`; otherwise the CLI looks for a template or Spec by name. Bare numeric sources are ambiguous, so use `--template`, `--spec`, or `--template-version`.

A connected GitHub credential is required because Fibe fetches the config server-side: either a GitHub App installation that covers the repo, or a connected GitHub OAuth/PAT connection (which works even for public repos without an App installation). `--ref` selects only the config-file revision; service branch behavior still comes from the template itself. If the repo basename is not the name you want, add `--name`.

When `--host` is omitted, the CLI uses `FIBE_HOST_ID` or the only launchable Host. Compose/repo launches default `persist_volumes` from named volumes; pass `--persist-volumes=false` to force stateless behavior.

### Via MCP

For an AI agent:

```jsonc
{
  "tool": "fibe_launch",
  "args": {
    "repository_url": "owner/repo",
    "github_ref": "main",
    "config_path": "deploy/fibe.yml",
    "host_id_or_name": "1"
  }
}
```

See [`fibe_launch`](/reference/tools/launch/) for the full parameter list.

## Playground create: existing Spec with launch overrides

Use this when the Spec already exists and you only need a new Playground with a few launch-specific service settings.

```sh
fibe pg create --name demo --spec starter --host next \
  --service web.subdomain=demo \
  --service web.exposure_port=3000 \
  --service web.exposure_visibility=external \
  --service web.env_vars.RAILS_ENV=production
```

`--spec` and `--host` accept IDs or names. Repeated `--service` flags merge into the create payload and win over values loaded from `-f`.

## Greenfield: repo snapshot to app-owned repos

Use this when the repo is a starting template. Fibe reads the selected config once, creates new app-owned destination repo(s), then launches normally.

```sh
fibe greenfield owner/repo --host 1
fibe greenfield owner/repo@feature/foo --name my-app --github-account me
```

For an AI agent:

```jsonc
{
  "tool": "fibe_greenfield_create",
  "args": {
    "repository_url": "owner/repo@feature/foo",
    "name": "my-app",
    "host_id_or_name": "1",
    "git_provider": "github"
  }
}
```

`--github-account` and `--github-installation-id` select the GitHub App installation used to read the source config. `git_provider: "github"` controls where the new destination repos are created and uses the user's GitHub OAuth connection.

See [`fibe_greenfield_create`](/reference/tools/greenfield-create/) for the full parameter list.

## Switch Template: rewrite an existing Playground

:::info[Enterprise]
Template versions are Enterprise-only; Community installations cannot switch Templates.
:::

Use [`fibe_playgrounds_switch_template`](/reference/tools/playgrounds-switch-template/) to change a Playground's template, repositories, or services without changing its ID or URL.

```jsonc
{
  "tool": "fibe_playgrounds_switch_template",
  "args": {
    "id_or_name": 42,
    "mode": "apply",
    "template_body": "<new compose template>",
    "provision_missing_repositories": "gitea",
    "wait": true,
    "confirm": true
  }
}
```

The tool provisions referenced repositories, creates a Template Version, switches the Spec, rolls out, and waits. Tune repository handling with `provision_inputs` and `reuse_existing_repositories`. The Playground ID remains unchanged.

## Multi-step pipelines

`fibe_pipeline` runs several MCP calls and passes results between them with JSONPath.

```jsonc
{
  "tool": "fibe_pipeline",
  "args": {
    "steps": [
      {
        "id": "make_pg",
        "tool": "fibe_launch",
        "args": {
          "repository_url": "me/auth-service",
          "github_ref": "main",
          "host_id_or_name": "1"
        }
      },
      {
        "id": "wait_ready",
        "tool": "fibe_playgrounds_wait",
        "args": {
          "id_or_name": "$.make_pg.playground_id",
          "status": "running",
          "timeout": "5m"
        }
      }
    ],
    "return": "$.make_pg"
  }
}
```

Use `parallel: [...]` for independent steps and `for_each: ...` for arrays. `fibe_pipeline_result` can query results cached for five minutes.

This reduces agent round trips by keeping launch, wait, and return steps in one plan.

## Live monitoring & alerting

Tail events as they happen:

```sh
fibe monitor follow                         # CLI (filter with --agent, --type, -q)
```

Or, from an agent:

```jsonc
{ "tool": "fibe_monitor_follow", "args": { "type": "message,artefact", "q": "error" } }
```

Agents produce these events, so filter by agent, event type, or text. Pair the progress stream with `fibe_mutter` when an agent should watch a Playground and report notable events.

## CI integration

Mint a scoped API key, set it as a CI secret, run `fibe` from a workflow. Example: a GitHub Actions job that triggers a Task on push and waits for the result.

```yaml
name: Deploy to staging
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      FIBE_API_KEY: ${{ secrets.FIBE_API_KEY }}
    steps:
      - name: Install fibe
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          gh release download --repo fibegg/sdk --pattern '*_linux_amd64.tar.gz' --output - | tar xz
          sudo mv fibe /usr/local/bin/

      - name: Pass the branch to the job
        run: fibe job-env set BRANCH=${{ github.ref_name }}

      - name: Trigger deploy task
        id: deploy
        run: |
          set -e
          OUT=$(fibe tasks trigger --spec 42 -o json)
          ID=$(echo "$OUT" | jq -r '.id')
          echo "task_id=$ID" >> $GITHUB_OUTPUT

      - name: Wait for completion
        run: fibe wait task ${{ steps.deploy.outputs.task_id }} --status completed --timeout 30m

      - name: Get logs on failure
        if: failure()
        run: fibe tasks logs ${{ steps.deploy.outputs.task_id }}
```

The API key here is intentionally small but not Spec-confined: `launch:write` is required to trigger the run, and it is not a granular per-Spec scope. Add only the read scopes the workflow needs, restrict those resource-backed scopes where possible, and use a short expiration for CI keys.

Tasks support a few per-run flags such as `--env-overrides`, `--only-service`, and `--except-service`. Use those for one-off runs; values that should survive across runs still belong in Job ENV (the `job-env set` step above) or in the job-mode Spec.

## Babysit a long-running Task

:::info[Enterprise]
Tasks are Enterprise-only; Community installations do not have them.
:::

For a CI workflow that waits but also reports progress, use `--follow` semantics:

```sh
fibe tasks trigger --spec 42 -o json | jq -r '.id' | xargs -I {} sh -c '
  fibe tasks logs {} --follow &
  fibe wait task {} --status completed --timeout 1h
'
```

Or, from a Go program with the library: spawn the task, then range over `client.Tasks.LogsStream(ctx, id, "", nil)` in one goroutine while waiting for the terminal status in another (or just shell out to `fibe wait task`). Cancel one when the other returns.

## Webhook-driven automation

:::info[Enterprise]
Webhooks and Tasks are Enterprise-only; Community installations do not have them.
:::

Subscribe a webhook to "Task completed" events; let the receiver decide what's next (post to Slack, file a ticket, kick off another Task). The CLI manages webhook subscriptions:

```sh
fibe webhooks create -f - <<'JSON'
{
  "url": "https://relay.example.com/fibe-task-done",
  "events": ["playground.completed"],
  "secret": "rotate-this-monthly"
}
JSON
```

Tasks emit `playground.*` events (they're job-mode playgrounds). Use `event_filters` to pin an event to specific resource IDs, and `fibe webhooks event-types` to list every event. See [Webhooks](/advanced/webhooks/) for the full subscription model.

## Switching environments

Maintain two profiles and switch with one command:

```sh
fibe auth login --profile local --domain https://fibe.example.net
fibe auth login --profile prod    --domain https://fibe.gg

fibe auth use local
fibe playgrounds list             # against your installation

fibe --profile prod playgrounds list   # one-off against prod, doesn't change active
```

Use separate API keys for each environment.

## Build something custom

Use the [Go library](/sdk/go-library/) for custom dashboards, chat integrations, backup tools, or synthetic traffic when the CLI lacks the needed operation.

## Next step

When things go sideways, [Troubleshooting](/sdk/troubleshooting/) covers what to look at.
