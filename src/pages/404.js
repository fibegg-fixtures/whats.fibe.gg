import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import SearchBar from '@theme/SearchBar';
import Head from '@docusaurus/Head';
import MoreLink from '@site/src/components/site/MoreLink';
import styles from './404.module.css';

export default function NotFound() {
  return (
    <Layout title="Page not found" description="This page doesn't exist here.">
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className={`fx-band ${styles.band}`}>
        <div className="fx-wrap fx-wrap--narrow fx-center">
          <h1 className="fx-headline">
            That page isn’t here.
            <span className="fx-quiet"> The guide still is.</span>
          </h1>
          <p className={`fx-lede ${styles.lede}`}>
            Error 404. The link is broken, the address was mistyped, or the page has moved. Search the guide, or start
            from one of the entry points below.
          </p>

          <div className={styles.search} role="search" aria-label="Search the guide">
            <SearchBar />
          </div>

          <div className="fx-actions">
            <MoreLink to="/community/">Community guide</MoreLink>
            <MoreLink to="/enterprise/">Enterprise guide</MoreLink>
            <MoreLink to="/sdk/intro/">SDK, CLI &amp; MCP</MoreLink>
          </div>

          <p className={styles.hint}>
            Looking for a specific skill or tool? The full index lives at{' '}
            <Link to="/reference/intro/">/reference/intro/</Link>, or at <a href="/llm-skills.txt">/llm-skills.txt</a> for
            the machine-readable version.
          </p>
        </div>
      </main>
    </Layout>
  );
}
