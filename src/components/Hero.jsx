import React from 'react';
import Link from '@docusaurus/Link';
import MoreLink from './site/MoreLink';
import ComposeDemo from './ComposeDemo';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <header className={`fx-band ${styles.hero}`}>
      <div className="fx-wrap fx-center">
        <h1 className={`fx-display ${styles.title}`}>
          Compose in.
          <span className="fx-quiet"> Playground out.</span>
        </h1>
        <p className="fx-lede">
          Fibe turns a Docker Compose file into live, long-running Playgrounds on self-hosted servers—right alongside AI
          coding Agents. Free Community edition for solo builders, Enterprise for Teams.
        </p>
        <div className="fx-actions">
          <Link className="button button--primary button--lg" to="/community/">
            Read the guide
          </Link>
          <MoreLink to="/early-access/">Get early access</MoreLink>
        </div>
        <ComposeDemo />
      </div>
    </header>
  );
}
