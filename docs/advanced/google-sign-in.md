---
title: Google sign-in
description: Configure Google sign-in on Enterprise installations and link it safely to an existing Fibe account.
slug: /advanced/google-sign-in
sidebar_position: 4
image: /img/og/advanced-google-sign-in.png
keywords: [Google sign-in, Google, Team invitation, TOTP, Security & Sessions]
---

:::info[Enterprise]
Google sign-in is available on Enterprise installations; Community installations use a single local administrator account created through `/setup`.
:::

Google sign-in appears when an installation administrator configures the Google identity integration under **Admin → Settings**. Account registration still follows the installation's signup and invitation policy: having a Google account does not grant access to an installation or a Team on its own.

## Sign in or create an account

Use the **Continue with Google** button on the sign-in or signup page when enabled. If registration is restricted, open the invitation link issued by an installation administrator first. A Team invitation takes effect only after the invitee completes its acceptance flow.

If the Google identity belongs to an existing Fibe account, sign in with the existing method first and link Google from **Profile → Advanced Settings → Security & Sessions**. Fibe never merges or links accounts solely because their email addresses match.

## Team membership

Signing in with Google does not grant Team membership or Team administrator rights. A Team administrator invites members from Team settings, the invitee accepts the invitation, and removing a member immediately ends their Team access.

## Link or remove a Google identity

1. Sign in to the Fibe account to keep.
2. Open **Profile → Advanced Settings → Security & Sessions**.
3. Choose the Google identity action and complete verification.

Sensitive account changes may require recent authentication. Before removing a sign-in method, confirm that another usable sign-in method remains configured on the account.

## Two-factor authentication

Google sign-in is an external identity provider, not a Fibe security-factor check for protected actions. Enroll an authenticator app (TOTP) or register a passkey under **Security & Sessions**. Enabling TOTP generates 10 single-use recovery codes. A passkey can confirm protected actions and restore session trust, but it does not replace password sign-in.

## Related

- [Security & Sessions](/advanced/security/): sessions, two-factor authentication, and protected actions.
- [Teams](/concepts/teams/) (Enterprise): membership and invitations.
