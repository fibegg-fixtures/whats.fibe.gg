import React, {useMemo} from 'react';
import {useHistory, useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {editions} from '@site/src/data/apiReference';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';
import styles from './SwaggerApiReference.module.css';

export default function SwaggerApiReference({sections}) {
  const history = useHistory();
  const {pathname, search} = useLocation();
  const isBrowser = useIsBrowser();
  const edition = isBrowser && new URLSearchParams(search).get('edition') === 'enterprise' ? 'enterprise' : 'community';
  const selectedSpec = sections[edition];
  const {downloadPath} = editions[edition];
  const spec = useMemo(() => ({
    ...selectedSpec,
    servers: [{
      url: '{origin}',
      description: 'The self-hosted Fibe installation',
      variables: {origin: {default: 'https://fibe.example', description: 'Replace with the installation origin, without a trailing slash.'}},
    }],
  }), [selectedSpec]);

  function selectEdition(event) {
    const params = new URLSearchParams(search);
    params.set('edition', event.target.value);
    history.push({pathname, search: params.toString()});
  }

  return (
    <div className={styles.root}>
      <div className={styles.editionControls}>
        <label>
          Edition
          <select value={edition} onChange={selectEdition}>
            {Object.entries(editions).map(([value, {label}]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <a href={`${downloadPath}/openapi.json`} download>Download OpenAPI</a>
        <a href={`${downloadPath}/route-manifest.json`} download>Download route manifest</a>
      </div>
      <div className={styles.instructions}>
        <strong>Use an installation:</strong> set <code>origin</code> to the self-hosted Fibe URL. For Bearer endpoints, click <strong>Authorize</strong> and enter an API key. Browser-only routes need session, CSRF and recent-auth checks. Cross-origin requests also require the installation to allow this guide’s origin. Swagger UI generates curl commands for terminal use.
      </div>
      <SwaggerUI
        key={edition}
        spec={spec}
        tryItOutEnabled
        persistAuthorization={false}
        docExpansion="none"
        defaultModelsExpandDepth={-1}
        deepLinking
        displayRequestDuration
      />
    </div>
  );
}
