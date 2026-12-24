import { defineConfig } from 'vitest/config';

// Relative Pfade: der Build läuft unter jedem Unterpfad, auch unter /T-Nebelhafen/.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1600, assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
