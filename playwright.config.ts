import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas de extremo a extremo contra la versión de producción
 * (`next build` + `next start`), en un puerto propio para no chocar con
 * el servidor de desarrollo (3200).
 */
const PUERTO = 3210;
const URL_BASE = `http://localhost:${PUERTO}`;

/**
 * En el equipo se usa el Chrome instalado (no hay que descargar navegadores);
 * en GitHub Actions, el Chromium de Playwright (`npx playwright install chromium`).
 */
const CANAL = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: URL_BASE,
    locale: "es-CO",
    trace: "on-first-retry",
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"], channel: CANAL } },
    { name: "movil", use: { ...devices["Pixel 7"], channel: CANAL } },
  ],
  webServer: {
    command: `npm run start -- -p ${PUERTO}`,
    url: URL_BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
