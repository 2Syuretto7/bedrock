import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Writes the bank's derived reading questions (content/reading.ts) with real
 * Python: `npm run derive:reading`, after changing a lesson's "what does
 * this print" programs. Not a test: the unit tests check what it writes.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    include: ["tests/derive/**/*.derive.ts"],
    environment: "node",
    testTimeout: 3_600_000,
  },
});
