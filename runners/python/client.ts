import pyodidePackage from "pyodide/package.json";
import { HARNESS_SOURCE } from "./harness";
import type { FromWorker, RunReport, ToWorker } from "./protocol";
import type { CodeRunner, RunnerEvents, RunnerState } from "../runner";

export const PYODIDE_VERSION = pyodidePackage.version;
/** The SQLite this Pyodide carries, which runs SQL; `tests/unit/sql-runner.test.ts` checks it. */
export const SQLITE_VERSION = "3.39.0";
const INDEX_URL = `/pyodide/v${PYODIDE_VERSION}/`;
const PACKAGE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
/** Compiled from worker.ts by scripts/prepare-python.mjs; Pyodide needs a module worker. */
const WORKER_URL = "/workers/python-worker.mjs";

/** How long Stop waits for Python to notice the interrupt before killing the worker. */
const INTERRUPT_GRACE_MS = 1000;

type Pending = {
  id: number;
  resolve: (report: RunReport) => void;
  started: number;
  timer?: ReturnType<typeof setTimeout>;
  graceTimer?: ReturnType<typeof setTimeout>;
};

/**
 * Runs Python in a Web Worker. With cross-origin isolation, Stop raises
 * KeyboardInterrupt inside the running code through shared memory, which
 * keeps the interpreter and its imports warm. Without it (or if Python does
 * not respond), Stop terminates the worker and the next run starts a fresh one.
 */
export class PythonRunner implements CodeRunner {
  private worker: Worker | null = null;
  private interrupt: Int32Array | null = null;
  private loading: Promise<void> | null = null;
  private pending: Pending | null = null;
  private nextId = 1;
  /** Bumped by every run and stop, so a run that waited for loading knows if it was superseded. */
  private ticket = 0;
  private cancelWaiting: (() => void) | null = null;
  private state: RunnerState = "idle";
  version: string | null = null;

  constructor(private readonly events: RunnerEvents = {}) {}

  get isolated() {
    return typeof crossOriginIsolated !== "undefined" && crossOriginIsolated;
  }

  private setState(state: RunnerState) {
    this.state = state;
    this.events.onState?.(state);
  }

  /** Starts the worker and loads Pyodide; safe to call more than once. */
  load(): Promise<void> {
    if (this.loading) return this.loading;
    this.setState("loading");
    const worker = new Worker(WORKER_URL, { type: "module", name: "python" });
    this.worker = worker;
    const buffer = this.isolated ? new SharedArrayBuffer(4) : null;
    this.interrupt = buffer ? new Int32Array(buffer) : null;

    this.loading = new Promise<void>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<FromWorker>) => {
        const message = event.data;
        switch (message.type) {
          case "ready":
            this.version = message.python;
            this.setState("ready");
            resolve();
            break;
          case "init-error":
            this.setState("failed");
            this.reset();
            reject(new Error(message.message));
            break;
          case "output":
            if (this.pending?.id === message.id) this.events.onOutput?.(message.chunks);
            break;
          case "result":
            this.settle(message.id, message.report);
            break;
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        const wasLoading = this.state === "loading";
        this.reset();
        if (wasLoading) {
          this.setState("failed");
          reject(new Error(event.message || "The Python worker failed to start"));
        } else {
          this.finishPending("crashed");
        }
      };
      const init: ToWorker = {
        type: "init",
        indexURL: INDEX_URL,
        packageBaseUrl: PACKAGE_BASE_URL,
        interruptBuffer: buffer,
        harness: HARNESS_SOURCE,
      };
      worker.postMessage(init);
    });
    return this.loading;
  }

  /** Runs code, then the tests if given. Resolves with the run report. */
  async run(
    code: string,
    tests: string | null = null,
    { timeoutMs = 30_000, file = "main.py" }: { timeoutMs?: number; file?: string } = {},
  ): Promise<RunReport> {
    if (this.pending || this.cancelWaiting) this.stop();
    const ticket = ++this.ticket;
    const requested = performance.now();
    const loaded = await Promise.race([
      this.load().then(() => true),
      new Promise<boolean>((resolve) => {
        this.cancelWaiting = () => resolve(false);
      }),
    ]).finally(() => {
      if (ticket === this.ticket) this.cancelWaiting = null;
    });
    if (!loaded || ticket !== this.ticket) {
      // Stopped, or replaced by a newer run, while Python was loading.
      return { status: "stopped", error: null, tests: null, plots: [], ms: performance.now() - requested };
    }

    const id = this.nextId++;
    if (this.interrupt) Atomics.store(this.interrupt, 0, 0);
    this.setState("running");

    return new Promise<RunReport>((resolve) => {
      this.pending = { id, resolve, started: performance.now() };
      this.pending.timer = setTimeout(() => this.halt("timeout"), timeoutMs);
      const message: ToWorker = { type: "run", id, code, tests, file };
      this.worker!.postMessage(message);
    });
  }

  /** Stops the current run, or a run waiting for Python to load. */
  stop() {
    this.ticket++;
    const cancel = this.cancelWaiting;
    this.cancelWaiting = null;
    cancel?.();
    this.halt("stopped");
  }

  private halt(status: "stopped" | "timeout") {
    const pending = this.pending;
    if (!pending) return;
    if (this.interrupt) {
      // SIGINT: Python raises KeyboardInterrupt at the next bytecode boundary.
      Atomics.store(this.interrupt, 0, 2);
      pending.graceTimer = setTimeout(() => {
        if (this.pending?.id === pending.id) {
          this.reset();
          this.finishPending(status);
        }
      }, INTERRUPT_GRACE_MS);
      // Report the reason the user will recognise, even though Python saw an interrupt.
      pending.resolve = (
        (resolve) => (report: RunReport) =>
          resolve(report.status === "interrupted" ? { ...report, status } : report)
      )(pending.resolve);
    } else {
      this.reset();
      this.finishPending(status);
    }
  }

  private settle(id: number, report: RunReport) {
    if (this.pending?.id !== id) return;
    const pending = this.pending;
    clearTimeout(pending.timer);
    clearTimeout(pending.graceTimer);
    this.pending = null;
    this.setState("ready");
    pending.resolve(report);
  }

  private finishPending(status: RunReport["status"]) {
    const pending = this.pending;
    if (!pending) return;
    clearTimeout(pending.timer);
    clearTimeout(pending.graceTimer);
    this.pending = null;
    this.setState(this.worker ? "ready" : "idle");
    pending.resolve({ status, error: null, tests: null, plots: [], ms: performance.now() - pending.started });
  }

  /** Kills the worker; the next run loads a fresh one. */
  private reset() {
    this.worker?.terminate();
    this.worker = null;
    this.loading = null;
    this.interrupt = null;
  }

  dispose() {
    this.finishPending("stopped");
    this.reset();
  }
}
