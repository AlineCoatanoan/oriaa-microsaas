import { defineConfig, devices } from '@playwright/test';
import { API_ENV, API_PORT, FRONT_PORT, FRONT_URL } from './e2e-env';

const isCI = Boolean(process.env.CI);

/** Tests de bout en bout : un vrai navigateur sur le front, le back et la base de test. */
export default defineConfig({
  testDir: './tests',
  globalSetup: './global-setup.ts',
  // Les tests partagent la même base : un seul test à la fois
  workers: 1,
  fullyParallel: false,
  // Dans la CI : un test.only oublié fait échouer, une seule nouvelle tentative
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [[isCI ? 'github' : 'list'], ['html', { open: 'never' }]],
  use: {
    baseURL: FRONT_URL,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // En cas d'échec : capture d'écran et trace pour comprendre ce qui s'est passé
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  // Un seul navigateur, Chromium : CI plus courte (éco-conception)
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Playwright démarre le back et le front, puis les arrête à la fin
  webServer: [
    {
      command: 'pnpm --filter back exec tsx src/index.ts',
      // Répond 401 sans connexion : suffit à savoir que l'API est prête
      url: `http://localhost:${API_PORT}/api/auth/session`,
      env: API_ENV,
      reuseExistingServer: !isCI,
    },
    {
      command: `pnpm --filter front exec vite --port ${FRONT_PORT} --strictPort`,
      url: FRONT_URL,
      // Le front envoie /api vers le back de test (voir apps/front/vite.config.ts)
      env: { API_URL: `http://localhost:${API_PORT}` },
      reuseExistingServer: !isCI,
    },
  ],
});
