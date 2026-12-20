import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BANKS } from "@/content/bank";
import { capstoneSpec } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { isCode, type CodeTask } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import type { RunReport } from "@/runners/python/protocol";
import { HARNESS_SOURCE } from "@/runners/python/harness";

/**
 * Runs the Python harness with the system Python, which behaves like
 * Pyodide for the standard library. The browser end of the runner is
 * covered by tests/e2e/workbench.spec.ts.
 */

const MARKER = "@@BEDROCK_REPORT@@";
const DRIVER = `
import json, sys
data = json.load(sys.stdin)
namespace = {}
exec(data["harness"], namespace)
report = namespace["bedrock_run"](data["code"], data["tests"], *data["file"])
sys.stdout.flush()
sys.__stdout__.write("${MARKER}" + report)
`;

/**
 * Two code questions as the harness first ran them, kept here so that its
 * tests stay fixed while the lessons' own questions change: a mean that
 * raises on an empty list, and a running mean.
 */
const MEAN_QUESTION: Pick<CodeTask, "starterCode" | "tests"> = {
  starterCode: `def mean(xs):
    """Return the arithmetic mean of the numbers in xs."""
    # Replace this line with your code.
    return 0


print(mean([2, 4, 9]))
`,
  tests: `def test_three_numbers():
    expect_equal(mean([1, 2, 3]), 2)


def test_one_number():
    expect_equal(mean([7]), 7)


def test_decimals():
    expect_close(mean([0.1, 0.2, 0.3]), 0.2)


def test_negative_numbers():
    expect_equal(mean([-4, 4, -2, 2]), 0)


def test_empty_list_raises_value_error():
    with expect_raises(ValueError):
        mean([])
`,
};
const RUNNING_MEAN_QUESTION: Pick<CodeTask, "starterCode" | "tests"> = {
  starterCode: `def running_mean(xs):
    """Return a list whose item i is the mean of xs[0] up to xs[i]."""
    # Replace this line with your code.
    return []


print(running_mean([2, 4, 9]))
`,
  tests: `def test_three_numbers():
    expect_equal(running_mean([2, 4, 9]), [2, 3, 5])


def test_halves():
    expect_equal(running_mean([1, 2, 3, 4]), [1, 1.5, 2, 2.5])


def test_one_number():
    expect_equal(running_mean([7]), [7])


def test_empty_list_gives_an_empty_list():
    expect_equal(running_mean([]), [])


def test_leaves_the_list_alone():
    xs = [3, 1]
    running_mean(xs)
    expect_equal(xs, [3, 1])
`,
};

const hasPython = spawnSync("python3", ["--version"]).status === 0;

function run(code: string, tests: string | null = null, file?: string) {
  const result = spawnSync("python3", ["-I", "-c", DRIVER], {
    input: JSON.stringify({ harness: HARNESS_SOURCE, code, tests, file: file ? [file] : [] }),
    encoding: "utf8",
  });
  if (result.status !== 0) throw new Error(result.stderr);
  const [printed, report] = result.stdout.split(MARKER);
  return { printed, report: JSON.parse(report) as Omit<RunReport, "ms"> };
}

const SOLUTION = `def mean(xs):
    if not xs:
        raise ValueError("empty")
    return sum(xs) / len(xs)
`;

const RUNNING_SOLUTION = `def running_mean(xs):
    out = []
    total = 0
    for i, x in enumerate(xs):
        total += x
        out.append(total / (i + 1))
    return out
`;

describe.skipIf(!hasPython)("Python harness", () => {
  it("runs code and keeps what it prints", () => {
    const { printed, report } = run('print("hello")\nprint(2 + 3)\n');
    expect(printed).toBe("hello\n5\n");
    expect(report).toEqual({ status: "ok", error: null, tests: null, plots: [] });
  });

  it("passes every test for a correct answer, in the order they are written", () => {
    const { report } = run(SOLUTION, MEAN_QUESTION.tests);
    expect(report.status).toBe("ok");
    expect(report.tests?.map((test) => [test.name, test.status])).toEqual([
      ["test_three_numbers", "passed"],
      ["test_one_number", "passed"],
      ["test_decimals", "passed"],
      ["test_negative_numbers", "passed"],
      ["test_empty_list_raises_value_error", "passed"],
    ]);
  });

  it("passes every running-mean test for a correct answer, and fails the starter", () => {
    const { report } = run(RUNNING_SOLUTION, RUNNING_MEAN_QUESTION.tests);
    expect(report.tests?.length).toBeGreaterThan(0);
    expect(report.tests?.every((test) => test.status === "passed")).toBe(true);
    const starter = run(RUNNING_MEAN_QUESTION.starterCode, RUNNING_MEAN_QUESTION.tests).report;
    expect(starter.tests?.some((test) => test.status !== "passed")).toBe(true);
  });

  it("reports expected and actual values for failing tests", () => {
    const { report } = run(MEAN_QUESTION.starterCode, MEAN_QUESTION.tests);
    const byName = Object.fromEntries(report.tests!.map((test) => [test.name, test]));
    expect(byName.test_three_numbers).toMatchObject({ status: "failed", expected: "2", actual: "0" });
    expect(byName.test_decimals).toMatchObject({ status: "failed", expected: "0.2", actual: "0" });
    expect(byName.test_empty_list_raises_value_error).toMatchObject({
      status: "failed",
      expected: "ValueError",
      actual: "no exception",
    });
  });

  it("gives the tests what the program printed, and still prints it", () => {
    const tests = 'def test_greeting():\n    expect_equal(output(), "Hello\\n42\\n")\n';
    const right = run('print("Hello")\nprint(6 * 7)\n', tests);
    expect(right.printed).toBe("Hello\n42\n");
    expect(right.report.tests?.[0]).toMatchObject({ status: "passed" });
    const wrong = run('print("Hello")\n', tests).report;
    expect(wrong.tests?.[0]).toMatchObject({ status: "failed", expected: "'Hello\\n42\\n'", actual: "'Hello\\n'" });
  });

  it("runs the program again with other inputs, so a wrong rule that fits one input fails", () => {
    const tests = `def test_1900():
    expect_equal(is_leap, False)


def test_other_years():
    for year, leap in [(2024, True), (2000, True), (2023, False), (2100, False)]:
        ran = run_with(year=year)
        expect_equal(ran["is_leap"], leap, f"is_leap for {year}")
        expect_equal(ran.output, f"{year} is a leap year: {leap}\\n", f"what it prints for {year}")
`;
    const right = run(
      'year = 1900\nis_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\nprint(f"{year} is a leap year: {is_leap}")\n',
      tests,
    );
    // Only the first run prints to the console; the runs the tests make are quiet.
    expect(right.printed).toBe("1900 is a leap year: False\n");
    expect(right.report.tests?.map((test) => test.status)).toEqual(["passed", "passed"]);
    // The rule from the question that started this: right for 1900 by chance, wrong for 2024.
    const wrong = run('year = 1900\nis_leap = year % 366 == 0\nprint(f"{year} is a leap year: {is_leap}")\n', tests);
    expect(wrong.report.tests?.[0]).toMatchObject({ status: "passed" });
    expect(wrong.report.tests?.[1]).toMatchObject({
      status: "failed",
      message: "is_leap for 2024",
      expected: "True",
      actual: "False",
    });
    // The answer written down for 1900 fails too, on what it prints as much as on the value.
    const written = run(
      'year = 1900\nis_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\nprint("1900 is a leap year: False")\n',
      tests,
    );
    expect(written.report.tests?.[1]).toMatchObject({ status: "failed", message: "what it prints for 2024" });
  });

  it("gives each run its own copy of an input, and says when the program has no line to change", () => {
    const tests = `def test_copies():
    given = [3, 1, 2]
    ran = run_with(xs=given)
    expect_equal(ran["xs"], [1, 2, 3])
    expect_equal(given, [3, 1, 2])


def test_missing_input():
    run_with(year=2024)


def test_missing_name():
    run_with(xs=[1])["total"]
`;
    const { report } = run("xs = [9, 8]\nxs.sort()\n", tests);
    expect(report.tests?.[0]).toMatchObject({ status: "passed" });
    expect(report.tests?.[1]).toMatchObject({
      status: "failed",
      message: "The program has no line that sets year at the top, so it cannot be tried with other values",
    });
    expect(report.tests?.[2]).toMatchObject({
      status: "failed",
      message: "With xs = [1], the program never sets total",
    });
  });

  it("points an error in a run with other inputs at the learner's line", () => {
    const tests = "def test_zero():\n    run_with(count=0)\n";
    const { report } = run("total = 10\ncount = 2\nprint(total / count)\n", tests);
    expect(report.tests?.[0]).toMatchObject({ status: "error" });
    expect(report.tests?.[0].error).toMatchObject({ type: "ZeroDivisionError", line: 3 });
    expect(report.tests?.[0].error?.traceback).toContain('File "main.py", line 3');
  });

  it("keeps only the program's own printing, not the tests'", () => {
    const tests = 'def test_quiet():\n    print("from a test")\n    expect_equal(output(), "a\\n")\n';
    const { report } = run('print("a")\n', tests);
    expect(report.tests?.[0]).toMatchObject({ status: "passed" });
  });

  it("treats a plain assert as a failed test", () => {
    const { report } = run("x = 1\n", "def test_x():\n    assert x == 2\n");
    expect(report.tests?.[0]).toMatchObject({ status: "failed", message: "Assertion failed" });
  });

  it("points a runtime error at the learner's line, without harness frames", () => {
    const { report } = run("a = 1\nb = 0\nprint(a / b)\n");
    expect(report.status).toBe("error");
    expect(report.error).toMatchObject({ type: "ZeroDivisionError", message: "division by zero", line: 3 });
    expect(report.error?.traceback).toContain('File "main.py", line 3');
    expect(report.error?.traceback).toContain("    print(a / b)\n");
    expect(report.error?.traceback).not.toContain("_run");
    expect(report.error?.traceback).not.toContain("<string>");
  });

  it("names the question's own file in tracebacks", () => {
    const { report } = run("a = 1\nb = 0\nprint(a / b)\n", null, "mean.py");
    expect(report.error).toMatchObject({ type: "ZeroDivisionError", line: 3 });
    expect(report.error?.traceback).toContain('File "mean.py", line 3');
    const syntax = run("x = 1\nif x\n    print(x)\n", null, "mean.py").report;
    expect(syntax.error).toMatchObject({ type: "SyntaxError", line: 2 });
  });

  it("points a syntax error at its line", () => {
    const { report } = run("x = 1\nif x\n    print(x)\n");
    expect(report.status).toBe("error");
    expect(report.error).toMatchObject({ type: "SyntaxError", line: 2 });
  });

  it("reports an exception inside a test as an error at the learner's line", () => {
    const code = "def half(n):\n    return n / 0\n";
    const { report } = run(code, "def test_half():\n    expect_equal(half(4), 2)\n");
    expect(report.status).toBe("ok");
    expect(report.tests?.[0].status).toBe("error");
    expect(report.tests?.[0].error).toMatchObject({ type: "ZeroDivisionError", line: 2 });
  });

  it("does not run the tests when the code itself fails", () => {
    const { report } = run("raise RuntimeError('stop')\n", MEAN_QUESTION.tests);
    expect(report.status).toBe("error");
    expect(report.tests).toBeNull();
  });

  it("runs each program in an empty folder of its own, which its tests share and nothing else keeps", () => {
    const name = "harness-test-notes.txt";
    const code = `import os\nprint(os.listdir("."))\nwith open("${name}", "w") as f:\n    f.write("hello\\n")\n`;
    const tests = `def test_reads_the_file():\n    with open("${name}") as f:\n        expect_equal(f.read(), "hello\\n")\n`;
    const { printed, report } = run(code, tests);
    expect(printed).toBe("[]\n");
    expect(report.status).toBe("ok");
    expect(report.tests?.map((t) => t.status)).toEqual(["passed"]);
    // The folder the runner was started in is left as it was.
    expect(existsSync(join(process.cwd(), name))).toBe(false);
  });
});

/**
 * The harness as the browser runs it: Pyodide starts no threads or
 * processes, and its asyncio.run runs the harness's own loop, which skips
 * its idle waits (`_use_browser_asyncio`). Here CPython is made to
 * behave so, to check that asyncio programs print and measure in the
 * browser exactly what they do in CPython, only sooner.
 */
const BROWSER_DRIVER = `
import json, sys, threading
data = json.load(sys.stdin)
namespace = {}
exec(data["harness"], namespace)
if data["browser"]:
    namespace["_use_browser_asyncio"]()
    def refuse(self, *args, **kwargs):
        raise RuntimeError("can't start new thread")
    threading.Thread.start = refuse
report = namespace["bedrock_run"](data["code"], data["tests"], "main.py")
sys.stdout.flush()
sys.__stdout__.write("${MARKER}" + report)
`;

function runAs(browser: boolean, code: string, tests: string | null = null) {
  const started = performance.now();
  const result = spawnSync("python3", ["-I", "-c", BROWSER_DRIVER], {
    input: JSON.stringify({ harness: HARNESS_SOURCE, code, tests, browser }),
    encoding: "utf8",
  });
  if (result.status !== 0) throw new Error(result.stderr);
  const [printed, report] = result.stdout.split(MARKER);
  return { printed, report: JSON.parse(report) as Omit<RunReport, "ms">, ms: performance.now() - started };
}

const ASYNC_PROGRAMS = [
  `import asyncio
import time


async def work(name, delay):
    await asyncio.sleep(delay)
    print(name, round(asyncio.get_running_loop().time() - start, 1))
    return name


async def main():
    global start
    start = asyncio.get_running_loop().time()
    began = time.perf_counter()
    print(await asyncio.gather(work("a", 0.3), work("b", 0.1), work("c", 0.2)))
    print(round(time.perf_counter() - began, 1))


asyncio.run(main())
`,
  `import asyncio


async def slow():
    try:
        await asyncio.sleep(1)
    finally:
        print("slow tidies up")


async def main():
    try:
        async with asyncio.timeout(0.2):
            await slow()
    except TimeoutError:
        print("timed out")
    task = asyncio.create_task(slow())
    await asyncio.sleep(0.1)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        print("cancelled:", task.cancelled())


asyncio.run(main())
`,
  `import asyncio


async def main():
    queue = asyncio.Queue(maxsize=2)
    limit = asyncio.Semaphore(2)

    async def produce():
        for i in range(4):
            await queue.put(i)
            print("put", i)
        await queue.put(None)

    async def consume():
        while (item := await queue.get()) is not None:
            await asyncio.sleep(0.05)
            print("got", item)

    async def limited(i):
        async with limit:
            await asyncio.sleep(0.1)
            return i

    await asyncio.gather(produce(), consume())
    print(await asyncio.gather(*(limited(i) for i in range(5))))


asyncio.run(main())
`,
];

describe.skipIf(!hasPython)("asyncio as the browser runs it", () => {
  it("prints and measures what CPython's own asyncio.run does", () => {
    for (const code of ASYNC_PROGRAMS) {
      const real = runAs(false, code);
      const browser = runAs(true, code);
      expect(real.report.status, real.report.error?.traceback).toBe("ok");
      expect(browser.report, code).toEqual(real.report);
      expect(browser.printed, code).toBe(real.printed);
    }
  });

  it("skips the waits, so a long sleep takes no time", () => {
    const code = `import asyncio
import time


async def main():
    began = time.perf_counter()
    await asyncio.gather(asyncio.sleep(30), asyncio.sleep(60))
    print(round(time.perf_counter() - began))


asyncio.run(main())
asyncio.run(main())
`;
    const { printed, ms } = runAs(true, code);
    expect(printed).toBe("60\n60\n");
    expect(ms).toBeLessThan(10_000);
  });

  it("says so when every task waits with nothing to wake it, rather than hanging", () => {
    const code = "import asyncio\n\n\nasync def main():\n    await asyncio.Event().wait()\n\n\nasyncio.run(main())\n";
    const { report } = runAs(true, code);
    expect(report.error).toMatchObject({ type: "RuntimeError", line: 8 });
    expect(report.error?.message).toContain("wait forever");
  });

  it("lets a question's tests call asyncio.run, and starts no threads", () => {
    const tests = `def test_async():
    import asyncio

    async def twice(x):
        await asyncio.sleep(5)
        return 2 * x

    expect_equal(asyncio.run(twice(21)), 42)


def test_threads_cannot_start():
    import threading

    with expect_raises(RuntimeError):
        threading.Thread(target=print).start()
`;
    const { report } = runAs(true, "x = 1\n", tests);
    expect(report.tests?.map((t) => [t.name, t.status])).toEqual([
      ["test_async", "passed"],
      ["test_threads_cannot_start", "passed"],
    ]);
  });

  it("passes every Concurrency code question's model and fails its starter, with no threads and the browser's loop", () => {
    const tasks = Object.entries(BANKS)
      .filter(([lesson]) => lesson.startsWith("conc-"))
      .flatMap(([, templates]) => templates.map((t) => t.make(seeded(1))))
      .filter(isCode);
    expect(tasks.length).toBeGreaterThan(0);
    for (const item of tasks) {
      const { starterCode, tests, fileName } = item.question;
      const model = runAs(true, item.solution, tests);
      const label = `${fileName}: ${model.report.error?.traceback ?? ""}`;
      expect(model.report.status, label).toBe("ok");
      expect(model.report.tests?.length, label).toBeGreaterThan(0);
      for (const test of model.report.tests ?? []) expect(test.status, `${fileName} ${test.name}`).toBe("passed");
      const starter = runAs(true, starterCode, tests);
      expect(
        starter.report.status !== "ok" || starter.report.tests?.some((t) => t.status !== "passed"),
        `${fileName}: the starter fails a test`,
      ).toBe(true);
    }
  }, 120_000);

  it("passes the Concurrency mini-capstone's model programs and fails its starters, with no threads and the browser's loop", () => {
    const parts = capstoneSpec("software-7")!.parts.filter(isCodePart);
    expect(parts.length).toBe(6);
    for (const part of parts) {
      const { starterCode, tests, fileName } = part.answer;
      const model = runAs(true, part.solution, tests);
      const label = `${fileName}: ${model.report.error?.traceback ?? ""}`;
      expect(model.report.status, label).toBe("ok");
      for (const test of model.report.tests ?? [])
        expect(test.status, `${fileName} ${test.name} ${test.message}`).toBe("passed");
      const starter = runAs(true, starterCode, tests);
      expect(
        starter.report.status !== "ok" || starter.report.tests?.some((t) => t.status !== "passed"),
        `${fileName}: the starter fails a test`,
      ).toBe(true);
    }
  }, 120_000);
});

const AREA = `def area(w, h):
    if w < 0 or h < 0:
        raise ValueError("a side cannot be negative")
    return w * h
`;

const AREA_TESTS = `import pytest

${AREA}

def test_rectangle():
    assert area(2, 3) == 6


@pytest.mark.parametrize("w, h", [(0, 5), (5, 0)])
def test_zero_side(w, h):
    assert area(w, h) == 0


def test_negative_side():
    with pytest.raises(ValueError, match="negative"):
        area(-1, 2)
`;

describe.skipIf(!hasPython)("pytest in the harness", () => {
  it("runs a file named test_*.py with pytest, as pytest -q would, with its report in the console", () => {
    const code = AREA_TESTS + "\n\ndef test_square():\n    assert area(2, 2) == 5\n";
    const { printed, report } = run(code, null, "test_area.py");
    expect(report.status).toBe("ok");
    const lines = printed.split("\n");
    expect(lines[0]).toBe("$ pytest -q test_area.py");
    expect(lines[1]).toMatch(/^\.\.\.\.F +\[100%\]$/);
    expect(printed).toContain("E       assert 4 == 5");
    expect(printed).toContain("E        +  where 4 = area(2, 2)");
    expect(printed).toMatch(/\n1 failed, 4 passed in [\d.]+s\n$/);
    // Its rules are drawn to the console's width.
    expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(60);
  });

  it("runs any other file as a program, never with pytest", () => {
    const { printed, report } = run(AREA_TESTS, null, "area.py");
    expect(report.status).toBe("ok");
    expect(printed).toBe("");
  });

  it("lets a question's tests run pytest, and put a bug in place to see whether the tests catch it", () => {
    const tests = `import pytest


def plus(w, h):
    return w + h


def unchecked(w, h):
    return w * h


def test_the_tests_pass():
    expect_equal(run_pytest(), {
        "test_rectangle": "passed",
        "test_zero_side[0-5]": "passed",
        "test_zero_side[5-0]": "passed",
        "test_negative_side": "passed",
    })


def test_they_catch_adding():
    expect_equal(run_pytest(swap={"area": plus}, show=False)["test_rectangle"], "failed")


def test_they_catch_no_check():
    outcomes = run_pytest(swap={"area": unchecked}, show=False)
    expect_equal(outcomes["test_negative_side"], "failed")
    expect_equal(outcomes["test_rectangle"], "passed")


def test_the_file_is_read_afresh():
    expect_equal(set(run_pytest(show=False).values()), {"passed"})
`;
    const { printed, report } = run(AREA_TESTS, tests, "test_area.py");
    expect(report.status).toBe("ok");
    expect(report.tests?.map((t) => [t.name, t.status])).toEqual([
      ["test_the_tests_pass", "passed"],
      ["test_they_catch_adding", "passed"],
      ["test_they_catch_no_check", "passed"],
      ["test_the_file_is_read_afresh", "passed"],
    ]);
    // Only the run shown prints its report; the runs with a bug in place stay quiet.
    expect(printed.match(/\$ pytest -q test_area\.py/g)).toHaveLength(1);
    expect(printed).toContain("4 passed");
  });

  it("reports a test that errors before its assert, and a fixture that fails, apart from a failure", () => {
    const code = `import pytest


@pytest.fixture
def broken():
    raise RuntimeError("no data")


def test_uses_it(broken):
    assert broken


def test_divides():
    assert 1 / 0 == 0


def test_wrong():
    assert 1 + 1 == 3
`;
    const tests = `def test_outcomes():\n    expect_equal(run_pytest(show=False), {"test_uses_it": "error", "test_divides": "failed", "test_wrong": "failed"})\n`;
    const { report } = run(code, tests, "test_errors.py");
    expect(report.tests?.map((t) => t.status)).toEqual(["passed"]);
  });
});
