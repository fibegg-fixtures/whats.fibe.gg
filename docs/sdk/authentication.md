---
title: Authentication & profiles
description: "Two login flows: API key or browser device-code. Multiple profiles for switching between self-hosted installations and owner contexts. Env-var fallbacks for CI."
slug: /sdk/authentication
sidebar_position: 3
sidebar_label: Authentication
image: /img/og/sdk-authentication.png
keywords: [fibe login, fibe auth, profiles, API key, device code, FIBE_API_KEY, CI authentication]
---

The CLI, Go library, and MCP server all authenticate the same way: every call carries an API key. Both login flows end in one: the browser device-code login mints a key for you and saves it to your profile; `fibe login --api-key` stores a key you already have.

You can keep credentials for multiple self-hosted installations or owner contexts by giving each one a **profile name**. Switching profiles does not widen the key's authority.

## Two ways to log in

### Browser device-code (interactive)

```sh
fibe auth login
```

For a self-hosted installation, add its address: `fibe auth login --domain https://fibe.example.net`. The CLI prints a short code and opens your browser to a Fibe URL. You confirm the code in the browser, the CLI polls for completion, and the resulting API key is stored in your profile on disk. No key to copy around; the flow mints one for you.

The code expires after 15 minutes. If you don't confirm in time, the CLI stops polling: run `fibe auth login` again for a fresh code.

This is the right path on a personal machine.

<figure className="screenshot">
  <img src="/img/screens/community/cli.jpg" alt="CLI Authorized confirmation page" loading="lazy" />
  <figcaption>After approving the device code, the browser confirms and the CLI continues.</figcaption>
</figure>

### API key (scripted / CI / agent-accessible)

If you already have an API key (created from your account's [API keys page](/advanced/api-keys/)):

```sh
fibe login --api-key "fibe_live_yourkeyhere"
```

This validates the key against `/api/me`, saves it to your profile, and is ready immediately. Good for CI runners, scripts, and AI agents that need a stable credential.

`fibe login --api-key KEY` is already non-interactive. In CI you often don't need a profile at all: set the `FIBE_API_KEY` env var instead (see "Environment variables" below).

## Profiles

A profile is a named bundle of `{api_key, domain}`. Profiles let you switch between accounts or self-hosted installations without re-logging-in.

```sh
fibe auth list             # show profile names
fibe auth use local        # switch the active profile
fibe auth status           # who am I, which profile, which domain
fibe --profile local playgrounds list   # one-off override
fibe auth logout           # forget the active profile (also tries to revoke its key server-side)
```

Common patterns:

- A `default` profile for your main account.
- A named profile pointing at another self-hosted Fibe installation.
- A `ci-readonly` profile holding a restricted API key for scripted reads.

## Where credentials live

Credentials are stored under `~/.config/fibe/` (or `$XDG_CONFIG_HOME/fibe/` if you set that variable):

| File | Contents |
| --- | --- |
| `credentials.json` | API keys (the secret stuff) |
| `config.json` | Profile metadata: names and domains, plus which profile is active |

Treat `credentials.json` like an SSH private key: never commit it, never paste it into a chat. The CLI writes it owner-only (`0600`, directory `0700`); `config.json` holds no secrets but is written owner-only (`0600`) too. If you copy credentials to another machine, keep those modes. The Go library and the MCP server read the same files when run on the same machine.

## Environment variables

Useful for CI, Docker containers, and anywhere a profile on disk isn't available:

| Variable | Purpose |
| --- | --- |
| `FIBE_API_KEY` | API key to use when no profile is configured. The active profile wins if one exists. |
| `FIBE_DOMAIN` | API origin when no profile is configured. Set it to the origin of your self-hosted installation. |
| `FIBE_OUTPUT` | Default output format (`table` / `json` / `yaml`). |
| `FIBE_MCP_TOOLS` | Which tool surface to expose (`full`, `core`, or a comma-separated list of tiers). |
| `FIBE_MCP_YOLO` | Set to `1` to skip the confirmation gate on destructive MCP tools. |
| `FIBE_MCP_REQUIRE_AUTH` | Require an API credential for calls to the MCP server. |

For CLI commands and `fibe mcp serve`, the active profile wins: once any profile is configured, `FIBE_API_KEY` and `FIBE_DOMAIN` are ignored unless you pass explicit flags (the CLI reports ignored env vars in `fibe auth status`). They're fallbacks for when no profile exists: ideal for CI and containers. For a per-call override, use the `--api-key`, `--domain`, or `--profile` flags. With no profile **and** no env vars, the CLI has no key to send: requests go out unauthenticated and the API rejects them with `401 Unauthorized`. `fibe auth status` reports `not authenticated`.

For Go code using the SDK directly, explicit client options win first, then `FIBE_API_KEY` / `FIBE_DOMAIN`, then the local credential store for the selected domain.

## CI usage

A typical GitHub Actions step:

```yaml
- name: Trigger nightly task
  env:
    FIBE_API_KEY: ${{ secrets.FIBE_API_KEY }}
  run: |
    fibe tasks trigger --spec 42
```

Mint a **scoped, expiring** API key for CI (see [Granular resource restriction](/advanced/api-keys/)). Don't reuse your personal-account key for automation; it's a bigger blast radius if it leaks.

## Switching installations

Sign in to each installation under its own profile:

```sh
fibe auth login --profile work --domain https://fibe.example.net
fibe --profile work playgrounds list   # one command against that installation
fibe auth use work                     # or make it the active profile
```

`--domain` changes the address a command talks to. The CLI sends a saved key only to the installation it belongs to: when `--domain` names another address, the command goes without a key, the CLI says why, and `fibe auth status` shows the withheld key. Use `--profile` to work with another installation, or pass `--api-key` to pair a key with an address yourself. `FIBE_DOMAIN` is ignored once any profile exists.

## MCP-mode authentication

When you run `fibe mcp serve` for an AI agent, three auth options stack:

1. **Inherits the active profile** by default. The CLI's `default` profile is the MCP server's identity.
2. **Per-request `Authorization: Bearer <key>` header** when running in HTTP/SSE mode: each requester carries their own credentials.
3. **`fibe_auth_set` tool**: a connected agent can switch credentials at run time without restarting the server.

When you run the MCP server for an installation, set `FIBE_MCP_REQUIRE_AUTH=1` to require a credential for tool calls. Configure the MCP client with an API key that has only the scopes its workflow needs.

## FAQ

<details>
<summary>How do I rotate an API key?</summary>

Mint a new one in the [API keys page](/advanced/api-keys/), update your profile (`fibe login --api-key NEWKEY`), then revoke the old one. The CLI exits with a clear error if a call uses the revoked key, so you'll know immediately if something is still using it.
</details>

<details>
<summary>Can an Agent use the same credentials as me?</summary>

Only if you've explicitly minted an **agent-accessible** API key: that's a key flag set at creation time. By default, your keys are not exposed to Agents. See [API keys → Keys your Agents can use](/advanced/api-keys/).
</details>

<details>
<summary>What if I forget which profile I'm using?</summary>

`fibe auth status` shows the active profile and what account it points at. `fibe doctor` runs a deeper check.
</details>

<details>
<summary>How does the CLI tell I'm logged in?</summary>

It looks (in order): `--api-key` flag → profile (the `--profile` flag if given, otherwise the active profile) → `FIBE_API_KEY` env var (only when no profile is configured). If none of those yields a key, the request is sent without one and the API answers `401 Unauthorized`. The domain resolves the same way: `--domain` flag → profile domain → `FIBE_DOMAIN` only when no profile is configured → `fibe.gg`. A profile or `FIBE_API_KEY` key is sent only when the domain is the installation that key belongs to. Run `fibe doctor` to see exactly what it picked.
</details>

## Next step

You're authenticated. Time for the [CLI reference](/sdk/cli-reference/): every command, grouped by resource.
