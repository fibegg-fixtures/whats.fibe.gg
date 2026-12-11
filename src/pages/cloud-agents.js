import React, {useState} from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import ProductHero from '@site/src/components/site/ProductHero';
import CloudWorkforceDemo from '@site/src/components/CloudWorkforceDemo';
import MoreLink from '@site/src/components/site/MoreLink';
import {
  CONFIG_POINTS,
  ASSISTANT_PROMPT,
  ASSISTANT_STEPS,
  MOBILE_POINTS,
  EDITIONS,
  MORE,
} from '@site/src/data/cloudAgents';
import styles from './cloud-agents.module.css';

function PointList({items}) {
  return (
    <ul className={styles.points}>
      {items.map(([term, text]) => (
        <li key={term}>
          <strong>{term}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10.5 3.2A1.9 1.9 0 0 0 8.8 2.2H4.2a2 2 0 0 0-2 2v4.6c0 .7.4 1.4 1 1.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PromptBox() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ASSISTANT_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={styles.promptBox}>
      <p className={styles.promptLabel}>Paste into Claude, Codex, or any assistant with shell access</p>
      <div className={styles.promptRow}>
        <code className={styles.promptText}>{ASSISTANT_PROMPT}</code>
        <button type="button" onClick={copy} className={styles.copyBtn} aria-label="Copy setup prompt">
          <CopyIcon />
          <span aria-live="polite">{copied ? 'Copied' : 'Copy prompt'}</span>
        </button>
      </div>
    </div>
  );
}

export default function CloudAgents() {
  return (
    <Layout
      title="24/7 Cloud Agents"
      description="Run always-on 24/7 cloud Agents on your own hardware using your AI subscriptions or API keys—customized with your skills, MCP tools, and files, and ready from web, iPhone, and Mac."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/cloud-agents/" />
        <meta property="og:title" content="24/7 Cloud Agents | Fibe" />
        <meta
          property="og:description"
          content="Launch totally configurable 24/7 cloud Agents on your own hardware—backed by your AI subscriptions or API keys, connected to your tools, and controlled from web, iPhone, and Mac."
        />
        <meta property="og:url" content="https://whats.fibe.gg/cloud-agents/" />
      </Head>

      <header className={`fx-band ${styles.hero}`}>
        <ProductHero
          title="Your 24/7 AI team."
          subtitle="On your own hardware."
          image="agents"
          alt="Fibe web Agent configuration beside Fibe Agents on iPhone showing rich interactive reports and controls"
        >
          <p className="fx-lede">
            Launch always-on cloud Agents powered by your existing AI subscriptions or API keys—equipped with the exact
            skills, integrations, and tools you choose, and ready anytime from your browser, iPhone, or Mac.
          </p>
          <div className="fx-actions">
            <Link className="button button--primary button--lg" to="/getting-started/cloud-agents/">
              Set up a Cloud Agent
            </Link>
            <MoreLink to="/early-access/">Fibe Agents early access</MoreLink>
            <MoreLink to="/ecosystem/">See iPhone &amp; Mac app</MoreLink>
          </div>
        </ProductHero>
        <div className="fx-wrap">
          <CloudWorkforceDemo />
        </div>
      </header>

      <main>
        <section
          id="configurable"
          className={`fx-band fx-band--alt ${styles.onAlt} ${styles.anchor}`}
          aria-labelledby="configurable-heading"
        >
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="configurable-heading" className={`fx-headline ${styles.twoLine}`}>
                Totally configurable.
                <span className="fx-quiet"> Completely yours.</span>
              </h2>
              <p className="fx-lede">
                Shape every cloud Agent around the work you actually do—whether you run a business, lead marketing,
                manage operations, or ship software.
              </p>
              <PointList items={CONFIG_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/getting-started/cloud-agents/">Step-by-step guide</MoreLink>
                <MoreLink to="/security/">Privacy &amp; isolation</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia}`}>
              <img
                src="/img/screens/community/configure-agent.jpg"
                alt="Create Agent dialog choosing between Claude, OpenAI Codex, Gemini, Antigravity, and OpenCode with subscription or API key options"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section id="assistant-setup" className={`fx-band ${styles.anchor}`} aria-labelledby="setup-heading">
          <div className="fx-wrap">
            <div className="fx-center">
              <h2 id="setup-heading" className={`fx-headline ${styles.twoLine}`}>
                Set it up yourself.
                <span className="fx-quiet"> Or let Claude or Codex do it.</span>
              </h2>
              <p className="fx-lede">
                Configure any cloud Agent in a few clicks inside Fibe—or connect an AI assistant you already use through
                MCP and tell it what you need in plain English.
              </p>
            </div>
            <PromptBox />
            <div className={styles.stepsGrid}>
              {ASSISTANT_STEPS.map(([title, desc]) => (
                <div key={title} className={styles.stepItem}>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
            <div className="fx-center">
              <div className="fx-actions">
                <MoreLink to="/getting-started/cloud-agents/">Read the MCP setup recipe</MoreLink>
                <a className="fx-more" href="/llms.txt">
                  Open whats.fibe.gg/llms.txt
                </a>
              </div>
            </div>
          </div>
        </section>

        <section
          id="fibe-agents"
          className={`fx-band fx-band--dark ${styles.onDark} ${styles.anchor}`}
          aria-labelledby="mobile-heading"
        >
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="mobile-heading" className={`fx-headline ${styles.twoLine}`}>
                Always on, 24/7.
                <span className="fx-quiet"> Right in your pocket.</span>
              </h2>
              <p className="fx-lede">
                Your cloud Agents stay alive on your hardware even when your laptop is closed. Open{' '}
                <strong>Fibe Agents</strong> on iPhone or Mac—or log in from any web browser—to check progress, review
                visual reports, and steer the next task.
              </p>
              <PointList items={MOBILE_POINTS} />
              <div className="fx-actions">
                <Link className="button button--primary button--lg" to="/early-access/">
                  Join Fibe Agents early access
                </Link>
                <MoreLink to="/ecosystem/">Explore Fibe Agents</MoreLink>
              </div>
            </div>
            <div className={styles.phones}>
              <img
                className={styles.phone}
                src="/img/ecosystem/agents-rich.jpg"
                alt="Fibe Agents on iPhone showing a rich structured Agent reply with a status table, chart, health check, and activity timeline"
                width="460"
                height="1000"
                loading="lazy"
                decoding="async"
              />
              <img
                className={styles.phone}
                src="/img/ecosystem/agents-manage.jpg"
                alt="Fibe Agents on iPhone showing one-tap controls to configure settings, authenticate, restart, stop, or duplicate a cloud Agent"
                width="460"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </section>

        <section
          id="editions"
          className={`fx-band fx-band--alt ${styles.onAlt} ${styles.anchor}`}
          aria-labelledby="editions-heading"
        >
          <div className="fx-wrap">
            <div className="fx-center">
              <h2 id="editions-heading" className={`fx-headline ${styles.twoLine}`}>
                Start free with Community.
                <span className="fx-quiet"> Scale to your team with Enterprise.</span>
              </h2>
              <p className="fx-lede">
                Everything you need for personal 24/7 cloud Agents is free in Fibe Community. Upgrade to Enterprise when
                your whole team shares Agents and automated schedules.
              </p>
            </div>
            <div className={styles.editions}>
              {EDITIONS.map((edition) => (
                <article key={edition.id} className={styles.edition} aria-labelledby={`ca-${edition.id}`}>
                  <h3 id={`ca-${edition.id}`} className="fx-title">
                    {edition.name}
                  </h3>
                  <p className={styles.pitch}>{edition.pitch}</p>
                  <p className={styles.stack}>{edition.stack}</p>
                  <ul className={styles.rows}>
                    {edition.rows.map((row) => (
                      <li key={row} className={row === edition.lead ? styles.rowLead : undefined}>
                        {row}
                      </li>
                    ))}
                  </ul>
                  <Link className="button button--primary" to={edition.href}>
                    {edition.cta}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="fx-band" aria-labelledby="close-heading">
          <div className={`fx-wrap ${styles.close}`}>
            <div className={styles.closeLead}>
              <h2 id="close-heading" className="fx-title">
                Put your first cloud Agent to work today.
              </h2>
              <p>
                Self-host Fibe Community on your own server for free, or join Early Access for Fibe Agents on iPhone and
                Mac.
              </p>
              <div className="fx-actions">
                <Link className="button button--primary" to="/getting-started/cloud-agents/">
                  Get started
                </Link>
                <MoreLink to="/early-access/">App early access</MoreLink>
                <MoreLink to="/agents/">Developer &amp; CI/CD view</MoreLink>
              </div>
            </div>
            {MORE.map((item) => (
              <div key={item.href} className={styles.closeItem}>
                <h3>{item.title}</h3>
                <p>{item.blurb}</p>
                <MoreLink to={item.href}>{item.cta}</MoreLink>
              </div>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
