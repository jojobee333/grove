import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.js'],
  use: { 
    baseURL: 'http://localhost:8080',
    screenshot: 'only-on-failure',
  },
  timeout: 30000,
  webServer: {
    command: 'npx http-server -p 8080 -c-1',
    port: 8080,
    reuseExistingServer: true,
  },
});
