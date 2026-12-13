import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { callerLines, TALLY_CALLERS, TALLY_KINDS, tallyLines, tallyRun } from "@/lib/viz/abstraction";
import {
  BATCH_CALLS,
  BATCH_PRINTER,
  BATCH_RESULTS,
  COMPLEXITY,
  DEPTH,
  SHAPES,
  shapeLines,
} from "@/lib/viz/readability";
import { CHECKING, scheduleLines, scheduleRun, SETTINGS } from "@/lib/viz/contracts";
import { FORMS, ruleLine, SCHEDULES, strategyLines, strategyPrinted } from "@/lib/viz/patterns";
import { CALLERS, CHANGES, callerResults, changedLibrary, ORIGINAL } from "@/lib/viz/apis";
import { CHANGE, COMMENTS, MISSED, PASSES } from "@/lib/viz/review";
import { BODIES, doctestReport, EXAMPLES, GOT, slugLines } from "@/lib/viz/docs";
import { CHECK_PRINTER, checkResults, matching, STEP_TITLES, stepLines, TAKEN } from "@/lib/viz/refactoring";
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

describe.runIf(hasPython)("the function shapes visual", () => {
  it("counts each function's decisions and depth as Python's ast does, and gives the same results in every shape", () => {
    for (const shape of SHAPES) {
      const source = text(shapeLines(shape));
      const program = text([
        "import ast",
        "",
        `SOURCE = ${JSON.stringify(source)}`,
        `CALLS = ${JSON.stringify(BATCH_CALLS)}`,
        "exec(SOURCE)",
        "for node in ast.parse(SOURCE).body:",
        "    count = 1",
        "    for inner in ast.walk(node):",
        "        if isinstance(inner, (ast.If, ast.For, ast.While, ast.IfExp, ast.ExceptHandler)):",
        "            count += 1",
        "        elif isinstance(inner, ast.BoolOp):",
        "            count += len(inner.values) - 1",
        "    print(node.name, count)",
        "lines = [line for line in SOURCE.splitlines() if line.strip()]",
        "print(max((len(line) - len(line.lstrip())) // 4 for line in lines))",
        ...BATCH_PRINTER,
      ]);
      const run = runFiles({ "main.py": program }, "main.py");
      expect(run.stdout.trimEnd().split("\n"), `${shape}\n${run.stderr}`).toEqual([
        ...COMPLEXITY[shape].map(({ name, complexity }) => `${name} ${complexity}`),
        String(DEPTH[shape]),
        ...BATCH_RESULTS,
      ]);
    }
  });
});

describe.runIf(hasPython)("the fail-fast visual", () => {
  it("prints, and stops where, real Python does, for every settings file with and without checks", () => {
    for (const settings of SETTINGS) {
      for (const checking of CHECKING) {
        const run = runFiles({ "main.py": text(scheduleLines(settings, checking)) }, "main.py");
        const expected = scheduleRun(settings, checking);
        expect(shown(run), `${settings} / ${checking}\n${run.stderr}`).toEqual(expected.printed);
        const frames = [...run.stderr.matchAll(/File "main\.py", (line \d+, in \S+)/g)].map((m) => m[1]);
        expect(frames, `${settings} / ${checking}\n${run.stderr}`).toEqual(expected.frames);
      }
    }
  });
});

describe.runIf(hasPython)("the strategy visual", () => {
  it("prints what real Python prints for every schedule, the same in both forms, and marks the line that works out the rate", () => {
    for (const schedule of SCHEDULES) {
      for (const form of FORMS) {
        const lines = strategyLines(schedule, form);
        const run = runFiles({ "main.py": text(lines) }, "main.py");
        expect(shown(run), `${schedule} / ${form}\n${run.stderr}`).toEqual([strategyPrinted(schedule)]);
        const marked = lines[ruleLine(schedule, form)];
        expect(marked, `${schedule} / ${form}`).toMatch(/^\s+(lr = |return )/);
      }
    }
  });
});

describe.runIf(hasPython)("the refactoring visual", () => {
  it("prints what real Python prints after every step, keeping all five checks with care and losing one to the slip", () => {
    for (const taken of TAKEN) {
      STEP_TITLES.forEach((_, step) => {
        const run = runFiles({ "main.py": text([...stepLines(step, taken), ...CHECK_PRINTER]) }, "main.py");
        expect(shown(run), `${taken} / step ${step}\n${run.stderr}`).toEqual(checkResults(step, taken));
        expect(matching(step, taken), `${taken} / step ${step}`).toBe(taken === TAKEN[1] && step >= 2 ? 4 : 5);
      });
    }
  });
});

describe.runIf(hasPython)("the versioning visual", () => {
  it("shows what each caller prints, or the error it stops with, before and after every change, as real Python does", () => {
    const run = (library: string[], caller: string) => {
      const result = shown(runFiles({ "main.py": text([...library, "", "", caller]) }, "main.py"));
      expect(result.length, caller).toBe(1);
      return result[0];
    };
    expect(CALLERS.map((caller) => run(ORIGINAL, caller))).toEqual(callerResults(null));
    for (const change of CHANGES) {
      const results = CALLERS.map((caller) => run(changedLibrary(change).lines, caller));
      expect(results, change).toEqual(callerResults(change));
    }
  });
});

describe.runIf(hasPython)("the code review visual", () => {
  it("runs the change on the cases its test missed as real Python does, and comments only on lines of the change", () => {
    const fn = CHANGE.slice(0, CHANGE.indexOf(""));
    for (const { call, prints } of MISSED) {
      const run = runFiles({ "main.py": text([...fn, "", "", `print(${call})`]) }, "main.py");
      expect(shown(run), `${call}\n${run.stderr}`).toEqual([prints]);
    }
    const tests = runFiles(
      { "main.py": text([...CHANGE, "", "", "test_top_k_accuracy()", 'print("passed")']) },
      "main.py",
    );
    expect(shown(tests)).toEqual(["passed"]);
    for (const pass of PASSES)
      for (const c of COMMENTS[pass]) expect(CHANGE[c.line - 1], `${pass} line ${c.line}`).not.toBe("");
  });
});

describe.runIf(hasPython)("the doctest visual", () => {
  it("prints for every body exactly what python -m doctest prints, and gives each call's result as Python does", () => {
    for (const body of BODIES) {
      const run = runFiles({ "slug.py": text(slugLines(body)) }, "slug.py", ["-m", "doctest"]);
      expect(run.stdout, `${body}\n${run.stderr}`).toBe(doctestReport(body));
      expect(run.status, body).toBe(doctestReport(body) === "" ? 0 : 1);
      const calls = runFiles(
        { "main.py": text([...slugLines(body), "", "", ...EXAMPLES.map((e) => `print(repr(${e.call}))`)]) },
        "main.py",
      );
      expect(shown(calls), body).toEqual(GOT[body]);
    }
    // Each example's line is where the docstring has it.
    const lines = slugLines(BODIES[0]);
    for (const example of EXAMPLES) expect(lines[example.line - 1].trim()).toBe(`>>> ${example.call}`);
  });
});
