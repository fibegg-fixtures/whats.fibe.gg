import React from 'react';
import Link from '@docusaurus/Link';
import styles from './FeatureGrid.module.css';
import {Chevron} from './site/MoreLink';

const FEATURES = [
  {
    title: 'Hosts',
    blurb: 'Turn any Linux server—or the machine running Fibe—into a ready-to-deploy Host.',
    href: '/concepts/hosts/',
  },
  {
    title: 'Specs',
    blurb: 'Define an app once in Docker Compose and launch it as many times as needed.',
    href: '/concepts/specs/#templates',
  },
  {
    title: 'Playgrounds',
    blurb: 'Live, isolated environments with automatic HTTPS URLs, logs, and terminals.',
    href: '/concepts/playgrounds/',
  },
  {
    title: 'Repositories',
    blurb: 'Connect GitHub or Gitea repositories to build, branch, and deploy straight from Git.',
    href: '/concepts/repositories/',
  },
  {
    title: 'Agents',
    blurb: 'Claude Code, Codex, Gemini, Antigravity, and OpenCode running safely in isolated containers.',
    href: '/concepts/agents/',
  },
  {
    title: 'Tasks',
    blurb: 'Run migrations, test suites, and recurring jobs on a schedule or Git push.',
    href: '/concepts/tasks/',
    enterprise: true,
  },
  {
    title: 'Docker Compose to Fibe',
    blurb: 'Turn an existing docker-compose.yml into a shareable Fibe template in minutes.',
    href: '/authoring/compose-to-fibe/',
  },
  {
    title: 'Fibe SDK / CLI / MCP',
    blurb: 'Automate Fibe from the terminal, Go code, or any AI assistant over MCP.',
    href: '/sdk/intro/',
  },
  {
    title: 'Teams & Quotas',
    blurb: 'Shared workspaces with role-based access, Secret Vault, and per-Team limits.',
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
            Everything built in.
          </h2>
          <p className="fx-lede">The core tools included in every edition, plus what Enterprise adds for teams.</p>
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
