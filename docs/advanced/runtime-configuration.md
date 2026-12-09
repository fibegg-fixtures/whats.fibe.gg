---
title: Runtime configuration
description: How installation administrators configure settings, integrations, storage, public origin, and automatic updates.
slug: /advanced/runtime-configuration
sidebar_position: 2
image: /img/og/advanced-runtime-configuration.png
keywords: [runtime configuration, admin settings, integration, inherit, clear, disabled, updates]
---

Installation administrators configure installation-wide behavior under **Admin → Settings** (`/admin/settings`). Settings are organized into sections (`/admin/settings/<section>`) alongside a runtime diagnostics view (`/admin/settings/diagnostics`).

Edits made across sections accumulate in a single draft until reviewed and committed with **Review & save**, which writes each changed configuration group atomically with optimistic revision checks.

## Value precedence and overrides

Each setting resolves in the following order:

1. **Process environment variable (ENV pin)**: takes highest precedence and requires restarting the service to change.
2. **Saved shared setting**: either an explicit value or an explicit **Clear** saved in the database.
3. **Built-in default**: used when no ENV pin or saved override applies.

Two explicit reset states control fallback behavior:

- **Inherit** removes the saved database override so the setting falls back to the built-in default (or an ENV pin if present).
- **Clear** records an explicit empty override and blocks fallback to the built-in default.

Explicit empty strings, `false`, and `0` are stored as real values rather than treated as unset. The settings view shows each field's saved value, effective value, source, ENV-pin status, readiness, and current revision.

## Integration modes and connection tests

Integrations that expose a group-wide mode offer **Follow ENV**, **On**, and **Off**. Other controls apply directly to a feature, such as **Email sending**. An integration set to **Off** stays off even when it has saved credentials.

- **Validation vs. probing**: saving validates field types and constraints locally without calling external providers. Read-only **Test connection** checks run as explicit separate actions.
- **In-flight obligations**: disabling an optional integration blocks new work that depends on it, while already-running cancellations, callbacks, downloads, and cleanup tasks can still use existing valid credentials to finish cleanly.

## Confidential settings and reveal

Secret values are masked in ordinary settings views and API responses:

- Leaving a secret input blank preserves its saved value.
- **Replace**, **Clear**, and **Inherit** are explicit actions.
- Revealing a stored secret requires an authenticated, audited action and expires automatically in the browser. Never paste revealed values into logs or issue reports.

## Configuration snapshots and concurrency

Every request, background job, or webhook delivery captures an immutable configuration snapshot when it starts. Later configuration changes apply to new operations without altering in-flight work or retries.

If another administrator saves a newer revision while a draft is open, the conflicting save is rejected and the draft is kept in place for review. When a saved change succeeds in the database while multi-process propagation is still in progress, Fibe reports pending propagation rather than reverting the save.

## Public origin changes

Changing the installation's public URL requires a short-lived HTTPS verification bound to the current settings revision. Prepare DNS records, reverse-proxy routing, and TLS certificates before running the verification.

Editing the draft or advancing the settings revision invalidates an older verification. Sign-in and security challenges already issued before the change keep their original origin and expiry.

## Storage and email by edition

- **Community** uses SQLite and built-in local storage (`/data/files/blobs`) exclusively; S3 object storage is not used.
- **Enterprise** uses PostgreSQL, Redis, and S3-compatible object storage configured at deployment time through `FIBE_S3_URL` or `FIBE_S3_URL_FILE`. **Admin → Settings → Storage & data** displays the active deployment storage location, readiness, and a **Test connection** check.
- **Email delivery** uses **SMTP relay URL** (`smtp.relay_url`) and **Sender address** under **Admin → Settings → Email**. For STARTTLS, use a relay URL such as `smtp+starttls://smtp.example.com:587`. Turn off **Email sending** to pause outgoing mail. When email is paused or unconfigured, Fibe reports that email delivery is unavailable.

## Automatic updates

Official Compose installations installed with the Fibe updater (`--release stable --automatic-updates`) run a dedicated `fibe-updater-<project>` Compose project that checks for signed releases roughly every six hours and reports status to **Admin → Updates** (`/admin/installation/updates`).

From **Admin → Updates**, administrators can:

- Turn automatic installation of official releases on or off (turning it off stops the next release from applying, while an update already in progress finishes).
- Opt in to or out of beta releases on the web Admin screen.
- Click **Check for updates** to prompt the updater to check within about five minutes.

Automatic updates apply forward migrations without taking a backup. Installations built from source or deployed through an external pipeline remain externally managed: **Admin → Updates** still reports available releases without altering deployment images.

## Related

- [Self-hosted operation](/concepts/self-hosted/): deployment topology and upgrade responsibilities.
- [Data Backup](/advanced/backup/): stopped-volume backups before upgrades.
- [Set up the GitHub App](/advanced/github-app-setup/): configuring the Source control section.
