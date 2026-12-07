/// <reference lib="webworker" />
/**
 * Runs Python with Pyodide off the main thread, so a long or stuck run
 * never freezes the page. The Pyodide runtime is served from
 * /pyodide/v<version>/ on Bedrock's own origin.
 *
 * This file is compiled on its own into public/workers/python-worker.mjs
 * (see scripts/prepare-python.mjs), so it may import types only. The
 * harness arrives in the init message.
 */
import type { FromWorker, OutputChunk, RunReport, ToWorker } from "./protocol";

type Pyodide = {
  version: string;
  runPython: (code: string) => unknown;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: { get: (name: string) => unknown };
  setStdout: (options: { batched: (text: string) => void }) => void;
  setStderr: (options: { batched: (text: string) => void }) => void;
  setStdin: (options: { error: true }) => void;
  setInterruptBuffer: (buffer: Int32Array) => void;
  loadPackagesFromImports: (code: string) => Promise<void>;
};

declare const self: DedicatedWorkerGlobalScope;

let pyodide: Pyodide | null = null;
let currentRun = 0;

function post(message: FromWorker) {
  self.postMessage(message);
}

/**
 * Python runs synchronously here, so timers cannot fire mid-run. Output is
 * sent in small batches whenever enough time has passed since the last one,
 * which keeps it streaming without one message per line.
 */
const FLUSH_EVERY_MS = 32;
let outbox: OutputChunk[] = [];
let lastFlush = 0;

function flushOutput() {
  if (outbox.length === 0) return;
  post({ type: "output", id: currentRun, chunks: outbox });
  outbox = [];
  lastFlush = performance.now();
}

function write(stream: OutputChunk["stream"], text: string) {
  outbox.push({ stream, text });
  if (performance.now() - lastFlush >= FLUSH_EVERY_MS) flushOutput();
}

async function init(message: Extract<ToWorker, { type: "init" }>) {
  try {
    const pyodideModule = (await import(`${message.indexURL}pyodide.mjs`)) as {
      loadPyodide: (options: object) => Promise<Pyodide>;
    };

    pyodide = await pyodideModule.loadPyodide({
      indexURL: message.indexURL,
      packageBaseUrl: message.packageBaseUrl,
    });
    pyodide.setStdout({ batched: (text) => write("stdout", text) });
    pyodide.setStderr({ batched: (text) => write("stderr", text) });
    // input() has no keyboard here; fail clearly instead of hanging.
    pyodide.setStdin({ error: true });
    if (message.interruptBuffer) {
      pyodide.setInterruptBuffer(new Int32Array(message.interruptBuffer));
    }
    pyodide.runPython(message.harness);
    const python = String(pyodide.runPython("import sys; sys.version.split()[0]"));
    post({ type: "ready", version: pyodide.version, python });
  } catch (error) {
    post({ type: "init-error", message: error instanceof Error ? error.message : String(error) });
  }
}

async function run(message: Extract<ToWorker, { type: "run" }>) {
  currentRun = message.id;
  outbox = [];
  lastFlush = performance.now();
  const started = lastFlush;
  const finish = (report: Omit<RunReport, "ms">) => {
    flushOutput();
    post({ type: "result", id: message.id, report: { ...report, ms: performance.now() - started } });
  };

  if (!pyodide) {
    finish({ status: "crashed", error: null, tests: null, plots: [] });
    return;
  }
  try {
    // Fetch any packages the code imports (NumPy, SymPy and so on) first,
    // and pytest for a test file, which the harness runs with it.
    const pytest = message.file.startsWith("test_") ? "\nimport pytest" : "";
    await pyodide.loadPackagesFromImports(`${message.code}\n${message.tests ?? ""}${pytest}`);
    const runner = pyodide.globals.get("bedrock_run") as (code: string, tests: string | null, file: string) => string;
    const report = JSON.parse(runner(message.code, message.tests, message.file)) as Omit<RunReport, "ms">;
    finish(report);
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error);
    const interrupted = text.includes("KeyboardInterrupt");
    finish({
      status: interrupted ? "interrupted" : "error",
      error: interrupted ? null : { type: "RunnerError", message: text, line: null, traceback: text },
      tests: null,
      plots: [],
    });
  }
}

self.onmessage = (event: MessageEvent<ToWorker>) => {
  const message = event.data;
  if (message.type === "init") void init(message);
  else if (message.type === "run") void run(message);
};
