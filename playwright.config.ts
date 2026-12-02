import { defineConfig } from '@playwright/test';

const host = 'http://127.0.0.1:4173';
const baseURL = `${host}${process.env.BASE_PATH ?? ''}/`;

export default defineConfig({
  testDir: './tests',
  use: { baseURL, browserName: 'chromium', storageState: { cookies: [], origins: [] } },
  webServer: {
    command: 'vite preview --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: baseURL,
  },
});
