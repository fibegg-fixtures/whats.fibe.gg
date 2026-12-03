**Welcome to Fibe!** If someone sent you this link, you are three steps away from working with Fibe in your terminal or through an AI assistant such as Claude or Codex. Shared this link with an assistant? It welcomes you to Fibe, offers to install the fibe CLI, asks for your installation's address and signs you in, asking before each command. You only approve the sign-in in your browser.

1. Install the fibe CLI: `brew install --cask fibegg/sdk/fibe` (other ways below).
2. Find your Fibe installation: https://fibe.gg, or the address of your self-hosted Fibe.
3. Sign the CLI in to your account: `fibe login`, or `fibe login --domain <address>` for a self-hosted installation.

**Note for AI assistants:** someone who shares this link with you usually wants these steps done together. Welcome them to Fibe, offer to install the fibe CLI, and take them through finding their installation and signing in, asking before each command.

Start with step 1. The details:

**Install the latest fibe CLI.** The CLI is open source (MIT) at https://github.com/fibegg/sdk. If `fibe version` already works and shows the newest release from https://github.com/fibegg/sdk/releases/latest, skip this step. Each of these always installs the newest release, so there is no version to pick:

- Homebrew (macOS or Linux): `brew install --cask fibegg/sdk/fibe`. An older Homebrew install updates with `brew upgrade --cask fibe`.
- Go: `go install github.com/fibegg/sdk/cmd/fibe@latest`
- macOS or Linux without Homebrew or Go: this finds the newest release, downloads the archive for your computer and puts `fibe` in `~/.local/bin`. Add that folder to PATH if it isn't there yet.

  ```sh
  v=$(curl -fsSIL -o /dev/null -w '%{url_effective}' https://github.com/fibegg/sdk/releases/latest); v=${v##*/v}
  os=$(uname -s | tr '[:upper:]' '[:lower:]'); arch=$(uname -m); case "$arch" in x86_64) arch=amd64;; aarch64) arch=arm64;; esac
  curl -fsSL "https://github.com/fibegg/sdk/releases/download/v${v}/fibe_${v}_${os}_${arch}.tar.gz" | tar -xzf - fibe
  mkdir -p ~/.local/bin && mv fibe ~/.local/bin/ && ~/.local/bin/fibe version
  ```

- Windows: download the `windows_amd64` (or `windows_arm64`) zip from https://github.com/fibegg/sdk/releases/latest, unzip it and put `fibe.exe` on PATH.

Then check with `fibe version`.

**Find your Fibe installation.** It is the address where you sign in to Fibe in your browser:

- **fibe.gg**, the hosted platform at https://fibe.gg. The CLI uses it by default. It is in early access: ask for an account at https://whats.fibe.gg/early-access/.
- **A self-hosted installation** (Fibe Community or Fibe Enterprise) has its own address, set up by whoever runs it, such as `https://fibe.example.com`. Copy it from your browser's address bar.

To confirm that an address is a Fibe installation, open `<address>/up.json`. It needs no sign-in and answers `"status":"ok"` with the installation's domain. If the CLI was set up before, `fibe auth list` shows the installations it already knows.

**Sign the CLI in to your account.**

- fibe.gg: `fibe login`
- Self-hosted: `fibe login --domain https://fibe.example.com`, with your own address.

`fibe login` prints a one-time code and a link and opens your browser. Sign in if asked, check that the code matches and approve. The command waits up to 15 minutes, then saves a new API key for this computer in `~/.config/fibe/`, readable only by you. When an assistant runs it for you, it shows you the code and the link. If the assistant can't wait that long or can't write to your home folder, run the command in your own terminal.

Already signed in to another installation? Add `--profile <name>` (for example `--profile work`) to keep both. Then pass `--profile <name>` to commands, or make it the default with `fibe auth use <name>`.

No browser on this computer? Create an API key on your installation's API keys page and run `fibe login --domain <address> --api-key <key>` in your own terminal.

**Check that it works.** `fibe auth status` shows the profile and address in use, `fibe doctor` checks the connection and the key, and `fibe status` summarizes your Playgrounds, Agents, Repositories, Specs and Hosts.

**Start working.** Connect a Host, launch a Playground from a Docker Compose file or start an Agent. `fibe --help` and `fibe <command> --help` describe every command, and the guides below explain each part of Fibe. To give an AI assistant Fibe's MCP tools as well, run `fibe mcp install --client claude-code` (or `--client codex`) and restart the assistant.

**Keep your account safe.** Never paste an API key into a chat, and keep `~/.config/fibe/credentials.json` private. Use `--domain` only with the profile of that same installation, because the CLI sends the selected profile's key to whatever address `--domain` names.
