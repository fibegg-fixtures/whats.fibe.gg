// Public product scope is projected by scripts/import-native-contracts.mjs.
import communitySpec from '@site/static/native/community/openapi.json';
import enterpriseSpec from '@site/static/native/openapi.json';

export const editions = {
  community: {label: 'Community', spec: communitySpec, downloadPath: '/native/community'},
  enterprise: {label: 'Enterprise', spec: enterpriseSpec, downloadPath: '/native'},
};

const belongsTo = path => {
  if (/\/(?:agents|agent_|bridge|library|artefacts|feedbacks|mutters|memories|conversations|presets|agent_presets)(?:\/|_|$)/.test(path)) return 'agents';
  if (/\/(?:webhooks?|webhook_endpoints|git_connections|github|gitea|team_git_installations|oauth|provider|api_keys|secrets|vault|job_env|automation_env|audit|audit_logs)(?:\/|_|$)/.test(path)) return 'integrations';
  return 'platform';
};

function displayTag(path) {
  const resource = path.replace(/^\/(?:api|ui-api|admin-api)(?:\/v\d+)?\//, '').split('/')[0];
  const names = {
    hosts: 'Hosts', specs: 'Specs', repositories: 'Repositories', playgrounds: 'Playgrounds',
    tasks: 'Tasks', agents: 'Agents', agent_presets: 'Agent Presets',
    artefacts: 'Library Artefacts', feedbacks: 'Library Feedback', mutters: 'Library Mutters',
    api_keys: 'API Keys', license: 'License', audit_logs: 'Audit Logs', teams: 'Teams', env_packs: 'ENV Packs',
    import_templates: 'Templates', webhook_endpoints: 'Webhooks', git_connections: 'Git Connections',
  };
  return names[resource] || resource.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase()) || 'Installation';
}

function section(name, title) {
  return Object.fromEntries(Object.entries(editions).map(([edition, {label, spec}]) => [edition, {
    ...spec,
    info: {...spec.info, title: `${label} ${title}`},
    paths: Object.fromEntries(Object.entries(spec.paths)
      .filter(([path]) => belongsTo(path) === name)
      .map(([path, operations]) => [path, Object.fromEntries(Object.entries(operations)
        .map(([method, operation]) => [method, {...operation, tags: [displayTag(path)]}]))])),
  }]));
}

export const platformSections = section('platform', 'Platform API');
export const agentsSections = section('agents', 'Agents and Library API');
export const integrationsSections = section('integrations', 'Integrations API');
