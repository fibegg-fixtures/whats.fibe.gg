---
title: Install the fibe CLI
description: Homebrew, Go install, or prebuilt release binaries. Whatever fits your environment. First run is fibe doctor.
slug: /sdk/install
sidebar_position: 2
sidebar_label: Install
image: /img/og/sdk-install.png
keywords: [fibe install, brew, go install, release binaries, fibe doctor, shell completion]
---

The `fibe` executable runs as a CLI or an MCP server. To use Fibe in Go code, see the [Go library](/sdk/go-library/).

## Homebrew (macOS, Linux)

The easiest path for individual machines:

```sh
brew install --cask fibegg/sdk/fibe

# or, two-step if you prefer:
brew tap fibegg/sdk
brew install --cask fibe
```

This installs the latest release and keeps it up to date with `brew upgrade --cask fibe`.

## `go install`

If you have a Go toolchain handy:

```sh
go install github.com/fibegg/sdk/cmd/fibe@latest
```

This installs into `$(go env GOBIN)` (typically `~/go/bin`). Make sure that's on your `PATH`.

`@latest` always installs the newest release.

## Prebuilt release binaries

For systems without Homebrew or Go, download a binary from the project's [releases page](https://github.com/fibegg/sdk/releases). Builds are published for:

- macOS: amd64, arm64
- Linux: amd64, arm64
- Windows: amd64, arm64

Asset names include the version, such as `fibe_<version>_linux_amd64.tar.gz`; Windows uses `.zip`. On macOS or Linux, this finds the newest release by itself, downloads the archive for the current computer and puts `fibe` in `~/.local/bin`:

```sh
v=$(curl -fsSIL -o /dev/null -w '%{url_effective}' https://github.com/fibegg/sdk/releases/latest); v=${v##*/v}
os=$(uname -s | tr '[:upper:]' '[:lower:]'); arch=$(uname -m); case "$arch" in x86_64) arch=amd64;; aarch64) arch=arm64;; esac
curl -fsSL "https://github.com/fibegg/sdk/releases/download/v${v}/fibe_${v}_${os}_${arch}.tar.gz" | tar -xzf - fibe
mkdir -p ~/.local/bin && mv fibe ~/.local/bin/ && ~/.local/bin/fibe version
```

Add `~/.local/bin` to your `PATH` if it isn't there yet, or move `fibe` to another directory on your `PATH`. With the GitHub CLI, `gh release download --repo fibegg/sdk --pattern '*_linux_amd64.tar.gz'` also fetches the newest release.

On Windows, this PowerShell snippet installs the newest release into your user folder:

```powershell
$v = (Invoke-RestMethod https://api.github.com/repos/fibegg/sdk/releases/latest).tag_name.TrimStart('v')
$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'amd64' }
$dir = "$env:LOCALAPPDATA\fibe"; New-Item -ItemType Directory -Force $dir | Out-Null
Invoke-WebRequest "https://github.com/fibegg/sdk/releases/download/v$v/fibe_${v}_windows_$arch.zip" -OutFile "$env:TEMP\fibe.zip"
Expand-Archive "$env:TEMP\fibe.zip" -DestinationPath $dir -Force; & "$dir\fibe.exe" version
```

Add `%LOCALAPPDATA%\fibe` to your `PATH`, or download the `windows_amd64` or `windows_arm64` zip from the [latest release](https://github.com/fibegg/sdk/releases/latest) yourself and put `fibe.exe` on your `PATH`.

## Install the MCP integration

After installing the CLI, use its MCP helper to configure your client.

```sh
fibe mcp install --client codex --profile default
```

A stdio client starts the local executable. For a client that connects over Streamable HTTP, use the URL of the separately managed MCP server. See [Install into a client](/sdk/mcp-server/#install-into-a-client) for the transport and edition options.

## Docker

A public Docker image isn't offered yet. In containers, use Homebrew, `go install`, or drop in a release binary as part of your image build.

## Verify the install

```sh
fibe version
fibe doctor
```

`fibe doctor` runs a self-check: connectivity to the Fibe API, validity of any cached credentials, basic environment sanity. If it's green you're ready to go. If it's red, the output points at the problem (no API key, wrong domain, network, expired token).

## Shell completion

Tab-completion makes a noticeable difference for a tree this wide. Generate completion scripts:

```sh
# Bash (current shell)
source <(fibe completion bash)

# Bash (persistent — Linux)
fibe completion bash | sudo tee /etc/bash_completion.d/fibe

# Zsh (with Oh-My-Zsh / Prezto)
fibe completion zsh > "${fpath[1]}/_fibe"

# Fish
fibe completion fish | source

# PowerShell
fibe completion powershell | Out-String | Invoke-Expression
```

After this, `fibe pl<Tab>` completes to `fibe playgrounds`, and so on through every subcommand and flag.

## Upgrading

- **Homebrew**: `brew upgrade --cask fibe`
- **Go install**: `go install github.com/fibegg/sdk/cmd/fibe@latest`
- **Release binary**: download the new tarball and overwrite the existing binary.

The CLI is backward-compatible across patch versions; minor versions occasionally add new commands and tools. Major versions only happen with notable API changes: they're called out in the changelog.

## Next step

You have a binary. Now [authenticate](/sdk/authentication/) it so it can talk to Fibe.
