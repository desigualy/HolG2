/// <reference types="vitest" />

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: [
      '**/*.{test,spec}.ts',
      '**/*.{test,spec}.tsx',
    ],
    exclude: [
      'node_modules',
      '.next',
      'out',
      'coverage',
    ],
  },
});
