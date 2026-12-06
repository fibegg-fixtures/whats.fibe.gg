import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import FibeIcon from './FibeIcons';
import MoreLink from './site/MoreLink';
import styles from './ComposeDemo.module.css';

// The home page's proof: the three fibe.gg labels of a Compose service light up, the
// launch line draws, and the Playground steps through its lifecycle states. Every
// part links to the guide page that specifies it. The final state renders without
// motion (no JavaScript, reduced motion, screenshots).
const LABELS = [
  {key: 'fibe.gg/port', value: '"80"'},
  {key: 'fibe.gg/visibility', value: '"external"'},
  {key: 'fibe.gg/subdomain', value: '"hello"'},
];

function ReplayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path d="M13.2 8a5.2 5.2 0 1 1-1.6-3.75" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.2 1.6v3.1H9.1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RocketIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4.5c2.6-1 4.6-1 5.5-.9.1.9.1 2.9-.9 5.5-1 2.5-3.2 4.9-5.9 6.6L9.3 12.3C11 9.6 11.5 5.5 14 4.5Z" />
        <path d="M9.3 12.3 6 12l2.3-3.4 3.3-.4M12.7 15.7 13 19l3.4-2.3.4-3.3" />
        <path d="M6.6 15.4c-1.4.4-2.1 2-2.1 4.1 2.1 0 3.7-.7 4.1-2.1" />
      </g>
    </svg>
  );
}

export default function ComposeDemo() {
  const [run, setRun] = useState(0);
  return (
    <figure className={styles.demo} aria-labelledby="compose-demo-caption">
      <div key={run} className={styles.stage}>
        <div className={styles.file}>
          <div className={styles.fileBar}>
            <span className={styles.fileName}>docker-compose.yml</span>
          </div>
          <pre className={styles.code}>
            <code>
              <span className={styles.line}>services:</span>
              <span className={styles.line}>{'  '}web:</span>
              <span className={styles.line}>
                {'    '}image: <span className={styles.value}>nginx:alpine</span>
              </span>
              <span className={styles.line}>{'    '}labels:</span>
              {LABELS.map((label, index) => (
                <Link
                  key={label.key}
                  to="/authoring/service-labels/"
                  className={`${styles.line} ${styles.label}`}
                  style={{'--i': index}}
                  title={`${label.key} in the Service labels reference`}
                >
                  {'      '}
                  <span className={styles.labelKey}>{label.key}</span>: <span className={styles.value}>{label.value}</span>
                </Link>
              ))}
            </code>
          </pre>
        </div>

        <div className={styles.launch} aria-hidden="true">
          <span className={styles.wire} />
          <span className={styles.launchPill}>
            <RocketIcon />
            Launch
          </span>
          <span className={`${styles.wire} ${styles.wireAfter}`} />
        </div>

        <div className={styles.playground}>
          <div className={styles.pgHead}>
            <span className={styles.pgIcon} aria-hidden="true">
              <FibeIcon name="playgrounds" width={18} height={18} />
            </span>
            <Link to="/concepts/playgrounds/" className={styles.pgName}>
              hello-web
            </Link>
            <span className={styles.status}>
              <span className={`${styles.state} ${styles.pending}`} aria-hidden="true">
                <i />
                Pending
              </span>
              <span className={`${styles.state} ${styles.busy}`} aria-hidden="true">
                <i />
                In progress
              </span>
              <span className={`${styles.state} ${styles.live}`}>
                <i />
                Running
              </span>
            </span>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Host</dt>
              <dd>
                <Link to="/concepts/hosts/">dev-host</Link>
              </dd>
            </div>
            <div>
              <dt>Spec</dt>
              <dd>
                <Link to="/concepts/specs/">hello-web</Link>
              </dd>
            </div>
            <div>
              <dt>URL</dt>
              <dd className={styles.url}>
                <span className={styles.urlWait} aria-hidden="true">
                  Waiting for the service
                </span>
                <Link to="/concepts/playgrounds/" className={styles.urlLive}>
                  https://hello.preview.example.com
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <figcaption id="compose-demo-caption" className={styles.caption}>
        <span>
          Example: three <code>fibe.gg</code> labels give the web service its own HTTPS address under the Host&rsquo;s
          root domain.
        </span>
        <span className={styles.captionActions}>
          <MoreLink to="/authoring/service-labels/">How labels work</MoreLink>
          <button type="button" className={styles.replay} onClick={() => setRun((n) => n + 1)}>
            <ReplayIcon />
            Replay
          </button>
        </span>
      </figcaption>
    </figure>
  );
}
