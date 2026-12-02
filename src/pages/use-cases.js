import React, {useEffect} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './use-cases.module.css';
import {MARQUEE, WAY, MATRIX, MATRIX_EXTRA, PERSONAS, SOLUTIONS, PRINCIPLES, BUBBLES} from '@site/src/data/useCases';

function Switches({switches}) {
  if (!switches) return null;
  const items = [
    ['Development', switches.dev],
    ['Domain', switches.domain],
    ...(switches.corp ? [['Corporation', true]] : []),
  ];
  return (
    <div className={styles.switches}>
      {items.map(([label, on]) => (
        <span key={label} className={styles.switch} data-on={on ? 'true' : 'false'}>
          <span className={styles.switchTrack} aria-hidden="true">
            <span className={styles.switchThumb} />
          </span>
          {label} <b>{on ? 'ON' : 'OFF'}</b>
        </span>
      ))}
    </div>
  );
}

function Tile({tile}) {
  return (
    <a href={`#p-${tile.id}`} className={styles.tile}>
      <span className={styles.tileTag}>{tile.tag}</span>
      <h3>{tile.title}</h3>
      <p>{tile.sub}</p>
    </a>
  );
}

export default function UseCases() {
  // Links from the former why.fibe.gg keep their #p-* anchors; scroll once the page has rendered.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (!target) return undefined;
    const timer = setTimeout(() => target.scrollIntoView({behavior: 'auto'}), 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Layout
      title="Use cases"
      description="Whether you have never written code, run a research lab or ship startups in your sleep — Fibe is the missing workshop. Pick your path."
    >
      <main className={styles.page}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>
            Why you <s>might</s> <span className={styles.really}>really</span> want to fibe?
          </p>
          <h1 className={styles.title}>
            Everyone needs a smartphone.
            <span className={styles.titleEm}>Many doubted it in 2007.</span>
          </h1>
          <p className={styles.lede}>
            Today we all depend on software. The internet created apps, smartphones put them in our pockets, and
            Fibe tailors them to exactly what you need.
          </p>
          <ol className={styles.way} aria-label="The Fibe way">
            {WAY.map((step, index) => (
              <li key={step}>
                <span className={styles.wayNumber}>{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <ul className={styles.marquee} aria-label="Things people build with Fibe">
            {MARQUEE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <a className="button button--primary button--lg" href="#reasons">
            Find your reasons to fibe
          </a>
        </header>

        <section id="reasons" className={styles.section}>
          <div className={styles.sectionHead}>
            <p className={styles.kicker}>What will you do with Fibe?</p>
            <h2>Many reasons to use a smartphone</h2>
            <p>Even more to fibe. Your reasons depend on your background.</p>
          </div>
          <div className={styles.matrixWrap}>
            <span className={styles.axisY}>Domain expertise →</span>
            <div className={styles.matrix}>
              {[MATRIX[2], MATRIX[3], MATRIX[0], MATRIX[1]].map((tile) => (
                <Tile key={tile.id} tile={tile} />
              ))}
            </div>
            <span className={styles.axisX}>Development experience →</span>
          </div>
          <div className={styles.extra}>
            {MATRIX_EXTRA.map((tile) => (
              <Tile key={tile.id} tile={tile} />
            ))}
          </div>
        </section>

        {PERSONAS.map((persona, index) => (
          <section
            key={persona.id}
            id={`p-${persona.id}`}
            className={`${styles.persona} ${index % 2 ? styles.personaAlt : ''}`}
          >
            <div className={styles.personaInner}>
              <div>
                <p className={styles.kicker}>{persona.eyebrow}</p>
                <Switches switches={persona.switches} />
                <span className={styles.chip}>{persona.chip}</span>
                <h2 className={styles.personaTitle}>{persona.title}</h2>
                {persona.lede.map((line) => (
                  <p key={line} className={styles.personaLede}>
                    {line}
                  </p>
                ))}
                <ul className={styles.checks}>
                  {persona.list.map(([strong, rest]) => (
                    <li key={strong}>
                      <strong>{strong}</strong> — {rest}
                    </li>
                  ))}
                </ul>
              </div>
              <aside className={styles.example} aria-label={persona.action}>
                <span className={styles.exampleLabel}>{persona.action}</span>
                <div className={styles.exampleScreen} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <h3>{persona.example.title}</h3>
                <p>{persona.example.sub}</p>
                <span className={styles.soon}>Preview coming soon</span>
              </aside>
            </div>
          </section>
        ))}

        <section id="solutions" className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Solutions</h2>
            <p>Fibe handles a range of problems, from boring to innovative.</p>
          </div>
          <div className={styles.scale} aria-hidden="true">
            <span>Boring</span>
            <span className={styles.scaleBar} />
            <span>Innovative</span>
          </div>
          <div className={styles.solutions}>
            {SOLUTIONS.map((solution, index) => (
              <article key={solution.title} className={styles.solution}>
                <span className={styles.solutionMeter} style={{'--level': (index + 1) / SOLUTIONS.length}} aria-hidden="true" />
                <h3>{solution.title}</h3>
                <p>{solution.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="principles" className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Principles</h2>
            <p>Your reasons. Our principles.</p>
          </div>
          <div className={styles.principles}>
            {PRINCIPLES.map((principle) => (
              <article key={principle.title} className={styles.principle}>
                <h3>{principle.title}</h3>
                <ul className={styles.checks}>
                  {principle.list.map(([strong, rest]) => (
                    <li key={strong}>
                      <strong>{strong}</strong> — {rest}
                    </li>
                  ))}
                </ul>
                <p className={styles.principleKicker}>{principle.kicker}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.close}>
          <h2>
            Practice vs theory
            <span className={styles.titleEm}>Get familiar</span>
          </h2>
          <p>Dive into how Fibe works under the hood, or spin up your real application in five minutes.</p>
          <div className={styles.closeCtas}>
            <Link className="button button--primary button--lg" to="/early-access/">
              Practice
            </Link>
            <Link className="button button--secondary button--lg" to="/community/">
              Theory
            </Link>
          </div>
          <ul className={styles.bubbles} aria-label="How Fibe pulls it off">
            {BUBBLES.map((bubble) => (
              <li key={bubble.label}>
                <Link to={bubble.href}>{bubble.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}
