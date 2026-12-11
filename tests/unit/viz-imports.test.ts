import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { IMPORT_STEPS, PACKAGE_FILES, REPORT_RUNS, RUN_REPORT, importsAfter } from "@/lib/viz/imports";
import { hasPython } from "./support/python";

/**
 * The import visual against real Python: the package written to a folder of
 * its own, main.py run with each count of its import lines, and report.py
 * run as a program both ways.
 */

/** The environment the runs get: PATH alone, so nothing set for this test run reaches Python. */
const onlyPath = () => ({ PATH: process.env.PATH }) as Record<string, string | undefined> as NodeJS.ProcessEnv;

/** Runs a command in a fresh folder holding the package and main.py, then removes the folder. */
function inPackage(main: string, command: string[]) {
  const home = mkdtempSync(join(tmpdir(), "bedrock-imports-"));
  try {
    for (const f of PACKAGE_FILES) {
      mkdirSync(join(home, dirname(f.path)), { recursive: true });
      writeFileSync(join(home, f.path), f.lines.join("\n") + "\n");
    }
    writeFileSync(join(home, "main.py"), main);
    const r = spawnSync("python3", ["-B", ...command], { cwd: home, encoding: "utf8", env: onlyPath() });
    return { stdout: r.stdout, stderr: r.stderr };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

/** Prints what the visual shows after the import lines: the package's modules in sys.modules, and main's names. */
const REPORT = `
import sys, types
print("MODULES", ", ".join(sorted(m for m in sys.modules if m == "shop" or m.startswith("shop."))))
for name in ["shop", "line", "p"]:
    if name in globals():
        v = globals()[name]
        if isinstance(v, types.ModuleType):
            print("NAME", name, "module " + v.__name__)
        else:
            print("NAME", name, "function " + v.__name__ + ", from " + v.__module__)
`;

describe.skipIf(!hasPython && !process.env.CI)("the import visual against Python", () => {
  it("runs, loads and names what Python does after every line of main.py", () => {
    for (let done = 0; done <= IMPORT_STEPS.length; done++) {
      const { stdout, stderr } = inPackage([...IMPORT_STEPS.slice(0, done), REPORT].join("\n"), ["main.py"]);
      const lines = stdout.trimEnd().split("\n");
      const state = importsAfter(done);
      expect(stderr, `after ${done}`).toBe("");
      expect(
        lines.filter((l) => l.startsWith("run ")),
        `printed after ${done}`,
      ).toEqual(state.printed);
      expect(
        lines.find((l) => l.startsWith("MODULES")),
        `modules after ${done}`,
      ).toBe(`MODULES ${state.modules.join(", ")}`.trimEnd());
      expect(
        lines.filter((l) => l.startsWith("NAME ")),
        `names after ${done}`,
      ).toEqual(state.names.map((b) => `NAME ${b.name} ${b.names}`));
    }
  });

  it("prints what Python prints when report.py runs as a program, both ways", () => {
    for (const run of RUN_REPORT) {
      const { stdout, stderr } = inPackage("", run.split(" ").slice(1));
      const lastError = stderr.trimEnd().split("\n").filter(Boolean).at(-1);
      const shown = [stdout.trimEnd(), lastError].filter(Boolean).join("\n");
      expect(shown, run).toBe(REPORT_RUNS[run].printed);
    }
  });
});
