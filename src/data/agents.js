// Copy and structured data for /agents/. Product facts match the live guide.

export const WORKFLOWS = [
  {
    id: 'mobile',
    label: 'Mobile control',
    agentFile: 'agent · backend-coder.yml',
    uptimeLabel: '24/7 active',
    blueprintFacts: [
      {
        term: 'Provider',
        value: 'Claude Code, Codex, Gemini, Antigravity, or OpenCode',
        href: '/concepts/agents/',
      },
      {
        term: 'Rules & skills',
        value: 'AGENTS.md · repo skills synced on start',
        href: '/advanced/agent-defaults/',
      },
      {
        term: 'Mounted files',
        value: 'ARCHITECTURE.md, STYLE_GUIDE.md, scripts',
        href: '/concepts/agents/',
      },
      {
        term: 'MCP & init',
        value: 'Fibe MCP + custom servers · post-init toolchain',
        href: '/sdk/mcp-server/',
      },
    ],
    bridgeLabel: 'iPhone & Mac',
    bridgeKind: 'phone',
    surfaceIcon: 'agents',
    surfaceTitle: 'Fibe Agents · iPhone',
    surfaceHref: '/ecosystem/',
    surfaceStatus: 'Streaming',
    surfaceTone: 'live',
    surfaceFacts: [
      {
        term: 'Runtime',
        value: 'Persistent Host workspace — stays on when your laptop sleeps',
        href: '/concepts/agents/',
      },
      {
        term: 'Message',
        value: '"Check staging logs, fix the retry bug, and push a branch"',
      },
      {
        term: 'Reply',
        value: 'Live Playground table, diff summary, and preview URL',
      },
      {
        term: 'Controls',
        chips: ['Restart', 'Configure', 'Duplicate', 'Stop'],
        href: '/ecosystem/',
      },
    ],
    caption:
      'Illustrative setup: mirror a local developer Agent in the cloud, then steer it live from iPhone, Mac, or web.',
  },
  {
    id: 'cicd',
    label: 'CI/CD & Git',
    agentFile: 'agent · ci-fixer.yml',
    uptimeLabel: '24/7 active',
    blueprintFacts: [
      {
        term: 'Provider',
        value: 'Configured provider + team Agent Defaults',
        href: '/advanced/agent-defaults/',
      },
      {
        term: 'Rules & skills',
        value: 'CI triage prompt + test-runner skills',
        href: '/concepts/agent-presets/',
      },
      {
        term: 'Mounted files',
        value: 'Test fixtures, lint configs, deployment notes',
        href: '/concepts/agents/',
      },
      {
        term: 'MCP & init',
        value: 'Fibe MCP + GitHub/Gitea credentials · npm ci',
        href: '/sdk/mcp-server/',
      },
    ],
    bridgeLabel: 'CI trigger',
    bridgeKind: 'bolt',
    surfaceIcon: 'tasks',
    surfaceTitle: 'Git event · push to main',
    surfaceHref: '/concepts/tasks/',
    surfaceStatus: 'Triggered',
    surfaceTone: 'busy',
    surfaceFacts: [
      {
        term: 'Event',
        value: 'Watched Repository push or failing Enterprise Task',
        href: '/concepts/tasks/',
      },
      {
        term: 'Prompt',
        code: 'Fix the CI errors: {{logs}}',
      },
      {
        term: 'Tools',
        chips: ['playgrounds:logs', 'specs:read', 'git push'],
        href: '/advanced/api-keys/',
      },
      {
        term: 'Outcome',
        value: 'Verified fix on an isolated Playground and ready-to-review PR',
      },
    ],
    caption:
      'Illustrative setup: Git pushes or failed CI runs automatically wake your cloud Agent with full logs and repo tools.',
  },
  {
    id: 'schedules',
    label: '24/7 schedules',
    agentFile: 'agent · ops-watcher.yml',
    uptimeLabel: '24/7 active',
    blueprintFacts: [
      {
        term: 'Provider',
        value: 'Cloud or local model on a dedicated Host',
        href: '/security/',
      },
      {
        term: 'Rules & skills',
        value: 'Ops checklist prompt + diagnostics skills',
        href: '/advanced/agent-defaults/',
      },
      {
        term: 'Mounted files',
        value: 'Runbooks, SLO checklists, alert templates',
        href: '/concepts/agents/',
      },
      {
        term: 'MCP & init',
        value: 'Fibe MCP + monitoring MCP servers',
        href: '/sdk/mcp-server/',
      },
    ],
    bridgeLabel: 'Cron & SDK',
    bridgeKind: 'clock',
    surfaceIcon: 'terminal',
    surfaceTitle: 'Schedule & pipelines',
    surfaceHref: '/sdk/intro/',
    surfaceStatus: 'Scheduled',
    surfaceTone: 'live',
    surfaceFacts: [
      {
        term: 'Cadence',
        code: 'every weekday at 9am  ·  0 9 * * 1-5',
      },
      {
        term: 'Hooks',
        chips: ['Agent Schedules', 'fibe CLI', 'Go SDK', 'Webhooks'],
        href: '/sdk/intro/',
      },
      {
        term: 'Delivery',
        value: 'Conversation thread + Inbox push notification',
        href: '/concepts/agents/',
      },
      {
        term: 'Record',
        value: 'Saved Artefacts and Mutters searchable in Library',
        href: '/concepts/library/',
      },
    ],
    caption:
      'Illustrative setup: recurring prompts, webhooks, CLI scripts, and Go SDK calls drive Agents on autopilot.',
  },
];

export const ENVIRONMENT_POINTS = [
  [
    'Every leading provider, one interface',
    'Run Claude Code, OpenAI Codex, Gemini, Antigravity, or OpenCode—switching models cleanly or assigning different providers to specialized Agents.',
  ],
  [
    'Rules, skills, files, and post-init scripts',
    'Sync CLAUDE.md, GEMINI.md, or AGENTS.md, choose built-in skills, mount docs and scripts into the container, and bootstrap toolchains on boot.',
  ],
  [
    'Custom MCP servers and reusable Presets',
    'Combine the built-in Fibe MCP server with your own MCP JSON config, then standardize setups across a Team with Enterprise Agent Defaults and Agent Presets.',
  ],
];

export const MOBILE_POINTS = [
  [
    'Rich answers built for small screens',
    'Inspect Playground tables, CPU and disk charts, health-check verdicts, and activity timelines right inside the chat stream.',
  ],
  [
    'One-tap Agent management',
    'Configure settings, authenticate providers, restart, stop, or duplicate a cloud Agent straight from iPhone or Mac—no SSH session needed.',
  ],
  [
    'Always-on workspaces & push alerts',
    'Conversations persist on the Host while you commute or step away, with Enterprise Inbox and push notifications when work completes.',
  ],
];

export const AUTOMATION_POINTS = [
  [
    'Git & CI triggers with live logs',
    'Watch GitHub or managed Gitea branches and automatically dispatch an Agent on push or CI failure using prompt templates like Fix the CI errors: {{logs}}.',
  ],
  [
    'Recurring schedules in plain language',
    'Run hourly log checks, morning commit digests, or weekly dependency audits with cron expressions or phrases like every weekday at 9am on Enterprise.',
  ],
  [
    'Scriptable from any pipeline',
    'Connect GitHub Actions, GitLab CI, Slack bots, or internal orchestrators using the fibe CLI, Go SDK, Webhooks, and built-in MCP server.',
  ],
];

export const CAPABILITIES = [
  {
    title: 'Providers & models',
    blurb: 'Claude Code, OpenAI Codex, Gemini, Antigravity, OpenCode, or local models—configured per Agent.',
    href: '/concepts/agents/',
  },
  {
    title: 'System prompts & rules',
    blurb: 'Sync CLAUDE.md, GEMINI.md, or AGENTS.md with append or override inheritance across workspaces.',
    href: '/advanced/agent-defaults/',
  },
  {
    title: 'Skills, mounted files & post-init',
    blurb: 'Mount architecture docs, scripts, and skills into every container and run setup commands on boot.',
    href: '/concepts/agents/',
  },
  {
    title: 'Custom MCP servers',
    blurb: 'Give cloud Agents the built-in Fibe MCP server alongside your own internal MCP tool servers.',
    href: '/sdk/mcp-server/',
  },
  {
    title: 'Agent Presets & Defaults',
    blurb: 'Package a developer’s tailored Agent into a reusable preset or Team default anyone can launch.',
    href: '/concepts/agent-presets/',
    enterprise: true,
  },
  {
    title: 'CI triggers, Schedules & Webhooks',
    blurb: 'Wake Agents automatically from Git events, cron schedules, or platform lifecycle webhooks.',
    href: '/concepts/tasks/',
    enterprise: true,
  },
  {
    title: 'Granular isolation & offline mode',
    blurb: 'Keep every cloud Agent inside your own VPC with resource-scoped Fibe API keys and optional local models.',
    href: '/security/',
  },
];

export const MORE = [
  {
    title: 'Security & Isolation',
    blurb: 'Place Hosts inside private VPCs, issue resource-scoped Fibe API keys, and run local models completely offline.',
    href: '/security/',
    cta: 'Explore Security',
  },
  {
    title: 'Ecosystem',
    blurb: 'Control Fibe from iPhone, iPad, Mac, your terminal, Go code, or any MCP client.',
    href: '/ecosystem/',
    cta: 'Explore the ecosystem',
  },
];
