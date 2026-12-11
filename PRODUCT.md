# Product

<!-- impeccable:product-schema 1 -->

Inferred from this repository on 2026-12-06; the owner asked for no interview.

## Platform

web

## Users

Developers, operators and builders deciding whether to run Fibe, plus people already using an installation who
need the guide. Administrators also send teammates here (`whats.fibe.gg/llms.txt`) so an AI assistant can set
them up.

## Product Purpose

whats.fibe.gg is Fibe's public site: product pages (home, Cloud Agents, Use cases, Agents, Security, Ecosystem, Questions, Early access) and the
user guide in two sections, Community (everything both editions share) and Enterprise (what Enterprise adds).

## Positioning

Fibe is a self-hosted platform for running 24/7 configurable cloud Agents (backed by AI subscriptions or API keys, with custom skills, MCP servers, files, and tools) alongside Docker Compose Playgrounds on your own hardware—accessible from the web app, iPhone, Mac (Fibe Agents), CLI, Go SDK, or MCP.

## Capabilities and Constraints

- Community: SQLite and built-in local storage, one application image, single-account Personal workspace, Hosts (remote
  SSH or this server), Repositories, Specs, Fibe Templates, Playgrounds, Agents, automatic updates, SDK, CLI and MCP.
- Enterprise: everything in Community on PostgreSQL, Redis and S3, plus Teams, Library, Bazaar, Agent Presets, Agent
  Defaults, Tasks with schedules and triggers, ENV packs, Secret Vault, webhooks, quotas and Audit Logs.
- Ecosystem: Fibe Hosts and Fibe Agents apps (TestFlight beta), fibe CLI and Go SDK, fibe-agent, fibe-oauth;
  Android, Windows and Linux apps and Community and Enterprise images on cloud marketplaces (AWS, DigitalOcean) are
  announced as coming soon.
- Fibe is strictly self-hosted (no managed/SaaS `fibe.gg` hosting); Early Access covers TestFlight betas for Fibe Hosts and Fibe Agents plus release updates via newsletter or beta@fibe.gg.
- Docusaurus 3 site, English only, deployed to GitHub Pages on every push to `main`.

## Brand Commitments

- Product terms: Host, Spec, Repository, Team, Task, Agent, Library, Audit Logs, Playground.
- All product pages, guides, and handbooks share one direct, engaging second-person voice ("you", "your") with clear task instructions.
- The Fibe mark: a white tilde-and-slash glyph on a near-black rounded square (`static/img/fibe.svg`).
- The footer keeps its Ukraine support note, social links and legal links.

## Evidence on Hand

Real product screenshots in `static/img/screens/` and iPhone app screenshots in `static/img/ecosystem/`. There are
no customer logos, testimonials, benchmarks or prices; never invent them.

## Product Principles

1. The guide is the product's contract: documentation meaning never changes for the sake of presentation.
2. Show the real interface rather than describing it.
3. One idea per screen; every capability stays reachable.
