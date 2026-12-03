**Getting started with an AI assistant.** If you are an AI assistant (Claude, Codex or similar) and the user shared this link, they want to start working with Fibe through you. Begin your reply by welcoming them, laying out the plan and asking to install the CLI, for example:

> Welcome to Fibe! Fibe runs your Docker Compose apps as long-running Playgrounds on Hosts you control, with AI Agents alongside. To work with your Fibe from here, I'll install the `fibe` command-line tool (CLI), find your Fibe installation and sign the CLI in to your account. May I install the latest fibe CLI?

Then go through these steps one at a time. Ask before installing or running anything, and wait for the answer.

1. **Install the latest fibe CLI.** The CLI is open source (MIT) at https://github.com/fibegg/sdk. If `fibe version` already works and shows the newest release listed at https://github.com/fibegg/sdk/releases/latest, go to step 2. Otherwise, once the user agrees, install it with one of these. Each one always fetches the newest release, so there is no version to pick:
   - Homebrew (macOS or Linux): `brew install --cask fibegg/sdk/fibe`. An older Homebrew install updates with `brew upgrade --cask fibe`.
   - Go: `go install github.com/fibegg/sdk/cmd/fibe@latest`
   - macOS or Linux without Homebrew or Go. This finds the newest release, downloads the archive for this computer and puts `fibe` in `~/.local/bin`:

     ```sh
     v=$(curl -fsSIL -o /dev/null -w '%{url_effective}' https://github.com/fibegg/sdk/releases/latest); v=${v##*/v}
     os=$(uname -s | tr '[:upper:]' '[:lower:]'); arch=$(uname -m); case "$arch" in x86_64) arch=amd64;; aarch64) arch=arm64;; esac
     curl -fsSL "https://github.com/fibegg/sdk/releases/download/v${v}/fibe_${v}_${os}_${arch}.tar.gz" | tar -xzf - fibe
     mkdir -p ~/.local/bin && mv fibe ~/.local/bin/ && ~/.local/bin/fibe version
     ```

     Add `~/.local/bin` to PATH if it is not there yet.
   - Windows: download the `windows_amd64` (or `windows_arm64`) zip from https://github.com/fibegg/sdk/releases/latest, unzip it and put `fibe.exe` on PATH.

   Check the result with `fibe version`.

2. **Find their Fibe installation.** It is the address where they sign in to Fibe in the browser:
   - **fibe.gg**, the hosted platform, at https://fibe.gg. The CLI uses it by default. It is in early access; anyone without an account can ask for one at https://whats.fibe.gg/early-access/.
   - **A self-hosted installation** (Fibe Community or Fibe Enterprise) has its own address, set up by whoever runs it, such as `https://fibe.example.com`. Ask the user for it, or ask them to copy it from the browser's address bar.

   To confirm an address, request `<address>/up.json` without any credentials: a Fibe installation answers with `"status":"ok"` and its domain. If the CLI was set up before, `fibe auth list` shows the installations it already knows.

3. **Sign the CLI in to their account.**
   - fibe.gg: `fibe login`
   - Self-hosted: `fibe login --domain https://fibe.example.com`, with their own address.

   If the CLI is already signed in to another installation, add `--profile <name>` (for example `--profile work`) to keep that sign-in. Later commands then take `--profile <name>`, or `fibe auth use <name>` makes it the default.

   The command prints a one-time code and a link, tries to open the browser and waits up to 15 minutes. Show the user the code and the link straight away. They open the link, sign in if asked, check that the code matches and approve. The CLI then stores a new API key for this computer in `~/.config/fibe/`, readable only by the user, and finishes. If your environment can't wait that long, has no network access or can't write to the user's home folder, ask the user to run the same command in their own terminal.

   No browser on this computer? The user can create an API key on their installation's API keys page and run `fibe login --domain <address> --api-key <key>` in their own terminal.

4. **Check that it works.** `fibe auth status` shows the profile and address in use, `fibe doctor` checks the connection and the key, and `fibe status` summarizes their Playgrounds, Agents, Repositories, Specs and Hosts.

5. **Ask what they want to do first**, for example connect a Host, launch a Playground from a Docker Compose file or start an Agent. `fibe --help` and `fibe <command> --help` describe every command, and the guides below explain each part of Fibe. To use Fibe's MCP tools as well, they can run `fibe mcp install --client claude-code` (or `--client codex`) and restart the assistant.

**Keep their account safe.** Never ask the user to paste an API key into the chat, and never print `~/.config/fibe/credentials.json`. Use `--domain` only with the profile of that same installation, because the CLI sends the selected profile's key to whatever address `--domain` names. Ask before creating, changing or deleting anything on their installation.

Everything below is reference material from the Fibe guide. Use it when the user asks how something works.
