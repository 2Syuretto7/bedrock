import typescriptPackage from "typescript/package.json";
import type { FromCompiler, ToCompiler } from "./compile-worker";
import type { FromRun } from "./run-worker";
import { asTsc, type Compiled } from "./compile";
import type { Program } from "./harness";
import type { RunReport } from "../python/protocol";
import type { CodeRunner, RunnerEvents, RunnerState } from "../runner";

export const TYPESCRIPT_VERSION = typescriptPackage.version;
/** Built by scripts/prepare-typescript.mjs: the compiler, whose folder is named by its version, and the runner's own modules. */
const COMPILER_URL = `/typescript/v${TYPESCRIPT_VERSION}/typescript.mjs`;
const WORKERS = "/workers/typescript/";

/** What a run that made no report of its own says: it was stopped, or ended its worker. */
const without = (status: RunReport["status"], ms: number): RunReport => ({
  status,
  error: null,
  tests: null,
  plots: [],
  ms,
});

/**
 * Runs TypeScript in the browser: one worker keeps the compiler, which
 * checks every program as `tsc --strict` does, and each run gets a fresh
 * worker, so Stop ends it at once and nothing it did reaches the next. A
 * program with a type error is not run: its errors are the report.
 */
export class TypeScriptRunner implements CodeRunner {
  private compiler: Worker | null = null;
  private loading: Promise<void> | null = null;
  private compiling = new Map<number, (compiled: Compiled) => void>();
  private nextId = 1;
  /** Ends the run in progress, wherever it is, with this status. */
  private end: ((status: "stopped" | "timeout") => void) | null = null;
  version: string | null = null;

  constructor(private readonly events: RunnerEvents = {}) {}

  private setState(state: RunnerState) {
    this.events.onState?.(state);
  }

  /** Starts the compiler's worker and loads the compiler; safe to call more than once. */
  load(): Promise<void> {
    if (this.loading) return this.loading;
    this.setState("loading");
    const worker = new Worker(`${WORKERS}compile-worker.mjs`, { type: "module", name: "typescript" });
    this.compiler = worker;
    this.loading = new Promise<void>((resolve, reject) => {
      const fail = (message: string) => {
        worker.terminate();
        this.compiler = null;
        this.loading = null;
        this.setState("failed");
        reject(new Error(message));
      };
      worker.onmessage = ({ data }: MessageEvent<FromCompiler>) => {
        if (data.type === "ready") {
          this.version = data.version;
          this.setState("ready");
          resolve();
        } else if (data.type === "init-error") fail(data.message);
        else {
          this.compiling.get(data.id)?.(data.compiled);
          this.compiling.delete(data.id);
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        fail(event.message || "The TypeScript compiler failed to start");
      };
    });
    worker.postMessage({
      type: "init",
      compiler: COMPILER_URL,
      declarations: `${WORKERS}declarations.json`,
    } satisfies ToCompiler);
    return this.loading;
  }

  private compile(code: string, tests: string | null, file: string): Promise<Compiled> {
    const id = this.nextId++;
    return new Promise((resolve) => {
      this.compiling.set(id, resolve);
      this.compiler!.postMessage({ type: "compile", id, code, tests, file } satisfies ToCompiler);
    });
  }

  /** Checks and compiles the code, then runs it, and its tests if given. Resolves with the run report. */
  async run(
    code: string,
    tests: string | null = null,
    { timeoutMs = 30_000, file = "main.ts" }: { timeoutMs?: number; file?: string } = {},
  ): Promise<RunReport> {
    this.stop();
    const requested = performance.now();
    const took = () => performance.now() - requested;
    let ended = false;
    let finish: (report: RunReport) => void = () => {};
    const halted = new Promise<RunReport>((resolve) => (finish = resolve));
    const end = (this.end = (status) => {
      ended = true;
      finish(without(status, took()));
    });

    const work = async (): Promise<RunReport | null> => {
      await this.load();
      if (ended) return null;
      this.setState("running");
      const started = performance.now();
      const compiled = await this.compile(code, tests, file);
      if (ended) return null;
      if (!compiled.ok) {
        const [first] = compiled.diagnostics;
        const error = {
          type: first.code,
          message: first.message,
          line: first.line,
          traceback: asTsc(file, compiled.diagnostics),
        };
        return { ...without("error", performance.now() - started), error };
      }
      const program: Program = {
        js: compiled.js,
        lines: compiled.lines,
        testErrors: compiled.testErrors,
        file,
        own: code.replace(/\n$/, "").split("\n").length,
        hasTests: tests !== null,
      };
      return this.execute(program, halted);
    };
    const timer = setTimeout(() => this.end === end && end("timeout"), timeoutMs);
    try {
      return (await Promise.race([work(), halted])) ?? (await halted);
    } finally {
      clearTimeout(timer);
      if (this.end === end) {
        this.end = null;
        if (this.compiler) this.setState("ready");
      }
    }
  }

  /** One program in a worker of its own, which ends with the run. */
  private execute(program: Program, halted: Promise<unknown>): Promise<RunReport> {
    const worker = new Worker(`${WORKERS}run-worker.mjs`, { type: "module", name: "typescript-run" });
    const started = performance.now();
    void halted.then(() => worker.terminate());
    return new Promise((resolve) => {
      worker.onmessage = ({ data }: MessageEvent<FromRun>) => {
        if (data.type === "output") this.events.onOutput?.(data.chunks);
        else {
          worker.terminate();
          resolve(data.report);
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        worker.terminate();
        resolve(without("crashed", performance.now() - started));
      };
      worker.postMessage(program);
    });
  }

  /** Stops the current run, or one waiting for the compiler to load. */
  stop() {
    this.end?.("stopped");
  }

  dispose() {
    this.stop();
    this.compiler?.terminate();
    this.compiler = null;
    this.loading = null;
  }
}
