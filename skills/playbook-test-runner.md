---
name: playbook-test-runner
description: Use to build an Enterprise Fibe template that runs a project's test suite on every git push or pull request using job-mode, `metadata.trigger_config`, and a watched service.
---

# Playbook: CI test runner on git push or PR (Enterprise)

A complete worked example combining job-mode, `metadata.trigger_config`, and a source-mounted watched service. Job-mode Tasks, `fibe.gg/job_watch`, and VCS triggers (`trigger_config`) are Enterprise features.

## Example: Node test runner

```yaml
services:
  test:
    image: node:22
    working_dir: /app
    volumes:
      - app_node_modules:/app/node_modules
    environment:
      NODE_ENV: test
      DATABASE_URL: "postgres://test:test@db:5432/test"
    depends_on:
      db:
        condition: service_healthy
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/start_command: sh -c "npm ci && npm test"
      fibe.gg/job_watch: "true"
      fibe.gg/production: "false"

  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: test
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s

volumes:
  app_node_modules:

x-fibe.gg:
  metadata:
    description: "Run npm test on every push"
    category: "CI"
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: push
      repo_url: https://github.com/owner/repo
      branch: main
      repository_id: 1
      host_id: 1
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      paths:
        - services.test.labels.fibe.gg/repo_url
        - x-fibe.gg.metadata.trigger_config.repo_url
    BRANCH:
      name: "Branch (exact branch name)"
      required: true
      default: "main"
      paths:
        - services.test.labels.fibe.gg/branch
        - x-fibe.gg.metadata.trigger_config.branch
```

## Test commands by framework

| Framework | `fibe.gg/start_command` |
|---|---|
| Node (npm) | `sh -c "npm ci && npm test"` |
| Node (yarn) | `sh -c "yarn install --frozen-lockfile && yarn test"` |
| Node (pnpm) | `sh -c "pnpm install --frozen-lockfile && pnpm test"` |
| Python (pip) | `sh -c "pip install -r requirements-test.txt && pytest"` |
| Python (poetry) | `sh -c "poetry install --with test && poetry run pytest"` |
| Ruby (Bundler) | `sh -c "bundle install && bundle exec rspec"` |
| Go | `sh -c "go mod download && go test ./..."` |
| Rust (Cargo) | `cargo test --locked` |
| Java (Gradle) | `./gradlew test` |
| Java (Maven) | `mvn -B test` |
| PHP (Composer) | `sh -c "composer install --no-interaction && vendor/bin/phpunit"` |

For large test suites, split work across multiple watched services running in parallel, each with `fibe.gg/job_watch: "true"`.

## Run results

Task results appear in the run history inside Fibe (list past Tasks and filter by Spec). Fibe does not post commit status checks back to GitHub or Gitea.

## Caching dependencies between runs

```yaml
services:
  test:
    volumes:
      - app_node_modules:/app/node_modules
      - npm_cache:/root/.npm
```

To reuse named cache volumes across separate Task runs on the same Host, enable persistent volumes (`persist_volumes`) on the Spec. Without persistent volumes, Task cleanup removes the Playground's volumes after each run. Note that stateful Tasks (`persist_volumes` enabled) queue overlapping runs one at a time, whereas stateless Tasks can run in parallel.

If setup time is dominated by package downloads or image pulls, optimize caching first: use persistent cache volumes, prebuilt toolchain images, or a registry mirror before raising test timeouts.

For Rust, cache Cargo's registry and `target/`:

```yaml
volumes:
  - cargo_registry:/root/.cargo/registry
  - rust_target:/app/target
```

## Parallel watched suites

If your suite can be partitioned:

```yaml
services:
  test-unit:
    # ... unit test configuration ...
    command: npm run test:unit
    labels:
      fibe.gg/job_watch: "true"

  test-integration:
    # ... integration test configuration ...
    command: npm run test:integration
    labels:
      fibe.gg/job_watch: "true"
```

Both services run in parallel, and both must exit `0` for the Task to succeed.

## Pull request triggers vs push triggers

For pull request triggers:

```yaml
trigger_config:
  enabled: true
  event_type: pull_request
  branch: develop        # exact PR source (head) branch — fires on opened, synchronize, reopened
  repository_id: 1
  host_id: 1
```

A `pull_request` trigger matches the PR's **source (head) branch** by exact name—wildcards such as `*` are not supported, and PRs merely targeting `branch` do not fire. Bind both `services.test.labels.fibe.gg/branch` and `x-fibe.gg.metadata.trigger_config.branch` to the same branch (as in the `BRANCH` variable above) so the container mounts the PR head branch. Fibe also injects `FIBE_BRANCH` (the PR head branch), `FIBE_COMMIT_SHA` (the PR head commit SHA), and `FIBE_TRIGGER_EVENT=pull_request` into the Task environment (see [reference-fibe-managed-env](reference-fibe-managed-env.md)) if your test command needs to check out the exact triggering commit. Secret Job ENV entries are automatically withheld on `pull_request`-triggered runs.

For push triggers:

```yaml
trigger_config:
  event_type: push
  branch: main           # exact branch name — fires when commits are pushed to main
```

Push triggers match pushes to that exact branch and test the latest commit on it.

## Generic templates with `source_defaults: true`

To reuse one test template across multiple Repositories without manual per-Repository edits:

```yaml
x-fibe.gg:
  metadata:
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: pull_request
      # repo_url and branch are populated from the source Repository
      repository_id: 1
      host_id: 1
```

When imported from a source-backed Repository, Fibe populates `repo_url` and `branch` from that Repository. Templates structured this way can also be published to the Enterprise Bazaar.

## Pitfalls

- **Unnecessary Dockerfile in dev/source-mounted mode**: an image-based test service (`image: node:22`, `image: python:3.12`) with `fibe.gg/production: "false"` does not need a Dockerfile. Verify that `fibe.gg/start_command` runs the test suite and exits.
- **`npm ci` failing on lockfile drift**: commit `package-lock.json` and keep it in sync with `package.json`.
- **Database fixtures not loaded before tests**: split migrations into a one-shot `migrate` service that completes before `test` starts:
  ```yaml
  migrate:
    image: my-app
    command: npm run migrate
    restart: "no"
    depends_on:
      db:
        condition: service_healthy

  test:
    depends_on:
      migrate:
        condition: service_completed_successfully
  ```
- **Tests that need an HTTP server**: run the server as an unwatched service (without `fibe.gg/job_watch` or `fibe.gg/port`) and point the watched test service at it over the Compose network. Job-mode rejects exposed services.
- **Hanging tests**: wrap test commands with `timeout` so a stuck suite exits non-zero rather than occupying the Host indefinitely.
- **Hiding cold setup behind large timeouts**: cache dependencies or prebuild heavy toolchains instead of stretching timeouts.

## Related skills

[mode-trigger-vcs](mode-trigger-vcs.md), [mode-job-task](mode-job-task.md), [recipe-source-mount](recipe-source-mount.md), [recipe-depends-on](recipe-depends-on.md), [decide-job-mode](decide-job-mode.md), [reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md).
