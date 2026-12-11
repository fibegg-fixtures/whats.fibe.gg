// Copy and structured workflows for /cloud-agents/.
// Sales and marketing oriented, plain language, grounded in Community and Enterprise capabilities.

export const ROLES = [
  {
    id: 'email',
    label: 'Read emails',
    roleTitle: 'Inbox & Email Assistant',
    status: 'Running 24/7',
    editionNote: 'Community & Enterprise',
    setup: [
      {term: 'AI engine', value: 'Your existing Claude, Codex, or Gemini subscription—or an API key'},
      {term: 'Connected tools', value: 'Email & calendar MCP integrations + priority rules'},
      {term: 'Custom context', value: 'Tone guide, VIP sender list, and response templates'},
      {term: 'Where you use it', value: 'Web browser + Fibe Agents on iPhone and Mac'},
    ],
    channelLabel: 'Web · iPhone · Mac',
    outcomeTitle: 'Morning inbox briefing',
    outcomeStatus: 'Always ready',
    outcome: [
      {term: 'You ask', value: '"Summarize unread client emails and draft replies for anything urgent."'},
      {term: 'Result', value: 'Prioritized summary with ready-to-send drafts waiting in your chat.'},
      {term: 'Autopilot', value: 'Add recurring morning runs automatically with Enterprise Schedules.'},
    ],
    caption:
      'Illustrative workflow: connect an email integration once and check priorities from your phone in seconds.',
  },
  {
    id: 'marketing',
    label: 'Analyze marketing',
    roleTitle: 'Marketing Campaign Analyst',
    status: 'Running 24/7',
    editionNote: 'Community & Enterprise',
    setup: [
      {term: 'AI engine', value: 'Any supported AI subscription or API key on your own hardware'},
      {term: 'Connected tools', value: 'Ad platform, analytics, and spreadsheet MCP integrations'},
      {term: 'Custom context', value: 'Campaign goals, KPI targets, and weekly report format'},
      {term: 'Where you use it', value: 'Web browser + Fibe Agents on iPhone and Mac'},
    ],
    channelLabel: 'Rich mobile reports',
    outcomeTitle: 'Weekly campaign health',
    outcomeStatus: 'Live insight',
    outcome: [
      {term: 'You ask', value: '"Compare this week’s paid campaigns and flag anything underperforming."'},
      {term: 'Result', value: 'Clean tables, trend breakdowns, and concrete budget recommendations.'},
      {term: 'Autopilot', value: 'Deliver scheduled Monday briefings automatically on Enterprise.'},
    ],
    caption:
      'Illustrative workflow: turn scattered marketing metrics into clear tables and next steps right on your phone.',
  },
  {
    id: 'prs',
    label: 'Review PRs',
    roleTitle: 'Pull Request Reviewer',
    status: 'Running 24/7',
    editionNote: 'Community & Enterprise',
    setup: [
      {term: 'AI engine', value: 'Claude Code, OpenAI Codex, Gemini, Antigravity, or OpenCode'},
      {term: 'Connected tools', value: 'GitHub or Gitea + custom team review skills'},
      {term: 'Custom context', value: 'Architecture guidelines, security checklist, and style rules'},
      {term: 'Where you use it', value: 'Web browser + Fibe Agents on iPhone and Mac'},
    ],
    channelLabel: 'Code & PR review',
    outcomeTitle: 'Pre-merge review check',
    outcomeStatus: 'Verified',
    outcome: [
      {term: 'You ask', value: '"Review open pull requests from today and flag any risky changes."'},
      {term: 'Result', value: 'Focused diff summary, edge cases caught early, and clear review notes.'},
      {term: 'Autopilot', value: 'Trigger reviews automatically on Git pushes with Enterprise Tasks.'},
    ],
    caption:
      'Illustrative workflow: keep code quality high around the clock without leaving your private infrastructure.',
  },
  {
    id: 'org',
    label: 'Update org state',
    roleTitle: 'Organization Ops Assistant',
    status: 'Running 24/7',
    editionNote: 'Community & Enterprise',
    setup: [
      {term: 'AI engine', value: 'Subscription or API key—with live usage tracking built in'},
      {term: 'Connected tools', value: 'Docs, issue tracker, CRM, and internal tool MCPs'},
      {term: 'Custom context', value: 'Company handbook, OKRs, and status update checklist'},
      {term: 'Where you use it', value: 'Web browser + Fibe Agents on iPhone and Mac'},
    ],
    channelLabel: 'Always up to date',
    outcomeTitle: 'Live organization snapshot',
    outcomeStatus: 'Synced',
    outcome: [
      {term: 'You ask', value: '"Update our project tracker with this week’s shipped milestones."'},
      {term: 'Result', value: 'Trackers, docs, and leadership summaries stay current automatically.'},
      {term: 'Autopilot', value: 'Save durable reports and history in Enterprise Library.'},
    ],
    caption:
      'Illustrative workflow: keep projects, internal docs, and team status current without manual copy-pasting.',
  },
  {
    id: 'team',
    label: 'Team requests',
    roleTitle: 'Shared Team Desk Agent',
    status: 'Enterprise',
    editionNote: 'Fibe Enterprise · Teams',
    setup: [
      {term: 'AI engine', value: 'Shared Team Agent backed by your chosen provider and limits'},
      {term: 'Connected tools', value: 'Internal knowledge base, ticketing, and company MCP tools'},
      {term: 'Custom context', value: 'Reusable Agent Preset with role-based Team visibility'},
      {term: 'Where you use it', value: 'Every approved teammate on web, iPhone, and Mac'},
    ],
    channelLabel: 'Shared Team workspace',
    outcomeTitle: 'On-demand team help',
    outcomeStatus: 'Shared access',
    outcome: [
      {term: 'Team asks', value: '"Pull the latest launch status and prepare a customer-ready update."'},
      {term: 'Result', value: 'Teammates get answers directly—no bottlenecks, full Audit Logs.'},
      {term: 'Governance', value: 'Control exactly which Agents each teammate can see and use.'},
    ],
    caption:
      'Enterprise workflow: give everyone on your team direct access to specialized 24/7 Agents with clear boundaries.',
  },
];

export const CONFIG_POINTS = [
  [
    'Use your subscriptions or API keys',
    'Power your cloud Agents with the AI subscriptions you already pay for (Claude, OpenAI Codex, Gemini, Antigravity) or API keys—with live remaining-limit and balance tracking right beside every Agent.',
  ],
  [
    'Equip every Agent with skills, MCPs, and tools',
    'Connect email, marketing platforms, GitHub, CRMs, spreadsheets, or internal tools through MCP. Add reusable skills, reference documents, and custom utilities so each Agent fits its exact job.',
  ],
  [
    'On your own hardware, completely under your control',
    'Every cloud Agent runs in its own isolated workspace on servers you own—whether a home box, office machine, or private cloud server. Your data, files, and credentials stay with you.',
  ],
];

export const ASSISTANT_PROMPT =
  'Connect to my Fibe at https://fibe.example.com using https://whats.fibe.gg/llms.txt and set up a 24/7 cloud Agent with the skills and MCP tools I need.';

export const ASSISTANT_STEPS = [
  [
    '1. Share one link with your assistant',
    'Hand https://whats.fibe.gg/llms.txt to Claude, Codex, or another AI assistant you already use, and describe the cloud Agent you want in plain words.',
  ],
  [
    '2. Approve sign-in in your browser',
    'Your assistant connects to your self-hosted Fibe installation and installs the Fibe MCP tools after you approve access—your passwords and keys never enter the chat.',
  ],
  [
    '3. Your 24/7 cloud Agent goes live',
    'Your assistant configures the Agent’s instructions, skills, MCP integrations, and tools, starts it on your hardware, and hands it over ready to use from web, iPhone, or Mac.',
  ],
];

export const MOBILE_POINTS = [
  [
    'Web, iPhone, and Mac—always in sync',
    'Start a request from your browser, check the answer on your iPhone while commuting, or manage multiple cloud Agents side by side in the multi-pane Mac workspace.',
  ],
  [
    'Rich visual answers made for real work',
    'Read clean tables, charts, status summaries, and timelines directly inside Fibe Agents—attach photos or files whenever you need to hand over new material.',
  ],
  [
    'Full control without touching a server',
    'Create, configure, authenticate, restart, stop, or duplicate your 24/7 cloud Agents straight from Fibe Agents in one tap.',
  ],
];

export const EDITIONS = [
  {
    id: 'community',
    name: 'Community',
    pitch: 'Free and self-hosted on your own hardware. Everything an individual needs to run unlimited 24/7 cloud Agents.',
    stack: 'Personal workspace · Single container · Built-in storage',
    rows: [
      '24/7 always-on cloud Agents on your own hardware',
      'Subscriptions or API keys with live usage tracking',
      'Custom instructions, Skills, MCP servers, files & tools',
      'Configure manually or through Claude & Codex via MCP',
      'Web app (Bridge) + Fibe Agents on iPhone & Mac',
    ],
    href: '/getting-started/cloud-agents/',
    cta: 'Set up on Community',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    pitch: 'For teams and organizations sharing specialized cloud Agents, running scheduled routines, and keeping full visibility.',
    stack: 'Teams · Schedules · Presets · Library · Audit Logs',
    lead: 'Everything in Community',
    rows: [
      'Everything in Community',
      'Shared Team workspaces so Agents handle requests from your team',
      'Built-in recurring schedules (e.g. every weekday at 9am)',
      'Reusable Agent Presets & workspace defaults',
      'Inbox, push notifications, Secret Vault & Audit Logs',
    ],
    href: '/enterprise/',
    cta: 'Explore Enterprise',
  },
];

export const MORE = [
  {
    title: 'Step-by-step setup guide',
    blurb: 'Follow the plain-language walkthrough to launch your first 24/7 cloud Agent manually or through Claude and Codex.',
    href: '/getting-started/cloud-agents/',
    cta: 'Read the Cloud Agents guide',
  },
  {
    title: 'Fibe Agents for iPhone & Mac',
    blurb: 'See how Fibe Agents brings every cloud Agent to your pocket and desktop, and request Early Access.',
    href: '/ecosystem/',
    cta: 'Explore Fibe Agents',
  },
];
