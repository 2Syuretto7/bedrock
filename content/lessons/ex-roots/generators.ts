import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { plainFraction, signed, texFraction } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Numbers with no square factor but 1, for the part of a surd left under the root. */
const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11];

/** The name of an nth root in prose. */
const ROOT: Record<number, string> = { 2: "square root", 3: "cube root", 4: "fourth root", 5: "fifth root" };

/** The root sign in LaTeX: √ for a square root, with the index for any other. */
const rootTex = (n: number, inside: string | number) => (n === 2 ? `\\sqrt{${inside}}` : `\\sqrt[${n}]{${inside}}`);

/** An index m/n for LaTeX, as it is written in a power: 2/3, or −1/2. */
const indexTex = (m: number, n: number) => `${m < 0 ? "-" : ""}${Math.abs(m)}/${n}`;

/** A power a^(m/n) for an explanation. */
const pw = (a: number, m: number, n: number) => `${a}^(${m < 0 ? "−" : ""}${Math.abs(m)}/${n})`;

/** A base that is r to the n with r from lo to hi, kept to at most a limit. */
function perfect(rng: Rng, n: number, lo: number, hi: number, limit = 10000) {
  const choices = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((r) => r ** n <= limit);
  const r = rng.pick(choices);
  return { r, a: r ** n };
}

/** Two factors p ≤ q of a number, neither of them 1 nor a square. */
function factorPairs(N: number): [number, number][] {
  const square = (x: number) => Number.isInteger(Math.sqrt(x));
  const out: [number, number][] = [];
  for (let p = 2; p * p <= N; p++) {
    if (N % p === 0 && !square(p) && !square(N / p)) out.push([p, N / p]);
  }
  return out;
}

const templates: Generator[] = [
  // Roots and surds.
  quick({
    id: "ex.roots.value",
    concept: "ex.roots",
    slot: "rt-square",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const kind = rng.pick(["square", "cube", "fourth", "decimal"] as const);
      if (kind === "square") {
        const r = rng.int(4, 20);
        const N = r * r;
        const item = number(`What is $\\sqrt{${N}}$?`, r, {
          explanation: `${r}² = ${N}, and ${r} is 0 or more, so √${N} = ${r}.`,
          hints: ["Which number squared gives this?", "√ always means the root that is 0 or more."],
          check: `__import__('math').isqrt(${N})`,
        });
        return { ...item, wrong: mistakes(String(r), [String(N / 2), String(-r), String(r + 1), String(r - 1)]) };
      }
      if (kind === "cube") {
        const r = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        const N = r ** 3;
        const item = number(`What is $\\sqrt[3]{${N}}$?`, r, {
          explanation: `${r < 0 ? `(${signed(r)})` : r}³ = ${signed(N)}, so the cube root of ${signed(N)} is ${signed(r)}.${r < 0 ? " The cube root of a negative number is negative." : ""}`,
          hints: ["Which number cubed gives this?", "A cube keeps the sign of its root."],
          check: `[r for r in range(-20, 21) if r ** 3 == ${N}][0]`,
        });
        const third = Number((N / 3).toFixed(2));
        return { ...item, wrong: mistakes(String(r), [String(-r), String(third), String(r * r), String(r + 1)]) };
      }
      if (kind === "fourth") {
        const r = rng.int(2, 6);
        const N = r ** 4;
        const item = number(`What is $\\sqrt[4]{${N}}$?`, r, {
          explanation: `${r}⁴ = ${r} × ${r} × ${r} × ${r} = ${N}, so the fourth root of ${N} is ${r}.`,
          hints: ["Which number to the power 4 gives this?", "A fourth root is the square root of the square root."],
          check: `[r for r in range(0, 20) if r ** 4 == ${N}][0]`,
        });
        return { ...item, wrong: mistakes(String(r), [String(r * r), String(N / 4), String(-r), String(r + 1)]) };
      }
      const r = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]);
      const N = Number(((r * r) / 100).toFixed(4));
      const value = Number((r / 10).toFixed(1));
      const item = number(`What is $\\sqrt{${N}}$?`, value, {
        explanation: `${value} × ${value} = ${N}, so √${N} = ${value}. A square has twice as many decimal places as its root.`,
        hints: [
          `Which number squared gives ${r * r}?`,
          "How many decimal places does the square of a one-place decimal have?",
        ],
        check: `[r / 10 for r in range(0, 30) if r * r == ${r * r}][0]`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(Number((r / 100).toFixed(2))),
          String(Number((N / 2).toFixed(4))),
          String(r),
        ]),
      };
    },
  }),
  quick({
    id: "ex.roots.simplify",
    concept: "ex.roots",
    slot: "rt-surds",
    seconds: 40,
    make(rng) {
      const m = rng.pick(SQUARE_FREE);
      const k = rng.int(2, 9);
      const N = k * k * m;
      const item = number(`$\\sqrt{${N}} = a\\sqrt{${m}}$, where $a$ is a whole number. What is $a$?`, k, {
        explanation: `${N} = ${k * k} × ${m}, and ${k * k} is a square, so √${N} = √${k * k} × √${m} = ${k}√${m}.`,
        hints: [`Which square times ${m} makes ${N}?`, "√(ab) = √a × √b."],
        check: `[a for a in range(1, 100) if a * a * ${m} == ${N}][0]`,
      });
      return { ...item, wrong: mistakes(String(k), [String(k * k), String(N / m / 2), String(k + 1), String(k - 1)]) };
    },
  }),
  short({
    id: "ex.roots.combine",
    concept: "ex.roots",
    slot: "rt-multiply",
    seconds: 75,
    make(rng) {
      const m = rng.pick([2, 3, 5, 6, 7]);
      const kind = rng.pick(["sum", "difference", "product"] as const);
      if (kind === "product") {
        // Only a c that leaves a pair of factors neither of which is a square, so the question is not trivial.
        const c = rng.pick([2, 3, 4, 5, 6].filter((v) => factorPairs(v * v * m).length > 0));
        const N = c * c * m;
        const [p, q] = rng.pick(factorPairs(N));
        return number(
          `$\\sqrt{${p}} \\times \\sqrt{${q}} = a\\sqrt{${m}}$, where $a$ is a whole number. What is $a$?`,
          c,
          {
            explanation: `√${p} × √${q} = √${N}, and ${N} = ${c * c} × ${m}, so √${N} = ${c}√${m}.`,
            hints: ["Multiply under one root first.", "Then take the largest square factor out."],
            check: `round(${p} ** 0.5 * ${q} ** 0.5 / ${m} ** 0.5, 9)`,
          },
        );
      }
      const p = rng.int(2, 7);
      const q = rng.int(1, p - 1);
      const [A, B] = [p * p * m, q * q * m];
      const sum = kind === "sum";
      const c = sum ? p + q : p - q;
      return number(`$\\sqrt{${A}} ${sum ? "+" : "-"} \\sqrt{${B}} = a\\sqrt{${m}}$. What is $a$?`, c, {
        explanation: `√${A} = √${p * p} × √${m} = ${p}√${m}, and √${B} = ${q === 1 ? `√${m}` : `√${q * q} × √${m} = ${q}√${m}`}. Like terms: ${p}√${m} ${sum ? "+" : "−"} ${q}√${m} = ${c}√${m}.`,
        hints: ["Simplify each surd first.", `Then ${sum ? "add" : "take away"} them as you would like terms.`],
        check: `round((${A} ** 0.5 ${sum ? "+" : "-"} ${B} ** 0.5) / ${m} ** 0.5, 9)`,
      });
    },
  }),
  short({
    id: "ex.roots.between",
    concept: "ex.roots",
    slot: "rt-square",
    seconds: 50,
    make(rng) {
      const cube = rng.int(0, 2) === 0;
      const n = cube ? 3 : 2;
      const k = cube ? rng.int(3, 9) : rng.int(6, 30);
      const N = rng.int(k ** n + 1, (k + 1) ** n - 1);
      return number(
        `$${rootTex(n, N)}$ lies between two whole numbers next to each other. What is the smaller of them?`,
        k,
        {
          explanation: `${k}${n === 2 ? "²" : "³"} = ${k ** n} and ${k + 1}${n === 2 ? "²" : "³"} = ${(k + 1) ** n}, and ${N} lies between them, so its ${ROOT[n]} lies between ${k} and ${k + 1}.`,
          hints: [
            `Which ${n === 2 ? "squares" : "cubes"} lie either side of ${N}?`,
            "A larger number has a larger root.",
          ],
          check: cube
            ? `[k for k in range(0, 50) if k ** 3 <= ${N} < (k + 1) ** 3][0]`
            : `__import__('math').isqrt(${N})`,
        },
      );
    },
  }),

  // Fractional indices.
  quick({
    id: "ex.fractional.unit",
    concept: "ex.fractional",
    slot: "fr-unit",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const negative = rng.int(0, 2) === 0;
      if (negative) {
        const [r, n] = rng.pick([
          [2, 2],
          [2, 3],
          [2, 4],
          [4, 2],
          [4, 3],
          [5, 2],
          [5, 3],
          [8, 2],
          [10, 2],
          [10, 3],
          [20, 2],
          [25, 2],
        ] as const);
        const a = r ** n;
        const value = 1 / r;
        const item = number(`What is $${a}^{-1/${n}}$, as a decimal?`, value, {
          explanation: `${pw(a, 1, n)} is the ${ROOT[n]} of ${a}, which is ${r}, and the minus sign makes a reciprocal: ${pw(a, -1, n)} = 1/${r} = ${value}.`,
          hints: [`Work out ${pw(a, 1, n)} first.`, "What does a negative index do?"],
          check: `round(${a} ** (-1 / ${n}), 12)`,
        });
        return { ...item, wrong: mistakes(String(value), [String(-r), String(r), String(1 / a), String(-1 / r)]) };
      }
      const n = rng.pick([2, 2, 3, 3, 4, 5]);
      const { r, a } =
        n === 2 ? perfect(rng, 2, 3, 20) : n === 3 ? perfect(rng, 3, 2, 10) : perfect(rng, n, 2, n === 4 ? 6 : 4);
      const item = number(`What is $${a}^{1/${n}}$?`, r, {
        explanation: `An index of 1/${n} is a ${ROOT[n]}: ${r}${n === 2 ? "²" : n === 3 ? "³" : n === 4 ? "⁴" : "⁵"} = ${a}, so ${pw(a, 1, n)} = ${r}. It is not ${a} divided by ${n}.`,
        hints: [`What does an index of 1/${n} mean?`, `Which number to the power ${n} gives ${a}?`],
        check: `round(${a} ** (1 / ${n}), 9)`,
      });
      const divided = Number((a / n).toFixed(2));
      return { ...item, wrong: mistakes(String(r), [String(divided), String(a * n), String(-r), String(r + 1)]) };
    },
  }),
  quick({
    id: "ex.fractional.value",
    concept: "ex.fractional",
    slot: "fr-general",
    seconds: 40,
    make(rng) {
      const [m, n] = rng.pick([
        [2, 3],
        [3, 2],
        [3, 4],
        [4, 3],
        [5, 2],
        [2, 5],
        [5, 3],
      ] as const);
      const roots = [2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v ** n <= 5000 && v ** m <= 5000);
      const r = rng.pick(roots);
      const a = r ** n;
      const value = r ** m;
      const item = number(`What is $${a}^{${indexTex(m, n)}}$?`, value, {
        explanation: `The bottom of the index takes the ${ROOT[n]} and the top raises it to the power ${m}: ${pw(a, m, n)} = ${r}${m === 2 ? "²" : m === 3 ? "³" : m === 4 ? "⁴" : "⁵"} = ${value}.`,
        hints: [`Take the ${ROOT[n]} of ${a} first.`, `Then raise it to the power ${m}.`],
        check: `round(${a} ** (${m} / ${n}), 6)`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(r),
          String(r ** (m + 1)),
          String(r * m),
          String(Number(((a * m) / n).toFixed(2))),
        ]),
      };
    },
  }),
  short({
    id: "ex.fractional.solve",
    concept: "ex.fractional",
    slot: "fr-general",
    seconds: 90,
    make(rng) {
      const [m, n] = rng.pick([
        [2, 3],
        [3, 2],
        [3, 4],
        [4, 3],
        [1, 2],
        [1, 3],
        [5, 2],
      ] as const);
      const { r, a: x } =
        n === 2 ? perfect(rng, 2, 2, m === 5 ? 4 : 12) : n === 3 ? perfect(rng, 3, 2, 8) : perfect(rng, 4, 2, 4);
      const c = r ** m;
      return number(`$x^{${indexTex(m, n)}} = ${c}$, with $x > 0$. What is $x$?`, x, {
        explanation: `x^(${m}/${n}) is the ${ROOT[n]} of x raised to the power ${m}. So the ${ROOT[n]} of x is ${m === 1 ? c : `the number whose ${m === 2 ? "square" : m === 3 ? "cube" : `${m}th power`} is ${c}, ${r}`}, and x = ${r}${n === 2 ? "²" : n === 3 ? "³" : "⁴"} = ${x}. Or raise both sides to the power ${n}/${m}.`,
        hints: [`x^(${m}/${n}) is (the ${ROOT[n]} of x) to the power ${m}.`, "Undo the power, then undo the root."],
        check: `[x for x in range(1, 20000) if round(x ** (${m} / ${n}), 6) == ${c}][0]`,
      });
    },
  }),
  short({
    id: "ex.fractional.index",
    concept: "ex.fractional",
    slot: "fr-general",
    seconds: 60,
    make(rng) {
      const kind = rng.pick(["root", "reciprocal", "product"] as const);
      const n = rng.int(2, 5);
      const m = rng.pick([1, 2, 3, 4, 5, 7].filter((v) => v % n !== 0));
      const p = rng.int(1, 3);
      const [num, prompt, explanation] =
        kind === "root"
          ? [
              m,
              `For $x > 0$, $${rootTex(n, m === 1 ? "x" : `x^{${m}}`)} = x^k$. What is $k$? Write it as a fraction in its simplest form.`,
              `The ${ROOT[n]} is the power 1/${n}, so it is (x${m === 1 ? "" : `^${m}`})^(1/${n}) = x^(${plainFraction(m, n)}): a power of a power multiplies the indices.`,
            ]
          : kind === "reciprocal"
            ? [
                -m,
                `For $x > 0$, $\\frac{1}{${rootTex(n, m === 1 ? "x" : `x^{${m}}`)}} = x^k$. What is $k$? Write it as a fraction in its simplest form.`,
                `The ${ROOT[n]} of x${m === 1 ? "" : `^${m}`} is x^(${m}/${n}), and 1 over a power is the power with a minus sign, so k = −${plainFraction(m, n)}.`,
              ]
            : [
                p * n + 1,
                `For $x > 0$, $x^{${p}} \\times ${rootTex(n, "x")} = x^k$. What is $k$? Write it as a fraction in its simplest form.`,
                `The ${ROOT[n]} of x is x^(1/${n}), and multiplying powers adds the indices: ${p} + 1/${n} = ${plainFraction(p * n + 1, n)}.`,
              ];
      return {
        prompt,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(num, n), form: "fraction" },
        explanation,
        hints: ["Write the root as a power with a fraction for its index.", "Then use the laws of indices."],
        check: `__import__('fractions').Fraction(${num}, ${n})`,
      };
    },
  }),
];

export const generators = generated(templates);
