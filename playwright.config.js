import { defineConfig, devices } from '@playwright/test';

// Smoke tests for the public pages and the demo. They run against the
// production build (`vite preview`) with no Supabase env vars, so they never
// touch real accounts or data. Signed-in flows need a separate test project.
const channel = process.env.PW_CHANNEL || undefined; // e.g. PW_CHANNEL=chrome to use an installed Chrome

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, channel } },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, channel } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort --host localhost',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' },
  },
});
