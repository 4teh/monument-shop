import { defineConfig } from '@playwright/test';

const API_URL = 'http://localhost:5080';
const SITE_URL = 'http://localhost:5174';

/** Runs the real API and site. Needs MongoDB on localhost:27017. */
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: SITE_URL, trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'dotnet run --no-launch-profile --project ../Monument.api/Monument.api',
      url: `${API_URL}/health`,
      timeout: 120_000,
      env: {
        ASPNETCORE_URLS: API_URL,
        MongoDb__DatabaseName: 'MonumentE2E',
        Admin__Password: 'e2e-password',
        Seed__DemoCatalog: 'true',
        Payments__Provider: 'Fake',
        Sms__Provider: 'Fake',
      },
    },
    {
      command: 'npm run dev -- --port 5174 --strictPort',
      url: SITE_URL,
      env: { VITE_API_BASE_URL: API_URL },
    },
  ],
});
