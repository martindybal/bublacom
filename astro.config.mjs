import { defineConfig } from 'astro/config';
import { preparePages } from './scripts/pages-html.mjs';

const base = '/bublacom/';

export default defineConfig({
  site: 'https://www.dybal.it',
  base,
  trailingSlash: 'always',
  output: 'static',
  integrations: [{ name: 'pages-html', hooks: { 'astro:build:done': ({ dir }) => preparePages(dir, base) } }],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
