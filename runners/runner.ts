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

export type Language = "python" | "typescript" | "sql";

/** The language's name, as the editor and the output say it. */
export const LANGUAGE_NAME: Record<Language, string> = { python: "Python", typescript: "TypeScript", sql: "SQL" };

/** A file's language, from its name: TypeScript for a .ts file, SQL for a .sql file, and otherwise Python. */
export const languageOf = (fileName: string): Language =>
  fileName.endsWith(".ts") ? "typescript" : fileName.endsWith(".sql") ? "sql" : "python";

/** What runs a language: its own runtime, or, for SQL, the SQLite that Python carries. */
export type Runtime = "python" | "typescript";
export const RUNTIME: Record<Language, Runtime> = { python: "python", typescript: "typescript", sql: "python" };

/** The language a question's tests are written in: its own, or, for SQL, Python, which asks the database. */
export const testLanguageOf = (fileName: string): Language => RUNTIME[languageOf(fileName)];
