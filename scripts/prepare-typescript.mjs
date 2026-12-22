#!/usr/bin/env node
/**
 * Prepares the in-browser TypeScript runner. Runs before `dev` and `build`.
 *
 * The TypeScript compiler goes from node_modules into
 * public/typescript/v<version>/, as a module, and the runner's own modules,
 * compiled from runners/typescript, into public/workers/typescript/, with
 * the type declarations programs are checked against. They are served from
 * Bedrock's own origin, like the Python runtime, and only a page with a
 * TypeScript file in its editor loads them. After editing the runner during `npm run dev`, run this
 * script again. The unit tests build the same modules into a folder of
 * their own (tests/unit/support/typescript.ts).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lib = join(root, "node_modules", "typescript", "lib");
const MODULES = ["inspect", "compile", "harness", "compile-worker", "run-worker"];

/**
 * Compiles the runner's modules into `target`, each importing the others by their built names.
 * @param {string} target
 */
export function buildRunner(target) {
  mkdirSync(target, { recursive: true });
  for (const name of MODULES) {
    const { outputText, diagnostics } = ts.transpileModule(
      readFileSync(join(root, "runners", "typescript", `${name}.ts`), "utf8"),
      {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
        reportDiagnostics: true,
        fileName: `${name}.ts`,
      },
    );
    if (diagnostics?.length) throw new Error(ts.formatDiagnostics(diagnostics, ts.createCompilerHost({})));
    const built = outputText.replace(/(from\s+")(\.\/[\w-]+)(")/g, "$1$2.mjs$3");
    const outside = /from\s+"(?!\.\/[\w-]+\.mjs")([^"]+)"/.exec(built);
    if (outside) throw new Error(`runners/typescript/${name}.ts imports a value from ${outside[1]}`);
    writeFileSync(join(target, `${name}.mjs`), built);
  }
}

/**
 * The declarations named, with every one they refer to, by file name.
 * @param {string[]} names
 * @returns {Record<string, string>}
 */
export function declarations(names) {
  /** @type {Record<string, string>} */
  const found = {};
  const add = (/** @type {string} */ name) => {
    if (name in found) return;
    found[name] = readFileSync(join(lib, name), "utf8");
    for (const [, reference] of found[name].matchAll(/^\/\/\/ <reference lib="([^"]+)"/gm))
      add(`lib.${reference}.d.ts`);
  };
  names.forEach(add);
  return found;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const workers = join(root, "public", "workers", "typescript");
  buildRunner(workers);
  const { LIBS } = await import(pathToFileURL(join(workers, "compile.mjs")).href);
  writeFileSync(join(workers, "declarations.json"), JSON.stringify(declarations(LIBS)));
  // The compiler as it ships defines a variable, ts, for a script; a module exports it. Its folder is
  // named by its version, so it can be cached forever and an upgrade changes its URL.
  const compilers = join(root, "public", "typescript", `v${ts.version}`);
  mkdirSync(compilers, { recursive: true });
  const compiler = readFileSync(join(lib, "typescript.js"), "utf8").replace(/\n\/\/# sourceMappingURL=.*\s*$/, "\n");
  writeFileSync(join(compilers, "typescript.mjs"), `${compiler}export default ts;\n`);
  console.log(
    `Prepared TypeScript ${ts.version} in public/typescript/v${ts.version} and its runner in public/workers/typescript`,
  );
}
