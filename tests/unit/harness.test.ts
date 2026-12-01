import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { MEAN_QUESTION } from "@/content/lab/mean";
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
report = namespace["bedrock_run"](data["code"], data["tests"])
sys.stdout.flush()
sys.__stdout__.write("${MARKER}" + report)
`;

const hasPython = spawnSync("python3", ["--version"]).status === 0;

function run(code: string, tests: string | null = null) {
  const result = spawnSync("python3", ["-I", "-c", DRIVER], {
    input: JSON.stringify({ harness: HARNESS_SOURCE, code, tests }),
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

  it("treats a plain assert as a failed test", () => {
    const { report } = run("x = 1\n", "def test_x():\n    assert x == 2\n");
    expect(report.tests?.[0]).toMatchObject({ status: "failed", message: "Assertion failed" });
  });

  it("points a runtime error at the learner's line, without harness frames", () => {
    const { report } = run("a = 1\nb = 0\nprint(a / b)\n");
    expect(report.status).toBe("error");
    expect(report.error).toMatchObject({ type: "ZeroDivisionError", message: "division by zero", line: 3 });
    expect(report.error?.traceback).toContain('File "main.py", line 3');
    expect(report.error?.traceback).not.toContain("_run");
    expect(report.error?.traceback).not.toContain("<string>");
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
});
