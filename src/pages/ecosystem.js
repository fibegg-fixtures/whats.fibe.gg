import React, {useState} from 'react';
import ProductHero from '@site/src/components/site/ProductHero';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import FibeIcon from '@site/src/components/FibeIcons';
import MoreLink from '@site/src/components/site/MoreLink';
import styles from './ecosystem.module.css';
import {STRENGTHS, APPS, TOOLS, COMING} from '@site/src/data/ecosystem';

const stroke = {fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round'};
const EXTRA_ICONS = {
  key: (
    <g {...stroke}>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
    </g>
  ),
  phone: (
    <g {...stroke}>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </g>
  ),
  desktop: (
    <g {...stroke}>
      <rect x="2.5" y="4" width="19" height="12.5" rx="1.5" />
      <path d="M8 20.5h8M12 16.5v4" />
    </g>
  ),
  cloud: (
    <g {...stroke}>
      <path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.75 4.75 0 0 0 7 18.5z" />
    </g>
  ),
};

const EDITIONS = [
  {
    name: 'Community',
    blurb: 'Free and self-hosted for solo builders—Playgrounds, Specs, and Agents on your own server.',
    to: '/community/',
    cta: 'Read the Community guide',
  },
  {
    name: 'Enterprise',
    blurb: 'For teams that share infrastructure, automate jobs, and need full governance.',
    to: '/enterprise/',
    cta: 'Read the Enterprise guide',
  },
];

function Icon({name, size = 26}) {
  return (
    <span className={styles.icon} aria-hidden="true">
      {EXTRA_ICONS[name] ? (
        <svg viewBox="0 0 24 24" width={size} height={size}>
          {EXTRA_ICONS[name]}
        </svg>
      ) : (
        <FibeIcon name={name} width={size} height={size} />
      )}
    </span>
  );
}

// A small drawn arrow for links that leave the site.
function ArrowOut() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M3.25 8.75 8.75 3.25M4.25 3.25h4.5v4.5" {...stroke} />
    </svg>
  );
}

function TextLink({link}) {
  if (link.href) {
    return (
      <a className={`fx-more ${styles.out}`} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
        <ArrowOut />
        <span className="fx-sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return <MoreLink to={link.to}>{link.label}</MoreLink>;
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 3.2A1.9 1.9 0 0 0 8.8 2.2H4.2a2 2 0 0 0-2 2v4.6c0 .7.4 1.4 1 1.7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
      <path d="M3.5 8.4 6.6 11.3 12.5 4.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Command({text}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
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
        {text}
      </code>
      <button type="button" onClick={copy} className={styles.copy} title="Copy the install command">
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span className="fx-sr-only" aria-live="polite">
          {copied ? 'Copied' : 'Copy the install command'}
        </span>
      </button>
    </div>
  );
}

function AppBand({app, dark, reverse}) {
  const headingId = `${app.id}-heading`;
  const [primary, ...rest] = app.links;
  return (
    <article
      id={app.id}
      className={`fx-band ${dark ? 'fx-band--dark' : 'fx-band--alt'} ${styles.appBand}`}
      aria-labelledby={headingId}
    >
      <div className={`fx-wrap ${styles.app} ${reverse ? styles.appReverse : ''}`}>
        <div className={styles.appText}>
          <h3 id={headingId} className={styles.appName}>
            {app.name}.<span className="fx-quiet"> {app.tagline}</span>
          </h3>
          <p className={styles.meta}>
            <span>{app.platforms.join(' · ')}</span>
            <span className={styles.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              {app.status}
            </span>
          </p>
          <p className={`fx-lede ${styles.appDesc}`}>{app.desc}</p>
          <ul className={styles.points}>
            {app.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className="fx-actions">
            <Link className="button button--primary button--lg" to={primary.to}>
              {primary.label}
            </Link>
            {rest.map((link) => (
              <TextLink key={link.label} link={link} />
            ))}
          </div>
        </div>
        <div className={styles.phones}>
          {app.screens.map((screen) => (
            <img
              key={screen.src}
              className={styles.phone}
              src={screen.src}
              alt={screen.alt}
              width="460"
              height="1000"
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Ecosystem() {
  return (
    <Layout
      title="Ecosystem"
      description="Control Fibe from iPhone, iPad, Mac, your terminal, or any AI assistant. Explore Fibe Hosts, Fibe Agents, the fibe CLI, Go SDK, and open-source tools."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/ecosystem/" />
      </Head>
      <main>
        <header className={`fx-band ${styles.hero}`}>
          <ProductHero
            title="Fibe everywhere you work."
            subtitle="Phone, Mac, terminal, and AI assistants."
            image="ecosystem"
            alt="The Fibe Hosts machine inventory and a Fibe Agents Playground report on iPhone"
          >
            <p className="fx-lede">
              Run Docker Compose apps and AI coding Agents on your own servers—spin up a machine from your phone, steer
              Agents from your Mac, and automate everything else from the command line or MCP.
            </p>
            <div className="fx-actions">
              <Link className="button button--primary button--lg" to="/early-access/">
                Join the beta
              </Link>
              <MoreLink href="#tools">See the developer tools</MoreLink>
            </div>
          </ProductHero>
          <ul className={`fx-wrap ${styles.strengths}`}>
            {STRENGTHS.map((item) => (
              <li key={item.title}>
                <p className={styles.strengthTitle}>{item.title}</p>
                <p className={styles.strengthDesc}>{item.desc}</p>
              </li>
            ))}
          </ul>
        </header>

        <section id="apps" className={styles.apps} aria-labelledby="apps-heading">
          <div className={`fx-band fx-band--alt ${styles.appsIntro}`}>
            <div className="fx-wrap fx-center">
              <h2 id="apps-heading" className="fx-headline">
                Fibe on iPhone, iPad and Mac.
                <span className="fx-quiet"> Servers and Agents, always in reach.</span>
              </h2>
              <p className="fx-lede">
                Spin up servers and virtual machines with Fibe Hosts, then steer coding Agents and manage installations
                from Fibe Agents—fast, responsive, and designed for everyday work.
              </p>
            </div>
          </div>
          {APPS.map((app, index) => (
            <AppBand key={app.id} app={app} dark={index === 1} reverse={index === 1} />
          ))}
        </section>

        <section id="tools" className={`fx-band ${styles.tools}`} aria-labelledby="tools-heading">
          <div className="fx-wrap">
            <div className="fx-center">
              <h2 id="tools-heading" className="fx-headline">
                CLI, SDK, and open-source tools.
                <span className="fx-quiet"> Automate and extend everything.</span>
              </h2>
              <p className="fx-lede">
                Drive every workflow from the terminal or Go, connect Claude, Codex, or any MCP client, and inspect or
                extend the open-source Agent runtime.
              </p>
            </div>
            <ul className={styles.toolList}>
              {TOOLS.map((tool) => (
                <li key={tool.id} id={tool.id} className={styles.tool}>
                  <Icon name={tool.icon} />
                  <h3 className={styles.toolName}>{tool.name}</h3>
                  <p className={styles.kind}>{tool.kind}</p>
                  <p className={styles.toolDesc}>{tool.desc}</p>
                  {tool.install && <Command text={tool.install} />}
                  <div className={styles.toolLinks}>
                    {tool.links.map((link) => (
                      <TextLink key={link.label} link={link} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="coming-soon" className={`fx-band fx-band--alt ${styles.soon}`} aria-labelledby="coming-soon-heading">
          <div className={`fx-wrap ${styles.soonRow}`}>
            <div className={styles.soonLead}>
              <h2 id="coming-soon-heading" className={styles.soonTitle}>
                Coming soon
              </h2>
              <p>Fibe on every platform and every cloud.</p>
              <MoreLink to="/early-access/">Subscribe to hear first</MoreLink>
            </div>
            <ul className={styles.soonList}>
              {COMING.map((item) => (
                <li key={item.id} id={item.id} className={styles.soonItem}>
                  <Icon name={item.icon} size={22} />
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="fx-band" aria-labelledby="close-heading">
          <div className={`fx-wrap ${styles.close}`}>
            <div className={styles.closeLead}>
              <h2 id="close-heading" className="fx-title">
                Start with Fibe.
              </h2>
              <p>Every app and tool connects to your self-hosted Fibe server. Deploy Community for free in minutes, or join the Apple app beta.</p>
              <div className="fx-actions">
                <Link className="button button--primary" to="/getting-started/">
                  Get started
                </Link>
                <MoreLink to="/early-access/">App early access</MoreLink>
              </div>
            </div>
            {EDITIONS.map((edition) => (
              <div key={edition.to} className={styles.closeItem}>
                <h3>{edition.name}</h3>
                <p>{edition.blurb}</p>
                <MoreLink to={edition.to}>{edition.cta}</MoreLink>
              </div>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
