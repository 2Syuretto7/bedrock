import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Test output
    "playwright-report/**",
    "test-results/**",
    // The Pyodide runtime, the TypeScript compiler and their compiled workers, prepared at build time
    "public/pyodide/**",
    "public/typescript/**",
    "public/workers/**",
  ]),
]);

export default eslintConfig;
