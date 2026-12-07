import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { summaryLine } from "@/lib/viz/testing";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Python's x % m for a positive m, which is never negative. */
const pyMod = (x: number, m: number) => ((x % m) + m) % m;

/** A function of one whole number, written with a bug, and what it should give. */
type Family = {
  name: string;
  /** What the function should do, in words. */
  should: string;
  right: (x: number) => number;
  /** The buggy body, and what it gives. */
  code: string;
  buggy: (x: number) => number;
  /** Inputs the tests may use. */
  inputs: number[];
};

const FAMILIES: Family[] = [
  {
    name: "square",
    should: "x times x",
    right: (x) => x * x,
    code: "return x * 2",
    buggy: (x) => x * 2,
    inputs: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    name: "double",
    should: "twice x",
    right: (x) => 2 * x,
    code: "return x + 2",
    buggy: (x) => x + 2,
    inputs: [0, 1, 2, 3, 4, 5, 6, 9],
  },
  {
    name: "last_digit",
    should: "the last digit of x, whatever its sign",
    right: (x) => Math.abs(x) % 10,
    code: "return x % 10",
    buggy: (x) => pyMod(x, 10),
    inputs: [0, 5, 23, 109, 40, -30, -8, -47, -101],
  },
  {
    name: "distance_from_ten",
    should: "how far x is from 10",
    right: (x) => Math.abs(x - 10),
    code: "return x - 10",
    buggy: (x) => x - 10,
    inputs: [10, 12, 15, 30, 4, 7, 0, 9],
  },
  {
    name: "count_to",
    should: "how many numbers 1, 2, 3 and so on up to x there are",
    right: (x) => Math.max(x, 0),
    code: "return len(range(1, x))",
    buggy: (x) => Math.max(x - 1, 0),
    inputs: [0, 1, 2, 3, 5, 8, 10],
  },
];

/** The families whose answers are never negative, for questions that quote pytest's E line. */
const PLAIN = FAMILIES.filter((f) => f.name !== "last_digit" && f.name !== "distance_from_ten");

const testName = (x: number) => (x < 0 ? `test_minus_${-x}` : `test_${x}`);

type Case = { x: number; name: string; passes: boolean };

/** n tests of the family, on different inputs, in a random order; with some passing and some failing when asked. */
function cases(rng: Rng, f: Family, n: number, need: { pass?: number; fail?: number } = {}): Case[] {
  for (;;) {
    const xs = rng.shuffle(f.inputs).slice(0, n);
    const cs = xs.map((x) => ({ x, name: testName(x), passes: f.buggy(x) === f.right(x) }));
    const passing = cs.filter((c) => c.passes).length;
    if (passing >= (need.pass ?? 0) && n - passing >= (need.fail ?? 0)) return cs;
  }
}

/** The test file: the family's function with its bug, then one test for each case; `bare` names the tests written without assert. */
function file(f: Family, cs: Case[], bare: Set<string> = new Set()): string {
  const out = [`def ${f.name}(x):`, `    ${f.code}`];
  for (const c of cs) {
    const check = `${f.name}(${c.x}) == ${f.right(c.x)}`;
    out.push("", "", `def ${c.name}():`, `    ${bare.has(c.name) ? check : `assert ${check}`}`);
  }
  return lines(out);
}

const progressOf = (cs: Case[]) => cs.map((c) => (c.passes ? "." : "F")).join("");

const templates: Generator[] = [
  // A test is a function.
  quick({
    id: "py.test-functions.collected",
    concept: "py.test-functions",
    slot: "pt-find",
    seconds: 45,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const xs = rng.shuffle(f.inputs).slice(0, rng.int(2, 4));
      const tests = xs.map((x) => ({ name: testName(x), body: `assert ${f.name}(${x}) == ${f.buggy(x)}` }));
      const decoyKinds = rng.shuffle(["check", "suffix", "helper", "twice"]).slice(0, rng.int(1, 3));
      const decoys: { name: string; body: string; after?: boolean }[] = [];
      for (const kind of decoyKinds) {
        const x = rng.pick(f.inputs);
        if (kind === "check") decoys.push({ name: `check_${f.name}`, body: `assert ${f.name}(${x}) == ${f.buggy(x)}` });
        if (kind === "suffix") decoys.push({ name: `${f.name}_test`, body: `assert ${f.name}(${x}) == ${f.buggy(x)}` });
        if (kind === "helper") decoys.push({ name: "sample_inputs", body: `return ${JSON.stringify(xs)}` });
        if (kind === "twice")
          decoys.push({ name: tests[0].name, body: `assert ${f.name}(${xs[0]}) >= 0`, after: true });
      }
      const order = rng.shuffle([...tests, ...decoys.filter((d) => !d.after)]);
      const all = [...order, ...decoys.filter((d) => d.after)];
      const code = lines([
        `def ${f.name}(x):`,
        `    ${f.code}`,
        ...all.flatMap((t) => ["", "", `def ${t.name}():`, `    ${t.body}`]),
      ]);
      const count = new Set(all.filter((t) => t.name.startsWith("test")).map((t) => t.name)).size;
      const named = all.filter((t) => t.name.startsWith("test")).length;
      const right = String(count);
      const item = number("pytest runs this file. How many tests does it run?", count, {
        code,
        run: { pytest: "collected" },
        explanation: `pytest runs each function whose name starts with test, once for each name: ${count}. ${
          decoyKinds.includes("twice")
            ? `${tests[0].name} is defined twice, and the second def replaces the first. `
            : ""
        }${decoyKinds.some((k) => k !== "twice") ? "The other functions do not start with test, so pytest leaves them alone." : ""}`.trim(),
        hints: ["Which function names start with test?", "What happens to a name defined twice?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [String(all.length), String(named), String(count + 1), String(count - 1), "1"]).filter(
          (w) => Number(w) > 0,
        ),
      };
    },
  }),
  quick({
    id: "py.test-functions.passing",
    concept: "py.test-functions",
    slot: "pt-assert",
    seconds: 50,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const cs = cases(rng, f, 4, { pass: 1, fail: 1 });
      const passed = cs.filter((c) => c.passes).length;
      const right = String(passed);
      const item = number(`${f.name}(x) should give ${f.should}. pytest runs this file. How many tests pass?`, passed, {
        code: file(f, cs),
        run: { pytest: "passed" },
        explanation: `${f.name} has a bug: it does ${f.code.replace("return ", "")}. ${cs
          .map((c) => `${f.name}(${c.x}) gives ${f.buggy(c.x)}, ${c.passes ? "as it should" : `not ${f.right(c.x)}`}`)
          .join("; ")}. So ${passed} of the 4 tests pass.`,
        hints: [`Work out what ${f.name} gives for each test's input.`, "A test passes when its assert is True."],
      });
      return {
        ...item,
        wrong: mistakes(right, [String(4 - passed), "4", "0", String(passed + 1), String(passed - 1)]),
      };
    },
  }),
  quick({
    id: "py.test-functions.bare",
    concept: "py.test-functions",
    slot: "pt-assert",
    seconds: 50,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const cs = cases(rng, f, 4, { fail: 3 });
      const failing = cs.filter((c) => !c.passes);
      const bare = new Set(
        rng
          .shuffle(failing)
          .slice(0, rng.int(1, 2))
          .map((c) => c.name),
      );
      const failed = failing.filter((c) => !bare.has(c.name)).length;
      const right = String(failed);
      const item = number("pytest runs this file. How many tests fail?", failed, {
        code: file(f, cs, bare),
        run: { pytest: "failed" },
        explanation: `${f.name} is wrong for ${failing.length} of the inputs, but ${[...bare].join(" and ")} ${
          bare.size === 1 ? "compares" : "compare"
        } without assert, so the False is thrown away and the test passes. ${failed} ${failed === 1 ? "test fails" : "tests fail"}.`,
        hints: ["Which tests have an assert?", `Which inputs does ${f.name} get wrong?`],
      });
      return { ...item, wrong: mistakes(right, [String(failing.length), String(4 - failed), "0", String(failed + 1)]) };
    },
  }),
  short({
    id: "py.test-functions.failed",
    concept: "py.test-functions",
    slot: "pt-assert",
    seconds: 75,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const cs = cases(rng, f, 5, { pass: 1, fail: 1 });
      const failed = cs.filter((c) => !c.passes).length;
      return number(`${f.name}(x) should give ${f.should}. pytest runs this file. How many tests fail?`, failed, {
        code: file(f, cs),
        run: { pytest: "failed" },
        explanation: `${f.name} does ${f.code.replace("return ", "")}, which is right only for some inputs. ${cs
          .filter((c) => !c.passes)
          .map((c) => `${f.name}(${c.x}) gives ${f.buggy(c.x)}, not ${f.right(c.x)}`)
          .join("; ")}: ${failed} ${failed === 1 ? "test fails" : "tests fail"}.`,
        hints: [`Work out ${f.name} for each input, with the bug.`, "Compare each with the number the test expects."],
      });
    },
  }),

  // Reading the report.
  quick({
    id: "py.pytest-report.progress",
    concept: "py.pytest-report",
    slot: "pt-report",
    seconds: 50,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const cs = cases(rng, f, rng.int(4, 5), { pass: 1, fail: 1 });
      const right = progressOf(cs);
      const flip = (s: string, i: number) => s.slice(0, i) + (s[i] === "." ? "F" : ".") + s.slice(i + 1);
      const item = word("pytest -q runs this file. What does its progress line show, before the percentage?", right, {
        code: file(f, cs),
        run: { pytest: "progress" },
        explanation: `One character for each test, in the order they are written: ${cs
          .map((c) => `${c.name} ${c.passes ? "passes, a dot" : "fails, an F"}`)
          .join("; ")}. So the line reads ${right}.`,
        hints: ["pytest runs the tests in the order they are written.", "A dot for a pass, F for a failure."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          [...right].reverse().join(""),
          [...right].map((ch) => (ch === "." ? "F" : ".")).join(""),
          flip(right, 0),
          flip(right, right.length - 1),
          right.slice(1) + right[0],
        ]).filter((w) => w.includes("F")),
      };
    },
  }),
  quick({
    id: "py.pytest-report.summary",
    concept: "py.pytest-report",
    slot: "pt-report",
    seconds: 50,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const n = rng.int(3, 6);
      const cs = cases(rng, f, n, { pass: 1, fail: 1 });
      const failed = cs.filter((c) => !c.passes).length;
      const passed = n - failed;
      const right = summaryLine(failed, passed);
      const item = word("pytest -q runs this file. What does its last line say, leaving out the time?", right, {
        code: file(f, cs),
        run: { pytest: "summary" },
        explanation: `${f.name} gets ${failed} of the ${n} inputs wrong, so ${failed} ${failed === 1 ? "test fails" : "tests fail"} and ${passed} ${passed === 1 ? "passes" : "pass"}. The summary names the failures first: ${right}.`,
        hints: [`Which inputs does ${f.name} get wrong?`, "The summary counts failures first, then passes."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          summaryLine(passed, failed),
          summaryLine(failed, n),
          summaryLine(0, n),
          summaryLine(failed + 1, passed - 1),
          summaryLine(failed - 1, passed + 1),
        ]),
      };
    },
  }),
  quick({
    id: "py.pytest-report.assertion",
    concept: "py.pytest-report",
    slot: "pt-read",
    seconds: 45,
    make(rng) {
      const f = rng.pick(PLAIN);
      const cs = cases(rng, f, rng.int(2, 3), { fail: 1 });
      const first = cs.find((c) => !c.passes)!;
      const got = f.buggy(first.x);
      const want = f.right(first.x);
      const right = `assert ${got} == ${want}`;
      const item = word(
        "pytest -q runs this file. What does the first line marked E in its report say, after the E?",
        right,
        {
          code: file(f, cs),
          run: { pytest: "assertion" },
          explanation: `The first test to fail is ${first.name}. pytest shows its assert with each side worked out: ${f.name}(${first.x}) gave ${got}, and the test wants ${want}, so the E line is ${right}.`,
          hints: ["Which test is the first to fail?", "pytest keeps the sides of the assert where they were."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `assert ${want} == ${got}`,
          `assert ${want} == ${want}`,
          `assert ${got} == ${got}`,
          `assert ${f.name}(${first.x}) == ${want}`,
        ]),
      };
    },
  }),
  short({
    id: "py.pytest-report.which",
    concept: "py.pytest-report",
    slot: "pt-read",
    seconds: 60,
    make(rng) {
      // Exactly one test fails, so the family needs at least two inputs it gets right.
      const f = rng.pick(FAMILIES.filter((g) => g.inputs.filter((x) => g.buggy(x) === g.right(x)).length >= 2));
      const good = f.inputs.filter((x) => f.buggy(x) === f.right(x));
      const bad = f.inputs.filter((x) => f.buggy(x) !== f.right(x));
      const xs = rng.shuffle([rng.pick(bad), ...rng.shuffle(good).slice(0, Math.min(rng.int(2, 3), good.length))]);
      const cs: Case[] = xs.map((x) => ({ x, name: testName(x), passes: f.buggy(x) === f.right(x) }));
      const failing = cs.find((c) => !c.passes)!;
      return word(
        `${f.name}(x) should give ${f.should}. pytest reports one failure for this file. Which test fails? Type its name.`,
        failing.name,
        {
          code: file(f, cs),
          run: { pytest: "failing" },
          explanation: `${f.name} does ${f.code.replace("return ", "")}. For ${failing.x} that gives ${f.buggy(failing.x)}, not ${f.right(failing.x)}, so ${failing.name} fails; the other inputs come out right.`,
          hints: [`Work out ${f.name} with its bug for each input.`, "Which test's assert is False?"],
        },
      );
    },
  }),
  quick({
    id: "py.pytest-report.count",
    concept: "py.pytest-report",
    slot: "pt-report",
    seconds: 25,
    make(rng) {
      const n = rng.int(6, 12);
      let progress = "";
      while (!progress.includes("F") || !progress.includes(".")) {
        progress = Array.from({ length: n }, () => (rng.next() < 0.3 ? "F" : ".")).join("");
      }
      const failed = [...progress].filter((ch) => ch === "F").length;
      const askFailed = rng.next() < 0.5;
      const value = askFailed ? failed : n - failed;
      const right = String(value);
      const item = number(
        `\`pytest -q\` begins its report with \`${progress}\`. How many tests ${askFailed ? "failed" : "passed"}?`,
        value,
        {
          check: `"${progress}".count("${askFailed ? "F" : "."}")`,
          explanation: `Each character is one test: a dot passed and an F failed. There are ${failed} Fs and ${n - failed} dots, so ${value} ${askFailed ? "failed" : "passed"}.`,
          hints: ["One character stands for one test.", "Which character is a failure?"],
        },
      );
      return { ...item, wrong: mistakes(right, [String(n - value), String(n), String(value + 1), String(value - 1)]) };
    },
  }),
];

export const generators = generated(templates);
