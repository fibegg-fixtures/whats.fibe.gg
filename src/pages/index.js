import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Hero from '@site/src/components/Hero';
import FeatureGrid from '@site/src/components/FeatureGrid';
import styles from './index.module.css';

const MORE = [
  {
    title: 'Use cases',
    blurb: 'Six kinds of builders, one workshop. Find the path that fits each background.',
    href: '/use-cases/',
  },
  {
    title: 'Ecosystem',
    blurb: 'Apps for iPhone, iPad and Mac, the fibe CLI and the open source Agent runtime.',
    href: '/ecosystem/',
  },
  {
    title: 'Questions',
    blurb: 'Short answers about what Fibe is, who it is for and where to get help.',
    href: '/questions/',
  },
  {
    title: 'Early access',
    blurb: 'Subscribe for the next wave, or ask for a spot on fibe.gg.',
    href: '/early-access/',
  },
];

export default function Home() {
  return (
    <Layout
      title="What's Fibe"
      description="The Fibe guide for Community and Enterprise: Hosts, Specs, Repositories, Playgrounds, Agents, Teams, Tasks and the Library."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/" />
        <meta property="og:title" content="What's Fibe" />
        <meta property="og:description" content="Self-hosted Playgrounds, Tasks, Agents and reusable Specs for Community and Enterprise." />
        <meta property="og:url" content="https://whats.fibe.gg/" />
      </Head>
      <Hero />
      <main>
        <figure className={styles.shot}>
          <img
            src="/img/screens/community/playgrounds-list.jpg"
            alt="Fibe Playgrounds list with status, Host, Spec, expiry and Console actions"
            width="1920"
            height="730"
          />
          <figcaption>Playgrounds running on a connected Host, as they appear in the application.</figcaption>
        </figure>
        <FeatureGrid />
        <section className={styles.more} aria-labelledby="more-heading">
          <h2 id="more-heading" className={styles.moreHeading}>
            Beyond the guide
          </h2>
          <div className={styles.moreGrid}>
            {MORE.map((item) => (
              <Link key={item.href} to={item.href} className={styles.moreCard}>
                <h3>{item.title}</h3>
                <p>{item.blurb}</p>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
