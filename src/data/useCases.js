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
  {step: 'Sign up', note: 'Ask for a spot on fibe.gg, or self-host from the guide.'},
  {step: 'Start an Agent', note: 'Claude Code, OpenAI Codex, Gemini, OpenCode and more.'},
  {step: 'Describe the idea', note: 'In a chat. The Agent works where the app runs.'},
];

// The background matrix: row = domain expertise, column = development experience.
// `position` is read out to screen readers; sighted readers get it from the labelled axes.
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
    sub: 'Work from a phone, create unique tools, automate everything. During a daily.',
  },
  {
    id: 'product',
    domain: true,
    code: false,
    position: 'Domain expertise, no development experience',
    title: 'Funnel the expertise',
    sub: 'Build that custom integration, make this validation fire. Without becoming a founder. Or?',
  },
  {
    id: 'compete',
    domain: true,
    code: true,
    position: 'Domain expertise and development experience',
    title: 'Compete with Them',
    sub: 'Fight network effects and unlimited resources with precision strikes and asymmetric responses.',
  },
];

export const MATRIX_EXTRA = [
  {
    id: 'fun',
    who: 'Anyone.',
    title: 'For fun',
    sub: 'Custom game, ad-hoc animation, throwaway experiment. On the go.',
  },
  {
    id: 'cto',
    who: 'C-suite.',
    title: 'AI-native in practice, not just on paper',
    sub: 'QA assembles a Playground with a bug fix. PM turns user stories into environments and PRs. Sentry issues become a URL with a fix. Leaders orchestrate that reality.',
  },
  {
    id: 'research',
    who: 'Researchers.',
    title: 'Tame agents',
    sub: 'Give agents a home: granular permissions, tailored security, YOLO. Assemble, not reinvent.',
  },
];

// One band per persona. `tone` picks the band ground; `media` adds a framed iPhone screen.
export const PERSONAS = [
  {
    id: 'fun',
    tone: 'alt',
    title: 'Build it for fun.',
    quiet: 'Because why not?',
    lede: 'All of the latest technology, none of the boring parts to learn first. Fibe something to surprise friends:',
    list: [
      ['TeamSpeak server', 'For party members.'],
      ['Alias', 'With house rules.'],
      ['Multiplayer tower-defense game', 'Players face friends, not the computer, each with their own faction.'],
    ],
    example: {
      action: 'Design a game.',
      text: 'For example, a PvP tower defense: choose attackers or defenders, play with friends, climb leagues and more.',
    },
  },
  {
    id: 'problem',
    tone: 'light',
    title: 'Run the business.',
    quiet: 'Software is no longer the problem.',
    lede: 'A landing page for the bakery. A CRM customers can actually book through. An inventory tracker for the warehouse. An internal tool that ends the Slack ping-pong. And an agency just quoted six figures. Let Fibe handle it:',
    list: [
      ['Pre-built recipes', 'Landing pages, CRMs, portfolios and simple shops.'],
      ['No-code, UI-driven', 'Reach the goal without becoming an IT expert.'],
      ['Turnkey', 'Fully managed infrastructure, A to Z.'],
      ['AI assistant', 'Always ready to help as soon as a deeper dive is wanted.'],
    ],
    example: {
      action: 'Never stress over software.',
      text: 'For example, quick-launch an accounting system: spin up popular applications with a few clicks and stop paying for dozens of SaaS products.',
    },
  },
  {
    id: 'product',
    tone: 'alt',
    title: 'Digitize the experience.',
    quiet: 'Domain knowledge is the heart of a product.',
    lede: 'Dentists, truckers, architects and farmers know what their trades actually need, but the engineering around the craft has always eaten their nights. Experts handle the features. Fibe takes care of the details:',
    list: [
      ['Chat with AI', 'Build pipelines that bring the vision alive.'],
      ['Get a URL to share', 'With colleagues or customers.'],
      ['Iterate without fear', 'Branch a copy, try a render, throw it away, try again.'],
    ],
    example: {
      action: 'Fibe it to product.',
      text: 'For example, chat to tailor a local invoicing platform with all the local experience of a country.',
    },
  },
  {
    id: 'sharpen',
    tone: 'light',
    title: 'Own the craft.',
    quiet: 'Finish what never had time.',
    lede: 'Developers know how things should be, yet the company never gets it. They know what has to be done, yet there are never enough resources. The best artisans use one-off tools made for the job, the way the best jewelers make occasional ring mandrel inserts. With Fibe, developers can:',
    list: [
      [
        'Finally finish that CI',
        'The e2e suite, the deploy pipeline, the integration tests always meant to be wired up but never given a clear afternoon.',
      ],
      ['Self-host any way', 'Own machine, own GPU, own rules. The exact environment wanted, set up once and ready everywhere.'],
      ['Ship from a phone', 'Pet projects, side bets, weekend ideas. From the train, the couch, or during a daily.'],
    ],
    example: {
      action: 'Delegate implementation details.',
      text: 'For example, full product verification: a single docker-compose.yml that checks the entire infrastructure, run both locally and on Fibe.',
    },
  },
  {
    id: 'compete',
    tone: 'alt',
    title: 'Level the playing field.',
    quiet: 'Against all odds.',
    lede: 'The what is clear: years of thinking about it, days from shipping. The how is clear too: the architecture, the trade-offs, the right calls already made. No design committees, no rewrites, while the incumbents still route the proposal through three layers of approval. Turn that asymmetry into a shipped product:',
    list: [
      ['Best MVP infrastructure included', 'Focus on the business logic.'],
      ['Fastest SDLC', 'Yet also the most reliable.'],
      ['Agent teams', 'Tailored to the builder, for the builder.'],
    ],
    example: {
      action: 'Build the dream.',
      text: 'For example, manage parallel work from a phone: launch three copies of an application, each on a different domain, and start several Agents to build features in parallel.',
    },
    media: {
      src: '/img/ecosystem/agents-rich.jpg',
      alt: 'Fibe Agents on iPhone: an Agent answer listing three Playgrounds, Orion, Lyra and Vega, with their status, CPU use and recent activity',
    },
  },
  {
    id: 'cto',
    tone: 'dark',
    title: 'Stop pretending.',
    quiet: 'Bring AI-native to the product.',
    lede: 'Tired of swapping “loading...” for “thinking...” and painting it purple before the next board meeting? Become the AI-native North Star of a niche:',
    list: [
      [
        'Show, don’t tell',
        'Product managers turn a user story into a working, shareable environment. QA stops hunting bugs and fixes the happy path on a personal Playground.',
      ],
      [
        'Let engineers do their work',
        'Free them from the constant business-logic back-and-forth with product, QA and support, so they do what they do best.',
      ],
      [
        'Don’t guess what AI-native is',
        'At the next quarterly demo, show how Agents adjust the app under the strict supervision of Product and QA.',
      ],
    ],
    example: {
      action: 'Supercharge teams at scale.',
      text: 'For example, a regular day of an AI-native product: create personal Playgrounds, attach Agents powered by the LLM provider of choice, and everyone does their job. Code is a side effect.',
    },
  },
  {
    id: 'research',
    tone: 'light',
    title: 'Take it seriously.',
    quiet: 'Sharp tools require protection.',
    lede: 'Why does AI get control of personal machines, with access to every credential, while everyone prays “hope this time it will be OK”? Now that LLMs are everywhere and powerful, it is time to fix it:',
    list: [
      ['Hard isolation, granular permissions', 'Control where Agents run and what access they have.'],
      [
        'Token-level control',
        'Skills, prompts, arguments, mounted files, allowed and blocked tools. Record real traffic between Agents and LLM providers.',
      ],
      [
        'Swap LLM providers like batteries',
        'Local GPU, hosted, frontier, a private endpoint, last week’s model versus this week’s. Same experiment, same harness, different brain: compare with a single environment variable.',
      ],
    ],
    example: {
      action: 'Make it work.',
      text: 'For example, a custom Agent in a perfect sandbox: set up custom Agents of all shapes and construct their environment exactly as wanted.',
    },
  },
];

// Ordered from the routine to new ground.
export const SOLUTIONS = [
  {title: 'Production deployment', desc: 'A live site, shop or app, running for real users without becoming a sysadmin.'},
  {title: 'Staging & UAT', desc: 'A near-identical copy of production, as many as needed, at a fraction of the cloud bill.'},
  {
    title: 'Build & test in CI',
    desc: 'Spin up the entire app inside a CI job, run E2E against it, tear it down when the job exits. No queue. No shared staging.',
  },
  {
    title: 'Internal tools',
    desc: 'Refund buttons, admin panels, the unglamorous tools that make a team twice as fast, without the SDLC cost.',
  },
  {
    title: 'Software distribution',
    desc: 'A one-click “Try it” URL for a WordPress plugin, Shopify app or ERP extension. Prospects play in 30 seconds, with nothing to install.',
  },
  {title: 'Self-hosting', desc: 'Tailor a cloud alternative for personal or business needs without the “open-source tax”.'},
  {title: 'Build in public', desc: 'Show how to fibe code in public and share it with subscribers, students or friends.'},
  {
    title: 'Ephemeral environments',
    desc: 'A preview environment per PR, a multi-branch build for QA, a draft of a feature branch for product when details are unclear.',
  },
  {
    title: 'Fibe coding',
    desc: 'Live on the edge with a remote, always-on Agent reached via chat, API or MCP, which deploys real URLs on demand.',
  },
];

// Each line renders as a bold lead followed by the rest of the sentence.
export const PRINCIPLES = [
  {
    title: 'Total control.',
    kicker: 'Bring it back.',
    list: [
      ['Go for the managed service', ' and let Fibe handle everything, from SSL to LLM.'],
      ['Or self-host:', ' connect an owned server with a local LLM and let Fibe orchestrate it. One SSH port to rule them all.'],
      ['Builders decide', ' how much control and responsibility they want.'],
    ],
  },
  {
    title: 'Boring core.',
    kicker: 'Helps anyone start, scales with skill.',
    list: [
      ['Software development', ', simplified for everyone, is the goal.'],
      ['Battle-tested tactics', ' are how Fibe gets there.'],
      ['Opt-in AI', ', when it makes sense.'],
    ],
  },
  {
    title: 'Local everywhere.',
    kicker: 'Runs locally, runs on Fibe.',
    list: [
      [
        'Practically anything',
        ' can be described with a single docker-compose.yml: a web or mobile application, a workflow, a data pipeline or an MMORPG.',
      ],
      ['Being environment agnostic', ' is the main feature of Docker.'],
      ['Run locally first', ', before pushing to CI/CD or production.'],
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
