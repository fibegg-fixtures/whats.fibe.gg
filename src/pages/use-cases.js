import React, {useEffect} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './use-cases.module.css';
import {MARQUEE, WAY, MATRIX, MATRIX_EXTRA, PERSONAS, SOLUTIONS, PRINCIPLES, BUBBLES} from '@site/src/data/useCases';

function Tile({tile}) {
  return (
    <a href={`#p-${tile.id}`} className={styles.tile}>
      <span className={styles.tileTag}>{tile.tag}</span>
      <h3>{tile.title}</h3>
      <p>{tile.sub}</p>
    </a>
  );
}

function Bullets({items}) {
  return (
    <ul className={styles.bullets}>
      {items.map(([strong, rest]) => (
        <li key={strong}>
          <strong>{strong}</strong> — {rest}
        </li>
      ))}
    </ul>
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
          <div className={styles.container}>
            <h1 className={styles.title}>
              Everyone needs a smartphone.
              <span className={styles.titleSub}>Many doubted it in 2007.</span>
            </h1>
            <p className={styles.lede}>
              Today we all depend on software. The internet created apps, smartphones put them in our pockets, and
              Fibe tailors them to exactly what you need.
            </p>
            <p className={styles.way}>
              <span className={styles.wayLabel}>The Fibe way:</span>{' '}
              {WAY.map((step, index) => (
                <React.Fragment key={step}>
                  {index > 0 && <span aria-hidden="true"> → </span>}
                  {step}
                </React.Fragment>
              ))}
            </p>
            <p className={styles.builds}>People use it for {MARQUEE.join(', ')}.</p>
            <a className="button button--primary" href="#reasons">
              Find your reasons
            </a>
          </div>
        </header>

        <section id="reasons" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Reasons depend on your background</h2>
              <p>Pick the quadrant that describes you, or one of the paths below it.</p>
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
          </div>
        </section>

        {PERSONAS.map((persona) => (
          <section key={persona.id} id={`p-${persona.id}`} className={styles.persona}>
            <div className={`${styles.container} ${styles.personaInner}`}>
              <div>
                <p className={styles.personaMeta}>{persona.eyebrow}</p>
                <h2 className={styles.personaTitle}>{persona.title}</h2>
                <p className={styles.personaChip}>{persona.chip}</p>
                {persona.lede.map((line) => (
                  <p key={line} className={styles.personaLede}>
                    {line}
                  </p>
                ))}
                <Bullets items={persona.list} />
              </div>
              <aside className={styles.example}>
                <p className={styles.exampleLabel}>Example · {persona.action}</p>
                <h3>{persona.example.title}</h3>
                <p>{persona.example.sub}</p>
              </aside>
            </div>
          </section>
        ))}

        <section id="solutions" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Solutions</h2>
              <p>From routine work to new ground.</p>
            </div>
            <div className={styles.grid}>
              {SOLUTIONS.map((solution) => (
                <article key={solution.title} className={styles.panel}>
                  <h3>{solution.title}</h3>
                  <p>{solution.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="principles" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <h2>Principles</h2>
              <p>Your reasons. Our principles.</p>
            </div>
            <div className={styles.principles}>
              {PRINCIPLES.map((principle) => (
                <article key={principle.title} className={styles.panel}>
                  <h3>{principle.title}</h3>
                  <p className={styles.principleKicker}>{principle.kicker}</p>
                  <Bullets items={principle.list} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.close}>
          <div className={styles.container}>
            <h2>Practice or theory</h2>
            <p>Spin up your real application, or read how Fibe works under the hood.</p>
            <div className={styles.closeCtas}>
              <Link className="button button--primary" to="/early-access/">
                Get early access
              </Link>
              <Link className="button button--secondary" to="/community/">
                Read the guide
              </Link>
            </div>
            <p className={styles.concepts}>
              Concepts:{' '}
              {BUBBLES.map((bubble, index) => (
                <React.Fragment key={bubble.label}>
                  {index > 0 && ' · '}
                  <Link to={bubble.href}>{bubble.label}</Link>
                </React.Fragment>
              ))}
            </p>
          </div>
        </section>
      </main>
    </Layout>
  );
}
