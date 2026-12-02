import React from 'react';
import Link from '@docusaurus/Link';
import styles from './FeatureGrid.module.css';
import FibeIcon from './FibeIcons';

const FEATURES = [
  {
    title: 'Hosts',
    blurb: 'Register your own SSH Hosts and prepare them for workloads.',
    href: '/concepts/hosts/',
    icon: 'host',
  },
  {
    title: 'Specs',
    blurb: 'Define an application once and launch it many times.',
    href: '/concepts/specs/#templates',
    icon: 'specs',
  },
  {
    title: 'Playgrounds',
    blurb: 'A long-running application instance on an owned Host.',
    href: '/concepts/playgrounds/',
    icon: 'playgrounds',
  },
  {
    title: 'Repositories',
    blurb: 'Git repositories connected to Fibe.',
    href: '/concepts/repositories/',
    icon: 'repositories',
  },
  {
    title: 'Agents',
    blurb: 'AI assistants configured for your product and work.',
    href: '/concepts/agents/',
    icon: 'agents',
  },
  {
    title: 'Tasks',
    blurb: 'Scheduled, manual, and event-driven jobs.',
    href: '/concepts/tasks/',
    enterprise: true,
    icon: 'tasks',
  },
  {
    title: 'Docker Compose to Fibe',
    blurb: 'Launch a Docker Compose application as a Fibe template.',
    href: '/authoring/compose-to-fibe/',
    icon: 'package',
  },
  {
    title: 'Fibe SDK / CLI / MCP',
    blurb: 'Use Fibe from code, a terminal, or an AI agent.',
    href: '/sdk/intro/',
    icon: 'terminal',
  },
  {
    title: 'Teams & Quotas',
    blurb: 'Share resources under Team roles and nonfinancial quotas.',
    href: '/concepts/teams/',
    enterprise: true,
    icon: 'teams',
  },
];

export default function FeatureGrid() {
  return (
    <section id="key-concepts" className={styles.section}>
      <div className={styles.heading}>
        <h2>Key concepts</h2>
        <p>The building blocks shared by both editions, plus what Enterprise adds.</p>
      </div>
      <div className={styles.grid}>
        {FEATURES.map(({title, blurb, href, icon, enterprise}) => (
          <Link key={href} to={href} className={styles.card}>
            <span className={styles.iconBox} aria-hidden="true">
              <FibeIcon name={icon} />
            </span>
            <h3 className={styles.title}>
              {title}
              {enterprise && <span className="edition-label">Enterprise</span>}
            </h3>
            <p className={styles.blurb}>{blurb}</p>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
