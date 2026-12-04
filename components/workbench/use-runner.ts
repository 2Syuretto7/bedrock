"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PythonRunner, type RunnerState } from "@/runners/python/client";
import type { OutputChunk, RunReport } from "@/runners/python/protocol";

export type Tone = "ok" | "error" | "muted";

export type ConsoleLine =
  | { kind: "separator"; id: number; at: number; label: string }
  | { kind: "stdout" | "stderr"; id: number; at: number; text: string }
  | { kind: "note"; id: number; at: number; text: string; tone: Tone };

export type ConsoleState = {
  lines: ConsoleLine[];
  /** Lines dropped from the top to keep the console fast. */
  trimmed: number;
};

export type RunMode = "run" | "test";

export type RunRecord = {
  number: number;
  mode: RunMode;
  report: RunReport;
  at: number;
};

/** The console keeps the most recent lines only, so a print loop cannot freeze the page. */
export const MAX_CONSOLE_LINES = 2000;

let lineId = 0;

const STATUS_NOTES: Record<RunReport["status"], { text: string; tone: Tone }> = {
  ok: { text: "Finished", tone: "ok" },
  error: { text: "Stopped with an error", tone: "error" },
  interrupted: { text: "Stopped", tone: "muted" },
  stopped: { text: "Stopped", tone: "muted" },
  timeout: { text: "Stopped: the run took longer than its time limit", tone: "error" },
  crashed: { text: "Python stopped responding and has been restarted", tone: "error" },
};

export function formatDuration(ms: number) {
  if (ms < 1) return "under 1 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
}

function noteFor(report: RunReport) {
  const note = STATUS_NOTES[report.status];
  if (report.status !== "ok") return note;
  const tests = report.tests;
  if (tests && tests.length > 0) {
    const passed = tests.filter((test) => test.status === "passed").length;
    return {
      text: `${passed} of ${tests.length} tests passed in ${formatDuration(report.ms)}`,
      tone: passed === tests.length ? "ok" : "error",
    } as const;
  }
  return { text: `Finished in ${formatDuration(report.ms)}`, tone: "ok" } as const;
}

const subscribeNothing = () => () => {};

/** True when the page is cross-origin isolated, which makes Stop instant. */
export function useIsolated() {
  return useSyncExternalStore(
    subscribeNothing,
    () => typeof crossOriginIsolated !== "undefined" && crossOriginIsolated,
    () => null,
  );
}

/**
 * Owns a Python runner for one workbench: loads it while the learner
 * reads, streams output into console lines, and keeps the last report.
 * `enabled: false` makes none, for a page with no code to run.
 */
export function useRunner({ enabled = true }: { enabled?: boolean } = {}) {
  const [state, setState] = useState<RunnerState>("idle");
  const [python, setPython] = useState<string | null>(null);
  const [output, setOutput] = useState<ConsoleState>({ lines: [], trimmed: 0 });
  const [last, setLast] = useState<RunRecord | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  /** True from pressing Run until the run ends, including while Python loads. */
  const [busy, setBusy] = useState(false);
  const runner = useRef<PythonRunner | null>(null);
  const runCount = useRef(0);

  // Output arrives in bursts; collect it and render at most once a frame.
  const buffer = useRef<ConsoleLine[]>([]);
  const dropped = useRef(0);
  const frame = useRef<number | null>(null);

  const flush = useCallback(() => {
    frame.current = null;
    const pending = buffer.current;
    const droppedInBuffer = dropped.current;
    buffer.current = [];
    dropped.current = 0;
    if (pending.length === 0 && droppedInBuffer === 0) return;
    setOutput((current) => {
      const lines = current.lines.concat(pending);
      const excess = Math.max(0, lines.length - MAX_CONSOLE_LINES);
      return {
        lines: excess > 0 ? lines.slice(excess) : lines,
        trimmed: current.trimmed + droppedInBuffer + excess,
      };
    });
  }, []);

  const append = useCallback(
    (...lines: ConsoleLine[]) => {
      buffer.current.push(...lines);
      const excess = buffer.current.length - MAX_CONSOLE_LINES;
      if (excess > 0) {
        buffer.current.splice(0, excess);
        dropped.current += excess;
      }
      if (frame.current === null) frame.current = requestAnimationFrame(flush);
    },
    [flush],
  );

  useEffect(() => {
    if (!enabled) return;
    const instance = new PythonRunner({
      onState: (next) => {
        setState(next);
        if (next === "ready") setPython(instance.python);
      },
      onOutput: (chunks: OutputChunk[]) => {
        const at = Date.now();
        append(...chunks.map((chunk) => ({ kind: chunk.stream, id: lineId++, at, text: chunk.text })));
      },
    });
    runner.current = instance;
    const preload = () => instance.load().catch((error: Error) => setLoadError(error.message));
    // Preload while the learner reads, without competing with first paint.
    const idle =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback(preload, { timeout: 2000 })
        : window.setTimeout(preload, 200);
    return () => {
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle);
      else clearTimeout(idle);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      instance.dispose();
      runner.current = null;
    };
  }, [append, enabled]);

  const execute = useCallback(
    async (mode: RunMode, code: string, tests: string | null, file = "main.py") => {
      const instance = runner.current;
      if (!instance) return null;
      const number = ++runCount.current;
      setLoadError(null);
      setBusy(true);
      append({
        kind: "separator",
        id: lineId++,
        at: Date.now(),
        label: mode === "test" ? `Run ${number} with tests` : `Run ${number}`,
      });
      try {
        const report = await instance.run(code, mode === "test" ? tests : null, { file });
        const at = Date.now();
        // Show the traceback in the console too, as Python would.
        if (report.error) {
          append(
            ...report.error.traceback
              .trimEnd()
              .split("\n")
              .map((text) => ({ kind: "stderr" as const, id: lineId++, at, text })),
          );
        }
        const note = noteFor(report);
        append({ kind: "note", id: lineId++, at, text: note.text, tone: note.tone });
        const record = { number, mode, report, at: Date.now() };
        setLast(record);
        return record;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setLoadError(message);
        append({
          kind: "note",
          id: lineId++,
          at: Date.now(),
          text: `Python could not start: ${message}`,
          tone: "error",
        });
        return null;
      } finally {
        if (number === runCount.current) setBusy(false);
      }
    },
    [append],
  );

  const stop = useCallback(() => runner.current?.stop(), []);
  const clear = useCallback(() => {
    buffer.current = [];
    dropped.current = 0;
    setOutput({ lines: [], trimmed: 0 });
  }, []);
  const retry = useCallback(() => {
    setLoadError(null);
    runner.current?.load().catch((error: Error) => setLoadError(error.message));
  }, []);

  return { state, busy, python, output, last, loadError, execute, stop, clear, retry };
}
