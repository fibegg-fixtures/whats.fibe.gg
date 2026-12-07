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
        image="home"
        alt="Fibe’s Playgrounds list showing running and stopped applications on dev-host"
      >
        <p className="fx-lede">
          Turn any Docker Compose file into live, isolated Playgrounds on your own servers—with AI coding Agents built
          right in. Free for solo builders, built to scale for Teams.
        </p>
        <div className="fx-actions">
          <Link className="button button--primary button--lg" to="/community/">
            Read the guide
          </Link>
          <MoreLink to="/early-access/">Get early access</MoreLink>
        </div>
      </ProductHero>
      <div className="fx-wrap">
        <ComposeDemo />
      </div>
    </header>
  );
}
