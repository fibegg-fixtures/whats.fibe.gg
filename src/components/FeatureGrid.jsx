import React from 'react';
import Link from '@docusaurus/Link';
import styles from './FeatureGrid.module.css';
import {Chevron} from './site/MoreLink';

const FEATURES = [
  {
    title: 'Hosts',
    blurb: 'Register SSH Hosts and prepare them for workloads.',
    href: '/concepts/hosts/',
  },
  {
    title: 'Specs',
    blurb: 'Define an application once and launch it many times.',
    href: '/concepts/specs/#templates',
  },
  {
    title: 'Playgrounds',
    blurb: 'A long-running application instance on an owned Host.',
    href: '/concepts/playgrounds/',
  },
  {
    title: 'Repositories',
    blurb: 'Git repositories connected to Fibe.',
    href: '/concepts/repositories/',
  },
  {
    title: 'Agents',
    blurb: 'AI assistants configured for the product and the work.',
    href: '/concepts/agents/',
  },
  {
    title: 'Tasks',
    blurb: 'Scheduled, manual, and event-driven jobs.',
    href: '/concepts/tasks/',
    enterprise: true,
  },
  {
    title: 'Docker Compose to Fibe',
    blurb: 'Launch a Docker Compose application as a Fibe template.',
    href: '/authoring/compose-to-fibe/',
  },
  {
    title: 'Fibe SDK / CLI / MCP',
    blurb: 'Use Fibe from code, a terminal, or an AI agent.',
    href: '/sdk/intro/',
  },
  {
    title: 'Teams & Quotas',
    blurb: 'Share resources under Team roles and nonfinancial quotas.',
    href: '/concepts/teams/',
    enterprise: true,
  },
];

// A typographic index of the guide's building blocks: one hairline row per
// concept, the title beside its one-line definition, no icons.
export default function FeatureGrid() {
  return (
    <section id="key-concepts" className="fx-band fx-band--alt" aria-labelledby="key-concepts-heading">
      <div className={`fx-wrap ${styles.layout}`}>
        <div className={styles.head}>
          <h2 id="key-concepts-heading" className="fx-headline">
            Everything in the guide.
          </h2>
          <p className="fx-lede">The building blocks both editions share, and what Enterprise adds on top.</p>
        </div>
        <ul className={styles.index}>
          {FEATURES.map(({title, blurb, href, enterprise}) => (
            <li key={href}>
              <Link to={href} className={styles.row}>
                <span className={styles.title}>
                  {title}
                  {enterprise && <span className={styles.tag}>Enterprise</span>}
                </span>
                <span className={styles.blurb}>{blurb}</span>
                <Chevron className={styles.chevron} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
