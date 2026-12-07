---
title: Inbox Notifications
description: Choose which categories and events trigger in-app notifications and toasts on Enterprise, plus browser push setup on Profile.
slug: /advanced/notifications
sidebar_position: 13
image: /img/og/advanced-notifications.png
keywords: [notifications, toasts, inbox, events, push, browser push, Enterprise]
---

:::info[Enterprise]
Inbox Notifications (**Profile → Advanced Settings → Inbox Notifications**) are Enterprise-only; Community installations do not include an in-app notification inbox.
:::

Configure which categories and workspace events trigger in-app notifications and toasts. Newly introduced event notification types remain off until explicitly enabled.

## Category switches

The top **Inbox Notifications** panel provides six switches that control delivery channels and broad areas:

- **Inbox**: records notifications in the in-app Inbox drawer.
- **Toasts**: displays live toast alerts in the interface.
- **Operations**: operational and runtime status notices.
- **Teams**: Team membership and collaboration activity.
- **Credentials**: credential and authentication notices.
- **Settings**: configuration and settings notices.

## Event notification groups

Below the category switches, the **Event notifications** panel organizes individual event toggles into six groups:

- **Playground**: launch, rollout, completion, error, and destroy events.
- **Drift & Playguard**: environment drift detection and Playguard recovery events.
- **User & Security**: sign-ins, security-factor changes, and administrative actions.
- **AI Agents & Apps**: Agent messages, scheduled prompts, Artefacts, and Feedback.
- **Content & Dev**: Hosts, Repositories, Specs, and Templates.
- **Integrations**: webhooks, GitHub Apps, and related integrations.

Each event displays its label and action key with an individual toggle. Open the overflow menu (`...`) in the **Event notifications** panel header to choose **Enable all** or **Disable all** in one step.

:::tip
Commit notifications have a second gate on each [Repository](/concepts/repositories/): every Repository has a **Notifications** switch (on by default). Turn it off on a specific Repository to mute commit alerts from that repository without changing account-wide toggles.
:::

<figure className="screenshot">
  <img src="/img/screens/enterprise/inbox.jpg" alt="Inbox Notifications settings with group toggles and per-event switches" loading="lazy" />
  <figcaption>Profile → Advanced Settings → Inbox Notifications: category switches and per-event toggles.</figcaption>
</figure>

## Browser push notifications

In addition to in-app toasts, Fibe can deliver **browser push notifications** when the Fibe tab is closed (provided the installation administrator has configured push keys).

- Turn browser push on or off from the main **Profile** page (`/profile`), not from Inbox Notifications.
- Each browser or device subscribes independently and can be unsubscribed on its own.
- Installing Fibe as a web app on a phone or desktop delivers push notifications there as well.
- Push notifications follow the same per-event preferences configured here.

## Opt-in default

New event notification types arrive disabled by default so Fibe never turns on unexpected toasts automatically.

## Related

- [Webhooks](/advanced/webhooks/) (Enterprise): deliver events to external HTTP systems instead of in-app alerts.
- [Repositories](/concepts/repositories/): per-Repository Notifications switch for commit alerts.
- [Audit Logs](/advanced/audit-log/) (Enterprise): permanent read-only event history.
