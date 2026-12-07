import React, {useEffect, useId, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import FibeIcon from './FibeIcons';
import MoreLink from './site/MoreLink';
import {MODES} from '@site/src/data/security';
import styles from './IsolationDemo.module.css';

function KeyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="15" r="4" />
        <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
      </g>
    </svg>
  );
}

function ModePanel({mode, selected, tabId, onBeforeMatch}) {
  const panelRef = useRef(null);

  useEffect(() => {
    const node = panelRef.current;
    if (!node) return undefined;
    // Keep non-selected panels discoverable by browser Find-in-page while hidden.
    if (selected) {
      node.removeAttribute('hidden');
    } else {
      node.setAttribute('hidden', 'until-found');
    }
    const handleBeforeMatch = () => onBeforeMatch(mode.id);
    node.addEventListener('beforematch', handleBeforeMatch);
    return () => node.removeEventListener('beforematch', handleBeforeMatch);
  }, [selected, mode.id, onBeforeMatch]);

  return (
    <div
      ref={panelRef}
      role="tabpanel"
      aria-labelledby={tabId}
      className={styles.panel}
      hidden={!selected}
    >
      <div className={styles.stage}>
        <div className={styles.network}>
          <div className={styles.panelBar}>
            <span className={styles.monoLabel}>{mode.networkTitle}</span>
            <span
              className={`${styles.state} ${mode.boundaryTone === 'busy' ? styles.busy : styles.live}`}
            >
              <i aria-hidden="true" />
              {mode.boundaryStatus}
            </span>
          </div>
          <dl className={styles.facts}>
            {mode.networkFacts.map((fact) => (
              <div key={fact.term}>
                <dt>{fact.term}</dt>
                <dd>
                  <Link to={fact.href}>{fact.value}</Link>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.bridge} aria-hidden="true">
          <span className={styles.wire} />
          <span className={styles.bridgePill}>
            <KeyIcon />
            {mode.bridgeLabel}
          </span>
          <span className={`${styles.wire} ${styles.wireAfter}`} />
        </div>

        <div className={styles.agent}>
          <div className={styles.agentHead}>
            <span className={styles.agentIcon} aria-hidden="true">
              <FibeIcon name="agents" width={18} height={18} />
            </span>
            <Link to="/concepts/agents/" className={styles.agentName}>
              {mode.agentName}
            </Link>
            <span className={`${styles.state} ${styles.live}`}>
              <i aria-hidden="true" />
              Running
            </span>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Model</dt>
              <dd>
                <Link to="/concepts/agents/">{mode.model}</Link>
              </dd>
            </div>
            <div>
              <dt>Allowed</dt>
              <dd>
                <Link to="/advanced/api-keys/" className={styles.scopeLink}>
                  <span className={styles.scopes}>
                    {mode.allowedScopes.map((scope) => (
                      <code key={scope} className={styles.scopeAllow}>
                        {scope}
                      </code>
                    ))}
                  </span>
                </Link>
              </dd>
            </div>
            <div>
              <dt>Blocked</dt>
              <dd>
                <Link to="/advanced/api-keys/" className={styles.scopeLink}>
                  <span className={styles.scopes}>
                    {mode.blockedScopes.map((scope) => (
                      <code key={scope} className={styles.scopeBlock}>
                        {scope}
                      </code>
                    ))}
                  </span>
                </Link>
              </dd>
            </div>
            <div>
              <dt>Egress</dt>
              <dd className={mode.egressSealed ? styles.egressSealed : styles.egressText}>
                {mode.egress}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <figcaption className={styles.caption}>
        <span>{mode.caption}</span>
        <MoreLink to="/advanced/api-keys/">See all API key scopes</MoreLink>
      </figcaption>
    </div>
  );
}

export default function IsolationDemo() {
  const [activeId, setActiveId] = useState(MODES[0].id);
  const tabRefs = useRef([]);
  const baseId = useId();

  const selectByIndex = (nextIndex) => {
    const wrapped = (nextIndex + MODES.length) % MODES.length;
    setActiveId(MODES[wrapped].id);
    const button = tabRefs.current[wrapped];
    if (button) {
      button.focus();
      button.scrollIntoView({block: 'nearest', inline: 'nearest'});
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectByIndex(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectByIndex(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectByIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectByIndex(MODES.length - 1);
    }
  };

  return (
    <figure className={styles.demo} aria-label="Agent isolation deployment modes">
      <div className={styles.switcherWrap}>
        <div className={styles.tablist} role="tablist" aria-label="Deployment isolation mode">
          {MODES.map((mode, index) => {
            const selected = mode.id === activeId;
            return (
              <button
                key={mode.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${mode.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className={styles.tab}
                onClick={() => setActiveId(mode.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.panels}>
        {MODES.map((mode) => (
          <ModePanel
            key={mode.id}
            mode={mode}
            selected={mode.id === activeId}
            tabId={`${baseId}-tab-${mode.id}`}
            onBeforeMatch={setActiveId}
          />
        ))}
      </div>
    </figure>
  );
}
