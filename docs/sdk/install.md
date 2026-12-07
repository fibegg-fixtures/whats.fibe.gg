---
title: Install the fibe CLI
description: Homebrew, Go install, or prebuilt release binaries. First verification step is fibe doctor.
slug: /sdk/install
sidebar_position: 2
sidebar_label: Install
image: /img/og/sdk-install.png
keywords: [fibe install, brew, go install, release binaries, fibe doctor, shell completion]
---

The `fibe` executable runs as both the CLI and the MCP server. To embed Fibe in Go code instead, see the [Go library](/sdk/go-library/).

## Homebrew (macOS, Linux)

```sh
brew install --cask fibegg/sdk/fibe

# or, in two steps:
brew tap fibegg/sdk
brew install --cask fibe
```

Upgrade later with `brew upgrade --cask fibe`.

## `go install`

With a Go toolchain installed:

```sh
go install github.com/fibegg/sdk/cmd/fibe@latest
```

This installs `fibe` into `$(go env GOBIN)` (typically `~/go/bin`); ensure that directory is on `PATH`. `@latest` always installs the newest release.

## Prebuilt release binaries

On machines without Homebrew or Go, download a binary from the [releases page](https://github.com/fibegg/sdk/releases). Archives are published for:

- macOS: `amd64`, `arm64`
- Linux: `amd64`, `arm64`
- Windows: `amd64`, `arm64`

Asset names follow `fibe_<version>_linux_amd64.tar.gz` (Windows uses `.zip`). On macOS or Linux, this snippet downloads the latest release for the current architecture and installs `fibe` into `~/.local/bin`:

```sh
v=$(curl -fsSIL -o /dev/null -w '%{url_effective}' https://github.com/fibegg/sdk/releases/latest); v=${v##*/v}
os=$(uname -s | tr '[:upper:]' '[:lower:]'); arch=$(uname -m); case "$arch" in x86_64) arch=amd64;; aarch64) arch=arm64;; esac
curl -fsSL "https://github.com/fibegg/sdk/releases/download/v${v}/fibe_${v}_${os}_${arch}.tar.gz" | tar -xzf - fibe
mkdir -p ~/.local/bin && mv fibe ~/.local/bin/ && ~/.local/bin/fibe version
```

Add `~/.local/bin` to `PATH` if needed, or move `fibe` to a directory already on `PATH`. With the GitHub CLI, `gh release download --repo fibegg/sdk --pattern '*_linux_amd64.tar.gz'` also fetches the latest release.

On Windows, this PowerShell snippet installs the latest release into `%LOCALAPPDATA%\fibe`:

```powershell
$v = (Invoke-RestMethod https://api.github.com/repos/fibegg/sdk/releases/latest).tag_name.TrimStart('v')
$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'amd64' }
$dir = "$env:LOCALAPPDATA\fibe"; New-Item -ItemType Directory -Force $dir | Out-Null
Invoke-WebRequest "https://github.com/fibegg/sdk/releases/download/v$v/fibe_${v}_windows_$arch.zip" -OutFile "$env:TEMP\fibe.zip"
Expand-Archive "$env:TEMP\fibe.zip" -DestinationPath $dir -Force; & "$dir\fibe.exe" version
```

Add `%LOCALAPPDATA%\fibe` to `PATH`, or download the `windows_amd64` or `windows_arm64` archive from the [latest release](https://github.com/fibegg/sdk/releases/latest) manually and place `fibe.exe` on `PATH`.

## Install the MCP integration

After installing `fibe`, register the MCP server in an AI client:

```sh
fibe mcp install --client codex --profile default
```

A stdio client spawns the local executable directly. For a client connecting over Streamable HTTP, point it at the running HTTP MCP server URL. See [Install into a client](/sdk/mcp-server/#install-into-a-client) for transport and edition options.

## Containers

No standalone CLI Docker image is published. Inside a container image build, install `fibe` with `go install` or download the release archive for the target architecture.

## Verify the install

```sh
fibe version
fibe doctor
```

`fibe doctor` checks the active profile and credential source, target domain, CLI version, API connectivity and latency, and authenticated account (`/api/me`). If anything is misconfigured (missing key, wrong domain, expired credential, or unreachable server), the output identifies the cause.

## Shell completion

Generate completion scripts for subcommands and flags:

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

Once loaded, `fibe pl<Tab>` expands to `fibe playgrounds`, and subcommands and flags complete automatically.

## Upgrading

- **Homebrew**: `brew upgrade --cask fibe`
- **Go install**: `go install github.com/fibegg/sdk/cmd/fibe@latest`
- **Release binary**: download the latest archive and overwrite the existing binary.

## Next step

With `fibe` installed, [authenticate](/sdk/authentication/) it against a Fibe installation.
