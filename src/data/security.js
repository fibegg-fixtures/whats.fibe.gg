// Copy and structured data for /security/. Product facts match the live guide.

export const MODES = [
  {
    id: 'offline',
    label: 'Fully offline',
    networkTitle: 'vpc · 10.24.0.0/16 (private)',
    boundaryStatus: 'Air-gapped',
    boundaryTone: 'live',
    networkFacts: [
      {
        term: 'Host',
        value: 'gpu-host-01 · 10.24.4.18 (no public IP)',
        href: '/concepts/hosts/',
      },
      {
        term: 'Security group',
        value: 'Ingress: internal SSH · Egress: denied',
        href: '/concepts/hosts/',
      },
      {
        term: 'Git & images',
        value: 'Managed Gitea + private registry',
        href: '/concepts/repositories/',
      },
      {
        term: 'Routing',
        value: 'Internal HTTP or private CA',
        href: '/authoring/service-labels/',
      },
    ],
    bridgeLabel: 'Scoped API key',
    agentName: 'offline-agent',
    model: 'Local model (OpenCode · Ollama / vLLM)',
    allowedScopes: ['playgrounds:read', 'playgrounds:write', 'specs:read'],
    blockedScopes: ['hosts:delete', 'secrets:manage'],
    egress: 'None — stays inside your private network',
    egressSealed: true,
    caption:
      'Illustrative topology: Fibe, Hosts, private Git, and local models stay inside one air-gapped network.',
  },
  {
    id: 'vpc',
    label: 'Private VPC',
    networkTitle: 'vpc · 10.16.0.0/16 (corporate)',
    boundaryStatus: 'VPC isolated',
    boundaryTone: 'live',
    networkFacts: [
      {
        term: 'Host',
        value: 'team-host-02 · private subnet',
        href: '/concepts/hosts/',
      },
      {
        term: 'Security group',
        value: 'Ingress: VPN CIDR · Egress: allowlisted APIs',
        href: '/concepts/hosts/',
      },
      {
        term: 'Git & images',
        value: 'GitHub Enterprise Server or Gitea',
        href: '/advanced/github-app-setup/',
      },
      {
        term: 'Routing',
        value: 'Internal exposure with Basic Auth',
        href: '/authoring/service-labels/',
      },
    ],
    bridgeLabel: 'Scoped API key',
    agentName: 'staging-agent',
    model: 'Private model gateway or local endpoint',
    allowedScopes: ['playgrounds:manage', 'repositories:read', 'specs:read'],
    blockedScopes: ['hosts:manage', 'secrets:manage'],
    egress: 'Allowlisted endpoints only',
    egressSealed: false,
    caption:
      'Illustrative topology: Hosts sit behind operator security groups, reaching private Git and allowlisted APIs.',
  },
  {
    id: 'cloud',
    label: 'Cloud',
    networkTitle: 'host · dedicated linux vm',
    boundaryStatus: 'Container isolated',
    boundaryTone: 'busy',
    networkFacts: [
      {
        term: 'Host',
        value: 'dev-host · Docker over SSH',
        href: '/concepts/hosts/',
      },
      {
        term: 'Security group',
        value: 'Operator firewall & SSH key access',
        href: '/concepts/hosts/',
      },
      {
        term: 'Git & images',
        value: 'GitHub App or managed Gitea',
        href: '/advanced/github-apps/',
      },
      {
        term: 'Routing',
        value: 'Automatic wildcard HTTPS',
        href: '/concepts/hosts/',
      },
    ],
    bridgeLabel: 'Scoped API key',
    agentName: 'feature-agent',
    model: 'Claude Code, Codex, Gemini, Antigravity, OpenCode',
    allowedScopes: ['playgrounds:write', 'specs:read', 'agents:read'],
    blockedScopes: ['hosts:delete', 'keys:manage'],
    egress: 'Selected LLM provider only',
    egressSealed: false,
    caption:
      'Illustrative topology: Agents run in isolated containers on your server, bound to the scopes you grant.',
  },
];

export const VPC_POINTS = [
  [
    'Operator-controlled security groups',
    'Lock down ingress, egress, CIDR ranges, and firewall rules directly in your cloud VPC or on-prem network. Fibe connects over SSH and never bypasses your rules.',
  ],
  [
    'Private Git and container registries',
    'Connect GitHub Enterprise Server on a private network, run Enterprise’s built-in managed Gitea, and pull images from your own internal registry.',
  ],
  [
    'Internal-only routes when needed',
    'Configure Hosts for local HTTP without public certificates, and mark Playground services internal so they stay behind Basic Auth and off the public internet.',
  ],
];

export const KEY_POINTS = [
  [
    'Resource-level permissions',
    'Grant only what an Agent’s job requires—such as playgrounds:read and specs:write—while blocking hosts:delete, secrets:manage, and admin wildcards.',
  ],
  [
    'Locked to one workspace',
    'Every API key belongs to a single Personal or Enterprise Team workspace and cannot widen its access or bypass owner checks.',
  ],
  [
    'Expiry, rotation, and revocation',
    'Set an automatic expiration date for short-lived tasks, rotate secrets immediately, or revoke an Agent’s key in one click.',
  ],
];

export const LOCAL_POINTS = [
  [
    'Run local models on your own GPUs',
    'Use OpenCode with local model servers such as Ollama or vLLM alongside—or instead of—Claude Code, OpenAI Codex, Gemini, and Antigravity.',
  ],
  [
    'Containerized away from developer laptops',
    'Each Agent runs inside its own container on a Host you select, with explicit system prompts, mounted files, and zero access to local SSH keys.',
  ],
  [
    'End-to-end offline operation',
    'Pair a self-hosted Fibe installation, private VPC Hosts, internal Git, scoped API keys, and local models so code and prompts never leave your perimeter.',
  ],
];

export const LAYERS = [
  {
    title: 'Isolated Host runtimes',
    blurb: 'Workloads and coding Agents execute on designated Docker Hosts rather than developer workstations.',
    href: '/concepts/hosts/',
  },
  {
    title: 'Granular Fibe API keys',
    blurb: 'Per-resource read, write, delete, and manage scopes with expiry, rotation, and workspace boundaries.',
    href: '/advanced/api-keys/',
  },
  {
    title: '2FA, passkeys & session trust',
    blurb: 'Authenticator codes (TOTP), hardware security keys, recovery codes, and recent-auth checks for sensitive actions.',
    href: '/advanced/security/',
  },
  {
    title: 'Secret Vault & Job ENV',
    blurb: 'Keep runtime credentials out of Compose files and inject them only into authorized Playgrounds and Tasks.',
    href: '/advanced/secrets/',
    enterprise: true,
  },
  {
    title: 'Audit Logs & provider traces',
    blurb: 'Track sign-ins and security events in Audit Logs, and inspect captured raw provider traces in Library.',
    href: '/advanced/audit-log/',
    enterprise: true,
  },
  {
    title: 'Teams & resource quotas',
    blurb: 'Separate infrastructure ownership by Team with role-based access and configurable caps on Hosts, Agents, and keys.',
    href: '/concepts/teams/',
    enterprise: true,
  },
  {
    title: 'Open-source Agent runtime',
    blurb: 'Inspect every line of fibe-agent, the fibe CLI, the Go SDK, and fibe-oauth directly on GitHub.',
    href: '/ecosystem/',
  },
];

export const MORE = [
  {
    title: 'Use cases',
    blurb: 'See how solo builders, engineering teams, and security-conscious organizations ship with Fibe.',
    href: '/use-cases/',
    cta: 'See the use cases',
  },
  {
    title: 'Questions',
    blurb: 'Quick answers on self-hosting, offline operation, privacy, and how to get started.',
    href: '/questions/',
    cta: 'Read the answers',
  },
];
