import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { bankTemplate } from "@/content/bank";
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

function codeQuestion(id: string): CodeTask {
  const item = bankTemplate(id)?.make(seeded(1));
  if (!item || !isCode(item)) throw new Error(`${id} is not a code question in the bank`);
  return item.question;
}
const MEAN_QUESTION = codeQuestion("lab-mean");
const RUNNING_MEAN_QUESTION = codeQuestion("lab-running-mean");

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
