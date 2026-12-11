import React, {useEffect, useId, useRef, useState} from 'react';
import FibeIcon from './FibeIcons';
import MoreLink from './site/MoreLink';
import {ROLES} from '@site/src/data/cloudAgents';
import styles from './CloudWorkforceDemo.module.css';

function RolePanel({role, selected, tabId, onBeforeMatch}) {
  const panelRef = useRef(null);

  useEffect(() => {
    const node = panelRef.current;
    if (!node) return undefined;
    if (selected) {
      node.removeAttribute('hidden');
    } else {
      node.setAttribute('hidden', 'until-found');
    }
    const handleBeforeMatch = () => onBeforeMatch(role.id);
    node.addEventListener('beforematch', handleBeforeMatch);
    return () => node.removeEventListener('beforematch', handleBeforeMatch);
  }, [selected, role.id, onBeforeMatch]);

  const isEnterprise = role.status === 'Enterprise';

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
            <span className={styles.roleTitle}>{role.roleTitle}</span>
            <span className={`${styles.state} ${isEnterprise ? styles.busy : styles.live}`}>
              <i aria-hidden="true" />
              {role.status}
            </span>
          </div>
          <dl className={styles.facts}>
            {role.setup.map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.bridge} aria-hidden="true">
          <span className={styles.wire} />
          <span className={styles.bridgePill}>{role.channelLabel}</span>
          <span className={`${styles.wire} ${styles.wireAfter}`} />
        </div>

        <div className={styles.surface}>
          <div className={styles.surfaceHead}>
            <span className={styles.surfaceIcon} aria-hidden="true">
              <FibeIcon name="agents" width={18} height={18} />
            </span>
            <span className={styles.surfaceName}>{role.outcomeTitle}</span>
            <span className={`${styles.state} ${styles.live}`}>
              <i aria-hidden="true" />
              {role.outcomeStatus}
            </span>
          </div>
          <dl className={styles.facts}>
            {role.outcome.map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <figcaption className={styles.caption}>
        <span>
          <strong>{role.editionNote}.</strong> {role.caption}
        </span>
        <MoreLink to="/getting-started/cloud-agents/">How to set this up</MoreLink>
      </figcaption>
    </div>
  );
}

export default function CloudWorkforceDemo() {
  const [activeId, setActiveId] = useState(ROLES[0].id);
  const tabRefs = useRef([]);
  const baseId = useId();

  const selectByIndex = (nextIndex) => {
    const wrapped = (nextIndex + ROLES.length) % ROLES.length;
    setActiveId(ROLES[wrapped].id);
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
      selectByIndex(ROLES.length - 1);
    }
  };

  return (
    <figure className={styles.demo} aria-label="Real-world 24/7 cloud Agent examples">
      <div className={styles.switcherWrap}>
        <div className={styles.tablist} role="tablist" aria-label="Cloud Agent roles">
          {ROLES.map((role, index) => {
            const selected = role.id === activeId;
            return (
              <button
                key={role.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${role.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className={styles.tab}
                onClick={() => setActiveId(role.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {role.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.panels}>
        {ROLES.map((role) => (
          <RolePanel
            key={role.id}
            role={role}
            selected={role.id === activeId}
            tabId={`${baseId}-tab-${role.id}`}
            onBeforeMatch={setActiveId}
          />
        ))}
      </div>

      <p className={styles.endless}>
        And the capabilities are endless—connect any MCP integration, document, skill, or tool your work depends on.
      </p>
    </figure>
  );
}
