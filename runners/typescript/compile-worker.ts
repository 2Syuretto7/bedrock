/// <reference lib="webworker" />
/**
 * The TypeScript compiler in a worker of its own, kept warm between runs:
 * it checks and compiles a program (./compile.ts), and never runs one.
 * Built with the rest of the runner by scripts/prepare-typescript.mjs.
 */
import type * as TS from "typescript";
import { createCompiler, type Compiled, type Compiler } from "./compile";

declare const self: DedicatedWorkerGlobalScope;

export type ToCompiler =
  /** Where the compiler itself is, and the type declarations it reads. */
  | { type: "init"; compiler: string; declarations: string }
  | { type: "compile"; id: number; code: string; tests: string | null; file: string };

export type FromCompiler =
  | { type: "ready"; version: string }
  | { type: "init-error"; message: string }
  | { type: "compiled"; id: number; compiled: Compiled };

let compiler: Compiler | null = null;

const post = (message: FromCompiler) => self.postMessage(message);

async function init({ compiler: at, declarations }: Extract<ToCompiler, { type: "init" }>) {
  try {
    const [{ default: ts }, libs] = await Promise.all([
      import(at) as Promise<{ default: typeof TS }>,
      fetch(declarations).then((response) => {
        if (!response.ok) throw new Error(`The type declarations did not load (${response.status})`);
        return response.json() as Promise<Record<string, string>>;
      }),
    ]);
    compiler = createCompiler(ts, (name) => libs[name]);
    // Read the declarations now, while the learner reads, so the first run does not wait for them.
    compiler.compile("export {};\n", null);
    post({ type: "ready", version: ts.version });
  } catch (error) {
    post({ type: "init-error", message: error instanceof Error ? error.message : String(error) });
  }
}

self.onmessage = ({ data }: MessageEvent<ToCompiler>) => {
  if (data.type === "init") void init(data);
  else if (compiler)
    post({ type: "compiled", id: data.id, compiled: compiler.compile(data.code, data.tests, data.file) });
};
