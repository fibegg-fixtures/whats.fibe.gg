// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Fibe',
  tagline: 'Turn any Docker Compose file into live Playgrounds and AI coding Agents on your own servers.',
  favicon: 'img/favicon.ico',

  url: 'https://whats.fibe.gg',
  baseUrl: '/',
  organizationName: 'fibegg-fixtures',
  projectName: 'whats.fibe.gg',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  future: {v4: true},


  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/img/fibe.svg'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', sizes: '180x180', href: '/img/apple-touch-icon.png'}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '192x192', href: '/img/icon-192.png'}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '512x512', href: '/img/icon-512.png'}},
    {tagName: 'link', attributes: {rel: 'manifest', href: '/site.webmanifest'}},
    {tagName: 'meta', attributes: {name: 'theme-color', content: '#ffffff'}},
    {tagName: 'meta', attributes: {property: 'og:site_name', content: 'Fibe'}},
    {tagName: 'meta', attributes: {property: 'og:type', content: 'website'}},
    {tagName: 'meta', attributes: {name: 'twitter:card', content: 'summary_large_image'}},
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Fibe user guide and skills',
        url: 'https://whats.fibe.gg',
        publisher: {'@type': 'Organization', name: 'Fibe', url: 'https://whats.fibe.gg'},
      }),
    },
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          showLastUpdateTime: true,
          editUrl: undefined,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/tags/**'],
          filename: 'sitemap.xml',
        },
      }),
    ],
  ],

  themes: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      /** @type {import('@easyops-cn/docusaurus-search-local').PluginOptions} */
      ({
        hashed: true,
        language: ['en'],
        docsRouteBasePath: '/',
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 10,
        searchBarShortcutHint: true,
      }),
    ],
  ],

  plugins: [
    path.resolve(__dirname, './plugins/plugin-llms-txt.js'),
    path.resolve(__dirname, './plugins/plugin-og-images.js'),
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/og-default.png',
      metadata: [
        {name: 'description', content: 'Run Docker Compose apps and AI coding Agents on your own servers—with Hosts, Specs, Playgrounds, Teams, Tasks, and Library.'},
        {name: 'keywords', content: 'Fibe, fibe.gg, Docker, Docker Compose, dev environment, AI agent, Agent, Host, Playground, Task, Bazaar, template, developer tools'},
        {name: 'author', content: 'Fibe'},
        {name: 'twitter:image:alt', content: 'Fibe user guide'},
        {name: 'robots', content: 'index, follow, max-image-preview:large'},
      ],
      colorMode: {
        defaultMode: 'light',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: 'fibe',
        logo: {
          alt: 'Fibe',
          src: 'img/icon-192.png',
          width: 26,
          height: 26,
        },
        items: [
          {type: 'docSidebar', sidebarId: 'gettingStarted', label: 'Getting started', position: 'left'},
          {type: 'docSidebar', sidebarId: 'community', label: 'Community', position: 'left'},
          {type: 'docSidebar', sidebarId: 'enterprise', label: 'Enterprise', position: 'left'},
          {to: '/cloud-agents/', label: 'Cloud Agents', position: 'left'},
          {to: '/use-cases/', label: 'Use cases', position: 'left'},
          {to: '/agents/', label: 'Agents', position: 'left'},
          {to: '/security/', label: 'Security', position: 'left'},
          {to: '/ecosystem/', label: 'Ecosystem', position: 'left'},
          {to: '/questions/', label: 'Questions', position: 'left'},
          {to: '/early-access/', label: 'Early access', position: 'left'},
          {type: 'search', position: 'right'},
          {
            to: '/getting-started/docker-compose-community/',
            label: 'Self-host Fibe',
            position: 'right',
            className: 'navbar__fibe-cta',
          },
        ],
      },
      footer: {
        style: 'light',
        copyright: `© ${new Date().getFullYear()} fibe.gg`,
      },
      prism: {
        theme: prismThemes.github,
        additionalLanguages: ['yaml', 'bash', 'ruby', 'docker'],
      },
    }),
};

export default config;
