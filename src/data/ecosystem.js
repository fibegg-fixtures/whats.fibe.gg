// Copy for /ecosystem/. Apps without a public store listing point to early access.
// Screenshots come from each app's built-in demo data (no real Hosts or accounts).

export const STRENGTHS = [
  {title: 'Owned end to end', desc: 'Servers, Agents and data stay on infrastructure the team controls—no vendor lock-in.'},
  {title: 'Any Agent, one workshop', desc: 'Claude Code, OpenAI Codex, Gemini, OpenCode and more, side by side.'},
  {title: 'From pocket to terminal', desc: 'Phone, Mac, CLI or MCP: the same Fibe wherever the work happens.'},
  {title: 'Open where it counts', desc: 'The SDK, CLI, Agent runtime and OAuth service are public on GitHub.'},
];

export const APPS = [
  {
    id: 'hosts',
    name: 'Fibe Hosts',
    platforms: ['iPhone', 'iPad', 'Mac'],
    status: 'Early access',
    tagline: 'Servers in a pocket.',
    desc: 'Turn any Mac or Linux machine into a ready-to-run Host. Spin up virtual machines, keep domains, DNS, relays and SSH keys in one place, and hand a fresh machine straight to Fibe Agents to install Fibe.',
    points: ['Keys stay in the Keychain', 'Private iCloud sync', 'English and Ukrainian'],
    screens: [
      {src: '/img/ecosystem/hosts-machines.jpg', alt: 'Fibe Hosts on iPhone: machines overview with vCPU and memory totals and machine status'},
      {src: '/img/ecosystem/hosts-detail.jpg', alt: 'Fibe Hosts on iPhone: a machine with its Host, guest type, virtualization and resources'},
    ],
    links: [{label: 'Join the beta', to: '/early-access/', primary: true}, {label: 'About Hosts', to: '/concepts/hosts/'}],
  },
  {
    id: 'agents',
    name: 'Fibe Agents',
    platforms: ['iPhone', 'Mac'],
    status: 'Early access',
    tagline: 'Coding Agents, one tap away.',
    desc: 'Chat with coding Agents from iPhone or Mac—stream answers live, attach files and photos, and read interactive tables, charts and status cards. Install Fibe on a Linux server, connect GitHub in one tap, and manage Agents, settings and updates right from the app.',
    points: [
      'Built-in SSH server installer and updates',
      'Four-pane Mac window and device-code sign-in',
      'One-tap GitHub App, Teams and Secret Vault',
      'English, German, Spanish, French and Ukrainian',
    ],
    screens: [
      {src: '/img/ecosystem/agents-rich.jpg', alt: 'Fibe Agents on iPhone: an Agent answer with a chart, a Playground table, disk usage and an activity timeline'},
      {src: '/img/ecosystem/agents-manage.jpg', alt: 'Fibe Agents on iPhone: Agent actions to configure, authenticate, restart, stop or duplicate an Agent'},
    ],
    links: [{label: 'Join the beta', to: '/early-access/', primary: true}, {label: 'About Agents', to: '/concepts/agents/'}],
  },
];

export const TOOLS = [
  {
    id: 'cli',
    icon: 'terminal',
    name: 'fibe CLI & Go SDK',
    kind: 'Command line · Go library · MCP server',
    desc: 'Scripts every Host, Spec, Playground and Agent from a terminal or from Go code. The built-in MCP server lets any AI assistant drive Fibe.',
    install: 'brew install --cask fibegg/sdk/fibe',
    links: [
      {label: 'Install guide', to: '/sdk/install/', primary: true},
      {label: 'GitHub', href: 'https://github.com/fibegg/sdk'},
      {label: 'Releases', href: 'https://github.com/fibegg/sdk/releases/latest'},
    ],
  },
  {
    id: 'agent',
    icon: 'agents',
    name: 'fibe-agent',
    kind: 'Agent runtime · Open source (MIT)',
    desc: 'The runtime behind every Fibe Agent: streaming chat, a code editor, a terminal and a file explorer around Claude Code, OpenAI Codex, Gemini, Antigravity or OpenCode. Ships as multi-arch images, one per provider.',
    links: [
      {label: 'GitHub', href: 'https://github.com/fibegg/fibe-agent', primary: true},
      {label: 'Agents guide', to: '/concepts/agents/'},
    ],
  },
  {
    id: 'oauth',
    icon: 'key',
    name: 'fibe-oauth',
    kind: 'Provider sign-in service · Open source',
    desc: 'Connects Agents to CLI providers (Gemini, Antigravity and OpenAI Codex) using the subscriptions teams already pay for—signing them in cleanly without pasting long-lived keys.',
    links: [{label: 'GitHub', href: 'https://github.com/fibegg/fibe-oauth', primary: true}],
  },
];

export const COMING = [
  {id: 'android', icon: 'phone', name: 'Android', desc: 'Fibe Agents and Hosts for Android phones and tablets.'},
  {id: 'windows', icon: 'desktop', name: 'Windows desktop', desc: 'A native Fibe app for Windows.'},
  {id: 'linux', icon: 'desktop', name: 'Linux desktop', desc: 'A native Fibe app for Linux workstations.'},
  {id: 'cloud', icon: 'cloud', name: 'Cloud marketplaces', desc: 'Ready-made Fibe Community and Enterprise images on AWS, DigitalOcean and other cloud marketplaces. Launch one and try Fibe in minutes.'},
];
