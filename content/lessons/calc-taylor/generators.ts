import "server-only";
import { mistakes } from "@/content/algebra";
import {
  CMATH,
  FRACTION,
  fractionTex,
  fractionText,
  MATH,
  polyTex,
  rounded,
  signed,
  slopePython,
  taylorCoefficientPython,
} from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

/** ax as TeX: x, -x, 3x or -2x. */
const ax = (a: number) => (a === 1 ? "x" : a === -1 ? "-x" : `${a}x`);

type Kind = "exp" | "sin" | "cos" | "log" | "geometric";

/** Each function's TeX, its Python for complex z, a safe radius for Cauchy's formula, and its coefficient of xᵏ as a fraction. */
function family(kind: Kind, a: number, k: number) {
  const size = Math.abs(a);
  switch (kind) {
    case "exp":
      return { tex: `e^{${ax(a)}}`, python: `lambda z: ${CMATH}.exp(${a} * z)`, r: 0.5, p: a ** k, q: factorial(k) };
    case "sin":
      return {
        tex: a > 0 ? `\\sin ${ax(a)}` : `\\sin(${ax(a)})`,
        python: `lambda z: ${CMATH}.sin(${a} * z)`,
        r: 0.5,
        p: (-1) ** ((k - 1) / 2) * a ** k,
        q: factorial(k),
      };
    case "cos":
      return {
        tex: `\\cos ${ax(a)}`,
        python: `lambda z: ${CMATH}.cos(${a} * z)`,
        r: 0.5,
        p: (-1) ** (k / 2) * a ** k,
        q: factorial(k),
      };
    case "log":
      return {
        tex: `\\ln(1 ${a < 0 ? "-" : "+"} ${ax(size)})`,
        python: `lambda z: ${CMATH}.log(1 + ${a} * z)`,
        r: 0.25 / size,
        p: (-1) ** (k + 1) * a ** k,
        q: k,
      };
    case "geometric":
      return {
        tex: `\\dfrac{1}{1 ${a < 0 ? "+" : "-"} ${ax(size)}}`,
        python: `lambda z: 1 / (1 - ${a} * z)`,
        r: 0.25 / size,
        p: a ** k,
        q: 1,
      };
  }
}

/** Python for f'(x) in exact fractions: exact for a polynomial of degree four or less. */
const exactSlope = (f: string) => `(lambda x: ${slopePython(f, "x", `${FRACTION}(1, 1000)`)})`;

const templates: Generator[] = [
  // Matching derivatives.
  quick({
    id: "calc.taylor-polynomials.coefficient",
    concept: "calc.taylor-polynomials",
    slot: "tp-taylor",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["exp", "sin", "cos", "log", "geometric"] as const);
      const a = {
        exp: () => rng.pick([2, 3, -2, -3]),
        sin: () => rng.pick([2, 3, -2]),
        cos: () => rng.pick([2, 3]),
        log: () => rng.pick([2, 3, -2]),
        geometric: () => rng.pick([2, 3, -2, -3]),
      }[kind]();
      const k = {
        exp: () => rng.int(2, 5),
        sin: () => rng.pick([3, 5]),
        cos: () => rng.pick([2, 4]),
        log: () => rng.int(2, 4),
        geometric: () => rng.int(2, 5),
      }[kind]();
      const f = family(kind, a, k);
      const right = fractionTex(f.p, f.q);
      const how = {
        exp: `Every derivative of e^(${a}x) is a power of ${a} times e^(${a}x): the ${k}th is ${a < 0 ? `(${signed(a)})` : a}^${k} = ${signed(a ** k)} at 0. Dividing by ${k}! = ${factorial(k)}`,
        sin: `The derivatives of sin(${a}x) at 0 run ${a}, 0, ${signed(-(a ** 3))}, 0, ${signed(a ** 5)}: powers of ${a} with alternating signs on the odd ones. The ${k}th is ${signed(f.p)}, and dividing by ${k}! = ${factorial(k)}`,
        cos: `The derivatives of cos(${a}x) at 0 run 1, 0, ${signed(-(a ** 2))}, 0, ${signed(a ** 4)}: even powers of ${a} with alternating signs. The ${k}th is ${signed(f.p)}, and dividing by ${k}! = ${factorial(k)}`,
        log: `ln(1 + u) ≈ u − u²/2 + u³/3 − u⁴/4, so with u = ${ax(a)} the coefficient of x^${k} is ${k % 2 === 0 ? "−" : ""}(${signed(a)})^${k}/${k}; working it out`,
        geometric: `1/(1 − u) = 1 + u + u² + …, so with u = ${ax(a)} the coefficient of x^${k} is (${signed(a)})^${k}; working it out`,
      }[kind];
      const item = expression(
        `What is the coefficient of $x^{${k}}$ in the Taylor polynomial of $${f.tex}$ about 0?`,
        right,
        {
          check: taylorCoefficientPython(f.python, k, f.r),
          explanation: `${how} gives ${fractionText(f.p, f.q)}.`,
          hints: [
            `Work out the ${k}th derivative at 0, or put ${ax(a)} into a polynomial you know.`,
            `Divide by ${k}!${kind === "log" || kind === "geometric" ? ", or use the pattern of the series" : ""}.`,
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          fractionTex(a ** k, 1),
          fractionTex(-f.p, f.q),
          fractionTex(a, factorial(k)),
          fractionTex(f.p, k),
        ]),
      };
    },
  }),
  quick({
    id: "calc.taylor-polynomials.value",
    concept: "calc.taylor-polynomials",
    slot: "tp-taylor",
    seconds: 55,
    make(rng) {
      const kind = rng.pick(["exp", "log", "cos", "geometric"] as const);
      let x = rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]) * rng.pick([1, -1]);
      if (kind === "exp" && x === 0.1) x = 0.2;
      const n = kind === "geometric" ? rng.int(2, 4) : 2;
      const f = { exp: "e^x", log: "\\ln(1 + x)", cos: "\\cos x", geometric: "\\dfrac{1}{1 - x}" }[kind];
      const python = {
        exp: `${CMATH}.exp`,
        log: `lambda z: ${CMATH}.log(1 + z)`,
        cos: `${CMATH}.cos`,
        geometric: "lambda z: 1 / (1 - z)",
      }[kind];
      const terms = {
        exp: [1, x, (x * x) / 2],
        log: [0, x, -(x * x) / 2],
        cos: [1, 0, -(x * x) / 2],
        geometric: Array.from({ length: n + 1 }, (_, k) => x ** k),
      }[kind];
      const value = rounded(
        terms.reduce((s, t) => s + t, 0),
        6,
      );
      const truth = rounded(
        { exp: Math.exp(x), log: Math.log(1 + x), cos: Math.cos(x), geometric: 1 / (1 - x) }[kind],
        6,
      );
      const written = {
        exp: "1 + x + x²/2",
        log: "x − x²/2",
        cos: "1 − x²/2",
        geometric: ["1 + x + x²", "1 + x + x² + x³", "1 + x + x² + x³ + x⁴"][n - 2],
      }[kind];
      const item = number(`What is the Taylor polynomial of degree ${n} of $${f}$ about 0, at $x = ${x}$?`, value, {
        check: `sum((${x}) ** k * ${taylorCoefficientPython(python, "k", kind === "log" || kind === "geometric" ? 0.25 : 0.5)} for k in range(${n + 1}))`,
        explanation: `The polynomial is ${written}, which at ${signed(x)} is ${signed(value)}. The function itself is ${signed(truth)} there.`,
        hints: ["Write out the polynomial up to the degree asked for.", "Put the value of x in, minding the signs."],
      });
      const slips = {
        exp: [rounded(1 + x + x * x, 6), rounded(1 + x, 6)],
        log: [rounded(x + (x * x) / 2, 6), rounded(x - x * x, 6)],
        cos: [rounded(1 + (x * x) / 2, 6), rounded(1 - x * x, 6)],
        geometric: [rounded(value - x ** n, 6), rounded(value + x ** (n + 1), 6)],
      }[kind];
      return { ...item, wrong: mistakes(String(value), [...slips, truth].map(String)) };
    },
  }),
  short({
    id: "calc.taylor-polynomials.derivative",
    concept: "calc.taylor-polynomials",
    slot: "tp-taylor",
    seconds: 60,
    make(rng) {
      const coeffs = [rng.int(1, 6) * rng.pick([1, -1]), ...Array.from({ length: 4 }, () => rng.int(-9, 9))];
      const k = rng.int(2, 4);
      // coeffs run from x⁴ down, so the coefficient of xᵏ sits at 4 − k.
      const c = coeffs[4 - k];
      const value = c * factorial(k);
      const python = `lambda x: ${coeffs.map((v, i) => `${v} * x ** ${4 - i}`).join(" + ")}`;
      const nested = Array.from({ length: k }, () => "d(").join("") + `(${python})` + ")".repeat(k);
      return number(
        `The Taylor polynomial of degree 4 of $f$ about 0 is $${polyTex(coeffs)}$. What is $f^{(${k})}(0)$?`,
        value,
        {
          check: `float((lambda d: ${nested})(lambda g: ${exactSlope("g")})(${FRACTION}(0)))`,
          explanation: `The coefficient of x^${k} is f⁽${k}⁾(0)/${k}!, so f⁽${k}⁾(0) = ${c < 0 ? `(${signed(c)})` : c} × ${factorial(k)} = ${signed(value)}.`,
          hints: [`The coefficient of x^${k} is f⁽${k}⁾(0) divided by what?`, `${k}! = ${factorial(k)}.`],
        },
      );
    },
  }),

  // How far out it can be.
  quick({
    id: "calc.taylor-remainder.bound",
    concept: "calc.taylor-remainder",
    slot: "tr-remainder",
    seconds: 55,
    make(rng) {
      const fn = rng.pick(["sin", "cos", "exp"] as const);
      const m = rng.int(2, 6);
      let n = rng.int(1, 5);
      if (fn === "sin" && m === 2 && n === 4) n = 3;
      const M = fn === "exp" ? 2 : 1;
      const q = m ** (n + 1) * factorial(n + 1);
      const right = fractionTex(M, q);
      const which = fn === "exp" ? "e^x" : `\\${fn} x`;
      const size =
        fn === "exp"
          ? `For $x$ between 0 and $\\frac{1}{${m}}$, every derivative of $e^x$ is $e^x$, at most 2.`
          : `Every derivative of $\\${fn}$ is at most 1 in size.`;
      const item = expression(
        `${size} What bound does Taylor's theorem give for the error of the Taylor polynomial of degree ${n} of $${which}$ about 0, at $x = \\frac{1}{${m}}$? Give a fraction.`,
        right,
        {
          check: `${M} * ${FRACTION}(1, ${m}) ** ${n + 1} / ${MATH}.factorial(${n + 1})`,
          explanation: `The bound is M|x|ⁿ⁺¹/(n + 1)! with M = ${M} and n + 1 = ${n + 1}: ${M === 1 ? "" : `${M} × `}(1/${m})^${n + 1} ÷ ${n + 1}! = ${M}/(${m ** (n + 1)} × ${factorial(n + 1)}), which is ${fractionText(M, q)}.`,
          hints: [
            "The remainder after degree n uses the (n + 1)th power and (n + 1)!.",
            `Work out (1/${m})^${n + 1} and ${n + 1}!.`,
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          fractionTex(M, m ** n * factorial(n)),
          fractionTex(M, m ** (n + 1) * factorial(n)),
          fractionTex(M, factorial(n + 1)),
          fractionTex(M, m ** (n + 1)),
        ]),
      };
    },
  }),
  quick({
    id: "calc.taylor-remainder.shrink",
    concept: "calc.taylor-remainder",
    slot: "tr-remainder",
    seconds: 45,
    make(rng) {
      const s = rng.pick([2, 3, 4, 5, 10]);
      let n = rng.int(1, 5);
      if (s === 2 && n === 2) n = 3;
      const grow = rng.int(0, 1) === 1;
      const value = s ** (n + 1);
      const item = number(
        `Near $a$, the error of a Taylor polynomial of degree ${n} behaves like a constant times $h^{${n + 1}}$, where $h = x - a$. If $h$ is ${grow ? "multiplied" : "divided"} by ${s}, the error is ${grow ? "multiplied" : "divided"} by about what?`,
        value,
        {
          check: `round(float((lambda e, h: e(${s} * h) / e(h))(lambda x: 1 / (1 - x) - sum(x ** k for k in range(${n + 1})), ${FRACTION}(1, 10 ** 20))), 6)`,
          explanation: grow
            ? `C h^${n + 1} becomes C (${s}h)^${n + 1} = ${value} C h^${n + 1}: multiplied by ${s}^${n + 1} = ${value}, so the polynomial is only to be trusted close to a.`
            : `C h^${n + 1} becomes C (h/${s})^${n + 1} = C h^${n + 1}/${value}: divided by ${s}^${n + 1} = ${value}.`,
          hints: [`Put ${grow ? `${s}h` : `h/${s}`} in place of h in h^${n + 1}.`, `Work out ${s}^${n + 1}.`],
        },
      );
      return { ...item, wrong: mistakes(String(value), [s ** n, s * (n + 1), s ** (n + 2)].map(String)) };
    },
  }),
  short({
    id: "calc.taylor-remainder.degree",
    concept: "calc.taylor-remainder",
    slot: "tr-remainder",
    seconds: 80,
    make(rng) {
      const fn = rng.pick(["sin", "cos"] as const);
      const x = rng.int(1, 4);
      let d = rng.int(2, 8);
      if (fn === "cos" && x === 1 && d === 4) d = 5;
      let n = 0;
      while (x ** (n + 1) / factorial(n + 1) >= 10 ** -d) n += 1;
      return number(
        `Every derivative of $\\${fn}$ is at most 1 in size, so its Taylor polynomial of degree $n$ about 0 is within $\\frac{${x === 1 ? "1" : `${x}^{n+1}`}}{(n + 1)!}$ of $\\${fn} ${x}$. What is the smallest $n$ for which that bound is below $10^{-${d}}$?`,
        n,
        {
          check: `next(n for n in range(0, 40) if ${FRACTION}(${x}) ** (n + 1) / ${MATH}.factorial(n + 1) < ${FRACTION}(1, 10 ** ${d}))`,
          explanation: `Try n in turn: the bound is ${x === 1 ? "1" : `${x}ⁿ⁺¹`}/(n + 1)!, which first drops below 10^−${d} at n = ${n}, where it is ${(x ** (n + 1) / factorial(n + 1)).toExponential(2)}${n > 0 ? `; at n = ${n - 1} it is ${(x ** n / factorial(n)).toExponential(2)}` : ""}.`,
          hints: ["Work out the bound for n = 1, 2, 3 and on.", `Stop at the first n where it is below 10^−${d}.`],
        },
      );
    },
  }),
];

/** The generators for Taylor polynomials, ready to serve. */
export const generators = generated(templates);
