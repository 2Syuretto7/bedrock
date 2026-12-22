import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { buildRunner, declarations } from "@/scripts/prepare-typescript.mjs";
import type { Compiled } from "@/runners/typescript/compile";
import type { RunReport } from "@/runners/python/protocol";

/**
 * Checks and runs TypeScript programs in Node.js, through the same compiler
 * and the same harness as the browser's editor, so a question is checked by
 * exactly what marks it. Every line a program prints is formatted twice, by
 * the harness, as the browser must, and by Node.js itself, and the two must
 * agree.
 */

export type TypeScriptJob = { code: string; tests?: string | null; file?: string };

export type TypeScriptResult = {
  compiled: { ok: true } | Extract<Compiled, { ok: false }>;
  /** The types its `^?` comments point at, in order. */
  types: string[];
  /** Null when TypeScript refuses the program. */
  report: Omit<RunReport, "ms"> | null;
  /** Everything the program printed with console.log. */
  printed: string;
  /** Lines the browser would print differently from Node.js. */
  differs: string[];
};

const DRIVER = String.raw`
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { format as nodeFormat } from "node:util";
import { createCompiler } from "./compile.mjs";
import { format } from "./inspect.mjs";
import { runProgram } from "./harness.mjs";

const [root, input, output] = process.argv.slice(2);
const ts = createRequire(root + "/package.json")("typescript");
const { libs, jobs } = JSON.parse(readFileSync(input, "utf8"));
const compiler = createCompiler(ts, (name) => libs[name]);
const compiled = compiler.compileAll(jobs.map((j) => ({ code: j.code, tests: j.tests ?? null, fileName: j.file })));
const results = [];
for (const [index, job] of jobs.entries()) {
  const made = compiled[index];
  const types = /^\s*\/\/\s*\^\?/m.test(job.code) ? compiler.typesAt(job.code) : [];
  if (!made.ok) {
    results.push({ compiled: made, types, report: null, printed: "", differs: [] });
    continue;
  }
  let printed = "";
  const differs = [];
  const report = await runProgram(
    {
      js: made.js,
      lines: made.lines,
      testErrors: made.testErrors,
      file: job.file ?? "main.ts",
      own: job.code.replace(/\n$/, "").split("\n").length,
      hasTests: job.tests != null,
    },
    (stream, text) => {
      if (stream === "stdout") printed += text + "\n";
    },
    (args) => {
      const ours = format(args);
      const nodes = nodeFormat(...args);
      if (ours !== nodes) differs.push(ours + " is " + nodes + " in Node.js");
      return ours;
    },
  );
  results.push({ compiled: { ok: true }, types, report, printed, differs });
}
writeFileSync(output, JSON.stringify(results));
process.exit(0);
`;

/** The longest one batch may take, in milliseconds. */
const BATCH_LIMIT = 180_000;
const JOBS_PER_PROCESS = 2_000;

function runBatch(folder: string, name: string, libs: Record<string, string>, jobs: TypeScriptJob[]) {
  const input = join(folder, `${name}-jobs.json`);
  const output = join(folder, `${name}-results.json`);
  writeFileSync(input, JSON.stringify({ libs, jobs }));
  return new Promise<TypeScriptResult[]>((resolve, reject) => {
    const child = spawn(process.execPath, [join(folder, "driver.mjs"), process.cwd(), input, output], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let err = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (err += chunk));
    const timer = setTimeout(() => child.kill("SIGKILL"), BATCH_LIMIT);
    child.on("error", reject);
    child.on("close", async (code, signal) => {
      clearTimeout(timer);
      if (code !== 0)
        return reject(new Error(err || `Node.js stopped (${signal ?? code}) running ${jobs.length} jobs`));
      const { readFile } = await import("node:fs/promises");
      resolve(JSON.parse(await readFile(output, "utf8")) as TypeScriptResult[]);
    });
  });
}

/** Checks and runs every job, two processes at a time at most, and returns their results in order. */
export async function runTypeScript(jobs: TypeScriptJob[]): Promise<TypeScriptResult[]> {
  if (jobs.length === 0) return [];
  const folder = mkdtempSync(join(tmpdir(), "bedrock-typescript-"));
  try {
    buildRunner(folder);
    writeFileSync(join(folder, "driver.mjs"), DRIVER);
    const { LIBS } = (await import(/* @vite-ignore */ join(folder, "compile.mjs"))) as { LIBS: string[] };
    const libs = declarations(LIBS);
    const parts = Math.ceil(jobs.length / JOBS_PER_PROCESS);
    const done: TypeScriptResult[][] = [];
    let next = 0;
    const width = Math.max(1, Math.min(2, availableParallelism() - 1, parts));
    await Promise.all(
      Array.from({ length: width }, async () => {
        while (next < parts) {
          const part = next++;
          const mine = jobs.slice(part * JOBS_PER_PROCESS, (part + 1) * JOBS_PER_PROCESS);
          done[part] = await runBatch(folder, String(part), libs, mine);
        }
      }),
    );
    return done.flat();
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
