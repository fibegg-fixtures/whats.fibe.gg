import React from 'react';
import Layout from '@theme/Layout';
import styles from './early-access.module.css';

export default function EarlyAccess() {
  return (
    <Layout
      title="Early access"
      description="Fibe is opening up in waves. Subscribe for the launch notification, or email beta@fibe.gg for early access."
    >
      <main className={styles.page}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" /> Closed beta · opening in waves
          </p>
          <h1 className={styles.title}>
            You&apos;re early<span className={styles.period}>.</span>
          </h1>
          <p className={styles.lede}>
            Fibe on fibe.gg opens to new builders in waves. Two ways in: hear about the next wave, or tell us what
            you want to build. Prefer to run it yourself? Read the{' '}
            <a href="/community/">Community</a> and <a href="/enterprise/">Enterprise</a> guides.
          </p>

          <div className={styles.paths}>
            <section className={styles.path} aria-labelledby="subscribe-heading">
              <span className={styles.step}>1</span>
              <h2 id="subscribe-heading">Keep in touch</h2>
              <p>Subscribe to the latest updates and get one email when the next wave opens.</p>
              <form
                className={styles.form}
                action="https://buttondown.com/api/emails/embed-subscribe/fibe.gg"
                method="post"
                target="_blank"
              >
                <label className={styles.srOnly} htmlFor="bd-email">
                  Email address
                </label>
                <input
                  type="email"
                  name="email"
                  id="bd-email"
                  placeholder="your@email.com"
                  className={styles.input}
                  required
                  autoComplete="email"
                />
                <button type="submit" className="button button--primary">
                  Subscribe
                </button>
              </form>
              <p className={styles.note}>
                <a href="https://buttondown.com/refer/fibe.gg" target="_blank" rel="noopener noreferrer">
                  Powered by Buttondown
                </a>
              </p>
            </section>

            <div className={styles.or} aria-hidden="true">
              or
            </div>

            <section className={styles.path} aria-labelledby="request-heading">
              <span className={styles.step}>2</span>
              <h2 id="request-heading">Request early access</h2>
              <p>Tell us what you are going to use Fibe for. We read all of them.</p>
              <a className="button button--secondary" href="mailto:beta@fibe.gg?subject=Beta%20access%20request">
                beta@fibe.gg →
              </a>
            </section>
          </div>

          <p className={styles.approved}>
            Already approved? <a href="https://fibe.gg/">Go to fibe.gg →</a>
          </p>
        </div>
      </main>
    </Layout>
  );
}
