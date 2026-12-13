import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { API_LINES, IMPORT_STYLES, PATCH_TARGETS, patchRun, patchTestLines, reportLines } from "@/lib/viz/doubles";
import { CODEC_LINES, SHRINK_STARTS, shrinkSteps, shrunk } from "@/lib/viz/shrink";
import { callText, coverReport, coverSource, SHIPPING, SHIPPING_TESTS } from "@/lib/viz/coverage";
import { pdbStdout, SESSIONS, typedCommands } from "@/lib/viz/pdb";
import { LOG_CALLS, logged, loggingSource, type Level } from "@/lib/viz/logging";
import { session, speedUp, summary, timings, type Order } from "@/lib/viz/bench";
import { callCounts, flameGraph, lineStacks, profileSource, samples, type ScoreStyle } from "@/lib/viz/profile";
import { hasPython } from "./support/python";

/**
 * The visuals of Testing, profiling and debugging against real Python:
 * whatever a visual says a program prints, real Python prints too. Each
 * program runs in a folder of its own, with its own modules beside it.
 */

/**
 * Writes the files into a fresh folder, runs `main` with python3, any
 * options before it and any arguments after it, and gives what it printed,
 * with the folder taken out of every path.
 */
function runFiles(
  files: Record<string, string>,
  main: string,
  input = "",
  options: string[] = [],
  args: string[] = [],
): { stdout: string; stderr: string } {
  const folder = mkdtempSync(join(tmpdir(), "tpd-"));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    const result = spawnSync("python3", [...options, main, ...args], {
      cwd: folder,
      input,
      encoding: "utf8",
      timeout: 60_000,
    });
    const local = (t: string) => t.replaceAll(`${folder}/`, "");
    return { stdout: local(result.stdout), stderr: local(result.stderr) };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const text = (lines: string[]) => lines.join("\n") + "\n";

describe.runIf(hasPython)("the patch visual", () => {
  it("prints what real Python prints for every import and every patch target", () => {
    for (const style of IMPORT_STYLES) {
      for (const target of PATCH_TARGETS) {
        const { stdout, stderr } = runFiles(
          {
            "api.py": text(API_LINES),
            "report.py": text(reportLines(style)),
            "test_report.py": text(patchTestLines(target)),
          },
          "test_report.py",
        );
        expect(stdout.trimEnd().split("\n"), `${style} / ${target}\n${stderr}`).toEqual(
          patchRun(style, target).printed,
        );
      }
    }
  });
});

describe.runIf(hasPython)("the shrink visual", () => {
  it("gets the property right on every text it tries, as real Python does", () => {
    const texts = new Set<string>();
    for (const start of SHRINK_STARTS) {
      texts.add(start);
      for (const step of shrinkSteps(start)) texts.add(step.tried);
    }
    const all = [...texts];
    const program = text([
      ...CODEC_LINES,
      "",
      "",
      "import json",
      "for t in json.loads(input()):",
      "    try:",
      '        print("holds" if holds(t) else "differs")',
      "    except Exception as error:",
      "        print(type(error).__name__)",
    ]);
    const { stdout, stderr } = runFiles({ "codec.py": program }, "codec.py", JSON.stringify(all) + "\n");
    const outcomes = stdout.trimEnd().split("\n");
    expect(outcomes.length, stderr).toBe(all.length);
    const told = new Map<string, string>();
    for (const start of SHRINK_STARTS) {
      told.set(start, "ValueError");
      for (const step of shrinkSteps(start)) told.set(step.tried, step.result);
    }
    all.forEach((t, k) => expect(outcomes[k], t).toBe(told.get(t)));
  });

  it("ends each shrink on ten of a", () => {
    for (const start of SHRINK_STARTS) expect(shrunk(start)).toBe("a".repeat(10));
  });
});

describe.runIf(hasPython)("the coverage visual", () => {
  it("reports what real coverage.py reports for every choice of tests, with and without --branch", () => {
    const choices = [0, 1, 2, 3, 4, 5, 6, 7].map((mask) => SHIPPING_TESTS.filter((_, k) => mask & (1 << k)));
    const program = text([
      "import coverage, importlib, io, json, os, sys",
      "sys.path.insert(0, os.getcwd())",
      "for calls in json.loads(input()):",
      "    for branch in (False, True):",
      '        cov = coverage.Coverage(data_file=None, branch=branch, include=[os.path.abspath("shipping.py")])',
      '        sys.modules.pop("shipping", None)',
      "        cov.start()",
      '        module = importlib.import_module("shipping")',
      "        for call in calls:",
      "            eval(call, vars(module))",
      "        cov.stop()",
      "        out = io.StringIO()",
      "        cov.report(file=out, show_missing=True)",
      '        print(json.dumps([l for l in out.getvalue().splitlines() if l.startswith("shipping")][0].split()))',
    ]);
    const { stdout, stderr } = runFiles(
      { "shipping.py": text(coverSource(SHIPPING)), "measure.py": program },
      "measure.py",
      JSON.stringify(choices.map((tests) => tests.map((t) => callText(t.call)))) + "\n",
    );
    const rows = stdout
      .trimEnd()
      .split("\n")
      .map((l) => JSON.parse(l) as string[]);
    expect(rows.length, stderr).toBe(choices.length * 2);
    choices.forEach((tests, k) => {
      const calls = tests.map((t) => t.call);
      for (const branch of [false, true]) {
        const cells = rows[2 * k + Number(branch)];
        const r = coverReport(SHIPPING, calls, branch);
        const at = branch ? 5 : 3;
        const told = branch ? [r.stmts, r.miss, r.branches, r.partial].map(String) : [r.stmts, r.miss].map(String);
        const label = `${tests.map((t) => t.name).join(", ") || "no tests"}${branch ? " --branch" : ""}`;
        expect(cells.slice(1, at), label).toEqual(told);
        expect(cells[at], label).toBe(`${r.cover}%`);
        expect(cells.slice(at + 1).join(" "), label).toBe(r.missing);
      }
    });
  });

  it("says what each test returns, as real Python does", () => {
    const program = text([
      ...coverSource(SHIPPING),
      "",
      "",
      ...SHIPPING_TESTS.map((t) => `print(${callText(t.call)})`),
    ]);
    const { stdout } = runFiles({ "shipping.py": program }, "shipping.py");
    expect(stdout.trimEnd().split("\n").map(Number)).toEqual(SHIPPING_TESTS.map((t) => t.returns));
  });
});

/**
 * Runs a program as a person at a terminal does, typing each line only once
 * Python's prompt or pdb's asks for one. Typed all at once into a pipe, the
 * lines meant for pdb can go to Python's own prompt instead: under python -i
 * on CPython 3.14.10, pdb.pm() found nothing to read and the commands went
 * to Python's prompt. Run as `python3 typist.py <options> <program>`, with
 * the lines on its standard input.
 */
const TYPIST = `import os, subprocess, sys, threading, time
lines = sys.stdin.read().splitlines()
child = subprocess.Popen([sys.executable, "-u", *sys.argv[1:]], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
out, err = bytearray(), bytearray()
def pump(stream, into):
    while chunk := os.read(stream.fileno(), 65536):
        into.extend(chunk)
readers = [threading.Thread(target=pump, args=(child.stdout, out)), threading.Thread(target=pump, args=(child.stderr, err))]
for reader in readers:
    reader.start()
prompts = lambda: out.count(b"(Pdb) ") + err.count(b">>> ")
seen = 0
for line in lines:
    deadline = time.monotonic() + 20
    while prompts() <= seen and child.poll() is None and time.monotonic() < deadline:
        time.sleep(0.01)
    seen = prompts()
    child.stdin.write(line.encode() + b"\\n")
    child.stdin.flush()
child.stdin.close()
child.wait(timeout=20)
for reader in readers:
    reader.join()
sys.stdout.write(out.decode())
sys.stderr.write(err.decode())
`;

describe.runIf(hasPython)("the pdb visual", () => {
  it("prints what real pdb prints for every command of both sessions", () => {
    for (const session of Object.values(SESSIONS)) {
      const options = session.typed ? ["-i"] : [];
      const { stdout, stderr } = runFiles(
        { [session.file]: text(session.source), "typist.py": TYPIST },
        "typist.py",
        typedCommands(session).join("\n") + "\n",
        [],
        [...options, session.file],
      );
      expect(stdout.startsWith(pdbStdout(session)), `${session.file}\n${stdout}\n${stderr}`).toBe(true);
      if (session.traceback.length > 0)
        expect(stderr.startsWith(text(session.traceback)), `${session.file}\n${stderr}`).toBe(true);
    }
  });
});

describe.runIf(hasPython)("the profiling visual", () => {
  const STYLES: ScoreStyle[] = ["loop", "sum"];

  it("runs the lines real Python runs, with the same stack at each", () => {
    const tracer = text([
      "import sys",
      "",
      "stacks = []",
      "",
      "",
      "def tracer(frame, event, arg):",
      '    if event == "line":',
      "        names = []",
      "        f = frame",
      '        while f is not None and f.f_code.co_filename == "ranker.py":',
      "            names.append(f.f_code.co_name)",
      "            f = f.f_back",
      '        stacks.append(";".join(reversed(names)))',
      "    return tracer",
      "",
      "",
      'source = open("ranker.py").read()',
      "sys.settrace(tracer)",
      'exec(compile(source, "ranker.py", "exec"), {"__name__": "__main__"})',
      "sys.settrace(None)",
      'print("\\n".join(stacks))',
    ]);
    for (const style of STYLES) {
      const { stdout, stderr } = runFiles(
        { "ranker.py": text(profileSource(style)), "trace_it.py": tracer },
        "trace_it.py",
      );
      expect(stdout.trimEnd().split("\n"), `${style}\n${stderr}`).toEqual(lineStacks(style).map((s) => s.join(";")));
    }
  });

  it("counts every call as real cProfile does", () => {
    const counter = text([
      "import cProfile",
      "import pstats",
      "",
      'source = open("ranker.py").read()',
      "profiler = cProfile.Profile()",
      "profiler.enable()",
      'exec(compile(source, "ranker.py", "exec"), {"__name__": "__main__"})',
      "profiler.disable()",
      "for (file, line, name), (cc, nc, tt, ct, callers) in pstats.Stats(profiler).stats.items():",
      '    if file == "ranker.py" and name != "<module>" or callers and file == "~" and name != "<built-in method builtins.exec>":',
      '        print(f"{name}\\t{nc}")',
    ]);
    for (const style of STYLES) {
      const { stdout, stderr } = runFiles({ "ranker.py": text(profileSource(style)), "count.py": counter }, "count.py");
      const real = stdout
        .trimEnd()
        .split("\n")
        .map((l) => l.split("\t"))
        .map(([name, calls]) => ({ name, calls: Number(calls) }));
      const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
      expect(real.sort(byName), `${style}\n${stderr}`).toEqual([...callCounts(style)].sort(byName));
    }
  });

  it("draws each frame as wide as the samples it is in, and its children within it", () => {
    for (const style of STYLES) {
      for (const every of [1, 4, 16]) {
        const seen = samples(style, every);
        const frames = flameGraph(seen);
        for (const f of frames) {
          const within = seen.filter((s) => f.path.every((name, i) => s[i] === name));
          expect(f.width).toBe(within.length);
          expect(f.self).toBe(within.filter((s) => s.length === f.path.length).length);
          const children = frames.filter((c) => c.depth === f.depth + 1 && c.path[f.depth] === f.name);
          expect(children.reduce((t, c) => t + c.width, 0) + f.self).toBe(f.width);
        }
      }
    }
  });
});

describe.runIf(hasPython)("the benchmarking visual", () => {
  it("works out every summary as Python's statistics module does", () => {
    const cases: { xs: number[]; label: string }[] = [];
    for (const order of ["back-to-back", "alternating"] as Order[])
      for (const repeats of [5, 20, 50])
        for (const drop of [0, 2])
          for (const v of ["A", "B"] as const)
            cases.push({ xs: timings(session(order, repeats), v, drop), label: `${order} ${repeats} ${drop} ${v}` });
    const program = text([
      "import json",
      "import statistics",
      "import sys",
      "",
      "for xs in json.load(sys.stdin):",
      "    print(json.dumps([min(xs), statistics.median(xs), statistics.mean(xs), statistics.stdev(xs)]))",
    ]);
    const { stdout, stderr } = runFiles({ "stats.py": program }, "stats.py", JSON.stringify(cases.map((c) => c.xs)));
    const rows = stdout
      .trimEnd()
      .split("\n")
      .map((l) => JSON.parse(l) as number[]);
    expect(rows.length, stderr).toBe(cases.length);
    cases.forEach((c, i) => {
      const s = summary(c.xs);
      [s.min, s.median, s.mean, s.stdev].forEach((v, k) => expect(v, `${c.label} ${k}`).toBeCloseTo(rows[i][k], 9));
    });
  });

  it("shows B's true advantage only when the runs are fair", () => {
    const truth = 12 / 10.8;
    expect(
      Math.abs(
        speedUp(
          ...((["A", "B"] as const).map((v) => timings(session("alternating", 50), v, 2)) as [number[], number[]]),
        ) - truth,
      ),
    ).toBeLessThan(0.03);
    expect(
      speedUp(
        ...((["A", "B"] as const).map((v) => timings(session("back-to-back", 50), v, 0)) as [number[], number[]]),
      ),
    ).toBeLessThan(1);
  });
});

describe.runIf(hasPython)("the logging visual", () => {
  // 125 runs of Python, one for each choice of the three levels: a few seconds, more on a busy machine.
  it("prints what real logging prints for every choice of levels", { timeout: 120_000 }, () => {
    const trains: Level[] = ["NOTSET", "DEBUG", "INFO", "WARNING", "ERROR"];
    const datas: Level[] = ["NOTSET", "DEBUG", "INFO", "WARNING", "ERROR"];
    const handlers: Level[] = ["NOTSET", "DEBUG", "INFO", "WARNING", "ERROR"];
    for (const train of trains)
      for (const data of datas)
        for (const handler of handlers) {
          const levels = { train, data, handler };
          const { stdout, stderr } = runFiles({ "train_log.py": text(loggingSource(levels)) }, "train_log.py");
          const label = `${train} ${data} ${handler}`;
          expect(stdout, label).toBe("");
          expect(stderr === "" ? [] : stderr.trimEnd().split("\n"), label).toEqual(logged(levels));
        }
    expect(LOG_CALLS.length).toBe(6);
  });
});
