import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { approxEqual, approxRepr, approxTolerance } from "@/lib/viz/testing";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** m × 10^e written out exactly, with no float noise: dec(24, -7) is "0.0000024". */
function dec(m: number, e: number): string {
  const digits = String(m);
  if (e >= 0) return digits + "0".repeat(e);
  const point = digits.length + e;
  const text = point > 0 ? `${digits.slice(0, point)}.${digits.slice(point)}` : `0.${"0".repeat(-point)}${digits}`;
  return text.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

// ---------------------------------------------------------------------------
// pytest.raises

type Call = { balance: number; amount: number };

/** What withdraw does with a call: the message it raises, or null when it gives a balance back. */
const withdrawRaises = ({ balance, amount }: Call) =>
  amount <= 0 ? "amount must be positive" : amount > balance ? "not enough money" : null;

const WITHDRAW = [
  "def withdraw(balance, amount):",
  "    if amount <= 0:",
  '        raise ValueError("amount must be positive")',
  "    if amount > balance:",
  '        raise ValueError("not enough money")',
  "    return balance - amount",
];

type RaisesTest = { name: string; call: Call; match: string | null; passes: boolean; why: string };

/** A test that withdraw raises ValueError for a call, perhaps matching a word; it passes when the call raises and the word is in the message. */
function raisesTest(rng: Rng, name: string): RaisesTest {
  const balance = rng.pick([100, 250, 500, 800]);
  const kind = rng.pick(["negative", "zero", "over", "fine"]);
  const amount =
    kind === "negative"
      ? -rng.pick([10, 50, 75])
      : kind === "zero"
        ? 0
        : kind === "over"
          ? balance + rng.pick([1, 50, 200])
          : rng.pick([1, 40, balance]);
  const match = rng.pick([null, null, "positive", "enough", "money", "negative"]);
  const message = withdrawRaises({ balance, amount });
  const passes = message !== null && (match === null || message.includes(match));
  const call = `withdraw(${balance}, ${amount})`;
  const why =
    message === null
      ? `${call} returns ${balance - amount}, so nothing is raised`
      : match === null
        ? `${call} raises ValueError("${message}")`
        : message.includes(match)
          ? `${call} raises "${message}", which contains ${match}`
          : `${call} raises "${message}", which does not contain ${match}`;
  return { name, call: { balance, amount }, match, passes, why };
}

function raisesFile(tests: RaisesTest[]): string {
  const out = ["import pytest", "", "", ...WITHDRAW];
  for (const t of tests) {
    out.push(
      "",
      "",
      `def ${t.name}():`,
      `    with pytest.raises(ValueError${t.match === null ? "" : `, match="${t.match}"`}):`,
      `        withdraw(${t.call.balance}, ${t.call.amount})`,
    );
  }
  return lines(out);
}

const NAMES = ["test_a", "test_b", "test_c", "test_d", "test_e"];

function raisesTests(rng: Rng, n: number): RaisesTest[] {
  for (;;) {
    const ts = NAMES.slice(0, n).map((name) => raisesTest(rng, name));
    const passed = ts.filter((t) => t.passes).length;
    if (passed > 0 && passed < n) return ts;
  }
}

/** Expressions that raise, with the error each raises. */
const RAISERS: { make: (rng: Rng) => string; error: string }[] = [
  { make: (r) => `int("${r.pick(["4.5", "seven", "1,000", "0x1A"])}")`, error: "ValueError" },
  { make: (r) => `float("${r.pick(["1,5", "two", "3.4.5"])}")`, error: "ValueError" },
  { make: (r) => `"${r.pick(["abc", "hello", "pytest"])}".index("z")`, error: "ValueError" },
  { make: (r) => `[${r.pick(["10, 20, 30", "1, 2", "5"])}][${r.pick([3, 4, 7])}]`, error: "IndexError" },
  { make: () => `[].pop()`, error: "IndexError" },
  { make: (r) => `(${r.pick(["1, 2", "4, 5, 6"])})[${r.pick([5, 9])}]`, error: "IndexError" },
  { make: (r) => `{"a": ${r.int(1, 9)}}["${r.pick(["b", "A", "c"])}"]`, error: "KeyError" },
  { make: (r) => `{"x": ${r.int(1, 9)}}.pop("${r.pick(["y", "X"])}")`, error: "KeyError" },
  { make: (r) => `${r.int(2, 99)} / 0`, error: "ZeroDivisionError" },
  { make: (r) => `${r.int(2, 99)} % 0`, error: "ZeroDivisionError" },
  { make: (r) => `"total: " + ${r.int(2, 99)}`, error: "TypeError" },
  { make: (r) => `len(${r.int(10, 99)})`, error: "TypeError" },
  { make: () => `"5" * "2"`, error: "TypeError" },
  { make: () => `None.upper()`, error: "AttributeError" },
  { make: (r) => `(${r.int(2, 99)}).append(1)`, error: "AttributeError" },
];

const ERRORS = ["ValueError", "IndexError", "KeyError", "ZeroDivisionError", "TypeError", "AttributeError"];

/** Text for int(), and whether int() refuses it with ValueError. */
const INT_TEXTS: { text: string; raises: boolean }[] = [
  { text: "12", raises: false },
  { text: " 7 ", raises: false },
  { text: "-3", raises: false },
  { text: "+8", raises: false },
  { text: "1_000", raises: false },
  { text: "007", raises: false },
  { text: "4.5", raises: true },
  { text: "", raises: true },
  { text: "seven", raises: true },
  { text: "1__0", raises: true },
  { text: "0x1A", raises: true },
  { text: "3e2", raises: true },
  { text: "1,000", raises: true },
];

// ---------------------------------------------------------------------------
// pytest.approx

type ApproxCase = { actual: string; expected: string; rel: number | null; abs: number | null; passes: boolean };

const approxCall = (c: ApproxCase) =>
  `pytest.approx(${[c.expected, c.rel === null ? null : `rel=${c.rel}`, c.abs === null ? null : `abs=${c.abs}`].filter(Boolean).join(", ")})`;

/** An assert against approx that is clearly inside or clearly outside its tolerance, never on the edge. */
function approxCase(rng: Rng): ApproxCase {
  const expected = rng.pick([10, 25, 40, 120, 250, 800]);
  const setting = rng.pick(["default", "rel", "abs"] as const);
  const rel = setting === "rel" ? rng.pick([0.01, 0.001, 0.1]) : null;
  const abs = setting === "abs" ? rng.pick([0.5, 0.05, 2]) : null;
  const tolerance = approxTolerance(expected, rel, abs);
  const inside = rng.next() < 0.5;
  // A difference of a fifth of the tolerance, or five times it, written out exactly.
  const scale = Math.round(Math.log10(tolerance));
  const step = inside ? Math.pow(10, scale - 1) * rng.pick([1, 2]) : Math.pow(10, scale) * rng.pick([5, 8]);
  const sign = rng.pick([1, -1]);
  const digits = Math.max(0, -Math.floor(Math.log10(step)));
  const actualText = (expected + sign * step).toFixed(digits);
  const passes = approxEqual(Number(actualText), expected, rel, abs);
  return { actual: actualText, expected: `${expected}.0`, rel, abs, passes };
}

function approxFile(cs: ApproxCase[]): string {
  const out = ["import pytest"];
  cs.forEach((c, i) => out.push("", "", `def ${NAMES[i]}():`, `    assert ${c.actual} == ${approxCall(c)}`));
  return lines(out);
}

function approxCases(rng: Rng, n: number): ApproxCase[] {
  for (;;) {
    const cs = Array.from({ length: n }, () => approxCase(rng));
    const passed = cs.filter((c) => c.passes).length;
    if (passed > 0 && passed < n && new Set(cs.map((c) => c.actual + approxCall(c))).size === n) return cs;
  }
}

const tolWords = (c: ApproxCase) =>
  c.rel === null && c.abs !== null
    ? `abs=${c.abs} alone, so ${c.abs}`
    : c.rel !== null
      ? `${c.rel} of ${c.expected}, so ${dec(Math.round(c.rel * Number(c.expected) * 1e6), -6)}`
      : `a millionth of ${c.expected}, so ${dec(Number(c.expected), -6)}`;

const templates: Generator[] = [
  // pytest.raises.
  quick({
    id: "py.pytest-raises.withdraw",
    concept: "py.pytest-raises",
    slot: "pr-raises",
    seconds: 60,
    make(rng) {
      const ts = raisesTests(rng, 4);
      const passed = ts.filter((t) => t.passes).length;
      const right = String(passed);
      const item = number("pytest runs this file. How many tests pass?", passed, {
        code: raisesFile(ts),
        run: { pytest: "passed" },
        explanation: `${ts.map((t) => `${t.name}: ${t.why}, so it ${t.passes ? "passes" : "fails"}`).join(". ")}.`,
        hints: ["Which calls raise, and with which message?", "A match must be found in the message."],
      });
      return {
        ...item,
        wrong: mistakes(right, [String(4 - passed), "4", String(passed + 1), String(passed - 1), "0"]),
      };
    },
  }),
  quick({
    id: "py.pytest-raises.kind",
    concept: "py.pytest-raises",
    slot: "pr-raises",
    seconds: 35,
    make(rng) {
      const raiser = rng.pick(RAISERS);
      const expr = raiser.make(rng);
      const name = rng.pick(["test_lookup", "test_bad_input", "test_refused", "test_edge"]);
      const item = word(
        "This test fails with an error. Which error should `pytest.raises` name for the test to pass with the line inside it?",
        raiser.error,
        {
          code: lines([`def ${name}():`, `    ${expr}`]),
          run: { pytest: "crash" },
          explanation: `${expr} raises ${raiser.error}, so with pytest.raises(${raiser.error}): around it the test passes.`,
          hints: ["Work out what the line does, and why Python refuses it."],
        },
      );
      return { ...item, wrong: rng.shuffle(ERRORS.filter((e) => e !== raiser.error)).slice(0, 3) };
    },
  }),
  quick({
    id: "py.pytest-raises.int",
    concept: "py.pytest-raises",
    slot: "pr-match",
    seconds: 50,
    make(rng) {
      let picked: typeof INT_TEXTS;
      do picked = rng.shuffle(INT_TEXTS).slice(0, 4);
      while (picked.every((t) => t.raises) || picked.every((t) => !t.raises));
      const passed = picked.filter((t) => t.raises).length;
      const code = lines([
        "import pytest",
        ...picked.flatMap((t, i) => [
          "",
          "",
          `def ${NAMES[i]}():`,
          "    with pytest.raises(ValueError):",
          `        int(${JSON.stringify(t.text)})`,
        ]),
      ]);
      const right = String(passed);
      const item = number("pytest runs this file. How many tests pass?", passed, {
        code,
        run: { pytest: "passed" },
        explanation: `A test passes only if int refuses its text. ${picked
          .map((t) => `int(${JSON.stringify(t.text)}) ${t.raises ? "raises ValueError" : "is fine, so DID NOT RAISE"}`)
          .join("; ")}. int allows spaces at either end, a sign, and single underscores between digits.`,
        hints: ["Which texts can int read as a whole number?", "A test with nothing raised fails."],
      });
      return { ...item, wrong: mistakes(right, [String(4 - passed), "4", String(passed + 1), String(passed - 1)]) };
    },
  }),
  short({
    id: "py.pytest-raises.failed",
    concept: "py.pytest-raises",
    slot: "pr-match",
    seconds: 90,
    make(rng) {
      const ts = raisesTests(rng, 5);
      const failed = ts.filter((t) => !t.passes).length;
      return number("pytest runs this file. How many tests fail?", failed, {
        code: raisesFile(ts),
        run: { pytest: "failed" },
        explanation: `${ts
          .filter((t) => !t.passes)
          .map((t) => `${t.name} fails: ${t.why}`)
          .join(". ")}. The others raise what they expect.`,
        hints: ["For each call, does withdraw raise, and with which message?", "Does the match appear in the message?"],
      });
    },
  }),

  // pytest.approx.
  quick({
    id: "py.pytest-approx.tolerance",
    concept: "py.pytest-approx",
    slot: "pr-approx",
    seconds: 45,
    make(rng) {
      const m = rng.pick([12, 24, 25, 36, 48, 75, 150, 250]);
      const p = rng.pick([-1, 0, 1]);
      const expected = dec(m, p);
      const setting = rng.pick(["default", "rel", "abs"] as const);
      const k = rng.pick([2, 3]);
      const absValue = rng.pick(["0.5", "0.05", "2"]);
      const call =
        setting === "default"
          ? `pytest.approx(${expected})`
          : setting === "rel"
            ? `pytest.approx(${expected}, rel=${dec(1, -k)})`
            : `pytest.approx(${expected}, abs=${absValue})`;
      const right = setting === "default" ? dec(m, p - 6) : setting === "rel" ? dec(m, p - k) : absValue;
      const item = number(`How far from ${expected} may a value be and still equal \`${call}\`?`, Number(right), {
        check: `__import__("pytest").${call.replace("pytest.", "")}.tolerance`,
        explanation:
          setting === "default"
            ? `The default tolerance is a millionth of the expected value: ${expected} × 0.000001 = ${right}.`
            : setting === "rel"
              ? `rel=${dec(1, -k)} makes it that fraction of the expected value: ${expected} × ${dec(1, -k)} = ${right}.`
              : `abs given on its own is the whole tolerance: ${absValue}. The relative tolerance is not used.`,
        hints: ["Is the tolerance a fraction of the expected value, or an amount?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          dec(m, p - 6),
          dec(m, p - k),
          dec(m, p - 3),
          setting === "rel" ? dec(1, -k) : dec(1, -6),
          absValue,
          dec(m, p - 1),
        ]),
      };
    },
  }),
  quick({
    id: "py.pytest-approx.passes",
    concept: "py.pytest-approx",
    slot: "pr-tolerance",
    seconds: 60,
    make(rng) {
      const cs = approxCases(rng, 4);
      const passed = cs.filter((c) => c.passes).length;
      const right = String(passed);
      const item = number("pytest runs this file. How many tests pass?", passed, {
        code: approxFile(cs),
        run: { pytest: "passed" },
        explanation: cs
          .map(
            (c, i) =>
              `${NAMES[i]}: the tolerance is ${tolWords(c)}, and ${c.actual} is ${c.passes ? "within" : "further than"} that from ${c.expected}`,
          )
          .join(". ")
          .concat("."),
        hints: ["Work out each tolerance first.", "Then compare it with how far apart the two values are."],
      });
      return { ...item, wrong: mistakes(right, [String(4 - passed), "4", String(passed + 1), String(passed - 1)]) };
    },
  }),
  quick({
    id: "py.pytest-approx.repr",
    concept: "py.pytest-approx",
    slot: "pr-approx",
    seconds: 45,
    make(rng) {
      const expected = rng.pick([2.4, 0.3, 12.5, 1500.0, 250.0, 0.0, 3.6, 0.8, 64.0]);
      const setting = rng.pick(["default", "default", "rel", "abs"] as const);
      const rel = setting === "rel" ? rng.pick([0.01, 0.001, 0.05]) : null;
      const abs = setting === "abs" ? rng.pick([0.1, 0.005, 0.25]) : null;
      const text = Number.isInteger(expected) ? `${expected}.0` : String(expected);
      const args = [text, rel === null ? null : `rel=${rel}`, abs === null ? null : `abs=${abs}`].filter(Boolean);
      const right = approxRepr(expected, rel, abs);
      const item = output(lines(["import pytest", "", `print(pytest.approx(${args.join(", ")}))`]), right, {
        explanation: `pytest writes an approx as the expected value, ±, and the tolerance: here ${approxTolerance(expected, rel, abs)}, written with one decimal and an exponent when it is below 0.001, as a plain number otherwise.`,
        hints: ["Work out the tolerance first.", "A tolerance below 0.001 is written like 2.4e-06."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          approxRepr(expected),
          `${text} ± 1.0e-06`,
          `${text} ± 1.0e-12`,
          approxRepr(expected, rel === null ? 0.01 : null, abs === null ? 0.1 : null),
          `${text} ± ${rel ?? abs ?? "1e-06"}`,
        ]),
      };
    },
  }),
  short({
    id: "py.pytest-approx.failed",
    concept: "py.pytest-approx",
    slot: "pr-tolerance",
    seconds: 90,
    make(rng) {
      const cs = approxCases(rng, 5);
      const failed = cs.filter((c) => !c.passes).length;
      return number("pytest runs this file. How many tests fail?", failed, {
        code: approxFile(cs),
        run: { pytest: "failed" },
        explanation: cs
          .map(
            (c, i) =>
              `${NAMES[i]}: the tolerance is ${tolWords(c)}, and ${c.actual} is ${c.passes ? "within it, a pass" : "further off, a failure"}`,
          )
          .join(". ")
          .concat("."),
        hints: ["Work out each tolerance first.", "Then compare it with how far apart the two values are."],
      });
    },
  }),
  short({
    id: "py.pytest-approx.smallest-rel",
    concept: "py.pytest-approx",
    slot: "pr-tolerance",
    seconds: 75,
    make(rng) {
      const expected = rng.pick([20, 40, 50, 80, 200, 250, 400, 500]);
      const per = rng.pick([1, 2, 3, 4, 5, 6, 8, 10]);
      const diff = (expected * per) / 100;
      const actual = expected + rng.pick([1, -1]) * diff;
      const right = per / 100;
      return number(
        `In \`assert ${actual} == pytest.approx(${expected}, rel=r)\`, \`rel=r\` allows a gap of \`r\` times ${expected}. For which \`r\` is the allowed gap exactly the gap between the two numbers? Give it as a decimal.`,
        right,
        {
          check: `abs(${actual} - ${expected}) / ${expected}`,
          explanation: `The two are ${diff} apart, and rel=r allows r × ${expected}. So r × ${expected} = ${diff}, and r = ${diff} ÷ ${expected} = ${right}: any smaller r fails, any larger one passes.`,
          hints: ["How far apart are the two values?", `What fraction of ${expected} is that?`],
        },
      );
    },
  }),
];

export const generators = generated(templates);
