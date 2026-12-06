import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import FibeIcon from '@site/src/components/FibeIcons';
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
};

function Icon({name}) {
  return (
    <span className={styles.icon} aria-hidden="true">
      {EXTRA_ICONS[name] ? (
        <svg viewBox="0 0 24 24" width="22" height="22">
          {EXTRA_ICONS[name]}
        </svg>
      ) : (
        <FibeIcon name={name} width={22} height={22} />
      )}
    </span>
  );
}

function Links({links}) {
  return (
    <div className={styles.links}>
      {links.map((link) => {
        const className = `button button--sm ${link.primary ? 'button--primary' : 'button--secondary'}`;
        return link.href ? (
          <a key={link.label} className={className} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label} ↗
          </a>
        ) : (
          <Link key={link.label} className={className} to={link.to}>
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

export default function Ecosystem() {
  return (
    <Layout
      title="Ecosystem"
      description="Fibe Hosts, Fibe Agents, the fibe CLI and Go SDK, fibe-agent and fibe-oauth: one self-hosted workshop on every screen a team uses."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/ecosystem/" />
      </Head>
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.container}>
            <p className={styles.eyebrow}>Ecosystem</p>
            <h1 className={styles.title}>
              One workshop.
              <span className={styles.titleSub}>Every screen in the workflow.</span>
            </h1>
            <p className={styles.lede}>
              Fibe runs Docker Compose environments and AI coding Agents on Hosts its users own. Around it sits a small
              family of apps and tools: provision a server from a phone, steer an Agent from a Mac and automate the rest
              from a terminal.
            </p>
            <div className={styles.strengths}>
              {STRENGTHS.map((item) => (
                <div key={item.title} className={styles.strength}>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </header>

        <section id="apps" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Apps</h2>
              <p>Native apps for iPhone, iPad and Mac, built in SwiftUI.</p>
            </div>
            <div className={styles.apps}>
              {APPS.map((app) => (
                <article key={app.id} id={app.id} className={styles.card}>
                  <div className={styles.screens}>
                    {app.screens.map((screen) => (
                      <img
                        key={screen.src}
                        className={styles.screen}
                        src={screen.src}
                        alt={screen.alt}
                        width="460"
                        height="1000"
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                  <div className={styles.cardHead}>
                    <Icon name={app.icon} />
                    <div>
                      <h3>{app.name}</h3>
                      <p className={styles.kind}>{app.platforms.join(' · ')}</p>
                    </div>
                    <span className={styles.badge}>{app.status}</span>
                  </div>
                  <p className={styles.tagline}>{app.tagline}</p>
                  <p className={styles.desc}>{app.desc}</p>
                  <ul className={styles.points}>
                    {app.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Links links={app.links} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="tools" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Developer tools</h2>
              <p>Open source building blocks to read, run and extend.</p>
            </div>
            <div className={styles.tools}>
              {TOOLS.map((tool) => (
                <article key={tool.id} id={tool.id} className={styles.card}>
                  <div className={styles.cardHead}>
                    <Icon name={tool.icon} />
                    <div>
                      <h3>{tool.name}</h3>
                      <p className={styles.kind}>{tool.kind}</p>
                    </div>
                  </div>
                  <p className={styles.desc}>{tool.desc}</p>
                  {tool.install && <code className={styles.install}>{tool.install}</code>}
                  <Links links={tool.links} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="coming-soon" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Coming soon</h2>
              <p>Fibe on every platform. Subscribe to hear first.</p>
            </div>
            <div className={styles.coming}>
              {COMING.map((item) => (
                <article key={item.id} id={item.id} className={`${styles.card} ${styles.soon}`}>
                  <div className={styles.cardHead}>
                    <Icon name={item.icon} />
                    <div>
                      <h3>{item.name}</h3>
                      <span className={`${styles.badge} ${styles.badgeSoon}`}>Coming soon</span>
                    </div>
                  </div>
                  <p className={styles.desc}>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.close}>
          <div className={styles.container}>
            <h2>Start with the core</h2>
            <p>Every app and tool connects to a Fibe installation. Pick an edition, or ask for a spot on fibe.gg.</p>
            <div className={styles.links}>
              <Link className="button button--primary" to="/early-access/">
                Get early access
              </Link>
              <Link className="button button--secondary" to="/community/">
                Read the guide
              </Link>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
