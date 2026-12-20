import "server-only";
import { counted, number, output, program, quick, short, slow, withTries } from "@/content/make";
import { commas, gcd, pyFloat, two } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");

/** How Python prints a Fraction: 3/4, -3/4, or a whole number on its own. */
function fractionText(p: number, q: number): string {
  const g = gcd(p, q);
  const [a, b] = [p / g, q / g];
  return b === 1 ? String(a) : `${a}/${b}`;
}

/** Questions on Floats as they really are, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.float-representation.exact",
    concept: "py.float-representation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-sci",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const m = rng.int(2, 5);
        let k = rng.int(1, 2 ** m - 1);
        if (k % 2 === 0) k += 1;
        // Built as text, so no float arithmetic touches the digits shown.
        const right = `${rng.int(0, 9)}.${String(k / 2 ** m).slice(2)}`;
        const wrong = new Set<string>();
        while (wrong.size < 3) {
          const n = rng.int(1, 99);
          if (n % 25 !== 0) wrong.add(`${rng.int(0, 9)}.${String(n).padStart(2, "0").replace(/0$/, "")}`);
        }
        const { options, correct } = shuffled(rng, right, [...wrong]);
        return {
          prompt: "Which of these numbers can a float store exactly?",
          question: { kind: "choice", options },
          key: { kind: "choice", correct, options: options.length },
          explanation: `A float stores a whole number times a power of 2, so only fractions whose denominator is a power of 2 are exact. ${right} has fractional part ${k}/${2 ** m}; each of the others needs a 5 in its denominator, so its binary digits go on for ever.`,
          hints: ["Write each fractional part as a fraction in simplest form.", "Which denominator is a power of 2?"],
        };
      }
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const c = rng.pick([5, 25, 75]);
      const lines = rng.shuffle([
        { code: `print(0.${a} + 0.${b})`, out: pyFloat(Number(`0.${a}`) + Number(`0.${b}`)) },
        { code: `print(0.${c} + 0.${c})`, out: pyFloat(Number(`0.${c}`) * 2) },
      ]);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "Tenths are not exact in binary, so each is stored slightly off, and the sum may land on a float that prints with a long tail. Halves and quarters are exact, so their sums print cleanly. Python prints the shortest decimal that reads back as the same float.",
        hints: [
          `Is 0.${a} stored exactly? Is 0.${c}?`,
          "A sum of slightly-off tenths need not land on the float nearest the true answer.",
        ],
      };
    },
  },
  {
    id: "py.float-comparison.isclose",
    concept: "py.float-comparison",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-isclose",
    version: "1",
    make(rng) {
      let a = rng.int(1, 9);
      let b = rng.int(1, 9);
      // Mostly pairs whose float sum misses, so the question has teeth.
      for (let tries = 0; tries < 10 && Number(`0.${a}`) + Number(`0.${b}`) === (a + b) / 10; tries++) {
        a = rng.int(1, 9);
        b = rng.int(1, 9);
      }
      const total = (a + b) / 10;
      const x = Number(`0.${a}`) + Number(`0.${b}`);
      const literal = String(total);
      const equal = x === Number(literal);
      const lines = rng
        .shuffle([
          { code: `print(x == ${literal})`, out: py(equal) },
          { code: `print(math.isclose(x, ${literal}))`, out: "True" },
          { code: `print(math.isclose(x - ${literal}, 0))`, out: py(equal) },
          { code: `print(math.isclose(x - ${literal}, 0, abs_tol=1e-12))`, out: "True" },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: {
          kind: "output",
          code: `import math\n\nx = 0.${a} + 0.${b}\n${lines.map((l) => l.code).join("\n")}\n`,
        },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `As a float, 0.${a} + 0.${b} is ${pyFloat(x)}, which ${equal ? "happens to be" : "is not"} exactly the float ${literal}. math.isclose allows a relative difference of a billionth, so it says True. Near 0 a relative tolerance is no help, because a billionth of 0 is 0: comparing with 0 needs abs_tol.`,
        hints: [
          `What is 0.${a} + 0.${b} as a float?`,
          "math.isclose(a, 0) is True only when a is exactly 0, unless abs_tol is given.",
        ],
      };
    },
  },
  {
    id: "py.exact-fractions.fraction",
    concept: "py.exact-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-true-value",
    version: "1",
    make(rng) {
      const [b, d] = [rng.int(2, 9), rng.int(2, 9)];
      const [a, c] = [rng.int(1, b * 2), rng.int(1, d * 2)];
      const k = rng.int(2, 6);
      const [p, q] = [rng.int(1, 8), rng.int(2, 9)];
      const op = rng.pick(["+", "-", "*"] as const);
      const [num, den] = op === "+" ? [a * d + c * b, b * d] : op === "-" ? [a * d - c * b, b * d] : [a * c, b * d];
      const power = rng.int(55, 70);
      const lines = rng
        .shuffle([
          { code: `print(Fraction(${a}, ${b}) ${op} Fraction(${c}, ${d}))`, out: fractionText(num, den) },
          { code: `print(Fraction(${p * k}, ${q * k}))`, out: fractionText(p, q) },
          { code: `print(2 ** ${power} + 1)`, out: String(BigInt(2) ** BigInt(power) + BigInt(1)) },
        ])
        .slice(0, 2);
      return {
        prompt: "What does this program print?",
        question: {
          kind: "output",
          code: `from fractions import Fraction\n\n${lines.map((l) => l.code).join("\n")}\n`,
        },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "A Fraction keeps an exact numerator and denominator, always in simplest form, and prints as p/q, or as a whole number when the denominator is 1. An int is exact at any size: Python keeps every digit.",
        hints: [
          "Work the fraction out exactly, as on paper, then simplify.",
          "An int never loses digits, however large.",
        ],
      };
    },
  },
];

const F = '__import__("fractions").Fraction';
const lines = (xs: string[]) => xs.join("\n") + "\n";
type Row = { code: string; out: string };
const run = (rows: Row[]) => ({
  code: lines(rows.map((r) => `print(${r.code})`)),
  out: rows.map((r) => r.out).join("\n"),
});
const ORDINAL = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth"];

/** How Python prints any float, scientific notation included. */
function pyRepr(x: number): string {
  const size = Math.abs(x);
  if (size !== 0 && (size < 1e-4 || size >= 1e16)) {
    const [mantissa, exponent] = x.toExponential().split("e");
    const e = Number(exponent);
    return `${mantissa}e${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")}`;
  }
  return pyFloat(x);
}

/** math.isclose, step for step, so the same floats give the same answer. */
function isclose(a: number, b: number, relTol = 1e-9, absTol = 0): boolean {
  const diff = Math.abs(b - a);
  return diff <= Math.abs(relTol * b) || diff <= Math.abs(relTol * a) || diff <= absTol;
}

/** A decimal written as text, as an exact fraction in Python's style. */
function decimalFraction(text: string): string {
  const places = text.includes(".") ? text.split(".")[1].length : 0;
  return fractionText(Number(text.replace(".", "")), 10 ** places);
}

const more: Generator[] = [
  // How a float stores a number.
  quick({
    id: "py.float-representation.exact-sums",
    concept: "py.float-representation",
    slot: "fl-sum",
    difficulty: -0.5,
    make(rng) {
      const x = rng.int(1, 15) / 8;
      const y = rng.int(1, 7) / 4;
      const z = rng.int(1, 5) / 2;
      const [X, Y, Z] = [x, y, z].map(pyFloat);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${X} + ${Y}`, out: pyFloat(x + y) },
            { code: `${X} + ${Y} == ${pyFloat(x + y)}`, out: "True" },
            { code: `${Z} - ${X}`, out: pyFloat(z - x) },
            { code: `${X} * 4`, out: pyFloat(x * 4) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "Halves, quarters and eighths have a power of 2 below the line, so a float stores each of them exactly. Sums, differences and small multiples of them are exact too, so every answer comes out exactly and prints as the plain decimal.",
        hints: [
          "Is each number a whole number of eighths?",
          "Exact numbers give exact answers, so work them out as on paper.",
        ],
      });
    },
  }),
  quick({
    id: "py.float-representation.sci",
    concept: "py.float-representation",
    slot: "fl-sci",
    make(rng) {
      const m = () => rng.pick(["1", "1.5", "2.5", "3", "4.2", "6.75", "8", "9.1"]);
      const rows = [
        `${m()}e${rng.int(16, 25)}`,
        `${m()}e-${rng.int(5, 12)}`,
        `${m()}e${rng.int(2, 8)}`,
        `${m()}e-${rng.int(1, 3)}`,
      ];
      const { code, out } = run(
        rng
          .shuffle(rows)
          .slice(0, 3)
          .map((literal) => ({ code: literal, out: pyRepr(Number(literal)) })),
      );
      return output(code, out, {
        explanation:
          "Python prints a float plainly when it is at least 0.0001 and below 10 to the 16, with .0 after a whole number. Outside that range it uses scientific notation, with e+ or e- and at least two digits of power, such as 1e-05.",
        hints: ["Work out the size of each number first.", "Is it below 0.0001, or 10 to the 16 or more?"],
      });
    },
  }),
  quick({
    id: "py.float-representation.big-int",
    concept: "py.float-representation",
    slot: "fl-figures",
    make(rng) {
      const d = rng.int(1, 9);
      const k = rng.int(17, 20);
      const whole = `${d}${"0".repeat(k)}`;
      const float = `${d}e${k}`;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${whole} + 1`, out: `${d}${"0".repeat(k - 1)}1` },
            { code: `${float} + 1 == ${float}`, out: Number(float) + 1 === Number(float) ? "True" : "False" },
            { code: `${whole} + 1 == ${whole}`, out: "False" },
            { code: `${float} + 1`, out: pyRepr(Number(float) + 1) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation: `${d} × 10 to the ${k} needs ${k + 1} significant figures once 1 is added, more than the 16 or so a float keeps, so as a float the 1 is lost. As an int, every digit is kept, so the 1 stays.`,
        hints: ["Which numbers are ints and which are floats?", "How many significant figures does a float keep?"],
      });
    },
  }),
  quick({
    id: "py.float-representation.e-whole",
    concept: "py.float-representation",
    slot: "fl-sci",
    make(rng) {
      const m = rng.pick(["1.5", "2.5", "3.2", "4.75", "7", "9.05", "6.4", "1.25"]);
      const k = rng.int(3, 9);
      const value = Number(`${m}e${k}`);
      return number(`What number does \`${m}e${k}\` stand for? Write it out in full.`, value, {
        explanation: `e${k} means times 10 to the power ${k}, so move the point ${k} places to the right: ${m} becomes ${commas(value)}.`,
        hints: ["e stands for times ten to the power.", "Multiplying by 10 moves the point one place right."],
        check: `${m}e${k}`,
      });
    },
  }),
  short({
    id: "py.float-representation.count-exact",
    seconds: 75,
    concept: "py.float-representation",
    slot: "fl-sum",
    make(rng) {
      const exact = () => {
        const m = rng.int(1, 4);
        let k = rng.int(1, 2 ** m - 1);
        if (k % 2 === 0) k += 1;
        return String(k / 2 ** m);
      };
      const inexact = () => {
        let n = rng.int(1, 99);
        while (n % 25 === 0) n = rng.int(1, 99);
        return String(n / 100);
      };
      const many = rng.int(1, 4);
      const list = rng.shuffle([...Array.from({ length: many }, exact), ...Array.from({ length: 5 - many }, inexact)]);
      // A hundredth that is not a whole number of quarters keeps a 5 below the line, so only the first kind is exact.
      const count = many;
      return number(
        `How many of these numbers can a float store exactly? ${list.map((s) => `\`${s}\``).join(", ")}`,
        count,
        {
          explanation: `A float holds a whole number over a power of 2, so only fractions with a power of 2 below the line are exact. In simplest form: ${list.map((s) => `${s} = ${decimalFraction(s)}`).join(", ")}. So ${count} ${count === 1 ? "is" : "are"} exact.`,
          hints: [
            "Write each as a fraction in its simplest form.",
            "Is the denominator a power of 2, or does it have a factor of 5?",
          ],
          check: `sum(1 for s in ${JSON.stringify(list)} if ${F}(s) == ${F}(float(s)))`,
        },
      );
    },
  }),
  short({
    id: "py.float-representation.binary-places",
    seconds: 75,
    concept: "py.float-representation",
    slot: "fl-sum",
    make(rng) {
      const m = rng.int(2, 6);
      let k = rng.int(1, 2 ** m - 1);
      if (k % 2 === 0) k += 1;
      return number(
        `$${k / 2 ** m} = \\frac{${k}}{${2 ** m}}$. How many binary places after the point does it need?`,
        m,
        {
          explanation: `Binary places are worth a half, a quarter, an eighth and so on, so the ${ORDINAL[m]} place is worth 1/${2 ** m}. ${k} is odd, so ${k}/${2 ** m} cannot be written with bigger pieces alone: it needs the place worth 1/${2 ** m}, the ${ORDINAL[m]}, and no more.`,
          hints: ["What is each binary place after the point worth?", `Which place is worth 1/${2 ** m}?`],
          check: `(${2 ** m}).bit_length() - 1`,
        },
      );
    },
  }),
  short({
    id: "py.float-representation.fifty-three",
    seconds: 105,
    concept: "py.float-representation",
    slot: "fl-figures",
    make(rng) {
      const [small, big] = [rng.int(30, 52), rng.int(54, 64)];
      const { code, out } = run(
        rng.shuffle([
          { code: `2.0 ** ${small} + 1 == 2.0 ** ${small}`, out: 2 ** small + 1 === 2 ** small ? "True" : "False" },
          { code: `2.0 ** ${big} + 1 == 2.0 ** ${big}`, out: 2 ** big + 1 === 2 ** big ? "True" : "False" },
          { code: `2 ** ${big} + 1 == 2 ** ${big}`, out: "False" },
        ]),
      );
      return output(code, out, {
        explanation: `A float keeps 53 binary digits. 2 to the ${small}, plus 1, needs ${small + 1} binary digits, which fit, so the 1 is kept. 2 to the ${big}, plus 1, needs ${big + 1}, so the float drops the 1 and is unchanged. An int keeps every digit, so it never drops the 1.`,
        hints: ["How many binary digits does a float keep?", "How many binary digits does 2 to the n, plus 1, need?"],
      });
    },
  }),

  // Comparing floats.
  quick({
    id: "py.float-comparison.rel-tol",
    concept: "py.float-comparison",
    slot: "fl-isclose",
    make(rng) {
      const s = rng.pick([3, 4, 5, 6, 7, 11, 12]);
      const n = rng.int(10 ** s, 2 * 10 ** s);
      let t = rng.int(2, 13);
      while (t === s) t = rng.int(2, 13);
      const { code, out } = run(
        rng.shuffle([
          { code: `math.isclose(${n}, ${n + 1})`, out: isclose(n, n + 1) ? "True" : "False" },
          {
            code: `math.isclose(${n}, ${n + 1}, rel_tol=1e-${t})`,
            out: isclose(n, n + 1, Number(`1e-${t}`)) ? "True" : "False",
          },
          { code: `math.isclose(${n}, ${n + 1}, abs_tol=1)`, out: "True" },
        ]),
      );
      return output(`import math\n\n${code}`, out, {
        explanation: `The two numbers differ by 1, which is about 1 part in ${commas(n)}. math.isclose allows a billionth of the larger number unless rel_tol says otherwise, and abs_tol=1 allows a difference of 1 whatever the size.`,
        hints: [
          "How big is a difference of 1, compared with the numbers?",
          "Compare that with the tolerance: a billionth, or 10 to the minus rel_tol's power.",
        ],
      });
    },
  }),
  quick({
    id: "py.float-comparison.abs-tol",
    concept: "py.float-comparison",
    slot: "fl-isclose",
    make(rng) {
      const [m, k] = [rng.int(1, 9), rng.int(10, 18)];
      let t = rng.int(6, 20);
      while (Math.abs(t - k) < 2) t = rng.int(6, 20);
      const x = Number(`${m}e-${k}`);
      const inside = isclose(x, 0, 1e-9, Number(`1e-${t}`));
      const { code, out } = run(
        rng
          .shuffle([
            { code: "x == 0", out: "False" },
            { code: "math.isclose(x, 0)", out: "False" },
            { code: `math.isclose(x, 0, abs_tol=1e-${t})`, out: inside ? "True" : "False" },
            { code: `abs(x) < 1e-${t}`, out: inside ? "True" : "False" },
          ])
          .slice(0, 3),
      );
      return output(`import math\n\nx = ${m}e-${k}\n${code}`, out, {
        explanation: `A relative tolerance is no help near 0: a billionth of 0 is 0, so math.isclose(x, 0) is True only when x is exactly 0. abs_tol sets a fixed gap instead. x is ${m} × 10 to the −${k}, which is ${inside ? "inside" : "outside"} a gap of 10 to the −${t}.`,
        hints: ["What is a billionth of 0?", `Is ${m} × 10 to the −${k} smaller than 10 to the −${t}?`],
      });
    },
  }),
  quick({
    id: "py.float-comparison.tolerance-value",
    concept: "py.float-comparison",
    slot: "fl-isclose",
    make(rng) {
      const d = rng.int(1, 9);
      const s = rng.int(1, 6);
      const t = rng.int(Math.max(1, s - 4), s + 2);
      const larger = d * 10 ** s;
      const gap = s >= t ? d * 10 ** (s - t) : d / 10 ** (t - s);
      return number(
        `\`math.isclose(a, b, rel_tol=1e-${t})\` is True when a and b differ by at most $10^{-${t}}$ times the larger of them. If the larger is ${commas(larger)}, what is the biggest difference that still counts as close?`,
        gap,
        {
          explanation: `10 to the −${t} of ${commas(larger)} is ${commas(larger)} ÷ ${commas(10 ** t)} = ${gap}.`,
          hints: [
            `1e-${t} means 10 to the power −${t}.`,
            `Dividing by 10 to the power ${t} moves the point ${counted(t, "place")} left.`,
          ],
          check: `${larger} / 10 ** ${t}`,
        },
      );
    },
  }),
  quick({
    id: "py.float-comparison.fixed-gap",
    concept: "py.float-comparison",
    slot: "fl-isclose",
    make(rng) {
      const [m1, m2] = two(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const k = rng.int(12, 30);
      const [a, b] = [Number(`${m1}e-${k}`), Number(`${m2}e-${k}`)];
      const { code, out } = run(
        rng.shuffle([
          { code: `abs(${m1}e-${k} - ${m2}e-${k}) < 1e-9`, out: Math.abs(a - b) < 1e-9 ? "True" : "False" },
          { code: `math.isclose(${m1}e-${k}, ${m2}e-${k})`, out: isclose(a, b) ? "True" : "False" },
          {
            code: `math.isclose(${m1}e-${k}, ${m1}e-${k} * 1.000000000001)`,
            out: isclose(a, a * 1.000000000001) ? "True" : "False",
          },
        ]),
      );
      return output(`import math\n\n${code}`, out, {
        explanation: `Numbers this small are far closer than 1e-9 to each other, so a fixed gap of 1e-9 calls ${m1}e-${k} and ${m2}e-${k} equal, although the larger is ${Number((Math.max(m1, m2) / Math.min(m1, m2)).toFixed(2))} times the smaller. math.isclose measures the difference relative to the size, so it tells them apart, and still accepts a change of one part in a trillion.`,
        hints: [
          "How big is 10 to the −" + k + " compared with 1e-9?",
          "Relative to their own size, how far apart are the two numbers?",
        ],
      });
    },
  }),
  quick({
    id: "py.float-comparison.ten-percent",
    concept: "py.float-comparison",
    slot: "fl-isclose",
    seconds: 60,
    make(rng) {
      const pairs = Array.from({ length: 4 }, () => {
        const a = rng.int(20, 90);
        const near = rng.next() < 0.5;
        const delta = near ? rng.int(0, Math.floor(a * 0.05)) : rng.int(Math.ceil(a * 0.15), Math.ceil(a * 0.4));
        return [a, rng.next() < 0.5 ? a + delta : a - delta] as [number, number];
      });
      const close = pairs.map(([a, b]) => isclose(a, b, 0.1));
      const count = close.filter(Boolean).length;
      return number(
        `Each pair is compared with \`math.isclose(a, b, rel_tol=0.1)\`. How many of the pairs count as close? ${pairs.map(([a, b]) => `(${a}, ${b})`).join(", ")}`,
        count,
        {
          explanation: `rel_tol=0.1 allows a difference of up to a tenth of the larger number. ${pairs.map(([a, b], i) => `(${a}, ${b}) differ by ${Math.abs(a - b)}, against a tenth of ${Math.max(a, b)}, ${Math.max(a, b) / 10}: ${close[i] ? "close" : "not close"}`).join("; ")}. So ${count} ${count === 1 ? "is" : "are"} close.`,
          hints: ["Work out a tenth of the larger number in each pair.", "Is the difference at most that much?"],
          check: `sum(1 for a, b in ${JSON.stringify(pairs)} if __import__("math").isclose(a, b, rel_tol=0.1))`,
        },
      );
    },
  }),
  slow({
    id: "py.float-comparison.fix-zero",
    concept: "py.float-comparison",
    slot: "fl-fix-balance",
    make(rng) {
      let [a, b, literal] = ["0.1", "0.2", "0.3"];
      do {
        const x = rng.int(1, 98);
        const y = rng.int(1, 99 - x);
        [a, b, literal] = [String(x / 100), String(y / 100), String((x + y) / 100)];
      } while (Number(a) + Number(b) - Number(literal) === 0);
      return program(
        "Two pushes and one pull should cancel exactly, but the program says they do not. Fix the comparison so it prints `Cancel: True`, without changing `push` or `pull`.",
        {
          fileName: "forces.py",
          starterCode: `import math\n\npush = ${a} + ${b}\npull = ${literal}\nnet = push - pull\nprint(f"Cancel: {math.isclose(net, 0)}")\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_close(push, ${literal})\n    expect_equal(pull, ${literal})\n\n\ndef test_line():\n    expect_equal(output(), "Cancel: True\\n")\n`,
            [
              { set: { push: "0.25 + 0.5", pull: "0.75" }, prints: "Cancel: True\n" },
              { set: { push: `${a} + ${b}`, pull: `${literal} + 0.01` }, prints: "Cancel: False\n" },
              { set: { push: "1.0", pull: "0.5" }, prints: "Cancel: False\n" },
            ],
          ),
        },
        `import math\n\npush = ${a} + ${b}\npull = ${literal}\nnet = push - pull\nprint(f"Cancel: {math.isclose(net, 0, abs_tol=1e-9)}")\n`,
        [
          "net is a tiny number, not exactly 0. What is a billionth of 0?",
          "Near 0, give math.isclose an absolute tolerance.",
        ],
      );
    },
  }),
  slow({
    id: "py.float-comparison.fix-total",
    concept: "py.float-comparison",
    slot: "fl-fix-balance",
    make(rng) {
      let [price, n, literal] = ["0.7", 3, "2.1"];
      do {
        const cents = rng.int(1, 99);
        n = rng.int(3, 12);
        [price, literal] = [String(cents / 100), String((cents * n) / 100)];
      } while (Number(price) * n === Number(literal));
      return program(
        `${n} items cost ${price} each, and the bill says ${literal}. The program says they do not match. Fix the comparison so it prints \`Match: True\`, without changing \`price\` or \`count\`.`,
        {
          fileName: "bill.py",
          starterCode: `import math\n\nprice = ${price}\ncount = ${n}\ntotal = price * count\nprint(f"Match: {total == ${literal}}")\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((price, count), (${price}, ${n}))\n\n\ndef test_line():\n    expect_equal(output(), "Match: True\\n")\n`,
            [
              { set: { price: literal, count: "1" }, prints: "Match: True\n" },
              { set: { price: `${price} + 1`, count: `${n}` }, prints: "Match: False\n" },
            ],
          ),
        },
        `import math\n\nprice = ${price}\ncount = ${n}\ntotal = price * count\nprint(f"Match: {math.isclose(total, ${literal})}")\n`,
        [`Is ${price} stored exactly as a float?`, "Ask whether the two are close, not whether they are equal."],
      );
    },
  }),
  slow({
    id: "py.float-comparison.write-close",
    concept: "py.float-comparison",
    slot: "fl-fix-balance",
    make(rng) {
      const expected = rng.int(20, 90) * 10;
      const near = rng.next() < 0.5;
      const tenths = near
        ? rng.int(1, Math.floor(expected * 0.04))
        : rng.int(Math.ceil(expected * 0.2), Math.ceil(expected * 0.5));
      const measured = String((expected * 10 + (rng.next() < 0.5 ? tenths : -tenths)) / 10);
      const close = isclose(Number(measured), expected, 0.01) ? "True" : "False";
      return program(
        `Set \`close\` to whether \`measured\` is within 1% of \`expected\`, using \`math.isclose\` with a relative tolerance, then print \`Close: ${close}\` from it.`,
        {
          fileName: "measure.py",
          starterCode: `# An experiment should agree with theory to within 1%.\nimport math\n\nexpected = ${expected}\nmeasured = ${measured}\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((expected, measured), (${expected}, ${measured}))\n\n\ndef test_close_is_a_bool():\n    expect_equal(type(close), bool)\n\n\ndef test_close():\n    expect_equal(close, ${close})\n\n\ndef test_line():\n    expect_equal(output(), "Close: ${close}\\n")\n`,
            // Within 1%, a little outside it either way, and well within: a tolerance of 0.01 tells them apart.
            [
              [expected, expected * 1.005],
              [expected, expected * 1.02],
              [expected, expected * 0.97],
              [1000, 1000],
            ].map(([e, m]) => {
              const verdict = isclose(m, e, 0.01) ? "True" : "False";
              return {
                set: { expected: `${e}`, measured: `${m}` },
                names: { close: verdict },
                prints: `Close: ${verdict}\n`,
              };
            }),
          ),
        },
        `# An experiment should agree with theory to within 1%.\nimport math\n\nexpected = ${expected}\nmeasured = ${measured}\nclose = math.isclose(measured, expected, rel_tol=0.01)\nprint(f"Close: {close}")\n`,
        ["1% as a decimal is 0.01.", "Pass it to math.isclose as rel_tol."],
      );
    },
  }),

  // Numbers that stay exact.
  quick({
    id: "py.exact-fractions.int-exact",
    concept: "py.exact-fractions",
    slot: "fl-big",
    make(rng) {
      const [k, a] = [rng.int(17, 22), rng.int(1, 7)];
      const { code, out } = run(
        rng
          .shuffle([
            { code: `10 ** ${k} + ${a}`, out: `1${"0".repeat(k - 1)}${a}` },
            { code: `1e${k} + ${a}`, out: pyRepr(Number(`1e${k}`) + a) },
            { code: `10 ** ${k} + ${a} - 10 ** ${k}`, out: String(a) },
            { code: `1e${k} + ${a} - 1e${k}`, out: pyRepr(Number(`1e${k}`) + a - Number(`1e${k}`)) },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation: `10 ** ${k} is an int, and an int keeps every digit, so adding ${a} and taking 10 ** ${k} away again leaves ${a}. 1e${k} is a float, which keeps only about 16 significant figures, so the ${a} is lost when it is added.`,
        hints: ["Which numbers are ints and which are floats?", "Does a float have room for the last digit?"],
      });
    },
  }),
  quick({
    id: "py.exact-fractions.arithmetic",
    concept: "py.exact-fractions",
    slot: "fl-fraction",
    make(rng) {
      const q = rng.int(3, 12);
      const [a, b] = [rng.int(1, q), rng.int(1, q)];
      const [p, r] = [rng.int(1, 8), rng.int(2, 9)];
      const k = rng.int(2, 6);
      const [c, d] = [rng.int(1, 9), rng.int(2, 9)];
      const [e, f] = [rng.int(1, 9), rng.int(2, 9)];
      const { code, out } = run(
        rng
          .shuffle([
            { code: `Fraction(${a}, ${q}) + Fraction(${b}, ${q})`, out: fractionText(a + b, q) },
            { code: `Fraction(${c}, ${d}) * ${d}`, out: String(c) },
            { code: `Fraction(${p * k}, ${r * k}) == Fraction(${p}, ${r})`, out: "True" },
            { code: `Fraction(${c}, ${d}) < Fraction(${e}, ${f})`, out: c * f < e * d ? "True" : "False" },
          ])
          .slice(0, 3),
      );
      return output(`from fractions import Fraction\n\n${code}`, out, {
        explanation:
          "Fraction arithmetic is exact, as on paper, and a Fraction is always kept in simplest form, printed as p/q or as a whole number when the denominator is 1. Comparisons between Fractions are exact too.",
        hints: ["Work each one out as you would on paper.", "Simplify, and remember a whole number prints on its own."],
      });
    },
  }),
  quick({
    id: "py.exact-fractions.versus-float",
    concept: "py.exact-fractions",
    slot: "fl-true-value",
    make(rng) {
      const m = rng.int(1, 4);
      let k = rng.int(1, 2 ** m - 1);
      if (k % 2 === 0) k += 1;
      let t = rng.int(1, 9);
      if (t === 5) t = rng.pick([3, 7]);
      const { code, out } = run(
        rng.shuffle([
          { code: `Fraction(${k}, ${2 ** m}) == ${k / 2 ** m}`, out: "True" },
          { code: `Fraction(${t}, 10) == 0.${t}`, out: "False" },
          { code: `Fraction(${k / 2 ** m})`, out: fractionText(k, 2 ** m) },
        ]),
      );
      return output(`from fractions import Fraction\n\n${code}`, out, {
        explanation: `A Fraction compares with a float exactly. ${k / 2 ** m} has a power of 2 below the line, so the float holds exactly ${k}/${2 ** m}. 0.${t} needs a 5 below the line, so the float is only near ${t}/10, and the two are not equal.`,
        hints: ["Which of these numbers can a float hold exactly?", "Fraction compares exactly, with no tolerance."],
      });
    },
  }),
  quick({
    id: "py.exact-fractions.paise",
    concept: "py.exact-fractions",
    slot: "fl-big",
    make(rng) {
      const [x, y] = [rng.int(105, 9999), rng.int(105, 9999)];
      const total = x + y;
      const { code, out } = run(
        rng.shuffle([
          { code: `${x} + ${y}`, out: String(total) },
          { code: `(${x} + ${y}) // 100, (${x} + ${y}) % 100`, out: `${Math.floor(total / 100)} ${total % 100}` },
          { code: `(${x} + ${y}) / 100`, out: pyFloat(total / 100) },
        ]),
      );
      return output(
        code,
        out,
        {
          explanation: `Counting in whole paise keeps the sum exact: ${x} + ${y} = ${total} paise, which is ${Math.floor(total / 100)} rupees and ${total % 100} paise. Only the last step, dividing by 100, gives a float, and it prints as the nearest short decimal.`,
          hints: ["Add the paise as whole numbers first.", "// 100 gives the rupees and % 100 the paise left over."],
        },
        "Two prices are counted in whole paise. What does this program print?",
      );
    },
  }),
  slow({
    id: "py.exact-fractions.write-sum",
    concept: "py.exact-fractions",
    slot: "fl-fix-balance",
    make(rng) {
      const parts = Array.from({ length: 3 }, () => [1, rng.int(2, 12)] as [number, number]);
      const den = parts.reduce((acc, [, q]) => (acc * q) / gcd(acc, q), 1);
      const num = parts.reduce((acc, [p, q]) => acc + (p * den) / q, 0);
      const text = fractionText(num, den);
      const [, q1] = parts[0];
      const [, q2] = parts[1];
      const [, q3] = parts[2];
      return program(
        `Set \`total\` to $\\tfrac{1}{${q1}} + \\tfrac{1}{${q2}} + \\tfrac{1}{${q3}}$ as an exact \`Fraction\`, then print it. It should print \`${text}\`.`,
        {
          fileName: "total.py",
          starterCode: `# Add 1/${q1}, 1/${q2} and 1/${q3}, exactly.\nfrom fractions import Fraction\n`,
          tests: `from fractions import Fraction\n\n\ndef test_total_is_a_fraction():\n    expect_equal(type(total), Fraction)\n\n\ndef test_total():\n    expect_equal(total, Fraction(${num}, ${den}))\n\n\ndef test_line():\n    expect_equal(output(), "${text}\\n")\n`,
        },
        `# Add 1/${q1}, 1/${q2} and 1/${q3}, exactly.\nfrom fractions import Fraction\n\ntotal = Fraction(1, ${q1}) + Fraction(1, ${q2}) + Fraction(1, ${q3})\nprint(total)\n`,
        ["Fraction(1, 3) is exactly a third.", "Add three Fractions, then print the total."],
      );
    },
  }),
  slow({
    id: "py.exact-fractions.fix-float",
    concept: "py.exact-fractions",
    slot: "fl-fix-balance",
    make(rng) {
      let [x, y] = [10, 20];
      do {
        x = rng.int(1, 98);
        y = rng.int(1, 99 - x);
      } while (x / 100 + y / 100 === (x + y) / 100);
      const [a, b, literal] = [String(x / 100), String(y / 100), String((x + y) / 100)];
      return program(
        `This program adds ${a} and ${b} and checks the answer is ${literal}, but floats make it print \`False\`. Rewrite it with \`Fraction\` so that \`total\` is exact and the check prints \`True\`.`,
        {
          fileName: "hundredths.py",
          starterCode: `from fractions import Fraction\n\ntotal = ${a} + ${b}\nprint(total == ${literal})\n`,
          tests: `from fractions import Fraction\n\n\ndef test_total_is_a_fraction():\n    expect_equal(type(total), Fraction)\n\n\ndef test_total():\n    expect_equal(total, Fraction(${x + y}, 100))\n\n\ndef test_line():\n    expect_equal(output(), "True\\n")\n`,
        },
        `from fractions import Fraction\n\ntotal = Fraction(${x}, 100) + Fraction(${y}, 100)\nprint(total == Fraction(${x + y}, 100))\n`,
        [`${a} is exactly Fraction(${x}, 100).`, "Compare with a Fraction too, not with a float."],
      );
    },
  }),
  short({
    id: "py.exact-fractions.true-value",
    seconds: 135,
    concept: "py.exact-fractions",
    slot: "fl-true-value",
    make(rng) {
      const m = rng.int(2, 4);
      let k = rng.int(1, 2 ** m * 3);
      if (k % 2 === 0) k += 1;
      let t = rng.int(1, 9);
      if (t === 5) t = rng.pick([1, 9]);
      const { code, out } = run(
        rng.shuffle([
          { code: `Fraction(${k / 2 ** m})`, out: fractionText(k, 2 ** m) },
          { code: `Fraction(${k / 2 ** m}) == Fraction(${k}, ${2 ** m})`, out: "True" },
          { code: `Fraction(0.${t}) == Fraction(${t}, 10)`, out: "False" },
        ]),
      );
      return output(`from fractions import Fraction\n\n${code}`, out, {
        explanation: `Fraction of a float shows exactly what the float holds. ${k / 2 ** m} is ${k}/${2 ** m}, with a power of 2 below the line, so it is held exactly. 0.${t} is not: the float holds a fraction over a power of 2 that is very near ${t}/10, so the two Fractions differ.`,
        hints: ["Write each decimal as a fraction in simplest form.", "Which of them has a power of 2 below the line?"],
      });
    },
  }),
  // A long answer on what a float holds: a program, as System 2 is.
  slow({
    id: "py.float-representation.show-sum",
    concept: "py.float-representation",
    slot: "fl-sum",
    make(rng) {
      const x = rng.int(1, 8);
      const y = rng.int(1, 9 - x);
      const [a, b, c] = [String(x / 10), String(y / 10), String((x + y) / 10)];
      const places = rng.pick([17, 18, 20] as const);
      return program(
        `Show what the float \`a + b\` really holds: print it to ${places} decimal places with the format \`.${places}f\`. Then, on the next line, print whether \`a + b == c\`.`,
        {
          fileName: "tenths.py",
          starterCode: `a = ${a}\nb = ${b}\nc = ${c}\n`,
          tests: `def test_values_unchanged():\n    expect_equal((a, b, c), (${a}, ${b}, ${c}))\n\n\ndef test_digits():\n    expect_equal(output().split("\\n")[0], f"{${a} + ${b}:.${places}f}")\n\n\ndef test_equal():\n    expect_equal(output().split("\\n")[1], str(${a} + ${b} == ${c}))\n\n\ndef test_with_other_tenths():\n    for a, b, c in [(0.5, 0.25, 0.75), (0.1, 0.2, 0.3), (0.4, 0.4, 0.8)]:\n        ran = run_with(a=a, b=b, c=c)\n        expect_equal(ran.output, f"{a + b:.${places}f}\\n{a + b == c}\\n", f"what it prints, with a = {a}, b = {b} and c = {c}")\n`,
        },
        `a = ${a}\nb = ${b}\nc = ${c}\nprint(f"{a + b:.${places}f}")\nprint(a + b == c)\n`,
        [
          `An f-string can show a float to ${places} places: put :.${places}f after the value inside the braces.`,
          "Compare with == and print the result: it is True or False.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
