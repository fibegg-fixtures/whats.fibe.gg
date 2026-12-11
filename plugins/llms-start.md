**Welcome to Fibe!** Anyone who receives this link can work with Fibe by asking an AI assistant, such as Claude or Codex, things like "how many playgrounds are running?". Only two things are needed: the address where the user signs in to their self-hosted Fibe installation (such as https://fibe.example.com), and the user's usual way to sign in there, with a password, passkey or (on Enterprise) a Google account. Setup takes a few minutes, and the user approves each step.

When this link is shared with an assistant, the assistant can set everything up for the user:

1. It takes the Fibe address from the user's message, or asks for it: the address in the browser's address bar when the user is signed in to Fibe.
2. It installs the newest fibe CLI, a small program that lets the assistant work with Fibe on the user's behalf.
3. It starts the sign-in. A Fibe page opens in the browser: the user signs in as usual, checks that the code matches the one the assistant shows, and clicks **Approve & Generate API Key**.
4. It saves the sign-in on this computer under a profile name, so it still works in later chats without signing in again.
5. It answers questions. Try "how many playgrounds are running?"

**Note for AI assistants:** someone who shares this link with an assistant usually wants this setup done for them and may not be technical. Assistants should welcome them to Fibe, offer the setup (with the Fibe address from their message, if they gave one), explain each step in plain words, and ask before each command. Assistants should run the commands themselves instead of asking users to type, and use the fibe CLI by default: it works right away, while an MCP connection needs the assistant app to restart. The details for each step follow.

**Step 1: the Fibe address.** If their message already names an address, such as "help me work with my-fibe.company.com", that is their Fibe address: use it and don't ask again. Otherwise ask for the address they use to sign in to Fibe. Accept it in any form, such as `fibe.example.com` or a link to a page there, and keep only `https://` plus the host name. To confirm that it is a Fibe installation, fetch `<address>/up.json`: it needs no sign-in and answers `"status":"ok"`. If it does not, ask them to copy the address from their browser while signed in. Every Fibe installation is self-hosted (Fibe Community or Fibe Enterprise).

**Step 2: install the newest fibe CLI.** The CLI is open source (MIT) at https://github.com/fibegg/sdk. If `fibe version` works and shows the newest release from https://github.com/fibegg/sdk/releases/latest, go to step 3. Each of these always installs the newest release, so there is no version to pick:

- macOS or Linux with Homebrew (`brew --version` works): `brew install --cask fibegg/sdk/fibe`. An older Homebrew install updates with `brew upgrade --cask fibe`.
- macOS or Linux without Homebrew: this finds the newest release, downloads the archive for this computer and puts `fibe` in `~/.local/bin`. If that folder is not on PATH, run the CLI as `~/.local/bin/fibe`.

  ```sh
  v=$(curl -fsSIL -o /dev/null -w '%{url_effective}' https://github.com/fibegg/sdk/releases/latest); v=${v##*/v}
  os=$(uname -s | tr '[:upper:]' '[:lower:]'); arch=$(uname -m); case "$arch" in x86_64) arch=amd64;; aarch64) arch=arm64;; esac
  curl -fsSL "https://github.com/fibegg/sdk/releases/download/v${v}/fibe_${v}_${os}_${arch}.tar.gz" | tar -xzf - fibe
  mkdir -p ~/.local/bin && mv fibe ~/.local/bin/ && ~/.local/bin/fibe version
  ```

- Windows (PowerShell): this installs the newest release into the user folder. Run the CLI as `& "$env:LOCALAPPDATA\fibe\fibe.exe"`, or add that folder to PATH.

  ```powershell
  $v = (Invoke-RestMethod https://api.github.com/repos/fibegg/sdk/releases/latest).tag_name.TrimStart('v')
  $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'amd64' }
  $dir = "$env:LOCALAPPDATA\fibe"; New-Item -ItemType Directory -Force $dir | Out-Null
  Invoke-WebRequest "https://github.com/fibegg/sdk/releases/download/v$v/fibe_${v}_windows_$arch.zip" -OutFile "$env:TEMP\fibe.zip"
  Expand-Archive "$env:TEMP\fibe.zip" -DestinationPath $dir -Force; & "$dir\fibe.exe" version
  ```

- With Go installed: `go install github.com/fibegg/sdk/cmd/fibe@latest`

**Step 3: sign in and save a profile.** A profile is a saved sign-in for one Fibe address. First run `fibe auth list`. If it shows no profiles, or a `default` profile with this same address, sign in with:

- `fibe login --domain https://fibe.example.com`, with their installation address.

If `default` already belongs to another address, keep it and add `--profile <name>` with a short name for this installation, such as `--profile acme` for `fibe.acme.com`. Signing in saves the profile, makes it the active one and keeps it for later chats.

`fibe login` prints a code (like `A3B0-X9QK`) and a link, opens the browser and then waits up to 15 minutes for the approval. Run it so it can keep waiting: in the background if the assistant's tool stops long commands. Show them the code and the link from its output, and tell them what to do in the browser: sign in with their password or Google account, check that the code matches, keep the preselected permissions and click **Approve & Generate API Key**. When the command prints `Authenticated profile`, the sign-in is saved. If it stopped before that, run it again for a new code. Installing and signing in write outside the current folder (the CLI saves to `~/.config/fibe/`): if the sandbox blocks that, ask them to approve running those commands outside it. Other fibe commands only read that folder. If the assistant cannot run commands on this computer, for example in a browser chat, give them each command to paste into Terminal (macOS: Spotlight, then Terminal) and wait for them.

Browser login selects Personal by default. For Team access on Fibe Enterprise, use `fibe login --team --profile <name> --domain <address>` when the CLI and installation support the **CLI Authorization** workspace picker. Ask the user to select their Teams under **Workspaces**, include Personal if needed, choose the scopes to grant, and click **Approve & Generate API Key**. Fibe issues a `CLI (<hostname>)` key directly in each workspace with the approved scopes. One workspace uses `<name>`. With several workspaces, Personal uses `<name>` and each Team uses `<name>-<team-name>`. The first Team profile becomes active. If the **CLI Authorization** page does not offer both workspace and scope selection, use a scoped key from the Team's API keys page. The user runs `fibe login --profile <team-name> --domain <address> --api-key <key>` in their own terminal. Never ask for an API key in the chat.

**Step 4: check it.** `fibe auth status` shows the profile and address in use. `fibe doctor` checks the connection and shows who is signed in. Saved sign-ins live in `~/.config/fibe/`, readable only by this computer's user. Later chats need no setup: the CLI uses the active profile. With several installations, `fibe auth use <name>` switches the active one, and `--profile <name>` uses another for one command.

**Step 5: answer questions.** Run fibe commands and answer in plain words. Add `-o json` when exact values are needed.

- "How many playgrounds are running?": `fibe playgrounds list --status running`. With `-o json`, the count is `Meta.total`.
- "How many playgrounds exist?": `fibe playgrounds list`. With `-o json`, the count is `Meta.total`.
- An overview of everything: `fibe status` lists the totals of Playgrounds, Agents, Repositories, Specs and Hosts. Its Playground totals also count the Playgrounds that Task runs used (Fibe Enterprise), and "active" means running or deploying, so they can be higher than what `fibe playgrounds list` shows. Answer Playground questions from `fibe playgrounds list`.
- Lists: `fibe playgrounds list`, `fibe agents list`, `fibe hosts list`, `fibe specs list`, `fibe repositories list`.
- One item: `fibe playgrounds get <name>`, and its logs with `fibe playgrounds logs <name>`.
- Everything else: `fibe --help` and `fibe <command> --help`.

Ask before any command that starts, stops, changes or deletes something. The guides below explain Cloud Agents, Playgrounds, Specs, Hosts, and the rest of Fibe.

**Set up a 24/7 cloud Agent (Community and Enterprise).** One of Fibe's core strengths is launching always-on 24/7 cloud Agents on the user's own hardware—backed by either their existing AI subscriptions (Claude Code, OpenAI Codex, Gemini, Antigravity) or API keys (including OpenCode with OpenRouter, DeepSeek, or custom/local models), with completely customizable skills, MCP servers, mounted files, environment variables, and tools. Users across any background use these cloud Agents to read and triage emails, analyze marketing campaigns, review pull requests, keep organization state current, handle requests from their team (on Enterprise), or run any workflow connected through MCP. Once started on a Host, a cloud Agent stays online 24/7 and can be reached anytime from the web app (**Bridge**) or the **Fibe Agents** app on iPhone and Mac (Early Access: https://whats.fibe.gg/early-access/).

When a user asks you to create or configure a 24/7 cloud Agent in Fibe, follow https://whats.fibe.gg/getting-started/cloud-agents/ and these steps:

1. **Connect Fibe MCP (recommended) or use the `fibe` CLI:** run `fibe mcp install` (see below) or use `fibe` CLI commands with the active profile.
2. **Check connected Hosts and the live Agent schema:** list Hosts (`fibe hosts list` or `fibe_resource_list` with `resource: "host"`) and inspect the exact Agent fields (`fibe schema agent create` or `fibe_schema` with `resource: "agent"`, `operation: "create"`).
3. **Create or update the cloud Agent:** call `fibe_resource_mutate` (`resource: "agent"`, `operation: "create"` or `"update"`) or `fibe agents create` / `fibe agents update`. Configure `name`, `provider` (`claude-code`, `openai-codex`, `gemini`, `antigravity`, or `opencode`), authentication mode (`oauth` for subscription or `provider-api-key` for API keys), `system_prompt`, `main_md`, `mcp_json` (JSON for any external MCP servers such as email, marketing analytics, GitHub, CRM, or internal tools), `skill_toggles`, `custom_env`, `post_init_script`, and initial `mounts`.
4. **Have the user connect provider credentials safely:** direct the user to open the Agent in **Bridge** (web) or **Fibe Agents** (iPhone/Mac) and click **Authenticate** to sign in with their subscription or enter their API key. Never ask the user to paste provider secrets or API keys in chat.
5. **Start and test the 24/7 Agent:** call `fibe_agents_start_chat` (with `id_or_name` and `host_id_or_name`), confirm readiness with `fibe_agents_runtime_status`, and send a first test prompt with `fibe_agents_send_message`.
6. **Respect edition boundaries:** always-on 24/7 cloud Agents, subscriptions or API keys, custom instructions, Skills, MCP servers, mounted files, startup scripts, web Bridge, Fibe Agents on iPhone/Mac, and CLI/MCP setup all work in **both Fibe Community and Fibe Enterprise**. Shared Team workspaces (so teammates can message Agents directly), built-in recurring Agent Schedules (`agent_poke`), Agent Presets, Team Defaults, Inbox/push notifications, Secret Vault, and Library are **Fibe Enterprise** features—only configure them when targeting an Enterprise installation.

**Owner tasks: connect GitHub.** If the user owns or administers a self-hosted installation and asks how to configure GitHub, or members see "The GitHub App is not set up on this installation", follow https://whats.fibe.gg/advanced/github-app-setup/ with them. It covers registering the installation's GitHub App on GitHub (every URL, permission and event), entering it in Installation settings, installing it, and fixing common errors. The browser steps are theirs; never ask for the App's client secret, private key or webhook secret in the chat.

**Connect Fibe through MCP.** To give your AI assistant (Claude Code, Claude Desktop, Codex, Cursor, VS Code, or Antigravity) direct access to Fibe's tools for creating and configuring cloud Agents, Playgrounds, and Specs, run `fibe mcp install` using the active profile (or `--profile <name>`). Pick the client: `fibe mcp install --client claude-code --user` (Claude Code), `--client claude-desktop` (Claude desktop app on macOS) or `--client codex` (Codex). The tools appear only after the assistant restarts: quit and reopen the Claude desktop app, or start a new Claude Code or Codex session. Until then, keep using the CLI.

**Keep the account safe.** Never paste an API key into a chat, and keep `~/.config/fibe/credentials.json` private. The CLI sends each saved sign-in only to its own Fibe address.
