import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import styles from './questions.module.css';
import {QUESTIONS} from '@site/src/data/questions';

const stripHtml = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QUESTIONS.map(({q, a}) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: {'@type': 'Answer', text: stripHtml(a)},
  })),
};

export default function Questions() {
  return (
    <Layout
      title="Questions"
      description="Answers to the most common questions about Fibe: what it is, who it is for, how to get started and where to get help."
    >
      <Head>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Head>
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.container}>
            <h1 className={styles.title}>Questions</h1>
            <p className={styles.lede}>
              Short answers to what people ask most: what Fibe is, who it is for, how to start and where to get help.
            </p>
          </div>
        </header>

        <section className={`${styles.container} ${styles.list}`} aria-labelledby="faq-heading">
          <h2 id="faq-heading" className={styles.listHeading}>
            Frequently asked questions
          </h2>
          {QUESTIONS.map(({q, a}, index) => (
            <details key={q} className={styles.item} open={index === 0}>
              <summary>{q}</summary>
              <div className={styles.answerBody} dangerouslySetInnerHTML={{__html: a}} />
            </details>
          ))}
        </section>

        <section className={`${styles.container} ${styles.contact}`}>
          <h2>Still have a question?</h2>
          <p>Write to support or open an issue.</p>
          <div className={styles.contactCtas}>
            <a className="button button--primary" href="mailto:support@fibe.gg">
              Email support@fibe.gg
            </a>
            <a className="button button--secondary" href="https://github.com/fibegg" target="_blank" rel="noopener noreferrer">
              Open an issue on GitHub
            </a>
          </div>
        </section>
      </main>
    </Layout>
  );
}
