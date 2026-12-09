---
title: API reference
description: Authentication, response conventions, asynchronous operations, and endpoint groups for a self-hosted Fibe installation.
slug: /api
sidebar_label: Overview
image: /img/og/api-intro.png
keywords: [Fibe API, self-hosted, REST API, bearer token, async operations]
---

# API reference

Every Fibe installation serves its own HTTP API from the operator's host. There is no shared hosted API endpoint; send requests directly to the installation's own origin.

The API advertises the `self_hosted` profile, major version `1`. Routes outside `/api` serve the web application, health checks (`/up.json`), initial setup, and administration screens.

## Base URL

Append `/api` to the installation origin for API routes. For an installation at `https://fibe.example.net`, the API base URL is `https://fibe.example.net/api`.

## Authentication

Authenticate `/api/*` requests with a scoped bearer API key:

```http
Authorization: Bearer <FIBE_API_KEY>
Accept: application/json
Content-Type: application/json
```

Every request checks scopes, workspace ownership, and current account or Team authority. Switching workspaces in the web UI never widens an API key's permissions. Call `GET /api/me` to inspect the active API identity and granted scopes. Never place API keys in URLs, source control, or client-side JavaScript.

Browser routes (`/ui-api/*`, `/admin-api/*`) use session cookies, CSRF checks, and recent-authentication guards defined in their endpoint schemas; bearer API keys do not substitute for browser session routes.

## Responses, errors, and async operations

Consult each operation's OpenAPI schema for exact request and response bodies—different routes use resource-specific shapes rather than a single universal wrapper. Failures return structured error codes; branch on the HTTP status and error code rather than human-readable message text.

Long-running operations return durable operation or request identifiers with a status route to poll or follow. A network timeout does not mean the server did not execute the action—check the operation status before retrying. Pass an idempotency key only on endpoints that declare one, and reuse it only for the same logical request.

## Endpoint groups

| Group | Contents |
| --- | --- |
| [Platform](./platform.mdx) | Hosts, Repositories, Specs, Playgrounds, Tasks (Enterprise), ENV packs (Enterprise), Teams (Enterprise), launches, Compose validation, and license administration (Enterprise). |
| [Agents and knowledge](./agents-and-knowledge.mdx) | Agents, runtime controls, Conversations (Enterprise), Library Artefacts, Feedback, Mutters, Memories, and Agent Presets (Enterprise). |
| [Integrations](./integrations.mdx) | API Keys, Git connections, Secret Vault (Enterprise), Job ENV (Enterprise), Webhooks (Enterprise), and Audit Logs (Enterprise). |

Choose **Community** or **Enterprise** in the edition selector on each interactive reference page. Community is selected by default. Both downloads reflect the matching edition’s server contract.

| Edition | OpenAPI | Route manifest |
| --- | --- | --- |
| Community | [Community OpenAPI](https://whats.fibe.gg/native/community/openapi.json) | [Community route manifest](https://whats.fibe.gg/native/community/route-manifest.json) |
| Enterprise | [Enterprise OpenAPI](https://whats.fibe.gg/native/openapi.json) | [Enterprise route manifest](https://whats.fibe.gg/native/route-manifest.json) |

The server origin selector defaults to `https://fibe.example`. Replace it with the target installation's origin before running requests. For bearer endpoints, use **Authorize** with a disposable least-privilege API key. Confirm the selected origin before sending a write request.

Every running Fibe installation also serves its own live OpenAPI specification at `/openapi.json` and route manifest at `/route-manifest.json`—prefer those installation-local files when inspecting an installation running a different build.

## CLI, SDK, and tool coverage

Run `fibe --help` or `fibe doctor`, or browse the [SDK tool catalog](/sdk/tools-catalog/), to inspect commands and MCP tools exposed by the installed CLI. For machine-readable contract metadata used by this guide, see the [source manifest](https://whats.fibe.gg/content-sources.json).
