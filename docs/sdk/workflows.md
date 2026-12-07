---
title: Common workflows
description: Launch, greenfield, template switching, pipelines, monitoring, and CI workflows.
slug: /sdk/workflows
sidebar_position: 8
sidebar_label: Common workflows
image: /img/og/sdk-workflows.png
keywords: [launch, greenfield, switch-template, pipeline, monitor, CI, GitHub Actions, fibe_launch, fibe_greenfield_create, fibe_playgrounds_switch_template]
---

Common workflows using the [CLI](/sdk/cli-reference/), [Go library](/sdk/go-library/), and [MCP tools](/sdk/tools-catalog/).

## Launch: existing source to running Playground

Use `fibe launch` to deploy from a single existing source: a Spec, a Compose file, a GitHub repository config, or an Enterprise Template. Use `fibe greenfield` (`fibe_greenfield_create`) only when Fibe should create new app-owned destination repositories from a starter snapshot.

### Via the CLI

```sh
fibe github apps connect

fibe launch --template demo --name demo --host 1 --version 1     # Enterprise Templates
fibe launch --spec starter --name demo --host staging
fibe launch --compose @docker-compose.yml --name demo --host staging
fibe launch owner/repo --host 1
fibe launch https://github.com/owner/repo --ref main --file deploy/fibe.yml
```

Positional arguments that look like `owner/repo`, a full URL, or `.git` resolve as repositories; other strings look up a Template or Spec by name. Bare numeric IDs are ambiguous, so pass `--template`, `--spec`, or `--template-version` explicitly.

Repository launches fetch the config file server-side, so a connected GitHub credential is required (either a GitHub App installation covering the repo or a GitHub OAuth/PAT connection). `--ref` selects only the config-file revision; service branch behavior still comes from the template itself. Add `--name` when the Playground name should differ from the repository basename.

When `--host` is omitted, the CLI falls back to `FIBE_HOST_ID` or the sole launchable Host. Compose and repository launches default `persist_volumes` from named volumes; pass `--persist-volumes=false` to force stateless behavior.

### Via MCP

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

See [`fibe_launch`](/reference/tools/launch/) for all parameters.

## Playground create: existing Spec with launch overrides

Use `fibe playgrounds create` (alias `fibe pg create`) when a Spec already exists and a new Playground only needs runtime overrides:

```sh
fibe pg create --name demo --spec starter --host staging \
  --service web.subdomain=demo \
  --service web.exposure_port=3000 \
  --service web.exposure_visibility=external \
  --service web.env_vars.RAILS_ENV=production
```

`--spec` and `--host` accept IDs or names. Repeated `--service` flags merge into the create payload and override values loaded from `-f`.

## Greenfield: starter snapshot to app-owned repositories

Use greenfield creation when a repository serves as a starter template. Fibe reads the selected config once, provisions new app-owned destination repositories, and launches a Playground from them.

```sh
fibe greenfield owner/repo --host 1 --git-provider github
fibe greenfield owner/repo@feature/foo --name my-app --github-account me --git-provider github
```

Community installations and Enterprise Teams create destination repositories on GitHub (`--git-provider github`). Enterprise Personal workspaces with Gitea configured can also use `--git-provider gitea`.

Via MCP:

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

`--github-account` and `--github-installation-id` select the GitHub App installation used to read the source config. `git_provider: "github"` controls where new destination repositories are created, using the account's GitHub OAuth connection.

See [`fibe_greenfield_create`](/reference/tools/greenfield-create/) for all parameters.

## Switch Template: update an existing Playground

:::info[Enterprise]
Template versions and switching are Enterprise-only; Community installations do not have Templates.
:::

Use [`fibe_playgrounds_switch_template`](/reference/tools/playgrounds-switch-template/) to replace a Playground's template, repositories, or services while keeping the same Playground ID and URL:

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

The tool provisions referenced repositories, creates a Template Version, switches the Spec, rolls out, and waits for completion. Fine-tune repository behavior with `provision_inputs` and `reuse_existing_repositories`.

## Multi-step pipelines

`fibe_pipeline` executes multiple MCP tool calls in one plan and passes outputs between steps with JSONPath:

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

Use `parallel: [...]` for independent steps and `for_each: ...` to iterate over arrays. Pipeline results are cached for five minutes and can be queried with `fibe_pipeline_result`.

## Live monitoring & alerting

Stream Agent and platform events in real time:

```sh
fibe monitor follow                         # filter with --agent, --type, or -q
```

Via MCP:

```jsonc
{ "tool": "fibe_monitor_follow", "args": { "type": "message", "q": "error" } }
```

`fibe monitor follow` and `fibe_monitor_follow` work in both editions for Agent `message` events. On Enterprise, streams also include Library `artefact` events (`"type": "message,artefact"`), and Agents can post short status notes with `fibe_mutter` while watching a Playground.

## CI integration

:::info[Enterprise]
Tasks (`fibe tasks`, `fibe wait task`) and Job ENV (`fibe job-env`) are Enterprise-only. On Community installations, use the same `FIBE_DOMAIN` and `FIBE_API_KEY` pattern with `fibe launch`, `fibe playgrounds rollout`, and `fibe playgrounds wait`.
:::

Mint a scoped API key, store it along with the installation URL as CI secrets, and invoke `fibe` from the workflow. This GitHub Actions job triggers an Enterprise Task on push and waits for completion:

```yaml
name: Deploy to staging
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      FIBE_DOMAIN: ${{ secrets.FIBE_DOMAIN }}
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

Triggering a Task requires `launch:write`, which is not restricted to a single Spec. Pair it with only the read scopes the workflow needs, restrict resource-scoped permissions where possible, and set a short expiration on CI keys.

Tasks also support per-run flags such as `--env-overrides`, `--only-service`, and `--except-service` for one-off adjustments; persistent values across runs belong in Job ENV or the job-mode Spec.

## Follow a long-running Task

:::info[Enterprise]
Tasks are Enterprise-only; Community installations do not have them.
:::

Stream logs while waiting for completion:

```sh
fibe tasks trigger --spec 42 -o json | jq -r '.id' | xargs -I {} sh -c '
  fibe tasks logs {} --follow &
  fibe wait task {} --status completed --timeout 1h
'
```

In Go, trigger the Task, range over `client.Tasks.LogsStream(ctx, id, "", nil)` in one goroutine while `WaitForStatus` runs in another, and cancel the stream context once the wait finishes.

## Webhook-driven automation

:::info[Enterprise]
Webhooks and Tasks are Enterprise-only; Community installations do not have them.
:::

Subscribe a webhook to completion events so an external receiver can post notifications, open tickets, or trigger downstream work:

```sh
fibe webhooks create -f - <<'JSON'
{
  "url": "https://relay.example.com/fibe-task-done",
  "events": ["playground.completed"],
  "secret": "rotate-this-monthly"
}
JSON
```

Job-mode Playgrounds emit `playground.completed` (and Tasks emit `task.completed`). Use `event_filters` to narrow an endpoint to specific resource IDs, and run `fibe webhooks event-types` to list supported events. See [Webhooks](/advanced/webhooks/).

## Switching installations

Save a profile per installation and switch cleanly between them:

```sh
fibe auth login --profile staging --domain https://fibe.staging.example.net
fibe auth login --profile prod    --domain https://fibe.example.net

fibe auth use staging
fibe playgrounds list                  # targets staging

fibe --profile prod playgrounds list   # one-off against prod without changing active profile
```

Use separate API keys for each installation.

## Custom integrations

Use the [Go library](/sdk/go-library/) for custom dashboards, chat bots, operational tooling, or synthetic checks when a compiled client is a better fit than shelling out to the CLI.

## Next step

When a command or MCP call fails, see [Troubleshooting](/sdk/troubleshooting/).
