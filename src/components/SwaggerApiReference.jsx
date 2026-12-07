import React, {useMemo} from 'react';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';
import styles from './SwaggerApiReference.module.css';

export default function SwaggerApiReference({sections}) {
  const spec = useMemo(() => ({
    ...sections[0].spec,
    info: {
      ...sections[0].spec.info,
      title: sections[0].title,
      description: 'Published Fibe API contract. Each operation declares its authentication requirements: API-key routes use Bearer credentials, while browser routes use session, CSRF and recent-auth checks.',
    },
    servers: [{
      url: '{origin}',
      description: 'The self-hosted Fibe installation',
      variables: {origin: {default: 'https://fibe.example', description: 'Replace with the installation origin, without a trailing slash.'}},
    }],
  }), [sections]);

  return (
    <div className={styles.root}>
      <div className={styles.instructions}>
        <strong>Use an installation:</strong> set <code>origin</code> to the self-hosted Fibe URL. For Bearer endpoints, click <strong>Authorize</strong> and enter an API key. Browser-only routes need session, CSRF and recent-auth checks. Cross-origin requests also require the installation to allow this guide’s origin. Swagger UI generates curl commands for terminal use.
      </div>
      <SwaggerUI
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
