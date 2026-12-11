// Copy for /use-cases/ (formerly why.fibe.gg). Product terms follow the current guide.

export const MARQUEE = [
  'landing pages',
  'CRMs',
  'internal tools',
  'MVPs',
  'staging environments',
  'data pipelines',
  'QA sandboxes',
  'agent experiments',
  'founder demos',
  'side projects',
  'portfolio sites',
  'research notebooks',
  'PR previews',
  'weekend hacks',
];

// The Fibe way, in three steps.
export const WAY = [
  {step: 'Install Fibe', note: 'Self-host Community or Enterprise on your own Linux servers or with Fibe Hosts + Fibe Agents.'},
  {step: 'Start an Agent', note: 'Claude Code, OpenAI Codex, Gemini, Antigravity or OpenCode.'},
  {step: 'Build and launch', note: 'Chat with the Agent and ship live Playgrounds with automatic HTTPS URLs.'},
];

// The background matrix: row = domain expertise, column = development experience.
// `position` is read out to screen readers; sighted readers get it from the labeled axes.
export const MATRIX = [
  {
    id: 'problem',
    domain: false,
    code: false,
    position: 'No domain expertise, no development experience',
    title: 'Solve a problem',
    sub: 'A landing page, a CRM, an internal tool. Without hiring an agency.',
  },
  {
    id: 'sharpen',
    domain: false,
    code: true,
    position: 'No domain expertise, development experience',
    title: 'Sharpen the tools',
    sub: 'Work from your phone, build focused internal tools, and automate checks on your own hardware.',
  },
  {
    id: 'product',
    domain: true,
    code: false,
    position: 'Domain expertise, no development experience',
    title: 'Turn expertise into software',
    sub: 'Turn what you know about your industry into working software—no engineering background needed.',
  },
  {
    id: 'compete',
    domain: true,
    code: true,
    position: 'Domain expertise and development experience',
    title: 'Ship faster with a small team',
    sub: 'Launch reproducible environments and run multiple coding Agents in parallel without a dedicated platform team.',
  },
];

export const MATRIX_EXTRA = [
  {
    id: 'fun',
    who: 'Anyone.',
    title: 'For fun',
    sub: 'A custom game, weekend app, or interactive experiment—live at a real URL in minutes.',
  },
  {
    id: 'cto',
    who: 'Engineering leaders.',
    title: 'Practical Agent workflows across the team',
    sub: 'QA launches a Playground to verify a fix. PMs spin up branch environments from a Spec. Leaders keep credentials, quotas and Audit Logs under control.',
  },
  {
    id: 'research',
    who: 'Security teams & researchers.',
    title: 'Isolate Agents—even offline',
    sub: 'Place Hosts in private VPCs with custom security groups, issue resource-scoped Fibe API keys, and run local models with zero internet egress.',
  },
];

// One band per persona. `tone` picks the band ground; `media` adds a framed iPhone screen.
export const PERSONAS = [
  {
    id: 'fun',
    tone: 'alt',
    title: 'Build it for fun.',
    quiet: 'Without the server plumbing.',
    lede: 'Skip server configs and SSL headaches—launch side projects with automatic HTTPS in minutes:',
    list: [
      ['TeamSpeak or voice server', 'Private voice server hosted for friends.'],
      ['Word or party games', 'Customized with house rules and shared via a live URL.'],
      ['Multiplayer experiments', 'Prototype, share a link and tear it down when finished.'],
    ],
    example: {
      action: 'Prototype a game.',
      text: 'Spin up a multiplayer browser game in a Playground, invite friends with its HTTPS link, and iterate live with an Agent.',
    },
  },
  {
    id: 'problem',
    tone: 'light',
    title: 'Run the business.',
    quiet: 'Software without agency overhead.',
    lede: 'A booking site for a shop, an internal inventory tracker, or a simple operations dashboard shouldn’t require a six-figure agency quote. Put Docker Compose and coding Agents to work:',
    list: [
      ['Ready-to-run templates', 'Launch open-source apps and custom tools without building from scratch.'],
      ['Simple web setup', 'Configure domains, settings, and deployments right from your browser.'],
      ['Automatic HTTPS', 'Every app gets a live HTTPS URL automatically—no manual certificates.'],
      ['Built-in Agents', 'Chat with an AI coding Agent to customize layouts, add forms or fix issues.'],
    ],
    example: {
      action: 'Launch internal software faster.',
      text: 'Self-host an open-source invoicing or inventory tool from a Compose Spec and let an Agent tailor it to the workflow.',
    },
  },
  {
    id: 'product',
    tone: 'alt',
    title: 'Turn expertise into software.',
    quiet: 'Domain knowledge is the real product.',
    lede: 'Dentists, dispatchers, architects, and business owners know exactly what their industry needs—server setup shouldn’t get in the way. Focus on what you know while Fibe handles the infrastructure:',
    list: [
      ['Build in plain language', 'Describe how your business works and iterate on real code in chat.'],
      ['Share a live URL', 'Every Playground gets an HTTPS address ready to send to colleagues or customers.'],
      ['Branch and test safely', 'Launch a copy on a separate branch, review the result and tear it down when finished.'],
    ],
    example: {
      action: 'Ship domain-specific tools fast.',
      text: 'Build a local invoicing or scheduling tool tailored to regional rules and test each revision on its own Playground URL.',
    },
  },
  {
    id: 'sharpen',
    tone: 'light',
    title: 'Ship the tools you always wanted.',
    quiet: 'Without losing a weekend to setup.',
    lede: 'You already know the exact tool or test suite your project needs—you just don’t have a free afternoon to wire up servers. With Fibe, you can:',
    list: [
      [
        'Finish the CI suite',
        'Run end-to-end suites, integration checks and migration verifications in repeatable Compose environments.',
      ],
      ['Self-host on your own hardware', 'Your server, your GPU, your rules—set up the Host once and reuse Specs across projects.'],
      ['Work from iPhone or Mac', 'Check Playgrounds, steer Agents, and launch updates from anywhere with Fibe Agents.'],
    ],
    example: {
      action: 'Run the same stack everywhere.',
      text: 'Keep one docker-compose.yml that runs locally and as a Fibe Playground or Enterprise Task.',
    },
  },
  {
    id: 'compete',
    tone: 'alt',
    title: 'Level the playing field.',
    quiet: 'Ship with a lean team.',
    lede: 'When the architecture and trade-offs are already clear, server setup shouldn’t slow down delivery. Turn a Compose file and a small team into parallel shipping capacity:',
    list: [
      ['Reproducible environments', 'Turn one Spec into staging, QA and feature-branch Playgrounds on demand.'],
      ['Automated verification', 'Run tests, migrations and builds as scheduled or Git-triggered Tasks on Enterprise.'],
      ['Parallel Agents', 'Run separate coding Agents for different branches and repositories side by side.'],
    ],
    example: {
      action: 'Coordinate parallel work from anywhere.',
      text: 'Launch three Playgrounds of an app on separate subdomains and steer Agents across them from iPhone or Mac.',
    },
    media: {
      src: '/img/ecosystem/agents-rich.jpg',
      alt: 'Fibe Agents on iPhone: an Agent answer listing three Playgrounds, Orion, Lyra and Vega, with their status, CPU use and recent activity',
    },
  },
  {
    id: 'cto',
    tone: 'dark',
    title: 'Put Agents into daily delivery.',
    quiet: 'With governance built in.',
    lede: 'Move beyond ad-hoc local scripts by giving Product, QA and Engineering shared self-hosted workspaces with clear boundaries:',
    list: [
      [
        'Shareable review environments',
        'Product and QA launch isolated Playgrounds from Specs to verify user stories and bug fixes on real URLs.',
      ],
      [
        'Tailored, always-on team Agents',
        'Standardize providers, skills, rules, mounted files, and MCP servers with Enterprise Agent Defaults and Presets—available 24/7 from mobile, web, and CI/CD.',
      ],
      [
        'Visibility and control',
        'Keep credentials in the Secret Vault, review actions in Audit Logs and wake Agents automatically from Git triggers and scheduled Tasks.',
      ],
    ],
    example: {
      action: 'Run Agents inside real team workflows.',
      text: 'Teams launch isolated Playgrounds from a shared Spec, run tailored 24/7 Agents wired into CI/CD and mobile, and review changes through normal pull requests.',
    },
    link: {
      label: 'Explore tailored cloud Agents',
      to: '/agents/',
    },
  },
  {
    id: 'research',
    tone: 'light',
    title: 'Run AI Agents safely.',
    quiet: 'Full isolation, even offline.',
    lede: 'Never give coding Agents unrestricted access to laptops, credentials, or public networks. Lock down every layer from VPC security groups to local models:',
    list: [
      [
        'Private VPCs and security groups',
        'Put Hosts in any VPC or fully private subnet and enforce ingress, egress, and firewall rules directly at the network layer.',
      ],
      [
        'Resource-level Fibe API keys',
        'Issue a dedicated, workspace-scoped key per Agent granting only the exact resource permissions it needs—with expiry and instant rotation.',
      ],
      [
        'Local models and full offline privacy',
        'Pair OpenCode with local models on your own GPUs alongside cloud providers, or run completely air-gapped while capturing traces in Enterprise Library.',
      ],
    ],
    example: {
      action: 'Run air-gapped Agent workflows.',
      text: 'Deploy Fibe, private Git, and local model inference inside one VPC—each Agent confined to its own container and least-privilege API key.',
    },
    link: {
      label: 'Explore Security & Isolation',
      to: '/security/',
    },
  },
];

// Ordered from the routine to new ground.
export const SOLUTIONS = [
  {title: 'Production deployment', desc: 'Deploy web apps and services on your own servers with automatic HTTPS and repeatable rollouts.'},
  {title: 'Staging & UAT', desc: 'Spin up matching staging and UAT Playgrounds from the same Spec whenever a team needs them.'},
  {
    title: 'Build & test in CI',
    desc: 'Spin up the entire app inside an Enterprise Task or CI job, run E2E against it and tear it down when the job exits. No shared staging bottleneck.',
  },
  {
    title: 'Internal tools',
    desc: 'Admin panels, ops dashboards and helper apps deployed from Compose without heavy platform overhead.',
  },
  {
    title: 'Software distribution',
    desc: 'Share a live preview Playground URL for a plugin, integration or demo app so reviewers can try it with nothing to install.',
  },
  {title: 'Self-hosting', desc: 'Run open-source apps on your own servers with automatic HTTPS and zero manual proxy setup.'},
  {title: 'Build in public', desc: 'Share live Playground URLs for prototypes, demos and work in progress.'},
  {
    title: 'Ephemeral environments',
    desc: 'Launch a Playground per pull request or feature branch for QA and product review.',
  },
  {
    title: '24/7 Cloud Agents',
    desc: 'Run always-on Agents on your own hardware using your subscriptions or API keys—reading emails, analyzing marketing, reviewing PRs, updating org state, and handling team requests from web, iPhone, or Mac.',
  },
  {
    title: 'Private & offline Agents',
    desc: 'Lock Agents inside private VPCs with operator security groups, resource-level API keys, and local models—zero data leaves your network.',
  },
];

// Each line renders as a bold lead followed by the rest of the sentence.
export const PRINCIPLES = [
  {
    title: 'Total control.',
    kicker: 'Own the stack.',
    list: [
      ['Any network or private VPC:', ' self-host Fibe and Hosts on your own Linux servers under your security groups—even completely offline.'],
      ['Cloud or local models:', ' connect Claude Code, OpenAI Codex, Gemini, Antigravity, OpenCode, or local models on your own GPUs with no vendor lock-in.'],
      ['Least-privilege isolation:', ' resource-level Fibe API keys, containers, repositories, and secrets stay strictly where you put them.'],
    ],
  },
  {
    title: 'Built on proven tools.',
    kicker: 'Simple to start, ready to scale.',
    list: [
      ['Standard Docker Compose', ' powers Specs, Playgrounds and Tasks.'],
      ['Automatic HTTPS and Git', ' keep deployments clean, predictable, and easy to inspect.'],
      ['Opt-in Agents', ', added whenever automation helps.'],
    ],
  },
  {
    title: 'Local everywhere.',
    kicker: 'Runs locally, runs on Fibe.',
    list: [
      [
        'Practically anything',
        ' can be described with a single docker-compose.yml: a web app, an API, a worker, a data pipeline or a game server.',
      ],
      ['Environment parity', ' keeps local development aligned with deployed Playgrounds.'],
      ['Run locally first', ', then launch the same Compose definition on Fibe.'],
    ],
  },
];

export const BUBBLES = [
  {label: 'Hosts', href: '/concepts/hosts/'},
  {label: 'Specs', href: '/concepts/specs/'},
  {label: 'Playgrounds', href: '/concepts/playgrounds/'},
  {label: 'Repositories', href: '/concepts/repositories/'},
  {label: 'Agents', href: '/concepts/agents/'},
  {label: 'Tasks', href: '/concepts/tasks/'},
  {label: 'Library', href: '/concepts/library/'},
  {label: 'Bazaar', href: '/concepts/bazaar/'},
  {label: 'API Keys', href: '/advanced/api-keys/'},
  {label: 'SDK', href: '/sdk/intro/'},
  {label: 'CLI', href: '/sdk/cli-reference/'},
  {label: 'MCP', href: '/sdk/mcp-server/'},
];
