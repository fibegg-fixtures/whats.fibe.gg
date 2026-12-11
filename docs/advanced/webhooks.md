---
title: Webhooks
description: Outbound HMAC-signed HTTP event callbacks on Enterprise with granular filters, retries, and test deliveries.
slug: /advanced/webhooks
sidebar_position: 8
image: /img/og/advanced-webhooks.png
keywords: [webhooks, HTTP, notifications, events, signature, HMAC, granular filters, event_filters, Enterprise]
---

:::info[Enterprise]
Outbound webhooks are Enterprise-only; Community installations do not include them.
:::

Webhooks send signed HTTP callbacks to external systems when workspace resources change. They are the outbound counterpart to API keys: API keys call into Fibe, while webhooks let Fibe notify external services.

## Subscribing to events

Each webhook endpoint defines:

- **Destination URL**: production deployments require HTTPS; local and non-production behavior follows the installation's configured URL policy.
- **Events**: exact event names, or `*` to receive all supported events.
- **Signing secret**: generated at creation so receivers can verify HMAC-SHA256 signatures on every delivery.

Supported event families cover **Playgrounds, Tasks, Hosts, Repositories, Specs, Agents, Templates, Artefacts, Mutters, Feedback, API keys, Secrets, and Webhooks**.

## Granular event filters

Subscribing to an entire event family often sends more traffic than a consumer needs. **Event filters** restrict a subscribed event type to a specific list of resource IDs—for example:

- Playground lifecycle events for one Playground only.
- Template update events for one specific Template only.

## Create an endpoint

Open **Profile → Advanced Settings → Webhooks** in the intended workspace (Personal or Team) and configure:

- **URL**: receiver endpoint address.
- **Events**: one or more event types (or `*`).
- **Description**: optional label for identifying the receiver.
- **Active**: toggle to pause deliveries without deleting the endpoint.

Save the generated signing secret immediately so the receiver can validate incoming requests.

<figure className="screenshot">
  <img src="/img/screens/enterprise/webhook-setup.jpg" alt="New Webhook Endpoint form with an event picker listing Playground events" loading="lazy" />
  <figcaption>New webhook endpoint: subscribe to the exact event types needed.</figcaption>
</figure>

## URL safety and SSRF checks

Production installations require HTTPS when saving an endpoint and reject localhost, loopback, and private-network destinations under SSRF policy. The private-address exception applies to Personal endpoints owned by an installation administrator. Team endpoints are subject to the private-address check. Development and test environments can configure their own enforcement policy.

Saving a temporarily unreachable host is allowed without claiming delivery succeeded. Before every send, Fibe resolves the destination host again and re-checks the resolved IP addresses against the active SSRF policy. HTTP redirects are never followed.

## Example event types

- `playground.created`, `playground.creation.completed`, `playground.creation.failed`
- `playground.error`, `playground.completed`, `playground.destroyed`
- `task.created`, `task.updated`, `task.completed`
- `template.updated`
- `agent.created`
- `secret.updated`
- `webhook.test`

Endpoints subscribe to exact event names or `*`; unrecognized event names are rejected when saving the endpoint. The endpoint editor lists the full event catalog.

## Delivery model

- **Durable deliveries**: each matching event creates a durable delivery record whose attempts POST the captured JSON payload to the endpoint URL.
- **Retries**: HTTP `408`, `429`, `5xx`, and transport errors retry automatically within an initial **3-attempt budget**, waiting `attempt^4 + 2` seconds between attempts. Authorized manual retries add new attempts under the same delivery ID. Other non-2xx responses fail immediately. When a transport timeout occurs, the outcome is uncertain and retries keep the same delivery identity so receivers can deduplicate safely.
- **Auto-disable**: after 10 consecutive final failed deliveries, Fibe automatically disables the endpoint (intermediate retry attempts do not each count separately). Any successful delivery resets the failure counter.
- **Request headers**:
  - `X-Webhook-Signature`: `sha256=<hex digest>`, HMAC-SHA256 over the raw request body using the endpoint's signing secret.
  - `X-Webhook-Event`: event type name.
  - `X-Webhook-Delivery`: public delivery ID.
  - `X-Idempotency-Key`: stable idempotency identifier across retries of the same delivery.
  - `User-Agent`: `Fibe-Webhook/1.0`.
- **Timeouts and response storage**: 3-second connect timeout and 5-second total request timeout. Redirects are not followed, and stored response bodies are truncated to 10,000 characters.

## Verify signatures

Compare signatures in constant time over the raw request body:

```python
import hmac, hashlib

def verify(body: bytes, header: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(header, expected)
```

## Test and inspect deliveries

- Send a **Test delivery** (`webhook.test`) from the endpoint page before relying on an integration.
- **Delivery history** displays captured payloads, timestamps, HTTP status codes, and truncated receiver responses. Completed deliveries age out of ordinary history after 30 days or the endpoint's configured history cap (default 1,000), while pending or uncertain deliveries remain visible.

## Recovery after auto-disable

An auto-disabled endpoint stays paused until switched back on manually with the **Active** toggle or via the API. Re-enabling an endpoint does not replay events missed while it was disabled; check [Audit Logs](/advanced/audit-log/) to inspect missed changes.

## Common pitfalls

- Pointing a webhook at a private-network address in production (blocked by SSRF checks).
- Logging the signing secret alongside payloads.
- Skipping signature verification on the assumption that the endpoint URL is secret.

## Example: Slack alerts on Task failure

- **Destination URL**: a small relay endpoint that translates Fibe JSON payloads into Slack messages.
- **Events**: `playground.creation.failed` and `playground.error` (or `task.completed` if filtering on outcome in the relay).
- **Event filters**: optionally restrict to specific Playground IDs.
- **Signing secret**: verify `X-Webhook-Signature` in the relay before forwarding to Slack.

## FAQ

<details>
<summary>How many webhook endpoints can a workspace have?</summary>

Enterprise defaults to 20 webhook endpoints per Personal or Team workspace. Installation administrators can change owner limits under [Limits & Quotas](/advanced/limits/).
</details>

<details>
<summary>Can a webhook trigger another Fibe action directly?</summary>

No. Webhooks are outbound notifications only. To trigger an action in Fibe from an external system, call the Fibe API with a scoped [API key](/advanced/api-keys/).
</details>

## Related

- [API Keys](/advanced/api-keys/): inbound authentication counterpart.
- [Audit Logs](/advanced/audit-log/) (Enterprise): searchable history of workspace changes.
- [Tasks](/concepts/tasks/) (Enterprise): common source of automated webhook events.
