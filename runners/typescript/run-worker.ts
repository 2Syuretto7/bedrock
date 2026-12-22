/// <reference lib="webworker" />
/**
 * Runs one compiled TypeScript program, with its tests, in a worker made
 * for that run alone: nothing it leaves behind, a timer or a changed
 * global, reaches the next, and Stop ends it at once by ending the worker.
 */
import type { OutputChunk, RunReport } from "../python/protocol";
import { runProgram, type Program } from "./harness";

declare const self: DedicatedWorkerGlobalScope;

export type FromRun = { type: "output"; chunks: OutputChunk[] } | { type: "result"; report: RunReport };

const post = self.postMessage.bind(self) as (message: FromRun) => void;

/** Output is sent in small batches, so a loop that prints streams without one message a line. */
const FLUSH_EVERY_MS = 32;

self.onmessage = async ({ data }: MessageEvent<Program>) => {
  const clock = performance.now.bind(performance);
  const started = clock();
  let last = started;
  let outbox: OutputChunk[] = [];
  const flush = () => {
    if (outbox.length > 0) post({ type: "output", chunks: outbox });
    outbox = [];
    last = clock();
  };
  const report = await runProgram(data, (stream, text) => {
    outbox.push({ stream, text });
    if (clock() - last >= FLUSH_EVERY_MS) flush();
  });
  flush();
  post({ type: "result", report: { ...report, ms: clock() - started } });
};
