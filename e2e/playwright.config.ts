import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'features/*.feature',
  steps: ['steps/*.ts', 'support/fixtures.ts'],
});

const APP = 'http://localhost:3100';
const BACKEND = 'http://localhost:8180';
const FAKE_GEMINI = 'http://localhost:8190';

export default defineConfig({
  testDir,
  fullyParallel: true, // safe: every scenario creates its own bill
  workers: 4,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: APP,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      name: 'fake-gemini',
      command: 'node support/fake-gemini.mjs',
      url: `${FAKE_GEMINI}/health`,
      env: { PORT: '8190' },
      reuseExistingServer: false,
    },
    {
      name: 'backend',
      command: `cd "${process.env.BACKEND_DIR}" && ${process.env.BACKEND_START}`,
      // Any answer, even 404, means the server is up.
      port: 8180,
      timeout: 90_000,
      reuseExistingServer: false,
      env: {
        PORT: '8180',
        DATABASE_URL: process.env.DATABASE_URL ?? '',
        DATABASE_USERNAME: 'e2e',
        DATABASE_PASSWORD: 'e2e',
        CORS_ALLOWED_ORIGINS: APP,
        // Never use a real key or the real Gemini in tests.
        GOOGLE_API_KEY: 'fake-key',
        GEMINI_API_KEY: '',
        GOOGLE_GENAI_USE_VERTEXAI: 'false',
        GOOGLE_GEMINI_BASE_URL: FAKE_GEMINI,
      },
    },
    {
      name: 'frontend',
      command: 'cd .. && npx next start --port 3100',
      url: APP,
      env: { NEXT_PUBLIC_API_BASE_URL: BACKEND },
      reuseExistingServer: false,
    },
  ],
});
