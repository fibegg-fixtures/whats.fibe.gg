import React, {useState} from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Hero from '@site/src/components/Hero';
import FeatureGrid from '@site/src/components/FeatureGrid';
import MoreLink from '@site/src/components/site/MoreLink';
import styles from './index.module.css';

const INSTALL = 'brew install --cask fibegg/sdk/fibe';

const EDITIONS = [
  {
    id: 'community',
    name: 'Community',
    pitch: 'Free and self-hosted for solo builders. Everything you need to run Playgrounds and Agents on your own server.',
    stack: 'Single container · Built-in storage (SQLite)',
    rows: [
      'Personal workspace',
      'Hosts and Playgrounds',
      'Repositories and Specs',
      'Fibe Templates',
      'Agents',
      'SDK, CLI and MCP',
    ],
    href: '/community/',
    cta: 'Read the Community guide',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    pitch: 'For engineering teams that share infrastructure, automate jobs, and need full governance.',
    stack: 'Scales with PostgreSQL · Redis · S3',
    lead: 'Everything in Community',
    rows: [
      'Everything in Community',
      'Teams and shared ownership',
      'Library and Bazaar',
      'Tasks with schedules and triggers',
      'ENV packs and the Secret Vault',
      'Webhooks and Audit Logs',
    ],
    href: '/enterprise/',
    cta: 'Read the Enterprise guide',
  },
];

const MORE = [
  {
    title: 'Use cases',
    blurb: 'See how solo builders, small businesses, engineering teams, and researchers ship with Fibe.',
    href: '/use-cases/',
    cta: 'See the use cases',
  },
  {
    title: 'Questions',
    blurb: 'Quick answers on pricing, self-hosting, privacy, and how to get started.',
    href: '/questions/',
    cta: 'Read the answers',
  },
];

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 3.2A1.9 1.9 0 0 0 8.8 2.2H4.2a2 2 0 0 0-2 2v4.6c0 .7.4 1.4 1 1.7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function InstallCommand() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={styles.command}>
      <code>
        <span className={styles.prompt} aria-hidden="true">
          $
        </span>
        {INSTALL}
      </code>
      <button type="button" onClick={copy} className={styles.copy} aria-label="Copy the install command">
        <CopyIcon />
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}

export default function Home() {
  return (
    <Layout
      title="What's Fibe"
      description="Turn any Docker Compose file into live Playgrounds on your own servers, right alongside AI coding Agents. Free Community edition and Enterprise for Teams."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/" />
        <meta property="og:title" content="What's Fibe" />
        <meta property="og:description" content="Turn any Docker Compose file into live Playgrounds on your own servers, with AI coding Agents built right in." />
        <meta property="og:url" content="https://whats.fibe.gg/" />
      </Head>
      <Hero />
      <main>
        <section className="fx-band fx-band--alt" aria-labelledby="hosts-heading">
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="hosts-heading" className="fx-headline">
                Runs on any Linux server.
              </h2>
              <p className="fx-lede">
                Any Linux server with Docker and SSH becomes a Host—from a cloud VM to a private VPC or the machine
                running Fibe itself. Get automatic HTTPS when public, or keep everything behind your own firewall rules.
              </p>
              <div className="fx-actions">
                <MoreLink to="/concepts/hosts/">Connect a Host</MoreLink>
                <MoreLink to="/security/">Private VPCs</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia} ${styles.portrait}`}>
              <img
                src="/img/screens/community/host-autoconnect.jpg"
                alt="Automatic connection dialog with certificate email, domain and Host IPv4 address fields"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section className="fx-band" aria-labelledby="specs-heading">
          <div className="fx-wrap fx-center">
            <h2 id="specs-heading" className="fx-headline">
              Describe it once.
              <span className="fx-quiet"> Launch it again and again.</span>
            </h2>
            <p className="fx-lede">
              Save your Docker Compose setup once as a Spec, then spin up as many isolated Playgrounds as you need—each
              with its own HTTPS URLs, live logs, and terminals.
            </p>
            <div className="fx-actions">
              <MoreLink to="/concepts/specs/">Specs</MoreLink>
              <MoreLink to="/concepts/playgrounds/">Playgrounds</MoreLink>
              <MoreLink to="/authoring/compose-to-fibe/">Docker Compose to Fibe</MoreLink>
            </div>
            <figure className={`fx-media ${styles.wideMedia}`}>
              <picture>
                <source
                  media="(max-width: 640px)"
                  srcSet="/img/screens/community/spec-mobile.jpg"
                  width="1440"
                  height="1000"
                />
                <img
                  src="/img/screens/community/spec.jpg"
                  alt="Spec editor showing an example web service and Compose, Registry, Files, Playgrounds and Diff controls"
                  width="1440"
                  height="1000"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </figure>
          </div>
        </section>

        <section id="cloud-agents" className="fx-band fx-band--dark" aria-labelledby="agents-heading">
          <div className={`fx-wrap ${styles.split} ${styles.splitReverse}`}>
            <div className={styles.splitText}>
              <h2 id="agents-heading" className="fx-headline">
                Your 24/7 Cloud Agents, on your own hardware.
              </h2>
              <p className="fx-lede">
                Launch always-on AI Agents powered by your existing subscriptions or API keys—equipped with your skills,
                MCP integrations, and tools to read emails, analyze marketing campaigns, review PRs, update company
                state, or handle requests from your team. Configure them manually or ask Claude or Codex to set them up
                for you, then reach every Agent from your browser or Fibe Agents on iPhone and Mac.
              </p>
              <div className="fx-actions">
                <Link className="button button--primary" to="/cloud-agents/">
                  Explore Cloud Agents
                </Link>
                <MoreLink to="/getting-started/cloud-agents/">Set up a Cloud Agent</MoreLink>
                <MoreLink to="/early-access/">Fibe Agents early access</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia}`}>
              <img
                src="/img/screens/community/configure-agent.jpg"
                alt="Configure AI Agent dialog with Gemini, Antigravity, Claude, Codex and OpenCode providers"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section className="fx-band" aria-labelledby="isolation-heading">
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="isolation-heading" className={`fx-headline ${styles.twoLine}`}>
                Total isolation.
                <span className="fx-quiet"> Even completely offline.</span>
              </h2>
              <p className="fx-lede">
                Place Hosts in a private VPC under your own security groups, pair every Agent with a resource-level Fibe
                API key, and connect local models—so your code and prompts never leave your network.
              </p>
              <div className="fx-actions">
                <MoreLink to="/security/">Explore Security &amp; Isolation</MoreLink>
                <MoreLink to="/advanced/api-keys/">API key scopes</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia} ${styles.portrait}`}>
              <img
                src="/img/screens/community/api-key.jpg"
                alt="Create API Key dialog with label, expiry and granular per-resource scopes"
                width="512"
                height="968"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section className="fx-band fx-band--alt" aria-labelledby="sdk-heading">
          <div className="fx-wrap fx-wrap--narrow fx-center">
            <h2 id="sdk-heading" className="fx-headline">
              Scriptable, end to end.
            </h2>
            <p className="fx-lede">
              Everything you can do in the app also works from the fibe CLI, the Go SDK, and the built-in MCP
              server—ready for your scripts, CI pipelines, and local AI assistants.
            </p>
            <InstallCommand />
            <div className="fx-actions">
              <MoreLink to="/sdk/intro/">SDK, CLI and MCP</MoreLink>
              <MoreLink to="/sdk/install/">Other ways to install</MoreLink>
            </div>
          </div>
        </section>

        <section className="fx-band" aria-labelledby="editions-heading">
          <div className="fx-wrap">
            <div className="fx-center">
              <h2 id="editions-heading" className="fx-headline">
                Two editions. One core.
              </h2>
              <p className="fx-lede">
                Start free with Community on a single server, or scale up to Enterprise when your team needs shared
                workspaces, automation, and audit trails.
              </p>
            </div>
            <div className={styles.editions}>
              {EDITIONS.map((edition) => (
                <article key={edition.id} className={styles.edition} aria-labelledby={`${edition.id}-name`}>
                  <h3 id={`${edition.id}-name`} className="fx-title">
                    {edition.name}
                  </h3>
                  <p className={styles.pitch}>{edition.pitch}</p>
                  <p className={styles.stack}>{edition.stack}</p>
                  <ul className={styles.rows}>
                    {edition.rows.map((row) => (
                      <li key={row} className={row === edition.lead ? styles.rowLead : undefined}>
                        {row}
                      </li>
                    ))}
                  </ul>
                  <Link className="button button--primary" to={edition.href}>
                    {edition.cta}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <FeatureGrid />

        <section className="fx-band" aria-labelledby="ecosystem-heading">
          <div className="fx-wrap">
            <div className={styles.ecosystem}>
              <div className={styles.ecosystemText}>
                <h2 id="ecosystem-heading" className="fx-headline">
                  Fibe on iPhone, iPad and Mac.
                </h2>
                <p className="fx-lede">
                  Spin up virtual machines and servers with Fibe Hosts, steer every coding Agent with Fibe Agents, and
                  automate the rest from the CLI or MCP.
                </p>
                <div className="fx-actions">
                  <MoreLink to="/ecosystem/">Explore the ecosystem</MoreLink>
                  <MoreLink to="/cloud-agents/">24/7 Cloud Agents</MoreLink>
                  <MoreLink to="/early-access/">App early access</MoreLink>
                </div>
              </div>
              <div className={styles.phones} aria-hidden="true">
                <img src="/img/ecosystem/hosts-machines.jpg" alt="" width="460" height="1000" loading="lazy" decoding="async" />
                <img src="/img/ecosystem/agents-rich.jpg" alt="" width="460" height="1000" loading="lazy" decoding="async" />
              </div>
            </div>

            <div className={styles.close}>
              <div className={styles.closeLead}>
                <h2 className="fx-title">Ready to try Fibe?</h2>
                <p>Self-host Community for free today, or deploy Enterprise for shared Team workspaces.</p>
                <div className="fx-actions">
                  <Link className="button button--primary" to="/getting-started/">
                    Get started
                  </Link>
                  <MoreLink to="/early-access/">App early access</MoreLink>
                </div>
              </div>
              {MORE.map((item) => (
                <div key={item.href} className={styles.closeItem}>
                  <h3>{item.title}</h3>
                  <p>{item.blurb}</p>
                  <MoreLink to={item.href}>{item.cta}</MoreLink>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
