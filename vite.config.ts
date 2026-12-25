import { defineConfig } from 'vitest/config';

// Relative Pfade: der Build läuft unter jedem Unterpfad, auch unter /T-Nebelhafen/.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1600, assetsInlineLimit: 0 },
  // Die Vollsuche eines Kapitels dauert auf langsamen Rechnern mehrere Sekunden.
  test: { include: ['tests/unit/**/*.test.ts'], testTimeout: 20_000 },
});
