import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.dybal.it',
  base: '/bublacom/',
  trailingSlash: 'always',
  output: 'static',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
