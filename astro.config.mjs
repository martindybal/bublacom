import { defineConfig } from 'astro/config';
import { preparePages } from './scripts/pages-html.mjs';

export default defineConfig({
  site: 'https://www.dybal.it',
  base: '/bublacom/',
  trailingSlash: 'always',
  output: 'static',
  integrations: [{ name: 'pages-html', hooks: { 'astro:build:done': preparePages } }],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
