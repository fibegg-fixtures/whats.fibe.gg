import React from 'react';
import Layout from '@theme/Layout';
import MoreLink, {Chevron} from '@site/src/components/site/MoreLink';
import styles from './early-access.module.css';

export default function EarlyAccess() {
  return (
    <Layout
      title="Early access"
      description="Self-host Fibe Community for free today, or join the next invite wave for hosted fibe.gg."
    >
      <main>
        <section className={`fx-band ${styles.band}`} aria-labelledby="early-access-heading">
          <div className="fx-wrap fx-wrap--narrow fx-center">
            <h1 id="early-access-heading" className={`fx-display ${styles.title}`}>
              Early access.
              <span className="fx-quiet"> Opening in waves.</span>
            </h1>
            <p className="fx-lede">
              <MoreLink to="/getting-started/docker-compose-community/">Self-host Fibe Community for free</MoreLink>
            </p>
            <p>
              Join the list for the next hosted Fibe invite wave.
            </p>

            <form
              className={styles.form}
              action="https://buttondown.com/api/emails/embed-subscribe/Fibe"
              method="post"
              target="_blank"
            >
              <label className="fx-sr-only" htmlFor="bd-email">
                Email address
              </label>
              <div className={styles.field}>
                <input
                  type="email"
                  name="email"
                  id="bd-email"
                  placeholder="name@email.com"
                  className={styles.input}
                  required
                  autoComplete="email"
                />
                <button type="submit" className={`button button--primary ${styles.submit}`}>
                  Subscribe
                </button>
              </div>
              <p className={styles.error}>Enter an email address such as name@email.com.</p>
            </form>
            <p className={styles.note}>
              <a href="https://buttondown.com/Fibe" target="_blank" rel="noopener noreferrer">
                Powered by Buttondown
              </a>
            </p>
          </div>

          <div className={`fx-wrap ${styles.paths}`}>
            <div className={styles.path}>
              <h2 id="request-heading" className={styles.pathTitle}>
                Request early access
              </h2>
              <p>Tell us briefly what you&rsquo;re building or how your team plans to use Fibe. We read every request.</p>
              <a className="fx-more" href="mailto:beta@fibe.gg?subject=Beta%20access%20request">
                Email beta@fibe.gg
                <Chevron />
              </a>
            </div>
            <div className={styles.path}>
              <h2 className={styles.pathTitle}>Self-host Enterprise</h2>
              <p>Deploy Enterprise on Linux for shared Team workspaces.</p>
              <div className={styles.pathLinks}>
                <MoreLink to="/enterprise/">Enterprise guide</MoreLink>
              </div>
            </div>
            <div className={styles.path}>
              <h2 className={styles.pathTitle}>Already approved?</h2>
              <p>Head straight to the product.</p>
              <a className="fx-more" href="https://fibe.gg/">
                Go to fibe.gg
                <Chevron />
              </a>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
