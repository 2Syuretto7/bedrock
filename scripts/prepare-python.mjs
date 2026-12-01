#!/usr/bin/env node
/**
 * Prepares the in-browser Python runner. Runs before `dev` and `build`.
 *
 * 1. Copies the Pyodide runtime from node_modules into public/pyodide, so it
 *    is served from Bedrock's own origin. Same-origin assets keep the page
 *    cross-origin isolated, which the Stop button needs. Packages such as
 *    NumPy are fetched on demand from the Pyodide CDN, which sends CORS headers.
 * 2. Compiles runners/python/worker.ts into public/workers/python-worker.mjs.
 *    Pyodide only runs in module workers, and the bundler emits classic ones,
 *    so the worker is compiled on its own. It imports nothing at run time.
 *    After editing worker.ts during `npm run dev`, run this script again.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "pyodide");
const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

if (!existsSync(source)) {
  console.error("pyodide is not installed; run npm install first.");
  process.exit(1);
}

// Versioned folder, so the files can be cached forever and an upgrade
// changes every URL.
const { version } = JSON.parse(readFileSync(join(source, "package.json"), "utf8"));
const target = join(root, "public", "pyodide", `v${version}`);
mkdirSync(target, { recursive: true });
for (const file of files) copyFileSync(join(source, file), join(target, file));
console.log(`Copied Pyodide ${version} to public/pyodide/v${version}`);

const workerSource = readFileSync(join(root, "runners", "python", "worker.ts"), "utf8");
const { outputText, diagnostics } = ts.transpileModule(workerSource, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    verbatimModuleSyntax: false,
    removeComments: false,
  },
  reportDiagnostics: true,
  fileName: "worker.ts",
});
if (diagnostics?.length) {
  console.error(ts.formatDiagnostics(diagnostics, ts.createCompilerHost({})));
  process.exit(1);
}
if (/^\s*import\s[^(]/m.test(outputText)) {
  console.error("runners/python/worker.ts must not import values; pass them in the init message instead.");
  process.exit(1);
}
const workerTarget = join(root, "public", "workers");
mkdirSync(workerTarget, { recursive: true });
writeFileSync(join(workerTarget, "python-worker.mjs"), outputText);
console.log("Compiled the Python worker to public/workers/python-worker.mjs");
