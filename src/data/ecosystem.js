// Copy for /ecosystem/. Apps without a public store listing point to early access.
// Screenshots come from each app's built-in demo data (no real Hosts or accounts).

export const STRENGTHS = [
  {title: 'Owned end to end', desc: 'Hosts, Agents and data stay on machines the team controls. No vendor in the middle.'},
  {title: 'Any Agent, one workshop', desc: 'Claude Code, OpenAI Codex, Gemini, OpenCode and more, side by side.'},
  {title: 'From pocket to terminal', desc: 'Phone, Mac, CLI or MCP: the same Fibe wherever the work happens.'},
  {title: 'Open where it counts', desc: 'The SDK, CLI, Agent runtime and OAuth service are public on GitHub.'},
];

export const APPS = [
  {
    id: 'hosts',
    name: 'Fibe Hosts',
    platforms: ['iPhone', 'iPad', 'Mac'],
    status: 'TestFlight beta',
    tagline: 'Servers in a pocket.',
    desc: 'Creates and manages virtual machines on owned servers over SSH: Lima and Tart on Mac, Incus on Linux. Domains, DNS, relays, SSH keys and machine presets live in one place, and a ready machine goes straight to Fibe Agents for the Fibe install.',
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
    status: 'TestFlight beta',
    tagline: 'Coding Agents, one tap away.',
    desc: 'Puts the Agents of a Fibe installation on iPhone and Mac. Stream answers live, attach files and photos, stop or queue follow-ups, and read native tables, charts and status cards. Create, start, configure and sign in Agents, install Fibe on a Linux server over SSH, register a GitHub App in one tap, and manage installation settings and automatic updates right from the app.',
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
    kind: 'Agent runtime · NestJS + React · MIT',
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
    kind: 'OAuth service · Node.js · Docker',
    desc: 'Signs Agents in to CLI-based providers (Gemini, Antigravity and OpenAI Codex) by running their login flow in an isolated, throwaway home. Agents run on subscriptions teams already pay for.',
    links: [{label: 'GitHub', href: 'https://github.com/fibegg/fibe-oauth', primary: true}],
  },
];

export const COMING = [
  {id: 'android', icon: 'phone', name: 'Android', desc: 'Fibe Agents and Hosts for Android phones and tablets.'},
  {id: 'windows', icon: 'desktop', name: 'Windows desktop', desc: 'A native Fibe app for Windows.'},
  {id: 'linux', icon: 'desktop', name: 'Linux desktop', desc: 'A native Fibe app for Linux workstations.'},
  {id: 'cloud', icon: 'cloud', name: 'Cloud marketplaces', desc: 'Ready-made Fibe Community and Enterprise images on AWS, DigitalOcean and other cloud marketplaces. Launch one and try Fibe in minutes.'},
];
