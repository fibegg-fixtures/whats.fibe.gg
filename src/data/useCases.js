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
  {step: 'Install or sign up', note: 'Self-host Community or Enterprise on owned servers, or request a spot on fibe.gg.'},
  {step: 'Start an Agent', note: 'Claude Code, OpenAI Codex, Gemini, Antigravity or OpenCode.'},
  {step: 'Build and launch', note: 'Chat with the Agent and ship Docker Compose Playgrounds with HTTPS URLs.'},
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
    sub: 'Work from a phone, build focused internal tools and automate checks on owned hardware.',
  },
  {
    id: 'product',
    domain: true,
    code: false,
    position: 'Domain expertise, no development experience',
    title: 'Turn expertise into software',
    sub: 'Build custom workflows and validations directly from domain knowledge.',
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
    sub: 'Custom game, interactive experiment or weekend app on an owned Host.',
  },
  {
    id: 'cto',
    who: 'Engineering leaders.',
    title: 'Practical Agent workflows across the team',
    sub: 'QA launches a Playground to verify a fix. PMs spin up branch environments from a Spec. Leaders keep credentials, quotas and Audit Logs under control.',
  },
  {
    id: 'research',
    who: 'Researchers.',
    title: 'Isolate and inspect Agents',
    sub: 'Run Agents in isolated containers with scoped API keys, custom instructions and captured provider traces.',
  },
];

// One band per persona. `tone` picks the band ground; `media` adds a framed iPhone screen.
export const PERSONAS = [
  {
    id: 'fun',
    tone: 'alt',
    title: 'Build it for fun.',
    quiet: 'Without the server plumbing.',
    lede: 'Skip manual reverse-proxy and TLS setup and launch Docker Compose side projects with HTTPS in minutes:',
    list: [
      ['TeamSpeak or voice server', 'Hosted on an owned machine for friends.'],
      ['Word or party games', 'Customized with house rules and shared via a live URL.'],
      ['Multiplayer experiments', 'Prototype, share a link and tear it down when finished.'],
    ],
    example: {
      action: 'Prototype a game.',
      text: 'For example, spin up a multiplayer browser game in a Playground, invite friends with its HTTPS link and iterate with an Agent.',
    },
  },
  {
    id: 'problem',
    tone: 'light',
    title: 'Run the business.',
    quiet: 'Software without agency overhead.',
    lede: 'A booking site for a shop, an internal inventory tracker or a simple operations dashboard should not require a six-figure agency quote. Put Docker Compose and coding Agents to work:',
    list: [
      ['Compose Templates', 'Launch open-source apps and custom web tools from reusable Docker Compose definitions.'],
      ['Browser-driven setup', 'Configure domains, environment variables and deployments from the web interface.'],
      ['Automatic HTTPS', 'Each Playground receives its own URL and TLS certificate on the connected Host.'],
      ['Built-in Agents', 'Chat with an AI coding Agent to customize layouts, add forms or fix issues.'],
    ],
    example: {
      action: 'Launch internal software faster.',
      text: 'For example, self-host an open-source invoicing or inventory tool from a Compose Spec and let an Agent tailor it to the workflow.',
    },
  },
  {
    id: 'product',
    tone: 'alt',
    title: 'Digitize the experience.',
    quiet: 'Domain knowledge is the heart of a product.',
    lede: 'Dentists, dispatchers, architects and growers know exactly what their trades need, while infrastructure setup gets in the way. Focus on domain rules while Fibe runs the stack:',
    list: [
      ['Work with an Agent', 'Describe domain rules and iterate on a real repository from chat.'],
      ['Share a live URL', 'Every Playground gets an HTTPS address ready to send to colleagues or customers.'],
      ['Branch and test safely', 'Launch a copy on a separate branch, review the result and tear it down when finished.'],
    ],
    example: {
      action: 'Turn domain knowledge into working software.',
      text: 'For example, build a local invoicing or scheduling tool tailored to regional rules and test each revision on its own Playground URL.',
    },
  },
  {
    id: 'sharpen',
    tone: 'light',
    title: 'Own the craft.',
    quiet: 'Finish what never had time.',
    lede: 'Developers often know the exact tool or test suite a project needs, without a free afternoon to wire up infrastructure. With Fibe, engineers can:',
    list: [
      [
        'Finish the CI suite',
        'Run end-to-end suites, integration checks and migration verifications in repeatable Compose environments.',
      ],
      ['Self-host on owned hardware', 'Own server, own GPU, own rules. Set up the Host once and reuse Specs across projects.'],
      ['Work from a phone or Mac', 'Check Playgrounds, steer Agents and launch updates through Fibe Agents from anywhere.'],
    ],
    example: {
      action: 'Run the same stack everywhere.',
      text: 'For example, full-stack verification: keep one docker-compose.yml that runs locally and as a Fibe Playground or Enterprise Task.',
    },
  },
  {
    id: 'compete',
    tone: 'alt',
    title: 'Level the playing field.',
    quiet: 'Ship with a lean team.',
    lede: 'When the architecture and trade-offs are already clear, infrastructure setup should not slow down delivery. Turn a Compose file and a small team into parallel shipping capacity:',
    list: [
      ['Reproducible environments', 'Turn one Spec into staging, QA and feature-branch Playgrounds on demand.'],
      ['Automated verification', 'Run tests, migrations and builds as scheduled or Git-triggered Tasks on Enterprise.'],
      ['Parallel Agents', 'Run separate coding Agents for different branches and repositories side by side.'],
    ],
    example: {
      action: 'Coordinate parallel work from anywhere.',
      text: 'For example, launch three Playgrounds of an application on separate subdomains and steer Agents across them from iPhone or Mac.',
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
        'Shared Team ownership',
        'Enterprise Teams group Hosts, Repositories, Specs, Playgrounds and Agents with role-based access and quotas.',
      ],
      [
        'Visibility and control',
        'Keep credentials in the Secret Vault, review actions in Audit Logs and automate checks with Git-triggered Tasks.',
      ],
    ],
    example: {
      action: 'Run Agents inside real team workflows.',
      text: 'For example, teams launch isolated Playgrounds from a shared Spec, run Agents configured with the organization’s chosen LLM providers and review changes through normal pull requests.',
    },
  },
  {
    id: 'research',
    tone: 'light',
    title: 'Take isolation seriously.',
    quiet: 'Sharp tools require protection.',
    lede: 'Coding Agents should not run directly on a personal laptop with unrestricted access to every local key. Put Agents inside reproducible containers instead:',
    list: [
      ['Container isolation and scoped keys', 'Control which Host each Agent runs on and which API-key scopes it holds.'],
      [
        'Explicit Agent configuration',
        'Control Skills, instruction files, mounted files and runtime limits, and inspect captured raw provider traces in the Enterprise Library.',
      ],
      [
        'Compare LLM providers cleanly',
        'Switch between Claude Code, OpenAI Codex, Gemini, Antigravity, OpenCode or custom model endpoints across identical Specs and Hosts.',
      ],
    ],
    example: {
      action: 'Run repeatable Agent evaluations.',
      text: 'For example, define a fixed benchmark environment in a Spec, configure Agents with explicit Skills and mounted files, and inspect each run in isolation.',
    },
  },
];

// Ordered from the routine to new ground.
export const SOLUTIONS = [
  {title: 'Production deployment', desc: 'Deploy web apps and services on owned Hosts with automatic TLS and repeatable Spec rollouts.'},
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
  {title: 'Self-hosting', desc: 'Run open-source tools on owned servers with repeatable Specs and automatic HTTPS.'},
  {title: 'Build in public', desc: 'Share live Playground URLs for prototypes, demos and work in progress.'},
  {
    title: 'Ephemeral environments',
    desc: 'Launch a Playground per pull request or feature branch for QA and product review.',
  },
  {
    title: 'Remote coding Agents',
    desc: 'Run always-on coding Agents on owned Hosts, reached through Bridge, Apple apps, CLI or MCP.',
  },
];

// Each line renders as a bold lead followed by the rest of the sentence.
export const PRINCIPLES = [
  {
    title: 'Total control.',
    kicker: 'Own the stack.',
    list: [
      ['Self-host anywhere:', ' run Fibe Community or Enterprise on Linux servers under operator control, or join the hosted fibe.gg beta.'],
      ['Bring any LLM provider:', ' connect API keys or CLI provider subscriptions (Claude Code, OpenAI Codex, Gemini, Antigravity, OpenCode) with no vendor lock-in.'],
      ['Keep data in place:', ' Hosts, containers, repositories and credentials stay where the operator puts them.'],
    ],
  },
  {
    title: 'Boring core.',
    kicker: 'Helps anyone start, scales with skill.',
    list: [
      ['Standard Docker Compose', ' powers Specs, Playgrounds and Tasks.'],
      ['Proven building blocks', ' — SSH, Traefik, Git, SQLite or PostgreSQL — keep operations predictable.'],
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
  {label: 'SDK', href: '/sdk/intro/'},
  {label: 'CLI', href: '/sdk/cli-reference/'},
  {label: 'MCP', href: '/sdk/mcp-server/'},
];
