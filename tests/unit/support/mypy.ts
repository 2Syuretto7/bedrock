import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Runs mypy, the type checker the lessons on type hints teach, on programs
 * as a learner would run it on a file of their own: `mypy file.py`, with no
 * options beyond mypy's defaults. The check behind every question on what a
 * type checker reports, and behind the visual that shows it. CI installs the
 * version the lessons were written against (.github/workflows/ci.yml).
 */

/** The version the lessons' reports were written against. */
export const MYPY_VERSION = "2.4.1";

export const hasMypy = spawnSync("python3", ["-m", "mypy", "--version"]).status === 0;

/** One line of mypy's report on a program: an error, or a note such as a revealed type. */
export type MypyLine = { line: number; severity: "error" | "note"; message: string; code: string | null };

const REPORT = /^(q\d+)\.py:(\d+): (error|note): (.*?)(?:\s+\[([a-z-]+)\])?$/;

/**
 * Checks many programs in one run of mypy, each as a module of its own, and
 * returns each one's report in order. A program that imports nothing of the
 * others is checked as if alone.
 */
export function runMypy(programs: string[]): Promise<MypyLine[][]> {
  if (programs.length === 0) return Promise.resolve([]);
  const folder = mkdtempSync(join(tmpdir(), "bedrock-mypy-"));
  const files = programs.map((code, index) => {
    const file = join(folder, `q${index}.py`);
    writeFileSync(file, code);
    return `q${index}.py`;
  });
  return new Promise((resolve, reject) => {
    const child = spawn(
      "python3",
      [
        "-m",
        "mypy",
        "--no-error-summary",
        "--no-pretty",
        "--no-color-output",
        "--cache-dir",
        join(folder, ".cache"),
        ...files,
      ],
      { cwd: folder, env: { ...process.env, MYPY_FORCE_COLOR: "0" } },
    );
    let out = "";
    let err = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (out += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (err += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      rmSync(folder, { recursive: true, force: true });
      // 0: no errors, 1: errors found; anything else means mypy itself failed.
      if (code !== 0 && code !== 1) return reject(new Error(err || out || `mypy stopped (${code})`));
      const reports: MypyLine[][] = programs.map(() => []);
      for (const text of out.split("\n")) {
        const m = REPORT.exec(text.trim());
        if (!m) continue;
        reports[Number(m[1].slice(1))].push({
          line: Number(m[2]),
          severity: m[3] as "error" | "note",
          message: m[4],
          code: m[5] ?? null,
        });
      }
      resolve(reports);
    });
  });
}

/** A revealed type as a lesson writes it: `builtins.list[builtins.int]` as `list[int]`. */
export function revealed(message: string): string | null {
  const m = /^Revealed type is "(.*)"$/.exec(message);
  return m ? m[1].replace(/\bbuiltins\./g, "").replace(/\?$/, "") : null;
}
