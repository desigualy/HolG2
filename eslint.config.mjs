// eslint.config.mjs

import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/** @type {import("eslint").Linter.FlatConfig[]} */
export default [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "node_modules/**",
      "coverage/**",
      "dist/**",
      ".turbo/**",
      "jest.config.mjs",
      "vitest.config.mts"
    ]
  }
];
