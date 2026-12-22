/** What the editor needs of a language's runner, and which language a file is in. */
import type { OutputChunk, RunReport } from "./python/protocol";

export type RunnerState = "idle" | "loading" | "ready" | "running" | "failed";

export type RunnerEvents = {
  onState?: (state: RunnerState) => void;
  onOutput?: (chunks: OutputChunk[]) => void;
};

/** Runs programs of one language in the browser, off the page's own thread. */
export interface CodeRunner {
  /** The language's version, once it has loaded. */
  readonly version: string | null;
  load(): Promise<void>;
  run(code: string, tests: string | null, options?: { timeoutMs?: number; file?: string }): Promise<RunReport>;
  stop(): void;
  dispose(): void;
}

export type Language = "python" | "typescript";

/** The language's name, as the editor and the output say it. */
export const LANGUAGE_NAME: Record<Language, string> = { python: "Python", typescript: "TypeScript" };

/** A file's language, from its name: TypeScript for a .ts file, and otherwise Python. */
export const languageOf = (fileName: string): Language => (fileName.endsWith(".ts") ? "typescript" : "python");
