/** Messages between the page and the Python worker, and the run report. */

export type TestResult = {
  name: string;
  status: "passed" | "failed" | "error";
  message: string | null;
  expected: string | null;
  actual: string | null;
  ms: number;
  error?: PythonError;
};

/** The type of a run's error when a package it needs did not download: not the learner's code. */
export const DOWNLOAD_ERROR = "DownloadError";

export type PythonError = {
  type: string;
  message: string;
  /** Line in the learner's code, when the error points there. */
  line: number | null;
  traceback: string;
};

export type RunStatus = "ok" | "error" | "interrupted" | "timeout" | "stopped" | "crashed";

export type RunReport = {
  status: RunStatus;
  error: PythonError | null;
  tests: TestResult[] | null;
  /** Matplotlib figures left open at the end of the run, as base64 PNG. */
  plots: string[];
  /** Wall-clock time of the run in the worker, in milliseconds. */
  ms: number;
};

export type OutputChunk = { stream: "stdout" | "stderr"; text: string };

export type ToWorker =
  | {
      type: "init";
      indexURL: string;
      packageBaseUrl: string;
      interruptBuffer: SharedArrayBuffer | null;
      /** Python source that defines bedrock_run. */
      harness: string;
    }
  | { type: "run"; id: number; code: string; tests: string | null; file: string };

export type FromWorker =
  | { type: "ready"; version: string; python: string }
  | { type: "init-error"; message: string }
  | { type: "output"; id: number; chunks: OutputChunk[] }
  | { type: "result"; id: number; report: RunReport };
