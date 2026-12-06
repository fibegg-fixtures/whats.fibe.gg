// Copy for /ecosystem/. Apps without a public store listing point to early access.

export const STRENGTHS = [
  {title: 'Yours, end to end', desc: 'Hosts, Agents and data stay on machines you control. No vendor in the middle.'},
  {title: 'Any agent, one workshop', desc: 'Claude Code, OpenAI Codex, Gemini, OpenCode and more, side by side.'},
  {title: 'From pocket to terminal', desc: 'Phone, Mac, CLI or MCP — the same Fibe, wherever you work.'},
  {title: 'Open where it counts', desc: 'The SDK, CLI, Agent runtime and OAuth service are public on GitHub.'},
];

export const APPS = [
  {
    id: 'hosts',
    icon: 'host',
    name: 'Fibe Hosts',
    platforms: ['iPhone', 'iPad', 'Mac'],
    status: 'TestFlight beta',
    tagline: 'Your servers, in your pocket.',
    desc: 'Create and manage virtual machines on servers you own over SSH — Lima and Tart on Mac, Incus on Linux. Keep domains, DNS, relays, SSH keys and machine presets in one place, then hand a ready machine to Fibe Agents to install Fibe.',
    points: ['Keys stay in the Keychain', 'Private iCloud sync', 'English and Ukrainian'],
    links: [{label: 'Join the beta', to: '/early-access/', primary: true}, {label: 'About Hosts', to: '/concepts/hosts/'}],
  },
  {
    id: 'agents',
    icon: 'agents',
    name: 'Fibe Agents',
    platforms: ['iPhone', 'Mac'],
    status: 'TestFlight beta',
    tagline: 'Your coding Agents, one tap away.',
    desc: 'Chat with the Agents on your Fibe installation: follow answers as they stream, stop or queue follow-ups, and get native tables, charts and status cards. Create, start and configure Agents for any provider, and sign them in right from the app.',
    points: ['Device-code sign-in', 'Four-pane Mac window', 'Teams, Git and Secret Vault'],
    links: [{label: 'Join the beta', to: '/early-access/', primary: true}, {label: 'About Agents', to: '/concepts/agents/'}],
  },
];

export const TOOLS = [
  {
    id: 'cli',
    icon: 'terminal',
    name: 'fibe CLI & Go SDK',
    kind: 'Command line · Go library · MCP server',
    desc: 'Script every Host, Spec, Playground and Agent from your terminal or your own Go code. The built-in MCP server lets any AI assistant drive Fibe for you.',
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
    desc: 'The runtime behind every Fibe Agent: streaming chat, a code editor, a terminal and a file explorer around Claude Code, Codex, Gemini, Antigravity, Cursor or OpenCode. Ships as multi-arch images, one per provider.',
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
    desc: 'Signs Agents in to CLI-based providers — Gemini, Antigravity and OpenAI Codex — by running their login flow in an isolated, throwaway home. Your Agents use subscriptions you already pay for.',
    links: [{label: 'GitHub', href: 'https://github.com/fibegg/fibe-oauth', primary: true}],
  },
];

export const COMING = [
  {id: 'android', icon: 'phone', name: 'Android', desc: 'Fibe Agents and Hosts for Android phones and tablets.'},
  {id: 'windows', icon: 'desktop', name: 'Windows desktop', desc: 'A native Fibe app for Windows.'},
  {id: 'linux', icon: 'desktop', name: 'Linux desktop', desc: 'A native Fibe app for your Linux workstation.'},
];
