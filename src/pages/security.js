import React from 'react';
import ProductHero from '@site/src/components/site/ProductHero';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import IsolationDemo from '@site/src/components/IsolationDemo';
import MoreLink, {Chevron} from '@site/src/components/site/MoreLink';
import {VPC_POINTS, KEY_POINTS, LOCAL_POINTS, LAYERS, MORE} from '@site/src/data/security';
import styles from './security.module.css';

function PointList({items, className}) {
  return (
    <ul className={`${styles.points} ${className || ''}`}>
      {items.map(([term, text]) => (
        <li key={term}>
          <strong>{term}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Security() {
  return (
    <Layout
      title="Security & Isolation"
      description="Run AI coding Agents inside private VPCs with operator security groups, resource-level Fibe API keys, and local models—all the way to fully offline operation."
    >
      <Head>
        <link rel="canonical" href="https://whats.fibe.gg/security/" />
        <meta property="og:title" content="Security & Isolation | Fibe" />
        <meta
          property="og:description"
          content="Granular isolated environments for AI coding Agents: private VPC Hosts, resource-scoped Fibe API keys, local models, and fully offline operation."
        />
        <meta property="og:url" content="https://whats.fibe.gg/security/" />
      </Head>

      <header className={`fx-band ${styles.hero}`}>
        <ProductHero
          title="Agents in a sandbox."
          subtitle="Rules in your hands."
          image="security"
          alt="A compact Host with an Ethernet cable unplugged beside its network port"
        >
          <p className="fx-lede">
            Run AI coding Agents inside your own VPC with operator security groups, resource-level Fibe API keys, and
            local models—even in a completely offline network where no code ever leaves your walls.
          </p>
          <div className="fx-actions">
            <Link className="button button--primary button--lg" to="/getting-started/">
              Deploy self-hosted
            </Link>
            <MoreLink to="/enterprise/">Explore Enterprise</MoreLink>
            <MoreLink to="/ecosystem/">See the ecosystem</MoreLink>
          </div>
        </ProductHero>
        <div className="fx-wrap">
          <IsolationDemo />
        </div>
      </header>

      <main>
        <section id="vpc" className={`fx-band fx-band--alt ${styles.onAlt} ${styles.anchor}`} aria-labelledby="vpc-heading">
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="vpc-heading" className={`fx-headline ${styles.twoLine}`}>
                Any VPC.
                <span className="fx-quiet"> Your firewall rules.</span>
              </h2>
              <p className="fx-lede">
                A Host is any Linux server with Docker and SSH—in a public cloud, an on-prem rack, or a private VPC with
                no public IP. Operators set every security group, CIDR allowlist, and route.
              </p>
              <PointList items={VPC_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/concepts/hosts/">How Hosts work</MoreLink>
                <MoreLink to="/concepts/self-hosted/">Self-hosted operation</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia} ${styles.portrait}`}>
              <img
                src="/img/screens/community/host-autoconnect.jpg"
                alt="Automatic connection dialog with certificate email, domain and Host IPv4 address fields"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section id="api-keys" className={`fx-band ${styles.anchor}`} aria-labelledby="keys-heading">
          <div className={`fx-wrap ${styles.split} ${styles.splitReverse}`}>
            <div className={styles.splitText}>
              <h2 id="keys-heading" className={`fx-headline ${styles.twoLine}`}>
                Least privilege.
                <span className="fx-quiet"> Scoped per resource.</span>
              </h2>
              <p className="fx-lede">
                Never hand an Agent your personal login or cluster-wide admin tokens. Pair each Agent with a dedicated
                Fibe API key scoped to the exact workspace and resource actions it needs.
              </p>
              <PointList items={KEY_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/advanced/api-keys/">API keys and scopes</MoreLink>
                <MoreLink to="/concepts/agents/">Agent credentials</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia} ${styles.portrait}`}>
              <img
                src="/img/screens/community/api-key.jpg"
                alt="Create API Key dialog with label, expiry, and granular per-resource scopes including hosts:read, hosts:write, hosts:delete, and hosts:manage"
                width="512"
                height="968"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section
          id="local-models"
          className={`fx-band fx-band--dark ${styles.onDark} ${styles.anchor}`}
          aria-labelledby="local-heading"
        >
          <div className={`fx-wrap ${styles.split}`}>
            <div className={styles.splitText}>
              <h2 id="local-heading" className={`fx-headline ${styles.twoLine}`}>
                Local models.
                <span className="fx-quiet"> Zero external calls.</span>
              </h2>
              <p className="fx-lede">
                Point Fibe Agents at local models running on your own hardware alongside—or instead of—cloud providers.
                Combine private VPC Hosts, scoped API keys, and local models for completely offline privacy.
              </p>
              <PointList items={LOCAL_POINTS} />
              <div className="fx-actions">
                <MoreLink to="/concepts/agents/">Configure Agents</MoreLink>
                <MoreLink to="/ecosystem/">Inspect fibe-agent</MoreLink>
              </div>
            </div>
            <figure className={`fx-media ${styles.splitMedia}`}>
              <img
                src="/img/screens/community/configure-agent.jpg"
                alt="Configure Your AI Agent dialog showing Gemini, Antigravity, Claude, Codex, and OpenCode providers alongside a Fibe API key selector"
                width="1440"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <section id="layers" className={`fx-band fx-band--alt ${styles.anchor}`} aria-labelledby="layers-heading">
          <div className={`fx-wrap ${styles.indexLayout}`}>
            <div className={styles.indexHead}>
              <h2 id="layers-heading" className="fx-headline">
                Defense in depth.
              </h2>
              <p className="fx-lede">
                Every control needed to contain, govern, and audit coding Agents—from a single self-hosted server to
                regulated Enterprise Teams.
              </p>
            </div>
            <ul className={styles.index}>
              {LAYERS.map(({title, blurb, href, enterprise}) => (
                <li key={href}>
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
                Run Agents on your own terms.
              </h2>
              <p>
                Self-host Fibe Community on your own network for free today, or explore Enterprise for Teams, Secret
                Vault, and Audit Logs.
              </p>
              <div className="fx-actions">
                <Link className="button button--primary" to="/getting-started/docker-compose-community/">
                  Deploy Community
                </Link>
                <MoreLink to="/enterprise/">Enterprise guide</MoreLink>
                <MoreLink to="/early-access/">App early access</MoreLink>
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
