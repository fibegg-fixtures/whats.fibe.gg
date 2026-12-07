---
title: Fibe Compose JSON Schema
description: Versioned JSON Schema for editor autocomplete and CI validation of Fibe Compose Specs, fibe.gg labels, and x-fibe.gg variables.
slug: /reference/json-schema
sidebar_label: JSON Schema
sidebar_position: 99
image: /img/og/reference-json-schema.png
keywords: [Fibe, JSON Schema, Compose, validation, autocomplete]
tags: [reference, schema, compose]
format: md
---

The Fibe Compose JSON Schema defines the Compose document structure, `fibe.gg/*` service labels, `x-fibe.gg` settings block, and variable declarations accepted by Fibe Specs. Use it for editor autocompletion and early syntax validation before uploading or launching a Spec.

## Download the schema

- [Versioned Fibe Compose schema](https://whats.fibe.gg/schemas/fibe-compose.v1.schema.json)
- [Schema alias](https://whats.fibe.gg/schema.json)
- [OpenAPI specification](https://whats.fibe.gg/native/openapi.json)

Use the versioned URL (`fibe-compose.v1.schema.json`) in projects that need a stable schema path.

## Use in an editor

In VS Code with the YAML extension, associate the schema with Compose filenames in `.vscode/settings.json`:

```json
{
  "yaml.schemas": {
    "https://whats.fibe.gg/schemas/fibe-compose.v1.schema.json": [
      "compose.yml",
      "compose.yaml",
      "docker-compose.yml",
      "docker-compose.yaml"
    ]
  }
}
```

Or attach it to an individual Compose file with a language-server comment at the top:

```yaml
# yaml-language-server: $schema=https://whats.fibe.gg/schemas/fibe-compose.v1.schema.json
services:
  web:
    image: nginx:alpine
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
```

## Validate in CI

Run any JSON Schema validator supporting the schema dialect—for example, `check-jsonschema`:

```sh
pipx run check-jsonschema \
  --schemafile https://whats.fibe.gg/schemas/fibe-compose.v1.schema.json \
  compose.yaml
```

## Supported label set

The schema defines the supported `fibe.gg/` labels and their accepted types and values. For full label semantics, defaults, and examples, see [`reference-fibe-labels`](/reference/reference-fibe-labels/).

## Variables

Declare user-configurable variables under `x-fibe.gg.variables` and bind them to Compose YAML paths:

```yaml
services:
  web:
    image: nginx:alpine
    labels:
      fibe.gg/port: 80
      fibe.gg/subdomain: app

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: Public subdomain
      default: app
      path: services.web.labels.fibe.gg/subdomain
```

See [`reference-template-variables`](/reference/reference-template-variables/) for variable types, interpolation rules, defaults, and path bindings.

## What schema validation does not check

JSON Schema validates document syntax and declared field constraints locally. Checks that depend on live workspace state—such as Host readiness, Repository access, `job_mode` rules, or container startup—run during Fibe's server-side Compose validation (`POST /api/compose_validations` or the Spec editor). See [`reference-validation-pipeline`](/reference/reference-validation-pipeline/) for the full validation stages.
