"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PythonRunner } from "@/runners/python/client";
import type { OutputChunk, RunReport } from "@/runners/python/protocol";
import {
  LANGUAGE_NAME,
  languageOf,
  RUNTIME,
  type CodeRunner,
  type Language,
  type RunnerState,
  type Runtime,
} from "@/runners/runner";
import { TypeScriptRunner } from "@/runners/typescript/client";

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

const STATUS_NOTES: Record<Exclude<RunReport["status"], "crashed">, { text: string; tone: Tone }> = {
  ok: { text: "Finished", tone: "ok" },
  error: { text: "Stopped with an error", tone: "error" },
  interrupted: { text: "Stopped", tone: "muted" },
  stopped: { text: "Stopped", tone: "muted" },
  timeout: { text: "Stopped: the run took longer than its time limit", tone: "error" },
};

export function formatDuration(ms: number) {
  if (ms < 1) return "under 1 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
}

function noteFor(report: RunReport, language: Language) {
  if (report.status === "crashed")
    return { text: `${LANGUAGE_NAME[language]} stopped responding and has been restarted`, tone: "error" } as const;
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

const makeRunner = (runtime: Runtime, ...events: ConstructorParameters<typeof PythonRunner>): CodeRunner =>
  runtime === "typescript" ? new TypeScriptRunner(...events) : new PythonRunner(...events);

/** Each runtime's own copy of something, starting the same. */
const perRuntime = <T>(value: T): Record<Runtime, T> => ({ python: value, typescript: value });

/**
 * Owns the runners for one workbench, one for each runtime its files need:
 * loads the one for `fileName`, the file in the editor, while the learner
 * reads, streams output into console lines, and keeps the last report. A
 * lesson all in Python never loads the TypeScript compiler, nor one all in
 * TypeScript the Python runtime; SQL runs in the SQLite that Python carries,
 * so the two share one. `enabled: false` makes none, for a page with no code
 * to run.
 */
export function useRunner({ enabled = true, fileName }: { enabled?: boolean; fileName: string }) {
  const language = languageOf(fileName);
  const runtime = RUNTIME[language];
  const [states, setStates] = useState(() => perRuntime<RunnerState>("idle"));
  const [versions, setVersions] = useState(() => perRuntime<string | null>(null));
  const [output, setOutput] = useState<ConsoleState>({ lines: [], trimmed: 0 });
  const [last, setLast] = useState<RunRecord | null>(null);
  const [loadErrors, setLoadErrors] = useState(() => perRuntime<string | null>(null));
  /** True from pressing Run until the run ends, including while its language loads. */
  const [busy, setBusy] = useState(false);
  const runners = useRef<Partial<Record<Runtime, CodeRunner>>>({});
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

  const setLoadError = useCallback(
    (of: Runtime, message: string | null) => setLoadErrors((errors) => ({ ...errors, [of]: message })),
    [],
  );

  /** The runner for a runtime, made the first time a file asks for one. */
  const runnerFor = useCallback(
    (of: Runtime): CodeRunner => {
      const made = runners.current[of];
      if (made) return made;
      const instance = makeRunner(of, {
        onState: (next) => {
          setStates((all) => ({ ...all, [of]: next }));
          if (next === "ready") setVersions((all) => ({ ...all, [of]: instance.version }));
        },
        onOutput: (chunks: OutputChunk[]) => {
          const at = Date.now();
          append(...chunks.map((chunk) => ({ kind: chunk.stream, id: lineId++, at, text: chunk.text })));
        },
      });
      runners.current[of] = instance;
      return instance;
    },
    [append],
  );

  // Preload the file's runtime while the learner reads, without competing with first paint.
  useEffect(() => {
    if (!enabled) return;
    const preload = () =>
      runnerFor(runtime)
        .load()
        .catch((error: Error) => setLoadError(runtime, error.message));
    const idle =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback(preload, { timeout: 2000 })
        : window.setTimeout(preload, 200);
    return () => {
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [enabled, runtime, runnerFor, setLoadError]);

  useEffect(() => {
    const made = runners;
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      for (const runner of Object.values(made.current)) runner.dispose();
      made.current = {};
    };
  }, []);

  const execute = useCallback(
    async (mode: RunMode, code: string, tests: string | null, file: string) => {
      if (!enabled) return null;
      const used = languageOf(file);
      const instance = runnerFor(RUNTIME[used]);
      const number = ++runCount.current;
      setLoadError(RUNTIME[used], null);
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
        // Show the traceback in the console too, as the language would.
        if (report.error) {
          append(
            ...report.error.traceback
              .trimEnd()
              .split("\n")
              .map((text) => ({ kind: "stderr" as const, id: lineId++, at, text })),
          );
        }
        const note = noteFor(report, used);
        append({ kind: "note", id: lineId++, at, text: note.text, tone: note.tone });
        const record = { number, mode, report, at: Date.now() };
        setLast(record);
        return record;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setLoadError(RUNTIME[used], message);
        append({
          kind: "note",
          id: lineId++,
          at: Date.now(),
          text: `${LANGUAGE_NAME[used]} could not start: ${message}`,
          tone: "error",
        });
        return null;
      } finally {
        if (number === runCount.current) setBusy(false);
      }
    },
    [append, enabled, runnerFor, setLoadError],
  );

  const stop = useCallback(() => {
    for (const runner of Object.values(runners.current)) runner.stop();
  }, []);
  const clear = useCallback(() => {
    buffer.current = [];
    dropped.current = 0;
    setOutput({ lines: [], trimmed: 0 });
  }, []);
  const retry = useCallback(() => {
    setLoadError(runtime, null);
    runnerFor(runtime)
      .load()
      .catch((error: Error) => setLoadError(runtime, error.message));
  }, [runtime, runnerFor, setLoadError]);

  return {
    /** The language of the file in the editor, and how its runner stands. */
    language,
    state: states[runtime],
    version: versions[runtime],
    loadError: loadErrors[runtime],
    busy,
    output,
    last,
    execute,
    stop,
    clear,
    retry,
  };
}
