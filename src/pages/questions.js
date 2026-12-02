import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import styles from './questions.module.css';
import {QUESTIONS, TERMINAL} from '@site/src/data/questions';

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
          <div>
            <p className={styles.eyebrow}>Help center</p>
            <h1 className={styles.title}>
              Questions? Answered<span className={styles.period}>.</span>
            </h1>
            <p className={styles.lede}>
              The short version of everything people ask us most — what Fibe is, who it is for, how to start and
              where to get help. Open a question to read the answer.
            </p>
          </div>
          <div className={styles.terminal} aria-hidden="true">
            <div className={styles.terminalBar}>
              <span />
              <span />
              <span />
            </div>
            {TERMINAL.map(([q, a]) => (
              <p key={q}>
                <span className={styles.prompt}>$</span> {q}
                <br />
                <span className={styles.answer}>→ {a}</span>
              </p>
            ))}
          </div>
        </header>

        <section className={styles.list} aria-labelledby="faq-heading">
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

        <section className={styles.contact}>
          <h2>Still have a question?</h2>
          <p>Didn&apos;t find your answer here?</p>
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
