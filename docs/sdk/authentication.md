---
title: Authentication & profiles
description: "Two login flows: browser device-code or API key. Multiple profiles for switching between self-hosted installations and workspaces. Env-var fallbacks for CI."
slug: /sdk/authentication
sidebar_position: 3
sidebar_label: Authentication
image: /img/og/sdk-authentication.png
keywords: [fibe login, fibe auth, profiles, API key, device code, FIBE_API_KEY, CI authentication]
---

The CLI, Go library, and MCP server all authenticate with an API key. Both CLI login flows store a key in a local profile: browser device-code login mints a fresh key automatically, while `fibe login --api-key` validates and saves an existing key.

Credentials for multiple self-hosted installations or workspaces are kept separate by giving each one a **profile name**. Switching profiles changes which key and domain are used; it never widens a key's own scopes or owner context.

## Two ways to log in

### Browser device-code (interactive)

```sh
fibe auth login --domain https://fibe.example.net
```

The CLI prints a short device code and opens a browser page on the installation. Confirm the code in the browser, wait for the CLI to finish polling, and the newly minted API key is saved to disk.

Device codes expire after 15 minutes. If a code expires before approval, run `fibe auth login` again for a fresh one.

<figure className="screenshot">
  <img src="/img/screens/community/cli.jpg" alt="CLI Authorized confirmation page" loading="lazy" />
  <figcaption>After approving the device code, the browser confirms and the CLI saves the profile.</figcaption>
</figure>

### Team workspaces (Enterprise)

The default browser login mints a Personal workspace key, which cannot access Team Hosts, Playgrounds, or other Team resources. To sign in to one or more Teams as well, add `--team` (available in the latest CLI release):

```sh
fibe auth login --team --profile acme --domain https://fibe.example.net
```

The browser approval page lists **Workspaces** — Personal plus every Team the signed-in account belongs to. Select the workspaces this machine should access and click **Approve**. The approval screen is shared with the Apple app, so it currently shows **Fibe for iPhone** and lists Agent scopes; immediately after approval, the CLI creates a full `CLI (<hostname>)` key in each selected workspace, saves it, and revokes the narrower initial key.

Each selected workspace is saved as its own profile:

| Chosen in the browser | Profiles saved |
| --- | --- |
| One workspace | `acme` |
| Personal and the Team "Platform" | `acme` (Personal), `acme-platform` (Team) |

The first Team profile becomes active automatically. Switch profiles with `fibe auth use acme`, or override a single command with `--profile acme`.

If the target installation does not offer workspace selection, create a key on the Team's [API keys page](/advanced/api-keys/) and save it with `fibe login --profile acme-team --domain https://fibe.example.net --api-key KEY`.

### API key (scripted / CI / automation)

With an existing key from the [API keys page](/advanced/api-keys/):

```sh
fibe login --domain https://fibe.example.net --api-key "fibe_live_..."
```

The CLI validates the key against `/api/me` and saves it to the profile. In CI runners and containers, a profile file is usually unnecessary: pass `FIBE_DOMAIN` and `FIBE_API_KEY` as environment variables instead.

## Profiles

A profile pairs an API key with an installation domain so commands can switch between installations or workspaces without logging in again:

```sh
fibe auth list                          # list configured profiles
fibe auth use staging                   # switch the active profile
fibe auth status                        # show active profile, domain, and account
fibe --profile staging playgrounds list # one-off override
fibe auth logout                        # remove the active profile and attempt server-side revocation
```

Common layouts:

- A `default` profile for the primary Personal workspace.
- One profile per Team, such as `acme-platform` from `fibe auth login --team`.
- Separate named profiles for staging and production self-hosted installations.
- A `ci-readonly` profile holding a read-only API key for scripted inspection.

## Where credentials live

Profiles are stored under `~/.config/fibe/` (or `$XDG_CONFIG_HOME/fibe/` when set):

| File | Contents |
| --- | --- |
| `credentials.json` | Saved API keys (secrets) |
| `config.json` | Profile names, installation domains, and the active profile name |

Treat `credentials.json` like an SSH private key: never commit it or paste it into logs or chats. The CLI creates the directory with mode `0700` and writes both files with mode `0600`; keep those permissions if copying credentials to another machine. The Go library and MCP server read the same files when running locally.

## Environment variables

Useful in CI, containers, and environments without a saved profile:

| Variable | Purpose |
| --- | --- |
| `FIBE_API_KEY` | Fallback API key when no profile is configured. Ignored once any profile exists unless passed via `--api-key`. |
| `FIBE_DOMAIN` | Fallback installation origin when no profile is configured. Ignored once any profile exists unless passed via `--domain`. |
| `FIBE_OUTPUT` | Default CLI output format (`table`, `json`, or `yaml`). |
| `FIBE_MCP_TOOLS` | MCP tool surface (`full`, `core`, or a comma-separated list of tier names). |
| `FIBE_MCP_YOLO` | Set to `1` to skip the `confirm: true` gate on destructive MCP tools. |
| `FIBE_MCP_REQUIRE_AUTH` | Set to `1` to reject MCP calls that carry no explicit credential (disables falling back to the host's default CLI profile; required for non-loopback HTTP listeners). |

For CLI commands and `fibe mcp serve`, saved profiles take precedence: once any profile is configured, `FIBE_API_KEY` and `FIBE_DOMAIN` are ignored (and `fibe auth status` notes ignored environment variables). For a single-command override, pass `--profile`, `--domain`, or `--api-key`. If neither a profile nor `FIBE_API_KEY` is present, requests go out unauthenticated and the server returns `401 Unauthorized`.

In Go code using `github.com/fibegg/sdk/fibe`, explicit client options (`WithAPIKey`, `WithDomain`) win first, followed by `FIBE_API_KEY` / `FIBE_DOMAIN`, and finally the local credential store for the selected domain.

## CI usage

:::info[Enterprise]
Tasks (`fibe tasks trigger`) are Enterprise-only. Community CI workflows use Playgrounds, Specs, and Hosts commands with the same `FIBE_DOMAIN` and `FIBE_API_KEY` variables.
:::

A GitHub Actions step targeting a self-hosted Enterprise installation:

```yaml
- name: Trigger nightly task
  env:
    FIBE_DOMAIN: ${{ secrets.FIBE_DOMAIN }}
    FIBE_API_KEY: ${{ secrets.FIBE_API_KEY }}
  run: |
    fibe tasks trigger --spec 42
```

Mint a **scoped, expiring** API key for CI (see [Granular resource restriction](/advanced/api-keys/)) rather than reusing a broad personal key.

## Switching installations

Save a named profile for each installation:

```sh
fibe auth login --profile work --domain https://fibe.example.net
fibe --profile work playgrounds list   # run one command against that installation
fibe auth use work                     # or make it the active profile
```

The CLI never sends a saved key to a different installation than the one it belongs to. Passing `--domain` with another origin withholds the saved key (and explains why, including in `fibe auth status`). Use `--profile` to switch installations, or pair `--domain` with an explicit `--api-key`.

## MCP-mode authentication

When running `fibe mcp serve`, credential resolution follows this priority:

1. **`fibe_auth_set` tool**: sets session credentials at run time without restarting the server.
2. **Per-request HTTP header** (`Authorization: Bearer <key>` or `X-Fibe-API-Key`) when running with `--http`: isolates each caller's credentials per request (works with or without `--require-auth`).
3. **Active CLI profile fallback**: used by local stdio servers and loopback HTTP servers unless `--require-auth` / `FIBE_MCP_REQUIRE_AUTH=1` is set.

For shared or non-loopback HTTP MCP servers, pass `--require-auth` (or `FIBE_MCP_REQUIRE_AUTH=1`) so every call must supply explicit credentials and never falls back to a host profile. Mint API keys with only the scopes the agent needs.

## FAQ

<details>
<summary>How is an API key rotated?</summary>

Create a new key on the [API keys page](/advanced/api-keys/), update the profile with `fibe login --domain https://fibe.example.net --api-key NEWKEY`, and revoke the old key. Any caller still using the revoked key fails immediately with `401 Unauthorized`.
</details>

<details>
<summary>Can an Agent read the user's API keys automatically?</summary>

Only when an API key is explicitly marked **agent-accessible** at creation time. Regular API keys are not exposed to Agents. See [API keys](/advanced/api-keys/).
</details>

<details>
<summary>How does the CLI verify which account is active?</summary>

`fibe auth status` prints the active profile, domain, and account identity. `fibe doctor` also verifies API connectivity and latency.
</details>

<details>
<summary>In what order does the CLI resolve key and domain?</summary>

For the key: `--api-key` → `--profile` (or active profile) → `FIBE_API_KEY` (only when no profile exists). For the domain: `--domain` → profile domain → `FIBE_DOMAIN` (only when no profile exists) → default fallback (`fibe.gg`). A saved or env key is only sent to the installation it belongs to. Run `fibe doctor` to inspect the resolved values.
</details>

## Next step

With authentication configured, continue to the [CLI reference](/sdk/cli-reference/).
