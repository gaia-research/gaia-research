import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  // Lets tests import .tsx pages (tsconfig keeps jsx: preserve for Next).
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts', 'app/**/*.test.ts', 'scripts/scout-bench/**/*.test.ts'],
  },
});
