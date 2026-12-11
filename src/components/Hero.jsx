import React from 'react';
import Link from '@docusaurus/Link';
import MoreLink from './site/MoreLink';
import ProductHero from './site/ProductHero';
import ComposeDemo from './ComposeDemo';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <header className={`fx-band ${styles.hero}`}>
      <ProductHero
        title="Compose in."
        subtitle="Playground out."
        artwork={
          <div className={styles.edge}>
            <img
              className={styles.screen}
              src="/img/heroes/playgrounds-960.webp"
              srcSet="/img/heroes/playgrounds-960.webp 960w, /img/heroes/playgrounds-1600.webp 1600w"
              sizes="(max-width: 760px) 145vw, (max-width: 1700px) 70vw, 66rem"
              width="1440"
              height="560"
              alt="Fibe Community Playgrounds list showing a running example Playground"
              fetchPriority="high"
            />
          </div>
        }
      >
        <p className="fx-lede">
          Turn any Docker Compose file into live Playgrounds and run 24/7 configurable Cloud Agents on your own
          hardware—backed by your AI subscriptions or API keys. Free for individuals, built to scale for Teams.
        </p>
        <div className="fx-actions">
          <Link className="button button--primary button--lg" to="/getting-started/">
            Get started
          </Link>
          <MoreLink to="/cloud-agents/">Explore Cloud Agents</MoreLink>
          <MoreLink to="/early-access/">App early access</MoreLink>
        </div>
      </ProductHero>
      <div className="fx-wrap">
        <ComposeDemo />
      </div>
    </header>
  );
}
