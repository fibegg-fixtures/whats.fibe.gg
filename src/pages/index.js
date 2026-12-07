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
    pitch: 'Single-account self-hosted edition with a Personal workspace.',
    stack: 'SQLite · Built-in storage · One application image',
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
    pitch: 'For Teams that share, automate and audit their work.',
    stack: 'PostgreSQL · Redis · S3',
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
    blurb: 'Seven builder paths, one workshop. Find the setup that fits each background.',
    href: '/use-cases/',
    cta: 'See the use cases',
  },
  {
    title: 'Questions',
    blurb: 'Short answers about what Fibe is, who it is for and where to get help.',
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
      description="Fibe turns a Docker Compose file into long-running Playgrounds on Hosts its operators own, alongside AI coding Agents. The guide for Community and Enterprise."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/" />
        <meta property="og:title" content="What's Fibe" />
        <meta property="og:description" content="Self-hosted Playgrounds, Tasks, Agents and reusable Specs for Community and Enterprise." />
        <meta property="og:url" content="https://whats.fibe.gg/" />
      </Head>
      <Hero />
      <main>
        <section className="fx-band fx-band--alt" aria-labelledby="hosts-heading">
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="hosts-heading" className="fx-headline">
                On Hosts the team owns.
              </h2>
              <p className="fx-lede">
                Any Linux machine with Docker Engine and SSH access becomes a Host, including the server running Fibe
                itself. Fibe configures ingress for its root domain so every Playground answers at its own URL, and
                Automatic connection generates the setup command for remote servers.
              </p>
              <div className="fx-actions">
                <MoreLink to="/concepts/hosts/">Connect a Host</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia} ${styles.portrait}`}>
              <img
                src="/img/screens/community/host-autoconnect.jpg"
                alt="Automatic connection dialog with certificate email, domain and Host IPv4 address fields"
                width="764"
                height="856"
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
              A Spec records a Compose definition and its launch inputs. Every launch becomes a long-running Playground
              with its own services, URLs, logs and terminals.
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
                  width="920"
                  height="830"
                />
                <img
                  src="/img/screens/community/spec.jpg"
                  alt="Spec editor showing three nginx services on a canvas with Compose, Registry, Files, Playgrounds and Diff tabs"
                  width="1530"
                  height="1008"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </figure>
          </div>
        </section>

        <section className="fx-band fx-band--dark" aria-labelledby="agents-heading">
          <div className={`fx-wrap ${styles.split} ${styles.splitReverse}`}>
            <div className={styles.splitText}>
              <h2 id="agents-heading" className="fx-headline">
                Agents run on owned Hosts.
              </h2>
              <p className="fx-lede">
                Run coding Agents in isolated container runtimes on chosen Hosts, reached from Bridge, the Apple apps,
                the CLI or MCP. Claude Code, OpenAI Codex, Gemini, Antigravity and OpenCode work side by side.
              </p>
              <div className="fx-actions">
                <MoreLink to="/concepts/agents/">Agents</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia}`}>
              <img
                src="/img/screens/community/configure-agent.jpg"
                alt="Configure Your AI Agent dialog with Gemini, Antigravity, Claude, Codex and OpenCode providers"
                width="1074"
                height="739"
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
              The fibe CLI, the Go library and the MCP server drive the same workflows as the app, so a terminal, a script
              or an AI assistant can run Fibe too.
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
                Every page of the Community guide also applies to Enterprise, which adds Teams and automation on top.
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
                  Fibe Hosts creates and manages virtual machines on owned servers, and Fibe Agents puts every Agent one
                  tap away. Both apps are in TestFlight beta. The CLI and open source tools cover the rest.
                </p>
                <div className="fx-actions">
                  <MoreLink to="/ecosystem/">Explore the ecosystem</MoreLink>
                </div>
              </div>
              <div className={styles.phones} aria-hidden="true">
                <img src="/img/ecosystem/hosts-machines.jpg" alt="" width="460" height="1000" loading="lazy" decoding="async" />
                <img src="/img/ecosystem/agents-rich.jpg" alt="" width="460" height="1000" loading="lazy" decoding="async" />
              </div>
            </div>

            <div className={styles.close}>
              <div className={styles.closeLead}>
                <h2 className="fx-title">Early access opens in waves.</h2>
                <p>Subscribe for the next wave, or ask for a spot on fibe.gg. Self-hosting starts with the guide.</p>
                <div className="fx-actions">
                  <Link className="button button--primary" to="/early-access/">
                    Get early access
                  </Link>
                  <MoreLink to="/community/">Read the guide</MoreLink>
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
