---
title: Inbox Notifications
description: "Choose which events trigger notifications: in-app toasts and browser push. New notification types are opt-in."
slug: /advanced/notifications
sidebar_position: 10
keywords: [notifications, toasts, inbox, events, push, browser push]
---

Choose which events trigger notifications: in-app toasts, and optionally browser push to devices. New notification types added by Fibe stay disabled until enabled.

## Groups

Notifications are grouped:

- **Account & Security**: sign-ins, security changes.
- **Playground**: launch, rollout, error, destroy.
- **AI Agents & Apps**: Agent messages, scheduled prompts, Build-in-Public activity.
- **Content & Dev**: Templates, Repositories, Compose detection.
- **Drift & Playguard**: environment drift, healthcheck flapping.
- **Integrations**: webhooks, GitHub Apps.

Each group has its own list of event types with a per-event toggle.

:::tip
Commit notifications have a second gate on the [Repository](/concepts/repositories/) itself: each Repository carries a **Notifications** toggle, on by default. Flip it off on the Repository's card to silence commit alerts from that one repository without touching account-wide toggles.
:::

<figure className="screenshot">
  <img src="/img/screens/enterprise/inbox.jpg" alt="Inbox Notifications settings with group toggles and per-event switches" loading="lazy" />
  <figcaption>Profile → Inbox Notifications: group switches and per-event toasts.</figcaption>
</figure>

## Bulk toggles

**Enable all** / **Disable all** buttons at the top of the page flip every notification type at once; within each group, events toggle individually.

## Push to devices

Besides in-app toasts, Fibe can send **browser push notifications**, so users still hear about Agent replies, scheduled prompts, and Playground events when the Fibe tab is closed.

- Turn push on for the current browser from the notification settings.
- Each browser or device subscribes separately and can be removed individually.
- Installing Fibe as an app on a phone or desktop gives the same notifications there.

Push respects the same per-event toggles as toasts.

## Default state

New notification types arrive disabled. Users opt in explicitly. This is intentional: Fibe never enables a new toast on a user's behalf.

## Related

- [Webhooks](/advanced/webhooks/): for events that should go to an external system instead of a toast.
- [Repositories](/concepts/repositories/): the per-Repository Notifications toggle that gates commit alerts.
