import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Pruebas unitarias y de componentes (Vitest + Testing Library).
 * Las de extremo a extremo van aparte, en `e2e/` con Playwright.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Vite 8 entiende el alias `@/*` de tsconfig.json sin plugins extra.
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    restoreMocks: true,
  },
});
