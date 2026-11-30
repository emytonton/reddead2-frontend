import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

/**
 * E2E no build de produção. A API e o Supabase são simulados em `e2e/fixtures.ts`
 * (as URLs abaixo não existem): os testes não dependem de rede nem de conta real.
 */
export const E2E_API = 'http://api.e2e.test'
export const E2E_SUPABASE = 'http://e2e.supabase.test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    // O service worker do PWA atrapalharia a simulação das rotas.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${String(PORT)} --strictPort`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      VITE_API_URL: E2E_API,
      VITE_SUPABASE_URL: E2E_SUPABASE,
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_e2e',
    },
  },
})
