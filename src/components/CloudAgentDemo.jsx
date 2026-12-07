import React, {useEffect, useId, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import FibeIcon from './FibeIcons';
import MoreLink from './site/MoreLink';
import {WORKFLOWS} from '@site/src/data/agents';
import styles from './CloudAgentDemo.module.css';

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function BridgeIcon({kind}) {
  if (kind === 'phone') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
        <g {...stroke}>
          <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
          <path d="M10.5 18.2h3" />
        </g>
      </svg>
    );
  }
  if (kind === 'bolt') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
        <path d="M13 2.5 4.8 13h6.4L10.6 21.5 19.2 11h-6.4L13 2.5Z" {...stroke} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
      <g {...stroke}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </g>
    </svg>
  );
}

function WorkflowPanel({workflow, selected, tabId, onBeforeMatch}) {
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
    const handleBeforeMatch = () => onBeforeMatch(workflow.id);
    node.addEventListener('beforematch', handleBeforeMatch);
    return () => node.removeEventListener('beforematch', handleBeforeMatch);
  }, [selected, workflow.id, onBeforeMatch]);

  return (
    <div
      ref={panelRef}
      role="tabpanel"
      aria-labelledby={tabId}
      className={styles.panel}
      hidden={!selected}
    >
      <div className={styles.stage}>
        <div className={styles.blueprint}>
          <div className={styles.panelBar}>
            <span className={styles.monoLabel}>{workflow.agentFile}</span>
            <span className={`${styles.state} ${styles.live}`}>
              <i aria-hidden="true" />
              {workflow.uptimeLabel}
            </span>
          </div>
          <dl className={styles.facts}>
            {workflow.blueprintFacts.map((fact) => (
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
            <BridgeIcon kind={workflow.bridgeKind} />
            {workflow.bridgeLabel}
          </span>
          <span className={`${styles.wire} ${styles.wireAfter}`} />
        </div>

        <div className={styles.surface}>
          <div className={styles.surfaceHead}>
            <span className={styles.surfaceIcon} aria-hidden="true">
              <FibeIcon name={workflow.surfaceIcon} width={18} height={18} />
            </span>
            <Link to={workflow.surfaceHref} className={styles.surfaceName}>
              {workflow.surfaceTitle}
            </Link>
            <span
              className={`${styles.state} ${workflow.surfaceTone === 'busy' ? styles.busy : styles.live}`}
            >
              <i aria-hidden="true" />
              {workflow.surfaceStatus}
            </span>
          </div>
          <dl className={styles.facts}>
            {workflow.surfaceFacts.map((fact) => (
              <div key={fact.term}>
                <dt>{fact.term}</dt>
                <dd>
                  {fact.chips ? (
                    <Link to={fact.href} className={styles.chipLink}>
                      <span className={styles.chips}>
                        {fact.chips.map((chip) => (
                          <code key={chip} className={styles.chip}>
                            {chip}
                          </code>
                        ))}
                      </span>
                    </Link>
                  ) : fact.code ? (
                    <code className={styles.inlineCode}>{fact.code}</code>
                  ) : fact.href ? (
                    <Link to={fact.href}>{fact.value}</Link>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <figcaption className={styles.caption}>
        <span>{workflow.caption}</span>
        <MoreLink to="/concepts/agents/">Agent configuration guide</MoreLink>
      </figcaption>
    </div>
  );
}

export default function CloudAgentDemo() {
  const [activeId, setActiveId] = useState(WORKFLOWS[0].id);
  const tabRefs = useRef([]);
  const baseId = useId();

  const selectByIndex = (nextIndex) => {
    const wrapped = (nextIndex + WORKFLOWS.length) % WORKFLOWS.length;
    setActiveId(WORKFLOWS[wrapped].id);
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
      selectByIndex(WORKFLOWS.length - 1);
    }
  };

  return (
    <figure className={styles.demo} aria-label="Tailored cloud Agent control and automation modes">
      <div className={styles.switcherWrap}>
        <div className={styles.tablist} role="tablist" aria-label="Cloud Agent workflow">
          {WORKFLOWS.map((workflow, index) => {
            const selected = workflow.id === activeId;
            return (
              <button
                key={workflow.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${workflow.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className={styles.tab}
                onClick={() => setActiveId(workflow.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {workflow.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.panels}>
        {WORKFLOWS.map((workflow) => (
          <WorkflowPanel
            key={workflow.id}
            workflow={workflow}
            selected={workflow.id === activeId}
            tabId={`${baseId}-tab-${workflow.id}`}
            onBeforeMatch={setActiveId}
          />
        ))}
      </div>
    </figure>
  );
}
