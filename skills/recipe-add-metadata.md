---
name: recipe-add-metadata
description: Use to configure `x-fibe.gg.metadata` fields including `description`, `category`, `source_defaults`, `preserve_ports`, and Enterprise execution settings (`job_mode`, `schedule_config`, `trigger_config`).
---

# Recipe: `x-fibe.gg.metadata`

Templates published to the Enterprise Bazaar require metadata. Private templates can omit `metadata`, though filling in `description` and `category` keeps Specs readable in launch forms.

## Minimum

```yaml
x-fibe.gg:
  metadata:
    description: "One-sentence summary of what launches when this template runs."
    category: "Web"
```

Both `description` and `category` are free-form strings.

## All recognized fields

```yaml
x-fibe.gg:
  metadata:
    description: "Wiki.js with Postgres documentation stack"
    category: "Productivity"
    source_defaults: true
    preserve_ports: false
    job_mode: false
    schedule_config:
      enabled: false
      cron: "0 * * * *"
      host_id: 1
    trigger_config:
      enabled: false
      event_type: push
      repo_url: ""
      branch: main
      repository_id: 1
      host_id: 1
```

| Field | Type | Edition | Purpose |
|---|---|---|---|
| `description` | string | Community & Enterprise | Spec form summary and Bazaar card description |
| `category` | string | Community & Enterprise | Template grouping and Bazaar category alignment |
| `source_defaults` | bool | Community & Enterprise | Auto-fills `repo_url` and `branch` from the source Repository on import |
| `preserve_ports` | bool | Community & Enterprise | Keeps raw Compose `ports:` instead of stripping them (ports 80 and 443 stay reserved for Traefik) |
| `job_mode` | bool | Enterprise | Marks the template as a one-shot Task |
| `schedule_config` | object | Enterprise | Cron or plain-language scheduled Task runs |
| `trigger_config` | object | Enterprise | Git push or pull-request triggered Task runs |

Put `job_mode`, `schedule_config`, and `trigger_config` inside `x-fibe.gg.metadata` so import and launch flows carry them consistently. Root-level mirrors under `x-fibe.gg` exist for compatibility, but root-only execution settings are not honored across all flows.

## Writing `description`

Write what others will see when they launch this template:

- Good: `"Wiki.js with Postgres: collaborative documentation server"`
- Good: `"Ruby on Rails web stack with Postgres, Redis, and Sidekiq workers"`
- Good: `"Nightly Postgres backup to S3"`
- Avoid: `"Web app"`, `"Stack"`, `"see README"`

Keep it to one or two plain-text sentences with no Markdown formatting.

## `category` conventions

Use a short noun phrase. `metadata.category` is a free-form string shown alongside the description; in Enterprise, the Bazaar's filterable category is selected from a curated list when creating or editing the template. Keep `metadata.category` aligned with one of those names:

- `Web`, `Productivity`, `CI`, `Operations`, `Development`, `Database`, `AI`, `Storage`, `Communication`, `Security`.

Broad categories improve discovery compared to niche labels.

## `source_defaults: true`

Set `source_defaults: true` when the template is meant to be imported from any Git Repository. When enabled and imported with a source Repository context, Fibe populates:

- `fibe.gg/repo_url` with the source Repository URL on services that declare `build:`, `working_dir:`, `fibe.gg/source_mount`, `fibe.gg/repo_url`, or `fibe.gg/branch`. Outside a `source_defaults: true` import, `working_dir` behaves as ordinary Compose.
- `fibe.gg/branch` with the source Repository ref on those same services.
- `trigger_config.repo_url` and `trigger_config.branch` when `job_mode: true` and `trigger_config` are present (Enterprise).

Explicitly authored `fibe.gg/repo_url` or `fibe.gg/branch` labels are preserved—`source_defaults` only fills missing values.

```yaml
x-fibe.gg:
  metadata:
    description: "CI test runner that executes npm test against the source Repository on push"
    category: "CI"
    source_defaults: true
    job_mode: true
    trigger_config:
      enabled: true
      event_type: push
      # repo_url and branch auto-fill from the source Repository
      repository_id: 1
      host_id: 1
```

## Execution settings in `metadata` (Enterprise)

Although the schema accepts `job_mode`, `schedule_config`, and `trigger_config` at both `x-fibe.gg.<key>` and `x-fibe.gg.metadata.<key>`, keep them under `x-fibe.gg.metadata`:

- Public templates expose one unified metadata payload.
- Import and launch flows read execution settings alongside `description` and `category`.
- `source_defaults` populates `trigger_config` inside the same `metadata` object.

If you also mirror those keys at the root of `x-fibe.gg`, keep both copies identical.

## Skipping metadata

Private one-off templates can omit `metadata` entirely and still validate and launch, though:

- They cannot be published to the Enterprise Bazaar without `description` and `category`.
- Launch forms fall back to generic titles instead of a clear summary.

## Variable-driven metadata

Metadata strings can be bound to variables if needed:

```yaml
x-fibe.gg:
  metadata:
    description: My app
    category: Web

  variables:
    DESCRIPTION:
      name: "Description"
      default: "My app"
      path: x-fibe.gg.metadata.description
    CATEGORY:
      name: "Category"
      default: "Web"
      path: x-fibe.gg.metadata.category
```

Most templates leave `description` and `category` fixed, but path bindings are valid when dynamic metadata is required.

## Pitfalls

- **Putting Markdown in `description`**: Bazaar renders `description` as plain text, so backticks, headings, and bold markers appear literally.
- **Placing `job_mode`, `schedule_config`, or `trigger_config` only at the root of `x-fibe.gg`**: the file may pass schema checks without applying the execution settings on import. Keep them inside `x-fibe.gg.metadata`.
- **Setting `source_defaults: true` without a source Repository**: Fibe leaves the template untouched and honors whatever explicit labels are present.
- **Omitting `description` before publishing**: Bazaar publishing requires a description.
- **Treating `description` as the template name**: the template name is set separately when creating or importing the template; `description` is the summary text.

## Related skills

[reference-x-fibe-gg-namespace](reference-x-fibe-gg-namespace.md), [decide-job-mode](decide-job-mode.md), [mode-schedule-cron](mode-schedule-cron.md), [mode-trigger-vcs](mode-trigger-vcs.md), [templates-publish-checklist](templates-publish-checklist.md).
