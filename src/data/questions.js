// Copy for /questions/ (formerly faq.fibe.gg). Answers are trusted static HTML.

export const QUESTIONS = [
  {
    q: 'What is Fibe?',
    a: '<p>Fibe turns Docker Compose files into long-running Playgrounds on owned Hosts, alongside AI coding Agents. It works for solo builders launching a first app and for engineering Teams running shared staging, CI and automation.</p><p>For the longer answer, see <a href="/use-cases/">Use cases</a>.</p>',
  },
  {
    q: 'Who is Fibe for?',
    a: '<p>Builders across every background: domain experts turning workflows into software, developers automating environments and checks, founders shipping products, engineering leaders rolling out shared workspaces, and researchers isolating Agents.</p><p>Not sure which path fits? <a href="/use-cases/">Use cases</a> walks through all seven builder paths.</p>',
  },
  {
    q: 'What is the difference between Community and Enterprise?',
    a: '<p><a href="/community/">Fibe Community</a> is the single-account self-hosted edition with SQLite, built-in local storage and a Personal workspace: Hosts, Repositories, Specs, Playgrounds, Agents and the SDK.</p><p><a href="/enterprise/">Fibe Enterprise</a> runs on PostgreSQL, Redis and S3 and adds Teams, the Library, Bazaar, Agent Presets, Tasks with schedules and triggers, ENV packs, the Secret Vault, webhooks and Audit Logs.</p>',
  },
  {
    q: 'How does a builder get started?',
    a: '<p>There are two paths:</p><ul><li><strong>Self-host</strong> <a href="/community/">Fibe Community</a> or <a href="/enterprise/">Fibe Enterprise</a> on owned Linux servers using the deployment guides.</li><li><strong>Join hosted fibe.gg</strong>, which is in closed beta and opens in waves: subscribe on <a href="/early-access/">Early access</a>, or email <a href="mailto:beta@fibe.gg?subject=Beta%20access%20request">beta@fibe.gg</a> with a short note about the project or team use case. Every request is read.</li></ul><p>Already approved on the hosted beta? Sign in at <a href="https://fibe.gg/">fibe.gg</a>.</p>',
  },
  {
    q: 'What can be built with Fibe?',
    a: '<p>Any workload that runs in Docker Compose: web apps, APIs, internal tools, staging environments, scheduled jobs and prototypes. Fibe handles routing, TLS, deployments and Agent runtimes so time goes to the application instead of server plumbing.</p><p>For a tour of what Fibe does, read the <a href="/community/">Community guide</a>.</p>',
  },
  {
    q: 'Is Fibe free?',
    a: '<p>Self-hosted <a href="/community/">Fibe Community</a> is available to run on owned servers at no cost. On hosted <a href="https://fibe.gg/">fibe.gg</a>, closed-beta participants can try Fibe at no charge while pricing is finalized. Subscribe on <a href="/early-access/">Early access</a> for updates when pricing is announced.</p>',
  },
  {
    q: 'How does a user get technical support?',
    a: '<p>Several channels are available:</p><ul><li><strong>Email support</strong> at <a href="mailto:support@fibe.gg?subject=Fibe%20support">support@fibe.gg</a> for technical questions, or <a href="mailto:beta@fibe.gg?subject=Beta%20access%20request">beta@fibe.gg</a> for closed-beta access.</li><li><strong>Open an issue</strong> on <a href="https://github.com/fibegg" target="_blank" rel="noopener noreferrer">github.com/fibegg</a> for SDK, CLI and Agent runtime bugs.</li><li><strong>Read the guide</strong> — <a href="/community/">Community</a> and <a href="/enterprise/">Enterprise</a> — for setup, Compose authoring and reference docs.</li></ul>',
  },
  {
    q: 'What other resources about Fibe exist?',
    a: '<ul><li><a href="https://fibe.gg/">fibe.gg</a> — hosted Fibe</li><li><a href="/use-cases/">Use cases</a> — why builders use Fibe</li><li><a href="/ecosystem/">Ecosystem</a> — Apple apps, CLI, Go SDK and open-source tools</li><li><a href="/community/">Community</a> and <a href="/enterprise/">Enterprise</a> — full documentation</li><li><a href="/early-access/">Early access</a> — closed-beta updates</li><li><a href="https://github.com/fibegg" target="_blank" rel="noopener noreferrer">github.com/fibegg</a> — code and issues</li></ul>',
  },
  {
    q: 'Is a builder\'s code and data private?',
    a: '<p>Yes. On a self-hosted installation, code, containers, databases and credentials stay entirely on the operator&rsquo;s own servers. On hosted fibe.gg, each workspace is isolated and private projects are not shared. For security or data-handling questions, email <a href="mailto:support@fibe.gg?subject=Privacy%20question">support@fibe.gg</a>.</p>',
  },
];
