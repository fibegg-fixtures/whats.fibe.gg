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

// A drawn plus that turns into a close mark when its answer opens.
function PlusIcon() {
  return (
    <svg className={styles.plus} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowOut() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M3.25 8.75 8.75 3.25M4.25 3.25h4.5v4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Questions() {
  return (
    <Layout
      title="Questions"
      description="Quick answers to common questions about Fibe—pricing, self-hosting, privacy, and how to get started."
    >
      <Head>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Head>
      <main>
        <section className={`fx-band ${styles.band}`} aria-labelledby="faq-heading">
          <div className={styles.wrap}>
            <h1 id="faq-heading" className={`fx-display ${styles.title}`}>
              Questions.
            </h1>
            <p className={`fx-lede ${styles.lede}`}>
              Quick answers to the most common questions—what Fibe is, pricing, self-hosting, privacy, and how to get
              started.
            </p>

            <div className={styles.list}>
              {QUESTIONS.map(({q, a}, index) => (
                <details key={q} className={styles.item} open={index === 0}>
                  <summary className={styles.summary}>
                    <h2 className={styles.question}>{q}</h2>
                    <PlusIcon />
                  </summary>
                  <div className={styles.answer} dangerouslySetInnerHTML={{__html: a}} />
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`fx-band ${styles.contactBand}`} aria-labelledby="contact-heading">
          <div className="fx-wrap fx-wrap--narrow fx-center">
            <h2 id="contact-heading" className="fx-title">
              Still have a question?
            </h2>
            <p className={`fx-lede ${styles.contactLede}`}>
              Write to support, or open an issue on GitHub for bugs and technical problems.
            </p>
            <div className="fx-actions">
              <a className="button button--primary button--lg" href="mailto:support@fibe.gg">
                Email support@fibe.gg
              </a>
              <a className={`fx-more ${styles.out}`} href="https://github.com/fibegg" target="_blank" rel="noopener noreferrer">
                Open an issue on GitHub
                <ArrowOut />
                <span className="fx-sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
