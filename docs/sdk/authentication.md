---
title: Authentication & profiles
description: "Two login flows: API key or browser device-code. Multiple profiles for switching between self-hosted installations and owner contexts. Env-var fallbacks for CI."
slug: /sdk/authentication
sidebar_position: 3
sidebar_label: Authentication
image: /img/og/sdk-authentication.png
keywords: [fibe login, fibe auth, profiles, API key, device code, FIBE_API_KEY, CI authentication]
---

The CLI, Go library, and MCP server all authenticate the same way: every call carries an API key. Both login flows end in one: the browser device-code login mints a key and saves it to the profile; `fibe login --api-key` stores an existing key.

Credentials for multiple self-hosted installations or owner contexts can be kept by giving each one a **profile name**. Switching profiles does not widen the key's authority.

## Two ways to log in

### Browser device-code (interactive)

```sh
fibe auth login
```

For a self-hosted installation, add its address: `fibe auth login --domain https://fibe.example.net`. The CLI prints a short code and opens the browser to a Fibe URL. The user confirms the code in the browser, the CLI polls for completion, and the resulting API key is stored in the profile on disk. No key to copy around; the flow mints one.

The code expires after 15 minutes. If the code is not confirmed in time, the CLI stops polling: run `fibe auth login` again for a fresh code.

This is the right path on a personal machine.

<figure className="screenshot">
  <img src="/img/screens/community/cli.jpg" alt="CLI Authorized confirmation page" loading="lazy" />
  <figcaption>After approving the device code, the browser confirms and the CLI continues.</figcaption>
</figure>

### Team workspaces (Enterprise)

The browser login above creates a key for the personal workspace, so Team Hosts, Playgrounds and other Team resources stay out of reach. To work in a Team, add `--team` (fibe 0.3.24 or newer):

```sh
fibe auth login --team --profile acme --domain https://fibe.example.net
```

The browser page lists **Workspaces**: Personal and each Team the user belongs to. Tick the ones this computer should use and click **Approve**. For now this page is shared with the iPhone app, so it says **Fibe for iPhone** and asks for access to Agents. The CLI then creates a full `CLI (<computer name>)` key in each chosen workspace, saves it and revokes the narrower key the page approved.

Each chosen workspace gets its own profile:

| Chosen in the browser | Profiles saved |
| --- | --- |
| One workspace | `acme` |
| Personal and the Team "Vibrez" | `acme` (Personal), `acme-vibrez` (Team) |

The first Team profile becomes active. Switch with `fibe auth use acme`, or run one command elsewhere with `--profile acme`.

If the installation does not offer workspace selection, the CLI says so. Create a key on the Team's [API keys page](/advanced/api-keys/) instead and save it with `fibe login --profile acme-team --api-key KEY`.

### API key (scripted / CI / agent-accessible)

With an existing API key (created from the account's [API keys page](/advanced/api-keys/)):

```sh
fibe login --api-key "fibe_live_yourkeyhere"
```

This validates the key against `/api/me`, saves it to the profile, and is ready immediately. Good for CI runners, scripts, and AI agents that need a stable credential.

`fibe login --api-key KEY` is already non-interactive. In CI a profile is often unnecessary: set the `FIBE_API_KEY` env var instead (see "Environment variables" below).

## Profiles

A profile is a named bundle of `{api_key, domain}`. Profiles switch between accounts or self-hosted installations without re-logging-in.

```sh
fibe auth list             # show profile names
fibe auth use local        # switch the active profile
fibe auth status           # who am I, which profile, which domain
fibe --profile local playgrounds list   # one-off override
fibe auth logout           # forget the active profile (also tries to revoke its key server-side)
```

Common patterns:

- A `default` profile for the main account.
- A profile per Team, such as `acme-vibrez` from `fibe auth login --team`.
- A named profile pointing at another self-hosted Fibe installation.
- A `ci-readonly` profile holding a restricted API key for scripted reads.

## Where credentials live

Credentials are stored under `~/.config/fibe/` (or `$XDG_CONFIG_HOME/fibe/` if that variable is set):

| File | Contents |
| --- | --- |
| `credentials.json` | API keys (the secret stuff) |
| `config.json` | Profile metadata: names and domains, plus which profile is active |

Treat `credentials.json` like an SSH private key: never commit it, never paste it into a chat. The CLI writes it owner-only (`0600`, directory `0700`); `config.json` holds no secrets but is written owner-only (`0600`) too. When copying credentials to another machine, keep those modes. The Go library and the MCP server read the same files when run on the same machine.

## Environment variables

Useful for CI, Docker containers, and anywhere a profile on disk isn't available:

| Variable | Purpose |
| --- | --- |
| `FIBE_API_KEY` | API key to use when no profile is configured. The active profile wins if one exists. |
| `FIBE_DOMAIN` | API origin when no profile is configured. Set it to the origin of the self-hosted installation. |
| `FIBE_OUTPUT` | Default output format (`table` / `json` / `yaml`). |
| `FIBE_MCP_TOOLS` | Which tool surface to expose (`full`, `core`, or a comma-separated list of tiers). |
| `FIBE_MCP_YOLO` | Set to `1` to skip the confirmation gate on destructive MCP tools. |
| `FIBE_MCP_REQUIRE_AUTH` | Require an API credential for calls to the MCP server. |

For CLI commands and `fibe mcp serve`, the active profile wins: once any profile is configured, `FIBE_API_KEY` and `FIBE_DOMAIN` are ignored unless explicit flags are passed (the CLI reports ignored env vars in `fibe auth status`). They're fallbacks for when no profile exists: ideal for CI and containers. For a per-call override, use the `--api-key`, `--domain`, or `--profile` flags. With no profile **and** no env vars, the CLI has no key to send: requests go out unauthenticated and the API rejects them with `401 Unauthorized`. `fibe auth status` reports `not authenticated`.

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

Mint a **scoped, expiring** API key for CI (see [Granular resource restriction](/advanced/api-keys/)). Do not reuse a personal-account key for automation; it's a bigger blast radius if it leaks.

## Switching installations

Sign in to each installation under its own profile:

```sh
fibe auth login --profile work --domain https://fibe.example.net
fibe --profile work playgrounds list   # one command against that installation
fibe auth use work                     # or make it the active profile
```

`--domain` changes the address a command talks to. The CLI sends a saved key only to the installation it belongs to: when `--domain` names another address, the command goes without a key, the CLI says why, and `fibe auth status` shows the withheld key. Use `--profile` to work with another installation, or pass `--api-key` to pair a key with an address manually. `FIBE_DOMAIN` is ignored once any profile exists.

## MCP-mode authentication

When running `fibe mcp serve` for an AI agent, three auth options stack:

1. **Inherits the active profile** by default. The CLI's `default` profile is the MCP server's identity.
2. **Per-request `Authorization: Bearer <key>` header** when running in HTTP/SSE mode: each requester carries their own credentials.
3. **`fibe_auth_set` tool**: a connected agent can switch credentials at run time without restarting the server.

When running the MCP server for an installation, set `FIBE_MCP_REQUIRE_AUTH=1` to require a credential for tool calls. Configure the MCP client with an API key that has only the scopes its workflow needs.

## FAQ

<details>
<summary>How is an API key rotated?</summary>

Mint a new one in the [API keys page](/advanced/api-keys/), update the profile (`fibe login --api-key NEWKEY`), then revoke the old one. The CLI exits with a clear error if a call uses the revoked key, so anything still using it shows up immediately.
</details>

<details>
<summary>Can an Agent use the same credentials as its user?</summary>

Only if an **agent-accessible** API key was explicitly minted: that's a key flag set at creation time. By default, a user's keys are not exposed to Agents. See [API keys](/advanced/api-keys/).
</details>

<details>
<summary>What if the active profile is unclear?</summary>

`fibe auth status` shows the active profile and what account it points at. `fibe doctor` runs a deeper check.
</details>

<details>
<summary>How does the CLI tell whether it is logged in?</summary>

It looks (in order): `--api-key` flag → profile (the `--profile` flag if given, otherwise the active profile) → `FIBE_API_KEY` env var (only when no profile is configured). If none of those yields a key, the request is sent without one and the API answers `401 Unauthorized`. The domain resolves the same way: `--domain` flag → profile domain → `FIBE_DOMAIN` only when no profile is configured → `fibe.gg`. A profile or `FIBE_API_KEY` key is sent only when the domain is the installation that key belongs to. Run `fibe doctor` to see exactly what it picked.
</details>

## Next step

Authentication is done. Time for the [CLI reference](/sdk/cli-reference/): every command, grouped by resource.
