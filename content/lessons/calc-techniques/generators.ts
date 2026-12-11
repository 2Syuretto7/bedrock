import "server-only";
import { mistakes } from "@/content/algebra";
import {
  FRACTION as F,
  fractionTex,
  fractionText,
  integralPython as integral,
  MATH,
  signed,
  simpsonPython as simpson,
  sup,
} from "@/content/calculus";
import { expression, quick } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** v to the power k as plain text, such as x or R³. */
const power = (v: string, k: number) => (k === 1 ? v : `${v}${sup(k)}`);

/** k times a symbol as TeX, with a 1 or −1 left implicit: e, -e, 3e. */
const times = (k: number, symbol: string) => (k === 1 ? symbol : k === -1 ? `-${symbol}` : `${k}${symbol}`);

/** m ln k + c as TeX, such as 6\\ln 3+2 or \\ln 2-1. */
function lnLinear(m: number, k: number, c: number): string {
  const head = `${m === 1 ? "" : m}\\ln ${k}`;
  return c === 0 ? head : `${head}${c > 0 ? "+" : ""}${c}`;
}

/** m ln k + c as plain text, such as 6 ln 3 + 2. */
function lnLinearText(m: number, k: number, c: number): string {
  const head = `${m === 1 ? "" : m} ln ${k}`.trim();
  return c === 0 ? head : `${head} ${c > 0 ? "+" : "−"} ${Math.abs(c)}`;
}

/** k·π/d + c as TeX, with k·π/d in lowest terms. */
function piLinear(k: number, d: number, c: number): string {
  const [kk, dd] = k % d === 0 ? [k / d, 1] : [k, d];
  const pi = dd === 1 ? times(kk, "\\pi") : kk === 1 ? `\\frac{\\pi}{${dd}}` : `\\frac{${kk}\\pi}{${dd}}`;
  return c === 0 ? pi : `${pi}${c > 0 ? "+" : ""}${c}`;
}

/** k·π/d + c as plain text. */
function piLinearText(k: number, d: number, c: number): string {
  const [kk, dd] = k % d === 0 ? [k / d, 1] : [k, d];
  const pi = `${kk === 1 ? "" : kk}π${dd === 1 ? "" : `/${dd}`}`;
  return c === 0 ? pi : `${pi} ${c > 0 ? "+" : "−"} ${Math.abs(c)}`;
}

const templates: Generator[] = [
  // Substitution.
  quick({
    id: "calc.substitution.power",
    concept: "calc.substitution",
    slot: "su-rules",
    seconds: 70,
    make(rng) {
      const m = rng.int(1, 3);
      const b = rng.int(1, 2);
      const c = rng.int(1, 3);
      const n = rng.int(1, 3);
      const top = b * b + c;
      const p = m * (top ** (n + 1) - c ** (n + 1));
      const answer = fractionTex(p, n + 1);
      const item = expression(`What is $\\int_0^{${b}} ${2 * m}x(x^2 + ${c})^{${n}} \\, dx$?`, answer, {
        check: integral(`lambda x: ${2 * m} * x * (x * x + ${c}) ** ${n}`, 0, b),
        explanation: `Put u = x² + ${c}, so du = 2x dx, and the ends 0 and ${b} become ${c} and ${top}. The integral is ${m === 1 ? "" : `${m} × `}the integral of u${n === 1 ? "" : `^${n}`} from ${c} to ${top}: ${m === 1 ? "" : `${m} × `}(${top}^${n + 1} − ${c}^${n + 1})/${n + 1} = ${fractionText(p, n + 1)}.`,
        hints: ["Which function sits inside, with its derivative as a factor?", "Change the ends to values of u."],
      });
      const wrong = [
        fractionTex(p, 1),
        fractionTex(m * (b ** (n + 1) - 0), n + 1),
        fractionTex(m * top ** (n + 1), n + 1),
        fractionTex(2 * p, n + 1),
      ];
      return { ...item, wrong: mistakes(answer, wrong) };
    },
  }),
  quick({
    id: "calc.substitution.linear",
    concept: "calc.substitution",
    slot: "su-rules",
    seconds: 60,
    make(rng) {
      for (;;) {
        const p = rng.pick([2, 3, -1, -2]);
        const q = rng.int(-2, 3);
        const n = rng.int(2, 4);
        const b = rng.int(1, 2);
        if (p === 2 && q === 1 && n === 3 && b === 1) continue;
        const [lo, hi] = [q, p * b + q];
        const top = hi ** (n + 1) - lo ** (n + 1);
        const answer = fractionTex(top, p * (n + 1));
        if (top === 0) continue;
        const item = expression(
          `What is $\\int_0^{${b}} (${times(p, "x")} ${q < 0 ? "-" : "+"} ${Math.abs(q)})^{${n}} \\, dx$?`,
          answer,
          {
            check: integral(`lambda x: (${p} * x + ${q}) ** ${n}`, 0, b),
            explanation: `Put u = ${p === -1 ? "−" : signed(p)}x ${q < 0 ? "−" : "+"} ${Math.abs(q)}, so du = ${signed(p)} dx and dx = du/${p < 0 ? `(${signed(p)})` : p}, and the ends 0 and ${b} become ${signed(lo)} and ${signed(hi)}. The integral is (1/${p < 0 ? `(${signed(p)})` : p}) × (${hi < 0 ? `(${signed(hi)})` : hi}^${n + 1} − ${lo < 0 ? `(${signed(lo)})` : lo}^${n + 1})/${n + 1} = ${fractionText(top, p * (n + 1))}.`,
            hints: ["Put u equal to the bracket. What is dx in terms of du?", "Change the ends to values of u."],
          },
        );
        const wrong = [
          fractionTex(top, n + 1),
          fractionTex(top, p),
          fractionTex(top * p, n + 1),
          fractionTex(hi ** (n + 1), p * (n + 1)),
        ];
        return { ...item, wrong: mistakes(answer, wrong) };
      }
    },
  }),

  // Integration by parts.
  quick({
    id: "calc.by-parts.exp",
    concept: "calc.by-parts",
    slot: "bp-rules",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 3);
      const b = rng.int(-2, 3);
      const k = rng.int(2, 4);
      // (ax + b) eˣ on [0, ln k]: [(ax + b)eˣ] − a(k − 1) = ak ln k + b(k − 1) − a(k − 1).
      const answer = lnLinear(a * k, k, (b - a) * (k - 1));
      const line = `${times(a, "x")}${b === 0 ? "" : ` ${b < 0 ? "-" : "+"} ${Math.abs(b)}`}`;
      const lineText = `${a === 1 ? "" : a}x${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
      const item = expression(`What is $\\int_0^{\\ln ${k}} (${line}) e^x \\, dx$?`, answer, {
        check: integral(`lambda x: (${a} * x + ${b}) * ${MATH}.exp(x)`, 0, `${MATH}.log(${k})`),
        explanation: `Take u = ${lineText} and v′ = eˣ, so u′ = ${a} and v = eˣ. The bracket [u eˣ] from 0 to ln ${k} is (${a === 1 ? "" : a}ln ${k}${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}) × ${k} − ${b < 0 ? `(${signed(b)})` : b} = ${lnLinearText(a * k, k, b * (k - 1))}, and ${a === 1 ? "" : `${a} × `}the integral of eˣ from 0 to ln ${k} is ${a === 1 ? "" : `${a} × `}${k - 1}. That leaves ${lnLinearText(a * k, k, (b - a) * (k - 1))}.`,
        hints: ["Take u to be the line, which gets simpler when differentiated.", `e to the power ln ${k} is ${k}.`],
      });
      const wrong = [
        lnLinear(a * k, k, (b + a) * (k - 1)),
        lnLinear(a * k, k, b * (k - 1)),
        lnLinear(a, k, (b - a) * (k - 1)),
      ];
      return { ...item, wrong: mistakes(answer, wrong) };
    },
  }),
  quick({
    id: "calc.by-parts.trig",
    concept: "calc.by-parts",
    slot: "bp-rules",
    seconds: 70,
    make(rng) {
      const a = rng.int(1, 4);
      const b = rng.int(-3, 3);
      const line = `${times(a, "x")}${b === 0 ? "" : ` ${b < 0 ? "-" : "+"} ${Math.abs(b)}`}`;
      const lineText = `${a === 1 ? "" : a}x${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
      if (rng.int(0, 1) === 0) {
        // (ax + b) cos x on [0, π/2]: [(ax + b) sin x] − a × (the integral of sin x) = aπ/2 + b − a.
        const answer = piLinear(a, 2, b - a);
        const item = expression(`What is $\\int_0^{\\pi/2} (${line}) \\cos x \\, dx$?`, answer, {
          check: integral(`lambda x: (${a} * x + ${b}) * ${MATH}.cos(x)`, 0, `${MATH}.pi / 2`),
          explanation: `Take u = ${lineText} and v′ = cos x, so u′ = ${a} and v = sin x. The bracket [u sin x] from 0 to π/2 is ${piLinearText(a, 2, b)}, and ${a === 1 ? "" : `${a} × `}the integral of sin x from 0 to π/2 is ${a}. That leaves ${piLinearText(a, 2, b - a)}.`,
          hints: ["Take u to be the line.", "The integral of sin x from 0 to π/2 is 1."],
        });
        return { ...item, wrong: mistakes(answer, [piLinear(a, 2, b + a), piLinear(a, 2, b), piLinear(a, 2, -a)]) };
      }
      // (ax + b) sin x on [0, π]: [−(ax + b) cos x] + a × (the integral of cos x) = aπ + 2b.
      const answer = piLinear(a, 1, 2 * b);
      const item = expression(`What is $\\int_0^{\\pi} (${line}) \\sin x \\, dx$?`, answer, {
        check: integral(`lambda x: (${a} * x + ${b}) * ${MATH}.sin(x)`, 0, `${MATH}.pi`),
        explanation: `Take u = ${lineText} and v′ = sin x, so u′ = ${a} and v = −cos x. The bracket [−u cos x] from 0 to π is ${piLinearText(a, 1, 2 * b)}, and the integral of cos x from 0 to π is 0. That leaves ${piLinearText(a, 1, 2 * b)}.`,
        hints: ["Take u to be the line, and v = −cos x.", "cos π = −1 and cos 0 = 1."],
      });
      return { ...item, wrong: mistakes(answer, [piLinear(a, 1, b), piLinear(-a, 1, 2 * b), piLinear(a, 1, 0)]) };
    },
  }),

  // Improper integrals.
  quick({
    id: "calc.improper-integrals.power",
    concept: "calc.improper-integrals",
    slot: "im-rules",
    seconds: 55,
    make(rng) {
      for (;;) {
        const c = rng.int(1, 9);
        const p = rng.int(2, 5);
        const a = rng.int(1, 2);
        if (c === 1 && p === 3 && a === 1) continue;
        const q = (p - 1) * a ** (p - 1);
        const answer = fractionTex(c, q);
        const item = expression(
          `What is $\\int_{${a}}^{\\infty} ${c === 1 ? `\\frac{1}{x^{${p}}}` : `\\frac{${c}}{x^{${p}}}`} \\, dx$?`,
          answer,
          {
            // Substituting x = 1/t turns it into the integral of c t^(p − 2) from 0 to 1/a, with no infinite end.
            check: simpson(`lambda t: ${c} * t ** ${p - 2}`, 0, `${F}(1, ${a})`),
            explanation: `An antiderivative of ${c === 1 ? "" : c}x${sup(-p).replace("-", "⁻")} is −${c}/(${p - 1}${power("x", p - 1)}), so the integral to R is ${fractionText(c, q)} − ${c}/(${p - 1}${power("R", p - 1)}). As p = ${p} > 1, the last term tends to 0, leaving ${fractionText(c, q)}.`,
            hints: ["Work out the integral from the lower end to R.", "Let R grow: what is left?"],
          },
        );
        const wrong = [
          fractionTex(c, p * a ** (p - 1)),
          fractionTex(c, a ** (p - 1)),
          fractionTex(c, (p + 1) * a ** (p + 1)),
          fractionTex(c * a ** (p - 1), p - 1),
        ];
        return { ...item, wrong: mistakes(answer, wrong) };
      }
    },
  }),
  quick({
    id: "calc.improper-integrals.exp",
    concept: "calc.improper-integrals",
    slot: "im-rules",
    seconds: 45,
    make(rng) {
      for (;;) {
        const c = rng.int(1, 9);
        const k = rng.int(1, 6);
        if (c === 1 && k === 2) continue;
        const answer = fractionTex(c, k);
        const item = expression(
          `What is $\\int_0^{\\infty} ${c === 1 ? "" : c}e^{${k === 1 ? "-x" : `-${k}x`}} \\, dx$?`,
          answer,
          {
            check: integral(`lambda x: ${c} * ${MATH}.exp(-${k} * x)`, 0, 40 / k),
            explanation: `The integral to R is ${c === 1 ? "" : `${c} × `}(1 − e^(−${k === 1 ? "" : k}R))/${k}, from the antiderivative −${c === 1 ? "" : c}e^(−${k === 1 ? "" : k}x)/${k}. As R grows, e^(−${k === 1 ? "" : k}R) tends to 0, leaving ${fractionText(c, k)}.`,
            hints: [
              `An antiderivative of e^(−${k === 1 ? "" : k}x) is −e^(−${k === 1 ? "" : k}x)/${k}.`,
              "What does the exponential do as R grows?",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(answer, [fractionTex(c * k, 1), fractionTex(k, c), fractionTex(-c, k), String(c)]),
        };
      }
    },
  }),
];

export const generators = generated(templates);
