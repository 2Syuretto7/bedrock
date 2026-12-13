import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { callerLines, TALLY_CALLERS, TALLY_KINDS, tallyLines, tallyRun } from "@/lib/viz/abstraction";
import { hasPython } from "./support/python";

/**
 * The visuals of Software design and code review against real Python:
 * whatever a visual says a program prints, real Python prints too. Each
 * program runs in a folder of its own, with its own modules beside it.
 */

/** Writes the files into a fresh folder, runs `main` with python3 and any options, and gives what it printed. */
function runFiles(files: Record<string, string>, main: string, options: string[] = []) {
  const folder = mkdtempSync(join(tmpdir(), "design-"));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    const result = spawnSync("python3", [...options, main], { cwd: folder, encoding: "utf8", timeout: 60_000 });
    const local = (t: string) => t.replaceAll(`${folder}/`, "");
    return { stdout: local(result.stdout), stderr: local(result.stderr), status: result.status };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const text = (lines: string[]) => lines.join("\n") + "\n";

/** What a program printed, then the last line of its traceback when it stopped with one. */
const shown = ({ stdout, stderr }: { stdout: string; stderr: string }) => {
  const printed = stdout.trimEnd() === "" ? [] : stdout.trimEnd().split("\n");
  const last = stderr.trimEnd().split("\n").at(-1) ?? "";
  return stderr.includes("Traceback") ? [...printed, last] : printed;
};

describe.runIf(hasPython)("the tally visual", () => {
  it("prints what real Python prints for every implementation and every caller", () => {
    for (const kind of TALLY_KINDS) {
      for (const caller of TALLY_CALLERS) {
        const run = runFiles({ "main.py": text([...tallyLines(kind), "", "", ...callerLines(caller)]) }, "main.py");
        expect(shown(run), `${kind} / ${caller}\n${run.stderr}`).toEqual(tallyRun(kind, caller).printed);
      }
    }
  });
});
