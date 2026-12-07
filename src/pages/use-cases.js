import React, {useEffect} from 'react';
import ProductHero from '@site/src/components/site/ProductHero';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import MoreLink, {Chevron} from '@site/src/components/site/MoreLink';
import styles from './use-cases.module.css';
import {MARQUEE, WAY, MATRIX, MATRIX_EXTRA, PERSONAS, SOLUTIONS, PRINCIPLES, BUBBLES} from '@site/src/data/useCases';

const BAND = {
  light: 'fx-band',
  alt: `fx-band fx-band--alt ${styles.onAlt}`,
  dark: `fx-band fx-band--dark ${styles.onDark}`,
};

// Quadrants in reading order: domain experts on the top row, developers in the right column.
const QUADRANTS = [
  MATRIX.find((tile) => tile.domain && !tile.code),
  MATRIX.find((tile) => tile.domain && tile.code),
  MATRIX.find((tile) => !tile.domain && !tile.code),
  MATRIX.find((tile) => !tile.domain && tile.code),
];

function AxisArrow({className}) {
  return (
    <svg className={className} viewBox="0 0 12 8" width="12" height="8" aria-hidden="true" focusable="false">
      <path d="M1 7 6 1.5 11 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BackgroundMatrix() {
  return (
    <div className={styles.chart}>
      <span className={styles.yLabel} aria-hidden="true">
        Domain expertise
      </span>
      <div className={styles.plot}>
        <ul className={styles.quads} aria-label="Reasons by domain expertise and development experience">
          {QUADRANTS.map((tile) => (
            <li key={tile.id} className={styles.quad}>
              <a href={`#p-${tile.id}`} className={styles.quadLink}>
                <span className="fx-sr-only">{tile.position}: </span>
                <h3 className={styles.linkTitle}>
                  {tile.title}
                  <Chevron className={styles.chevron} />
                </h3>
                <p>{tile.sub}</p>
              </a>
            </li>
          ))}
        </ul>
        <AxisArrow className={styles.arrowUp} />
        <AxisArrow className={styles.arrowRight} />
      </div>
      <span className={styles.xLabel} aria-hidden="true">
        Development experience
      </span>
    </div>
  );
}

function Persona({persona}) {
  const headingId = `p-${persona.id}-heading`;
  const heading = (
    <h2 id={headingId} className={`fx-headline ${styles.personaTitle}`}>
      {persona.title}
      <span className="fx-quiet"> {persona.quiet}</span>
    </h2>
  );
  const points = (
    <ul className={styles.points}>
      {persona.list.map(([term, text]) => (
        <li key={term}>
          <strong>{term}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
  const example = (
    <>
      <strong>{persona.example.action}</strong> {persona.example.text}
    </>
  );

  return (
    <section id={`p-${persona.id}`} className={`${BAND[persona.tone]} ${styles.anchor}`} aria-labelledby={headingId}>
      <div className="fx-wrap">
        {persona.media ? (
          <div className={styles.split}>
            <div>
              {heading}
              <p className={`fx-lede ${styles.personaLede}`}>{persona.lede}</p>
              {points}
            </div>
            <figure className={styles.phone}>
              <img src={persona.media.src} alt={persona.media.alt} width="460" height="1000" loading="lazy" decoding="async" />
              <figcaption className={styles.caption}>{example}</figcaption>
            </figure>
          </div>
        ) : (
          <>
            {heading}
            <div className={styles.personaBody}>
              <p className={`fx-lede ${styles.personaLede}`}>{persona.lede}</p>
              {points}
              <aside className={styles.example} aria-label={`Example: ${persona.example.action.replace(/\.$/, '')}`}>
                <p>{example}</p>
                {persona.link && (
                  <div className={styles.exampleAction}>
                    <MoreLink to={persona.link.to}>{persona.link.label}</MoreLink>
                  </div>
                )}
              </aside>
            </div>
          </>
        )}
      </div>
    </section>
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
      description="From solo builders and small businesses to engineering teams and research labs, see how Fibe runs Docker Compose Playgrounds and coding Agents across seven workflows."
    >
      <header className={`fx-band ${styles.hero}`}>
        <ProductHero
          title="Software, made to measure."
          subtitle="For every kind of builder."
          image="use-cases"
          alt="The preview-app Spec with three services and the public and internal URLs they receive"
        >
          <p className="fx-lede">
            Turn any Docker Compose file into live, isolated Playgrounds on your own servers—paired with AI coding
            Agents to build, test, and ship software with zero cloud lock-in.
          </p>
          <div className="fx-actions">
            <a className="button button--primary button--lg" href="#reasons">
              Explore use cases
            </a>
            <MoreLink to="/early-access/">Get early access</MoreLink>
          </div>
        </ProductHero>
      </header>

      <main>
        <section className="fx-band fx-band--alt" aria-labelledby="way-heading">
          <div className="fx-wrap fx-center">
            <h2 id="way-heading" className="fx-headline">
              The Fibe way.
              <span className="fx-quiet"> Three steps from idea to Playground.</span>
            </h2>
            <ol className={styles.steps}>
              {WAY.map(({step, note}, index) => (
                <li key={step} className={styles.step}>
                  {index > 0 && <Chevron className={styles.stepChevron} />}
                  <span className={styles.stepName}>{step}</span>
                  <span className={styles.stepNote}>{note}</span>
                </li>
              ))}
            </ol>
            <p className={styles.builds}>
              <strong>People use it for </strong>
              {MARQUEE.slice(0, -1).join(', ')} and {MARQUEE[MARQUEE.length - 1]}.
            </p>
          </div>
        </section>

        <section id="reasons" className={`fx-band ${styles.anchor}`} aria-labelledby="reasons-heading">
          <div className="fx-wrap">
            <div className={styles.head}>
              <h2 id="reasons-heading" className="fx-headline">
                Built for how real people ship.
                <span className="fx-quiet"> Pick where you&rsquo;re starting.</span>
              </h2>
              <p className="fx-lede">Jump straight to the workflow that fits best, or explore the three tracks beside it.</p>
            </div>
            <div className={styles.reasons}>
              <BackgroundMatrix />
              <ul className={styles.paths} aria-label="More paths">
                {MATRIX_EXTRA.map((tile) => (
                  <li key={tile.id}>
                    <a href={`#p-${tile.id}`} className={styles.pathLink}>
                      <h3 className={styles.linkTitle}>
                        {tile.title}
                        <Chevron className={styles.chevron} />
                      </h3>
                      <p>
                        <strong>{tile.who}</strong> {tile.sub}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {PERSONAS.map((persona) => (
          <Persona key={persona.id} persona={persona} />
        ))}

        <section id="solutions" className={`fx-band fx-band--alt ${styles.onAlt} ${styles.anchor}`} aria-labelledby="solutions-heading">
          <div className="fx-wrap">
            <div className={styles.head}>
              <h2 id="solutions-heading" className="fx-headline">
                What you can run.
                <span className="fx-quiet"> From daily deployments to AI workflows.</span>
              </h2>
            </div>
            <ol className={styles.index}>
              {SOLUTIONS.map((solution) => (
                <li key={solution.title}>
                  <h3>{solution.title}</h3>
                  <p>{solution.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="fx-band">
          <section id="principles" className={`fx-wrap ${styles.anchor} ${styles.principlesBlock}`} aria-labelledby="principles-heading">
            <div className={styles.head}>
              <h2 id="principles-heading" className="fx-headline">
                Why teams choose Fibe.
                <span className="fx-quiet"> Built to last, owned by you.</span>
              </h2>
            </div>
            <div className={styles.principles}>
              {PRINCIPLES.map((principle) => (
                <article key={principle.title} className={styles.principle}>
                  <h3>
                    {principle.title}
                    <span className="fx-quiet"> {principle.kicker}</span>
                  </h3>
                  <ul>
                    {principle.list.map(([lead, rest]) => (
                      <li key={lead}>
                        <strong>{lead}</strong>
                        {rest}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className={`fx-wrap ${styles.close}`} aria-labelledby="close-heading">
            <div className={styles.closeLead}>
              <h2 id="close-heading" className="fx-title">
                Ready to try it?
              </h2>
              <p>Launch a real app on your own server today, or browse the guides first.</p>
              <div className="fx-actions">
                <Link className="button button--primary" to="/early-access/">
                  Get early access
                </Link>
                <MoreLink to="/community/">Read the guide</MoreLink>
              </div>
            </div>
            <div className={styles.closeConcepts}>
              <h3 id="concepts-heading">Concepts</h3>
              <p>The building blocks behind every path.</p>
              <ul className={styles.concepts} aria-labelledby="concepts-heading">
                {BUBBLES.map((bubble) => (
                  <li key={bubble.label}>
                    <Link to={bubble.href}>{bubble.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>
    </Layout>
  );
}
