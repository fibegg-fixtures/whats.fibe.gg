import React from 'react';
import Link from '@docusaurus/Link';
import styles from './FeatureGrid.module.css';
import {
  HostIcon,
  RepositoriesIcon,
  TemplatesIcon,
  PlaygroundsIcon,
  TasksIcon,
  AgentsIcon,
  ComposeIcon,
  SdkIcon,
  WalletIcon,
} from './FibeIcons';

const FEATURES = [
  {
    title: 'Hosts',
    blurb: 'Register your own SSH Hosts and prepare them for workloads.',
    href: '/concepts/hosts/',
    Icon: HostIcon,
  },
  {
    title: 'Specs',
    blurb: 'Define an application once and launch it many times.',
    href: '/concepts/specs/#templates',
    Icon: TemplatesIcon,
  },
  {
    title: 'Playgrounds',
    blurb: 'A long-running application instance on an owned Host.',
    href: '/concepts/playgrounds/',
    Icon: PlaygroundsIcon,
  },
  {
    title: 'Repositories',
    blurb: 'Git repositories connected to Fibe.',
    href: '/concepts/repositories/',
    Icon: RepositoriesIcon,
  },
  {
    title: 'Agents',
    blurb: 'AI assistants configured for your product and work.',
    href: '/concepts/agents/',
    Icon: AgentsIcon,
  },
  {
    title: 'Tasks',
    blurb: 'Scheduled, manual, and event-driven jobs.',
    href: '/concepts/tasks/',
    enterprise: true,
    Icon: TasksIcon,
  },
  {
    title: 'Docker Compose to Fibe',
    blurb: 'Launch a Docker Compose application as a Fibe template.',
    href: '/authoring/compose-to-fibe/',
    Icon: ComposeIcon,
  },
  {
    title: 'Fibe SDK / CLI / MCP',
    blurb: 'Use Fibe from code, a terminal, or an AI agent.',
    href: '/sdk/intro/',
    Icon: SdkIcon,
  },
  {
    title: 'Teams & Quotas',
    blurb: 'Share resources under Team roles and nonfinancial quotas.',
    href: '/concepts/teams/',
    enterprise: true,
    Icon: WalletIcon,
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
        {FEATURES.map(({title, blurb, href, Icon, enterprise}) => (
          <Link key={href} to={href} className={styles.card}>
            <span className={styles.iconBox} aria-hidden="true">
              <Icon />
            </span>
            <h3 className={styles.title}>
              {title}
              {enterprise && <span className="edition-badge edition-badge--enterprise">Enterprise</span>}
            </h3>
            <p className={styles.blurb}>{blurb}</p>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
