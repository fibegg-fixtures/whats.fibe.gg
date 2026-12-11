import React from 'react';
import ProductHero from '@site/src/components/site/ProductHero';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import CloudAgentDemo from '@site/src/components/CloudAgentDemo';
import MoreLink, {Chevron} from '@site/src/components/site/MoreLink';
import {ENVIRONMENT_POINTS, MOBILE_POINTS, AUTOMATION_POINTS, CAPABILITIES, MORE} from '@site/src/data/agents';
import styles from './agents.module.css';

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

export default function Agents() {
  return (
    <Layout
      title="Cloud Agents"
      description="Mirror your local coding Agent setup—providers, skills, rules, mounted files, and MCP servers—running 24/7 in the cloud, steered from mobile and wired into CI/CD."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/agents/" />
        <meta property="og:title" content="Cloud Agents | Fibe" />
        <meta
          property="og:description"
          content="Launch tailored AI coding Agents in the cloud with providers, skills, files, and MCP—available 24/7, controlled from mobile, and connected to CI/CD."
        />
        <meta property="og:url" content="https://whats.fibe.gg/agents/" />
      </Head>

      <header className={`fx-band ${styles.hero}`}>
        <ProductHero
          title="Tailored in the cloud."
          subtitle="Steered from anywhere."
          image="agents"
          alt="Agent provider and API key setup in the web app, alongside Agent controls on iPhone"
        >
          <p className="fx-lede">
            Model the exact setup developers rely on locally—providers, skills, rules, mounted files, and MCP
            servers—running 24/7 on your cloud Hosts, steered from mobile and wired straight into CI/CD.
          </p>
          <div className="fx-actions">
            <Link className="button button--primary button--lg" to="/concepts/agents/">
              Configure an Agent
            </Link>
            <MoreLink to="/ecosystem/">See mobile apps</MoreLink>
            <MoreLink to="/early-access/">App early access</MoreLink>
          </div>
        </ProductHero>
        <div className="fx-wrap">
          <CloudAgentDemo />
        </div>
      </header>

      <main>
        <section id="environment" className={`fx-band fx-band--alt ${styles.onAlt} ${styles.anchor}`} aria-labelledby="env-heading">
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="env-heading" className={`fx-headline ${styles.twoLine}`}>
                Your local setup.
                <span className="fx-quiet"> Running in the cloud.</span>
              </h2>
              <p className="fx-lede">
                Everything developers tune on their laptops transfers cleanly into a repeatable cloud Agent—no
                stripped-down chat window, no rebuilding toolchains by hand.
              </p>
              <PointList items={ENVIRONMENT_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/advanced/agent-defaults/">Agent Defaults</MoreLink>
                <MoreLink to="/concepts/agent-presets/">Agent Presets</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia}`}>
              <img
                src="/img/screens/community/configure-agent.jpg"
                alt="Configure Your AI Agent dialog with Gemini, Antigravity, Claude, Codex, and OpenCode providers alongside a Fibe API key selector"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section
          id="mobile"
          className={`fx-band fx-band--dark ${styles.onDark} ${styles.anchor}`}
          aria-labelledby="mobile-heading"
        >
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="mobile-heading" className={`fx-headline ${styles.twoLine}`}>
                Always on.
                <span className="fx-quiet"> Right in your pocket.</span>
              </h2>
              <p className="fx-lede">
                Your Agents stay alive on your cloud Hosts even when your laptop is closed. Open Fibe Agents on iPhone
                or Mac to stream answers, check live Playgrounds, and steer the next step.
              </p>
              <PointList items={MOBILE_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/ecosystem/">Explore Fibe Agents app</MoreLink>
                <MoreLink to="/early-access/">Join the beta</MoreLink>
              </div>
            </div>
            <div className={styles.phones}>
              <img
                className={styles.phone}
                src="/img/ecosystem/agents-rich.jpg"
                alt="Fibe Agents on iPhone showing a rich Agent reply with a Playground status table, disk chart, health check, and activity timeline"
                width="460"
                height="1000"
                loading="lazy"
                decoding="async"
              />
              <img
                className={styles.phone}
                src="/img/ecosystem/agents-manage.jpg"
                alt="Fibe Agents on iPhone showing one-tap controls to configure settings, authenticate, restart, stop, or duplicate an Agent"
                width="460"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </section>

        <section id="automation" className={`fx-band ${styles.anchor}`} aria-labelledby="auto-heading">
          <div className={`fx-wrap ${styles.split} ${styles.splitReverse}`}>
            <div className={styles.splitText}>
              <h2 id="auto-heading" className={`fx-headline ${styles.twoLine}`}>
                Connected to CI/CD.
                <span className="fx-quiet"> Ready 24/7.</span>
              </h2>
              <p className="fx-lede">
                Agents don&rsquo;t sit idle waiting for someone to type. Wire them into Git events, recurring schedules,
                webhooks, and external pipelines so engineering work keeps moving around the clock.
              </p>
              <PointList items={AUTOMATION_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/concepts/tasks/">Tasks &amp; CI triggers</MoreLink>
                <MoreLink to="/sdk/intro/">SDK, CLI &amp; MCP</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia}`}>
              <img
                src="/img/screens/enterprise/schedule.jpg"
                alt="Schedule and Triggers dialog configuring a Git event CI trigger with Watch Repository, Trigger Host, Trigger Agent, and Agent prompt template"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section id="stack" className={`fx-band fx-band--alt ${styles.anchor}`} aria-labelledby="stack-heading">
          <div className={`fx-wrap ${styles.indexLayout}`}>
            <div className={styles.indexHead}>
              <h2 id="stack-heading" className="fx-headline">
                Built like your workstation.
              </h2>
              <p className="fx-lede">
                Every configuration layer, trigger, and sharing primitive behind self-hosted cloud Agents.
              </p>
            </div>
            <ul className={styles.index}>
              {CAPABILITIES.map(({title, blurb, href, enterprise}) => (
                <li key={title}>
                  <Link to={href} className={styles.row}>
                    <span className={styles.rowTitle}>
                      {title}
                      {enterprise && <span className={styles.tag}>Enterprise</span>}
                    </span>
                    <span className={styles.rowBlurb}>{blurb}</span>
                    <Chevron className={styles.chevron} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="fx-band" aria-labelledby="close-heading">
          <div className={`fx-wrap ${styles.close}`}>
            <div className={styles.closeLead}>
              <h2 id="close-heading" className="fx-title">
                Put your Agents to work 24/7.
              </h2>
              <p>
                Self-host Fibe Community on your own server for free today, and join early access for the Fibe Agents
                iPhone and Mac apps.
              </p>
              <div className="fx-actions">
                <Link className="button button--primary" to="/getting-started/">
                  Get started
                </Link>
                <MoreLink to="/early-access/">App early access</MoreLink>
                <MoreLink to="/concepts/agents/">Read the Agents guide</MoreLink>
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
