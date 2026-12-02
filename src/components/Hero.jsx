import React from 'react';
import Link from '@docusaurus/Link';
import styles from './Hero.module.css';

const EDITIONS = [
  {
    id: 'community',
    name: 'Community',
    tag: 'SQLite · Personal workspace',
    blurb:
      'Run Docker Compose apps on Hosts you control. Connect Repositories, save Specs, launch long-running Playgrounds and work with Agents.',
    points: ['Hosts and Playgrounds', 'Specs and Fibe Templates', 'Agents, SDK, CLI and MCP'],
    href: '/community/',
    cta: 'Read the Community guide',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tag: 'PostgreSQL · Redis · S3 · Teams',
    blurb:
      'Everything in Community, plus Teams, the Library, Tasks with schedules and triggers, ENV packs, the Secret Vault, webhooks and Audit Logs.',
    points: ['Teams and shared ownership', 'Tasks, schedules and triggers', 'Library, Bazaar and Audit Logs'],
    href: '/enterprise/',
    cta: 'Read the Enterprise guide',
  },
];

export default function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>
          <span className={styles.dot} aria-hidden="true" /> The Fibe guide
        </p>
        <h1 className={styles.title}>
          What&apos;s fibe<span className={styles.period}>.</span>
        </h1>
        <p className={styles.lede}>
          Self-hosted Docker Compose orchestration for developers. Launch Playgrounds on your own Hosts,
          automate Tasks and work alongside Agents.
        </p>
        <div className={styles.editions}>
          {EDITIONS.map((edition) => (
            <Link key={edition.id} to={edition.href} className={`${styles.edition} ${styles[edition.id]}`}>
              <span className={styles.editionTag}>{edition.tag}</span>
              <h2 className={styles.editionName}>{edition.name}</h2>
              <p className={styles.editionBlurb}>{edition.blurb}</p>
              <ul className={styles.points}>
                {edition.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <span className={styles.editionCta}>
                {edition.cta} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
