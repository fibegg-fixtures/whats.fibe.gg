// Copy for /questions/ (formerly faq.fibe.gg). Answers are trusted static HTML.

export const QUESTIONS = [
  {
    q: 'What is Fibe?',
    a: '<p>Fibe turns Docker Compose files into live, long-running Playgrounds on your own servers, with AI coding Agents built right in. It works just as well for a solo builder launching a first app as for an engineering Team running shared staging, CI, and automation.</p><p>For the longer answer, see <a href="/use-cases/">Use cases</a>.</p>',
  },
  {
    q: 'Who is Fibe for?',
    a: '<p>Anyone who builds or runs software: domain experts turning workflows into apps, developers automating environments and tests, founders shipping fast, engineering leaders rolling out shared workspaces, and researchers running Agents in isolation.</p><p>Not sure which path fits? <a href="/use-cases/">Use cases</a> walks through all seven.</p>',
  },
  {
    q: 'What is the difference between Community and Enterprise?',
    a: '<p><a href="/community/">Fibe Community</a> is the free self-hosted edition for solo builders—single-container setup with Hosts, Repositories, Specs, Playgrounds, Agents, and the SDK.</p><p><a href="/enterprise/">Fibe Enterprise</a> scales on PostgreSQL, Redis, and S3 and adds Teams, the Library, Bazaar, Agent Presets, Tasks with schedules and Git triggers, ENV packs, the Secret Vault, webhooks, and Audit Logs.</p>',
  },
  {
    q: 'How do I get started?',
    a: '<p>Start with the <a href="/getting-started/">Getting started</a> guide to choose the path that fits best:</p><ul><li><strong>Fibe Hosts + Fibe Agents:</strong> spin up a Linux VM and install Fibe over SSH in one tap from iPhone, iPad, or Mac (<a href="/getting-started/hosts-and-agents/">walkthrough</a>).</li><li><strong>Self-host with Docker Compose:</strong> deploy <a href="/getting-started/docker-compose-community/">Fibe Community</a> or <a href="/getting-started/docker-compose-enterprise/">Fibe Enterprise</a> on any Linux server in minutes.</li><li><strong>Join hosted fibe.gg:</strong> subscribe on <a href="/early-access/">Early access</a> for the next invite wave, or email <a href="mailto:beta@fibe.gg?subject=Beta%20access%20request">beta@fibe.gg</a> with a quick note on what you&rsquo;re building. Every request is read.</li></ul><p>Already approved? Sign in at <a href="https://fibe.gg/">fibe.gg</a>.</p>',
  },
  {
    q: 'What can I build with Fibe?',
    a: '<p>Anything that runs in Docker Compose: web apps, APIs, internal tools, staging environments, scheduled jobs, and prototypes. Fibe handles routing, HTTPS, deployments, and Agent containers so your time goes to the product instead of server plumbing.</p><p>For a walkthrough, read the <a href="/community/">Community guide</a>.</p>',
  },
  {
    q: 'Is Fibe free?',
    a: '<p>Self-hosted <a href="/community/">Fibe Community</a> is free to run on your own servers. On hosted <a href="https://fibe.gg/">fibe.gg</a>, early-access participants can try Fibe at no charge while pricing is finalized—subscribe on <a href="/early-access/">Early access</a> for updates.</p>',
  },
  {
    q: 'How do I get technical support?',
    a: '<p>Reach out wherever is easiest:</p><ul><li><strong>Email support</strong> at <a href="mailto:support@fibe.gg?subject=Fibe%20support">support@fibe.gg</a> for technical questions, or <a href="mailto:beta@fibe.gg?subject=Beta%20access%20request">beta@fibe.gg</a> for hosted early access.</li><li><strong>Open an issue</strong> on <a href="https://github.com/fibegg" target="_blank" rel="noopener noreferrer">github.com/fibegg</a> for SDK, CLI, and Agent runtime bugs.</li><li><strong>Browse the guides</strong> — <a href="/community/">Community</a> and <a href="/enterprise/">Enterprise</a> — for setup, Compose authoring, and reference docs.</li></ul>',
  },
  {
    q: 'Where else can I explore Fibe?',
    a: '<ul><li><a href="https://fibe.gg/">fibe.gg</a> — hosted Fibe</li><li><a href="/getting-started/">Getting started</a> — complete paths for Fibe Hosts + Fibe Agents, Docker Compose, CLI, and the upcoming Helm chart</li><li><a href="/use-cases/">Use cases</a> — how builders and teams use Fibe</li><li><a href="/agents/">Agents</a> — tailored 24/7 cloud Agents controlled from mobile and wired into CI/CD</li><li><a href="/security/">Security</a> — private VPCs, resource-scoped API keys, local models, and offline operation</li><li><a href="/ecosystem/">Ecosystem</a> — iPhone, iPad, and Mac apps, CLI, Go SDK, and open-source tools</li><li><a href="/community/">Community</a> and <a href="/enterprise/">Enterprise</a> — full documentation</li><li><a href="/early-access/">Early access</a> — invite wave updates</li><li><a href="https://github.com/fibegg" target="_blank" rel="noopener noreferrer">github.com/fibegg</a> — open-source code and issues</li></ul>',
  },
  {
    q: 'Is my code and data private?',
    a: '<p>Yes. When self-hosted, your code, containers, databases, and secrets stay on your own Hosts—inside any VPC or private network under your own security groups. Each Agent can be restricted to a dedicated, resource-level <a href="/advanced/api-keys/">Fibe API key</a>. On hosted fibe.gg, every workspace is isolated and private projects are never shared.</p><p>See <a href="/security/">Security &amp; Isolation</a> for the full architecture, or email <a href="mailto:support@fibe.gg?subject=Privacy%20question">support@fibe.gg</a>.</p>',
  },
  {
    q: 'Can Fibe run completely offline with local models?',
    a: '<p>Yes. Operators can place Fibe and Docker Hosts inside a fully private VPC or local network with strict security groups, connect internal Git (GitHub Enterprise Server or Enterprise&rsquo;s built-in managed Gitea) and a private container registry, issue resource-scoped Fibe API keys for Agents, and pair OpenCode Agents with local models (such as Ollama or vLLM) on their own GPUs.</p><p>Explore the full topology on <a href="/security/">Security &amp; Isolation</a>.</p>',
  },
  {
    q: 'Can I mirror my local coding Agent setup in the cloud and steer it from mobile?',
    a: '<p>Yes. Every Fibe Agent can be configured with your chosen provider (Claude Code, OpenAI Codex, Gemini, Antigravity, or OpenCode), system prompt, rules (<code>CLAUDE.md</code>, <code>GEMINI.md</code>, <code>AGENTS.md</code>), skills, mounted files, post-init scripts, and custom MCP servers—running 24/7 on your cloud Hosts.</p><p>Steer running Agents from iPhone or Mac with Fibe Agents, or connect them to Git CI triggers, schedules, webhooks, the <code>fibe</code> CLI, Go SDK, and MCP. See <a href="/agents/">Cloud Agents</a>.</p>',
  },
];
