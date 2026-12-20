import "server-only";
import { choice, number, output, program, pyText, quick, short, slow, withTries } from "@/content/make";
import { prints, stops, two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");
const capital = (word: string) => word[0].toUpperCase() + word.slice(1);

/** Questions on True and False, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.comparisons.values",
    concept: "py.comparisons",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-mixed",
    version: "1",
    make(rng) {
      const a = rng.int(2, 30);
      const b = rng.int(2, 30);
      const [w1, w2] = two(rng, WORDS);
      const upper = rng.next() < 0.5;
      const left = upper ? capital(w1) : w1;
      const n = rng.int(10, 99);
      const m = rng.int(2, 9);
      const lines = rng
        .shuffle([
          { code: `print(a < b, a >= b)`, out: `${py(a < b)} ${py(a >= b)}` },
          { code: `print(a % 2 == 0, b % 2 != 0)`, out: `${py(a % 2 === 0)} ${py(b % 2 !== 0)}` },
          { code: `print("${left}" < "${w2}")`, out: py(left < w2) },
          { code: `print("${n}" < "${m}", ${n} < ${m})`, out: `${py(String(n) < String(m))} ${py(n < m)}` },
          { code: `print(a == a * 1.0, "${a}" == a)`, out: "True False" },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `a = ${a}\nb = ${b}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          'Every comparison gives True or False. Numbers compare by value, whatever their type, but text never equals a number. Text compares character by character from the left, by code point: digits before capitals, capitals before small letters, so "10" < "9" is True.',
        hints: [
          "Work out each comparison on its own.",
          "Text compares one character at a time from the left, and every capital comes before every small letter.",
        ],
      };
    },
  },
  {
    id: "py.boolean-logic.combine",
    concept: "py.boolean-logic",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-count",
    version: "1",
    make(rng) {
      const x = rng.int(0, 12);
      const y = rng.int(0, 12);
      const p = rng.int(2, 10);
      const q = rng.int(2, 10);
      const lo = rng.int(0, 8);
      const hi = lo + rng.int(2, 6);
      const lines = rng
        .shuffle([
          { code: `print(x > ${p} and y < ${q})`, out: py(x > p && y < q) },
          { code: `print(x > ${p} or y < ${q})`, out: py(x > p || y < q) },
          { code: `print(not x == y or y > x)`, out: py(!(x === y) || y > x) },
          { code: `print(${lo} <= x < ${hi})`, out: py(lo <= x && x < hi) },
          { code: `print(x < ${p} or y < ${q} and x == y)`, out: py(x < p || (y < q && x === y)) },
          { code: `print(not (x > ${p} and y > ${q}))`, out: py(!(x > p && y > q)) },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `x = ${x}\ny = ${y}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "and needs both sides True; or needs at least one. Comparisons are worked out first, then not, then and, then or. A chain such as 2 <= x < 6 is True only when every link is.",
        hints: ["Work out each comparison first, then combine them.", "and comes before or, and not before both."],
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
type Row = { code: string; out: string };
const run = (rows: Row[]) => ({
  code: lines(rows.map((r) => `print(${r.code})`)),
  out: rows.map((r) => r.out).join("\n"),
});
const PAIRS = [
  ["ready", "checked"],
  ["raining", "cold"],
  ["saved", "shared"],
  ["trained", "tested"],
  ["late", "busy"],
] as const;

const more: Generator[] = [
  // Comparisons.
  quick({
    id: "py.comparisons.int-float",
    concept: "py.comparisons",
    slot: "bo-compare",
    difficulty: -0.5,
    make(rng) {
      const [a, b, c] = [rng.int(2, 12), rng.int(2, 12), rng.int(2, 30)];
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${c} == ${c}.0`, out: "True" },
            { code: `${a * b} / ${b} == ${a}`, out: "True" },
            { code: `${a} * ${b} != ${a * b}`, out: "False" },
            { code: `${a} + ${b} >= ${a * b}`, out: py(a + b >= a * b) },
            { code: `${c} < ${c}`, out: "False" },
            { code: `${c} <= ${c}`, out: "True" },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "Numbers compare by value, whatever their type, so a whole number equals the same number written as a float. Arithmetic is worked out before the comparison. < is False when the two sides are equal, and <= is True.",
        hints: ["Work out any arithmetic on each side first.", "Does < allow the two sides to be equal? Does <=?"],
      });
    },
  }),
  quick({
    id: "py.comparisons.divides",
    concept: "py.comparisons",
    slot: "bo-even",
    make(rng) {
      const d = rng.pick([3, 4, 5, 6, 7, 9]);
      const first = d * rng.int(2, Math.floor(99 / d));
      const [second, third] = [rng.int(10, 99), rng.int(10, 99)];
      const { code, out } = run(
        rng.shuffle([
          { code: `${first} % ${d} == 0`, out: "True" },
          { code: `${second} % ${d} == 0`, out: py(second % d === 0) },
          { code: `${third} % 2 == 1`, out: py(third % 2 === 1) },
        ]),
      );
      return output(code, out, {
        explanation: `n % d == 0 asks whether d divides n exactly, since the remainder is then 0. n % 2 == 1 asks whether n is odd. Here ${first} = ${d} × ${first / d}, ${second} leaves remainder ${second % d} on dividing by ${d}, and ${third} leaves remainder ${third % 2} on dividing by 2.`,
        hints: ["Work out each remainder first.", "Then compare the remainder with the number on the right."],
      });
    },
  }),
  quick({
    id: "py.comparisons.text-and-number",
    concept: "py.comparisons",
    slot: "bo-mixed",
    make(rng) {
      const n = rng.int(2, 99);
      const c = rng.pick([
        { code: `print("${n}" == ${n})`, right: prints("False") },
        { code: `print("${n}" < ${n + rng.int(1, 9)})`, right: stops("TypeError") },
        { code: `print(int("${n}") == ${n})`, right: prints("True") },
        { code: `print("${n}" == str(${n}))`, right: prints("True") },
        { code: `print(${n} >= "${n}")`, right: stops("TypeError") },
        { code: `print("${n}" != ${n})`, right: prints("True") },
      ]);
      return choice(
        rng,
        "What happens when this runs?",
        c.right,
        [prints("True"), prints("False"), stops("TypeError"), stops("ValueError")],
        {
          code: `${c.code}\n`,
          run: c.right.startsWith("It stops") ? "error" : "stdout",
          explanation:
            "Text is never equal to a number, so == between them is False and != is True. Python refuses to put text and a number in order, so <, <=, > and >= between them stop with TypeError. Converting one side first, with int or str, makes both sides the same type.",
          hints: [
            "What type is each side?",
            "Asking whether two values are equal is always allowed. Asking which comes first is not.",
          ],
        },
      );
    },
  }),
  short({
    id: "py.comparisons.text-order",
    seconds: 120,
    concept: "py.comparisons",
    slot: "bo-strings",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const [n, m] = [rng.int(10, 99), rng.int(2, 9)];
      const { code, out } = run(
        rng
          .shuffle([
            { code: `"${capital(w1)}" < "${w2}"`, out: py(capital(w1) < w2) },
            { code: `"${w1}" < "${w1}s"`, out: "True" },
            { code: `"${n}" < "${m}"`, out: py(String(n) < String(m)) },
            { code: `"${w2}" == "${capital(w2)}"`, out: "False" },
            { code: `"${w1}" > "${w2}"`, out: py(w1 > w2) },
            { code: `"${m}" < "${capital(w1)}"`, out: "True" },
          ])
          .slice(0, 4),
      );
      return output(code, out, {
        explanation:
          "Python compares text one character at a time from the left, by code point: digits come before capitals, and capitals before small letters. When one string runs out first, as a word does against its plural, the shorter one comes first. A capital is a different character from its small letter, so the two are never equal.",
        hints: [
          "Compare the first characters; move on only if they are the same.",
          "Digits, then capitals, then small letters.",
        ],
      });
    },
  }),
  slow({
    id: "py.comparisons.fix-even",
    concept: "py.comparisons",
    slot: "bo-fix-vote",
    make(rng) {
      const name = rng.pick(["steps", "count", "total", "rows", "tokens"]);
      const wrong = rng.pick([`${name} % 2 == 1`, `${name} / 2 == 0`, `${name} // 2 == 0`]);
      let n = rng.int(10, 999);
      if (!wrong.includes("% 2 == 1") && n % 2 === 1) n += 1;
      const even = py(n % 2 === 0);
      return program(
        `This program should say whether \`${name}\` is even, but it gets it wrong. Fix the comparison so that it works for any whole number.`,
        {
          fileName: "even.py",
          starterCode: `${name} = ${n}\nis_even = ${wrong}\nprint(f"${name} is even: {is_even}")\n`,
          tests: withTries(
            `def test_value_unchanged():\n    expect_equal(${name}, ${n})\n\n\ndef test_is_even():\n    expect_equal(is_even, ${even})\n\n\ndef test_line():\n    expect_equal(output(), "${name} is even: ${even}\\n")\n`,
            [n + 1, 0, 1, -7, 2 * rng.int(500, 4999)].map((k) => ({
              set: { [name]: `${k}` },
              names: { is_even: py(k % 2 === 0) },
              prints: `${name} is even: ${py(k % 2 === 0)}\n`,
            })),
          ),
        },
        `${name} = ${n}\nis_even = ${name} % 2 == 0\nprint(f"${name} is even: {is_even}")\n`,
        [
          "A number is even when dividing it by 2 leaves nothing over.",
          "Which operator gives the remainder, and what should the remainder be?",
        ],
      );
    },
  }),
  slow({
    id: "py.comparisons.write-length",
    concept: "py.comparisons",
    slot: "bo-fix-vote",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const password = `${w1}${rng.int(1, 99)}${rng.next() < 0.5 ? w2 : ""}`;
      const least = rng.pick([8, 10, 12, 14, 16]);
      const ok = py(password.length >= least);
      return program(
        `A password needs at least ${least} characters. Set \`long_enough\` to whether \`password\` has enough, as a bool, then print \`Long enough: ${ok}\` from it. Your comparison should work for any password.`,
        {
          fileName: "password.py",
          starterCode: `# A password needs at least ${least} characters.\npassword = "${password}"\n`,
          tests: withTries(
            `def test_password_unchanged():\n    expect_equal(password, "${password}")\n\n\ndef test_long_enough_is_a_bool():\n    expect_equal(type(long_enough), bool)\n\n\ndef test_long_enough():\n    expect_equal(long_enough, ${ok})\n\n\ndef test_line():\n    expect_equal(output(), "Long enough: ${ok}\\n")\n`,
            [least - 1, least, least + rng.int(1, 9), 0].map((k) => ({
              set: { password: pyText("correcthorsebatterystaple".slice(0, k)) },
              names: { long_enough: py(k >= least) },
              prints: `Long enough: ${py(k >= least)}\n`,
            })),
          ),
        },
        `# A password needs at least ${least} characters.\npassword = "${password}"\nlong_enough = len(password) >= ${least}\nprint(f"Long enough: {long_enough}")\n`,
        ["len gives the number of characters in a string.", "At least means the length itself is allowed too."],
      );
    },
  }),

  // and, or and not.
  quick({
    id: "py.boolean-logic.truth-table",
    concept: "py.boolean-logic",
    slot: "bo-logic",
    difficulty: -0.5,
    make(rng) {
      const [p, q] = rng.pick(PAIRS);
      const [a, b] = [rng.next() < 0.5, rng.next() < 0.5];
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${p} and ${q}`, out: py(a && b) },
            { code: `${p} or ${q}`, out: py(a || b) },
            { code: `not ${p}`, out: py(!a) },
            { code: `not ${q} and ${p}`, out: py(!b && a) },
            { code: `not (${p} or ${q})`, out: py(!(a || b)) },
            { code: `${p} or not ${q}`, out: py(a || !b) },
          ])
          .slice(0, 3),
      );
      return output(`${p} = ${py(a)}\n${q} = ${py(b)}\n${code}`, out, {
        explanation: `${p} is ${py(a)} and ${q} is ${py(b)}. and is True only when both sides are, or when at least one is, and not flips a value. not applies to the value just after it, before and or or.`,
        hints: ["Replace each name with its value first.", "Work out any not, then and, then or."],
      });
    },
  }),
  quick({
    id: "py.boolean-logic.chain",
    concept: "py.boolean-logic",
    slot: "bo-range",
    make(rng) {
      const x = rng.int(0, 30);
      const lo = rng.int(0, 20);
      const hi = lo + rng.int(3, 12);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${lo} <= x < ${hi}`, out: py(lo <= x && x < hi) },
            { code: `${lo} < x <= ${hi}`, out: py(lo < x && x <= hi) },
            { code: `x < ${lo} or x >= ${hi}`, out: py(x < lo || x >= hi) },
            { code: `${lo} <= x <= ${hi} and x % 2 == 0`, out: py(lo <= x && x <= hi && x % 2 === 0) },
          ])
          .slice(0, 3),
      );
      return output(`x = ${x}\n${code}`, out, {
        explanation: `A chain such as ${lo} <= x < ${hi} means ${lo} <= x and x < ${hi}, so it is True only when every link is. With x = ${x}, check each link in turn.`,
        hints: ["Split each chain into its two comparisons.", "Is x allowed to equal the number at each end?"],
      });
    },
  }),
  quick({
    id: "py.boolean-logic.chain-count",
    concept: "py.boolean-logic",
    slot: "bo-range",
    make(rng) {
      const lo = rng.int(-10, 30);
      const hi = lo + rng.int(2, 25);
      const [left, right] = [rng.pick(["<", "<="]), rng.pick(["<", "<="])];
      const count = hi - lo + 1 - (left === "<" ? 1 : 0) - (right === "<" ? 1 : 0);
      return number(
        `x is a whole number. For how many values of x is \`${lo} ${left} x ${right} ${hi}\` True?`,
        count,
        {
          explanation: `From ${lo} to ${hi} inclusive there are ${hi - lo + 1} whole numbers. ${left === "<" ? `${lo} itself is left out, since < does not allow equality.` : `${lo} itself is in, since <= allows equality.`} ${right === "<" ? `${hi} is left out too.` : `${hi} is in too.`} That leaves ${count}.`,
          hints: [
            "Count the whole numbers from one end to the other, both ends included.",
            "Then take off each end that < leaves out.",
          ],
          check: `len([x for x in range(${lo - 1}, ${hi + 2}) if ${lo} ${left} x ${right} ${hi}])`,
        },
      );
    },
  }),
  quick({
    id: "py.boolean-logic.guard",
    concept: "py.boolean-logic",
    slot: "bo-short-circuit",
    make(rng) {
      const name = rng.pick(["count", "n", "batch", "total"]);
      const v = rng.next() < 0.5 ? 0 : rng.int(1, 9);
      const [y, k] = [rng.int(10, 99), rng.int(2, 9)];
      const big = v !== 0 && y / v > k;
      const form = rng.pick([
        { code: `${name} != 0 and ${y} / ${name} > ${k}`, right: prints(py(big)) },
        { code: `${name} == 0 or ${y} / ${name} > ${k}`, right: prints(py(v === 0 || big)) },
        {
          code: `${y} / ${name} > ${k} and ${name} != 0`,
          right: v === 0 ? stops("ZeroDivisionError") : prints(py(big)),
        },
      ]);
      return choice(
        rng,
        "What happens when this runs?",
        form.right,
        [prints("True"), prints("False"), stops("ZeroDivisionError"), stops("TypeError")],
        {
          code: `${name} = ${v}\nprint(${form.code})\n`,
          run: form.right.startsWith("It stops") ? "error" : "stdout",
          explanation: `Python works from the left and stops once it knows the answer: a False on the left of and, or a True on the left of or, settles the whole, and the right side is never worked out. Here ${name} is ${v}, so work out the left side first and see whether the right side is ever reached.`,
          hints: ["Work out the left-hand side first.", "Does Python need the right-hand side to know the answer?"],
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
