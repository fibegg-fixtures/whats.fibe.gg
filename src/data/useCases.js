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

export const WAY = ['Sign up', 'Start an Agent', 'Describe the idea'];

// Tiles of the background matrix: row = domain expertise, column = development experience.
export const MATRIX = [
  {id: 'problem', tag: 'No domain · No code', title: 'Solve a problem', sub: 'Landing page, CRM, internal tool — without hiring an agency.'},
  {id: 'sharpen', tag: 'No domain · Code', title: 'Sharpen the tools', sub: 'Work from mobile, create unique tools, automate everything — during a daily.'},
  {id: 'product', tag: 'Domain · No code', title: 'Funnel the expertise', sub: 'Build that custom integration, make this validation fire — without becoming a founder (or?..)'},
  {id: 'compete', tag: 'Domain · Code', title: 'Compete with Them', sub: 'Fight network effects and unlimited resources with precision strikes and asymmetric responses.'},
];

export const MATRIX_EXTRA = [
  {id: 'fun', tag: 'Anyone', title: 'For fun', sub: 'Custom game, ad-hoc animation, throwaway experiment — on the go.'},
  {id: 'cto', tag: 'C-suite', title: 'AI-native in practice, not just on paper', sub: 'QA assembles a Playground with a bug fix. PM turns user stories into environments and PRs. Sentry issues become a URL with a fix. Leaders orchestrate that reality.'},
  {id: 'research', tag: 'Researcher', title: 'Tame agents', sub: 'Give agents a home: granular permissions, tailored security, YOLO — assemble, not reinvent.'},
];

export const PERSONAS = [
  {
    id: 'fun',
    eyebrow: 'Have fun with Fibe',
    chip: 'Because, why not?',
    title: 'Build it, for fun',
    lede: [
      "Want the most from the latest technology, without spending time learning the boring stuff?",
      'Fibe it, to surprise friends:',
    ],
    list: [
      ['TeamSpeak server', 'for party members.'],
      ['Alias', 'with house rules.'],
      ['Multiplayer tower-defense game', 'where players face friends, not the computer, each with their own faction.'],
    ],
    action: 'Design a game',
    example: {title: 'Building a PvP tower defense', sub: 'Choose attackers or defenders, play with friends, climb leagues and more.'},
  },
  {
    id: 'problem',
    eyebrow: 'Build business — every day',
    switches: {dev: false, domain: false},
    chip: 'Software is no longer a problem to solve',
    title: 'Embrace software — assist the business',
    lede: [
      'A landing page for the bakery, a CRM customers can actually book through, an inventory tracker for the warehouse, an internal tool that ends the Slack ping-pong — and an agency just quoted six figures?',
      'Just let Fibe handle it:',
    ],
    list: [
      ['Pre-built recipes', 'landing pages, CRMs, portfolios, simple shops.'],
      ['No-code, UI-driven', 'reach the goal without becoming an IT expert.'],
      ['Turnkey', 'fully managed infrastructure, A to Z.'],
      ['AI assistant', 'always ready to help as soon as a deeper dive is wanted.'],
    ],
    action: 'Stress over software — never',
    example: {title: 'Quick-launch an accounting system', sub: 'Spin up popular applications with a few clicks — stop paying for dozens of SaaS products.'},
  },
  {
    id: 'product',
    eyebrow: 'Channel expertise',
    switches: {dev: false, domain: true},
    chip: "Domain knowledge — a product's heart",
    title: 'Digitize the experience',
    lede: [
      'Dentists, truckers, architects and farmers know what their trades actually need — but the engineering around the craft has always eaten their nights?',
      'Experts handle features, Fibe takes care of the details:',
    ],
    list: [
      ['Chat with AI', 'build pipelines that bring the vision alive.'],
      ['Get a URL to share', 'with colleagues or customers.'],
      ['Iterate without fear', 'branch a copy, try a render, throw it away, try again.'],
    ],
    action: 'Fibe it to product',
    example: {title: 'Chatting to tailor a local invoicing platform', sub: 'Build an invoicing platform with all the local experience of a country.'},
  },
  {
    id: 'sharpen',
    eyebrow: 'Focus on the masterpiece',
    switches: {dev: true, domain: false},
    chip: 'Finish what never had time',
    title: 'Own the craft',
    lede: [
      "Know HOW things should be, but the companies never get it? Know WHAT has to be done, but there are never enough resources?",
      'The best artisans use one-off tools made for the job, just like the best jewelers make occasional ring mandrel inserts. With Fibe, developers can:',
    ],
    list: [
      ['Finally finish that CI', 'the e2e suite, the deploy pipeline, the integration tests always meant to be wired up but never given a clear afternoon.'],
      ['Self-host any way', 'own machine, own GPU, own rules. The exact environment wanted, set up once and ready everywhere.'],
      ['Ship from a phone', 'pet projects, side bets, weekend ideas. From the train, the couch, or during a daily.'],
    ],
    action: 'Delegate implementation details',
    example: {title: 'Creating full product verification', sub: 'Create a single docker-compose.yml that checks the entire infrastructure. Run it both locally and on Fibe.'},
  },
  {
    id: 'compete',
    eyebrow: 'Compete with Them',
    switches: {dev: true, domain: true},
    chip: 'Against all odds',
    title: 'Level the playing field',
    lede: [
      'The what is clear — years of thinking about it, days from shipping. The how is clear too — the architecture, the trade-offs, the right calls already made in the head.',
      'For the builder — no design committees, no rewrites. For them — still routing the proposal through three layers of approval. Turn that asymmetry into a shipped product:',
    ],
    list: [
      ['Best MVP infrastructure included', 'focus on the business logic.'],
      ['Fastest SDLC', 'yet also the most reliable.'],
      ['Agent teams', 'tailored to the builder, for the builder.'],
    ],
    action: 'Build the dream',
    example: {title: 'Managing parallel work from mobile', sub: 'Launch three copies of an application, each on a different domain, and start several Agents to build features in parallel.'},
  },
  {
    id: 'cto',
    eyebrow: 'Practice AI-native',
    switches: {dev: true, domain: true, corp: true},
    chip: 'Bring AI-native to the product',
    title: 'Stop pretending',
    lede: [
      'Tired of swapping "loading..." for "thinking..." and painting it purple before the next board meeting?',
      'Become the AI-native North Star in a niche:',
    ],
    list: [
      ['Show, don’t tell', 'product managers turn a user story into a working, shareable environment. QA stops hunting bugs and fixes the happy path on a personal Playground.'],
      ['Let engineers do their work', 'free them from the constant business-logic back-and-forth with product, QA and support. Let them do what they do best.'],
      ['Don’t guess what AI-native is', 'at the next quarterly demo, show how Agents adjust the app under the strict supervision of Product and QA.'],
    ],
    action: 'Supercharge teams at scale',
    example: {title: 'A regular day of an AI-native product', sub: 'Create personal Playgrounds. Attach Agents powered by the LLM provider of choice. Everyone does their job; code is a side effect.'},
  },
  {
    id: 'research',
    eyebrow: 'Control AI',
    chip: 'Sharp tools require protection',
    title: "It's time to take it seriously",
    lede: [
      'Ever wondered why AI gets control of personal machines, with access to every credential, while everyone prays “hope this time it will be OK”?',
      'Now that LLMs are everywhere and powerful, it’s time to fix it:',
    ],
    list: [
      ['Hard isolation, granular permissions', 'control where Agents run and what access they have.'],
      ['Token-level control', 'skills, prompts, arguments, mounted files, allowed and blocked tools. Record real traffic between Agents and LLM providers.'],
      ['Swap LLM providers like batteries', 'local GPU, hosted, frontier, a private endpoint, last week’s model versus this week’s. Same experiment, same harness, different brain — compare with a single environment variable.'],
    ],
    action: 'Make it work',
    example: {title: 'Custom Agent, perfect sandbox', sub: 'Set up custom Agents of all shapes and construct their environment exactly as wanted.'},
  },
];

// Ordered from boring to innovative.
export const SOLUTIONS = [
  {title: 'Production deployment', desc: 'A live site, shop or app — running for real users without becoming a sysadmin.'},
  {title: 'Staging & UAT', desc: 'A near-identical copy of production — as many as needed, at a fraction of the cloud bill.'},
  {title: 'Build & test in CI', desc: 'Spin up the entire app inside a CI job, run E2E against it, tear it down when the job exits. No queue. No shared staging.'},
  {title: 'Internal tools', desc: 'Refund buttons, admin panels, the unglamorous tools that make a team twice as fast — without the SDLC cost.'},
  {title: 'Software distribution', desc: 'A one-click “Try it” URL for a WordPress plugin, Shopify app or ERP extension — prospects play in 30 seconds, nothing to install.'},
  {title: 'Self-hosting', desc: 'Tailor a cloud alternative for personal or business needs without the “open-source tax”.'},
  {title: 'Build in public', desc: 'Show how to fibe code in public and share it with subscribers, students or friends.'},
  {title: 'Ephemeral environments', desc: 'A preview environment per PR, a multi-branch build for QA, a draft of a feature branch for product when details are unclear.'},
  {title: 'Fibe coding', desc: 'Live on the edge with a remote, always-on Agent reached via chat, API or MCP, which deploys real URLs on demand.'},
];

export const PRINCIPLES = [
  {
    title: 'Total control',
    kicker: 'Bring it back',
    list: [
      ['Go for the managed service', 'let Fibe handle everything, from SSL to LLM.'],
      ['Or self-host', 'connect an own server with a local LLM and let Fibe orchestrate it: one SSH port to rule them all.'],
      ['Builders decide', 'how much control and responsibility they want.'],
    ],
  },
  {
    title: 'Boring core',
    kicker: 'Helps anyone start, scales with skill',
    list: [
      ['Software development', 'simplified, for everyone — is the goal.'],
      ['Battle-tested tactics', 'are how Fibe gets there.'],
      ['Opt-in AI', 'when it makes sense.'],
    ],
  },
  {
    title: 'Local everywhere',
    kicker: 'Runs locally — runs on Fibe',
    list: [
      ['Practically anything', 'a web or mobile application, workflow, data pipeline or MMORPG can be described with a single docker-compose.yml.'],
      ['Environment agnostic', 'is the main feature of Docker.'],
      ['Run locally first', 'before pushing to CI/CD or production.'],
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
