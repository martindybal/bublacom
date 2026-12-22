import { defineConfig } from '@playwright/test';
import site from './astro.config.mjs';

const baseURL = 'http://127.0.0.1:4380' + site.base;
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  use: { baseURL, locale: 'cs-CZ' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4380 --ignore-lock',
    url: baseURL,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
