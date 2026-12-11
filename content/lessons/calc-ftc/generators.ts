import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import {
  areaSlopePython as areaSlope,
  fractionTex,
  fractionText,
  integralPython as integral,
  MATH,
  other,
  polyAt,
  polyPython,
  polyTex,
  polyText,
  signed,
  simpsonPython as simpson,
  sup,
} from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

/** The exact integral of a polynomial from a to b, as a fraction p/q. */
function exactIntegral(coeffs: readonly number[], a: number, b: number): [number, number] {
  const top = coeffs.length - 1;
  // Over a common denominator: the lcm of 1 to top + 1 is small for the powers used here.
  const q = [1, 1, 2, 6, 12, 60][top + 1];
  const p = coeffs.reduce((sum, c, i) => {
    const k = top - i + 1;
    return sum + c * (q / k) * (b ** k - a ** k);
  }, 0);
  return [p, q];
}

/** c times a function as TeX: e^x, 3e^x, 2\cos x. */
const times = (c: number, f: string) => `${c === 1 ? "" : c}${f}`;

type Ends = { lo: string; hi: string; loPy: string; hiPy: string; value: number; loText: string; hiText: string };

const COS_ENDS: Ends[] = [
  { lo: "0", hi: "\\frac{\\pi}{6}", loPy: "0", hiPy: `${MATH}.pi / 6`, value: 0.5, loText: "0", hiText: "π/6" },
  { lo: "0", hi: "\\frac{\\pi}{2}", loPy: "0", hiPy: `${MATH}.pi / 2`, value: 1, loText: "0", hiText: "π/2" },
  {
    lo: "-\\frac{\\pi}{2}",
    hi: "\\frac{\\pi}{2}",
    loPy: `-${MATH}.pi / 2`,
    hiPy: `${MATH}.pi / 2`,
    value: 2,
    loText: "−π/2",
    hiText: "π/2",
  },
];

const SIN_ENDS: Ends[] = [
  { lo: "0", hi: "\\frac{\\pi}{3}", loPy: "0", hiPy: `${MATH}.pi / 3`, value: 0.5, loText: "0", hiText: "π/3" },
  { lo: "0", hi: "\\frac{\\pi}{2}", loPy: "0", hiPy: `${MATH}.pi / 2`, value: 1, loText: "0", hiText: "π/2" },
  { lo: "0", hi: "\\pi", loPy: "0", hiPy: `${MATH}.pi`, value: 2, loText: "0", hiText: "π" },
  {
    lo: "\\frac{\\pi}{2}",
    hi: "\\pi",
    loPy: `${MATH}.pi / 2`,
    hiPy: `${MATH}.pi`,
    value: 1,
    loText: "π/2",
    hiText: "π",
  },
];

const templates: Generator[] = [
  // The fundamental theorem.
  quick({
    id: "calc.ftc.power",
    concept: "calc.ftc",
    slot: "ftc-theorem",
    seconds: 55,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 4);
        const m = rng.int(1, 3);
        const a = rng.int(0, 2);
        const b = a + rng.int(1, 2);
        if (k === 1 && m === 2 && a === 1 && b === 3) continue;
        const p = k * (b ** (m + 1) - a ** (m + 1));
        const q = m + 1;
        const integrand = `${k === 1 ? "" : k}x${m === 1 ? "" : `^${m}`}`;
        const item = expression(`What is $\\int_{${a}}^{${b}} ${integrand} \\, dx$?`, fractionTex(p, q), {
          check: simpson(`lambda x: ${k} * x ** ${m}`, a, b),
          explanation: `${polyText([k, ...Array(m + 1).fill(0)])}/${m + 1} has derivative ${polyText([k, ...Array(m).fill(0)])}, so the integral is its value at ${b} minus its value at ${a}: ${fractionText(p, q)}.`,
          hints: [
            "Raise the power by one and divide by the new power.",
            `Subtract the value at ${a} from the value at ${b}.`,
          ],
        });
        const wrong = [
          fractionTex(p, 1),
          fractionTex(k * b ** (m + 1), q),
          fractionTex(k * m * (b ** (m - 1) - a ** (m - 1)), 1),
          fractionTex(p, q + 1),
        ];
        return { ...item, wrong: mistakes(fractionTex(p, q), wrong) };
      }
    },
  }),
  quick({
    id: "calc.ftc.accumulate",
    concept: "calc.ftc",
    slot: "ftc-theorem",
    seconds: 50,
    make(rng) {
      const coeffs = [nonZero(rng, -3, 3), rng.int(-4, 4), rng.int(-5, 5)];
      const c = rng.int(-2, 2);
      const v = nonZero(rng, -3, 3);
      const value = polyAt(coeffs, v);
      const item = number(`$F(x) = \\int_{${c}}^{x} (${polyTex(coeffs, "t")}) \\, dt$. What is $F'(${v})$?`, value, {
        check: areaSlope(`lambda t: ${polyPython(coeffs, "t")}`, `${c}`, "x", v),
        explanation: `By the fundamental theorem the area so far grows at the rate of the curve's height, so F′(x) is the function inside at x, whatever the lower end: F′(${signed(v)}) = ${signed(value)}.`,
        hints: ["What is the derivative of the area so far?", `Put ${v} into the function inside the integral.`],
      });
      const [p, q] = exactIntegral(coeffs, c, v);
      const slope = 2 * coeffs[0] * v + coeffs[1];
      return {
        ...item,
        wrong: mistakes(String(value), [n6(p / q), slope, polyAt(coeffs, c), value - polyAt(coeffs, c)].map(String)),
      };
    },
  }),
  short({
    id: "calc.ftc.composite",
    concept: "calc.ftc",
    slot: "ftc-theorem",
    seconds: 100,
    make(rng) {
      const coeffs = [rng.int(0, 1) === 0 ? 0 : nonZero(rng, -2, 2), nonZero(rng, -3, 3), rng.int(-4, 4)];
      const k = rng.pick([2, 3]);
      const c = rng.int(-2, 2);
      const v = nonZero(rng, -2, 2);
      const flip = rng.int(0, 2) === 0;
      const inner = v ** k;
      const height = polyAt(coeffs, inner);
      const value = (flip ? -1 : 1) * height * k * v ** (k - 1);
      const end = `x^{${k}}`;
      return number(
        `$G(x) = \\int_{${flip ? end : c}}^{${flip ? c : end}} (${polyTex(coeffs, "t")}) \\, dt$. What is $G'(${v})$?`,
        value,
        {
          check: areaSlope(
            `lambda t: ${polyPython(coeffs, "t")}`,
            flip ? `x ** ${k}` : `${c}`,
            flip ? `${c}` : `x ** ${k}`,
            v,
          ),
          explanation: `${flip ? `With the variable end at the bottom, G(x) = −A(x${sup(k)})` : `G(x) = A(x${sup(k)})`}, where A(u) is the integral from ${signed(c)} to u, and A′(u) = ${polyText(coeffs, "u")} by the fundamental theorem. By the chain rule G′(x) = ${flip ? "−" : ""}A′(x${sup(k)}) × ${k}x${k === 2 ? "" : "²"}, so G′(${signed(v)}) = ${flip ? "−" : ""}${signed(height)} × ${signed(k * v ** (k - 1))} = ${signed(value)}.`,
          hints: [
            `Write G with an area function A taken at x${sup(k)}.`,
            "Differentiate with the chain rule, and mind which end the variable is at.",
          ],
        },
      );
    },
  }),

  // Antiderivatives.
  quick({
    id: "calc.antiderivatives.table",
    concept: "calc.antiderivatives",
    slot: "ftc-table",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["exp", "cos", "sin", "reciprocal"] as const);
      if (kind === "exp") {
        const c = rng.int(1, 9);
        const k = rng.int(2, 6);
        const value = c * (k - 1);
        const item = number(`What is $\\int_0^{\\ln ${k}} ${times(c, "e^x")} \\, dx$?`, value, {
          check: integral(`lambda x: ${c} * ${MATH}.exp(x)`, 0, `${MATH}.log(${k})`),
          explanation: `eˣ is its own antiderivative, so the integral is ${c === 1 ? "" : `${c} × `}(e^(ln ${k}) − e⁰) = ${c === 1 ? "" : `${c} × `}(${k} − 1) = ${value}.`,
          hints: ["Which function has derivative eˣ?", `What is e to the power ln ${k}, and e⁰?`],
        });
        return { ...item, wrong: mistakes(String(value), [c * k, c * (k + 1), k - 1, -value].map(String)) };
      }
      if (kind === "reciprocal") {
        const c = rng.int(1, 9);
        const k = rng.int(1, 3);
        const value = c * k;
        const item = number(
          `What is $\\int_1^{e^{${k}}} ${c === 1 ? "\\frac{1}{x}" : `\\frac{${c}}{x}`} \\, dx$?`,
          value,
          {
            check: integral(`lambda x: ${c} / x`, 1, `${MATH}.e ** ${k}`),
            explanation: `ln x has derivative 1/x, so the integral is ${c === 1 ? "" : `${c} × `}(ln e${sup(k)} − ln 1) = ${c === 1 ? "" : `${c} × `}${k} = ${value}.`,
            hints: ["Which function has derivative 1/x?", `What is ln of e${sup(k)}, and ln 1?`],
          },
        );
        return { ...item, wrong: mistakes(String(value), [c * (k - 1), k, c * (k + 1), -value].map(String)) };
      }
      const ends = rng.pick(kind === "cos" ? COS_ENDS : SIN_ENDS);
      const c = ends.value === 0.5 ? 2 * rng.int(1, 4) : rng.int(1, 9);
      const value = c * ends.value;
      const name = kind === "cos" ? "\\cos x" : "\\sin x";
      const item = number(`What is $\\int_{${ends.lo}}^{${ends.hi}} ${times(c, name)} \\, dx$?`, value, {
        check: integral(`lambda x: ${c} * ${MATH}.${kind}(x)`, ends.loPy, ends.hiPy),
        explanation:
          kind === "cos"
            ? `sin x has derivative cos x, so the integral is ${c === 1 ? "" : `${c} × `}(sin ${ends.hiText} − sin ${ends.loText}) = ${value}.`
            : `−cos x has derivative sin x, so the integral is ${c === 1 ? "" : `${c} × `}(−cos ${ends.hiText} + cos ${ends.loText}) = ${value}.`,
        hints: [
          kind === "cos"
            ? "Which function has derivative cos x?"
            : "Which function has derivative sin x? Mind the sign.",
          "Take its value at the top end minus its value at the bottom one.",
        ],
      });
      return { ...item, wrong: mistakes(String(value), [-value, 0, 2 * value, c].map(String)) };
    },
  }),
  quick({
    id: "calc.antiderivatives.initial",
    concept: "calc.antiderivatives",
    slot: "ftc-table",
    seconds: 60,
    make(rng) {
      // F is a x³ + b x² + c x + C: its derivative is shown, and one value pins C down.
      const G = [nonZero(rng, -3, 3), rng.int(-4, 4), rng.int(-5, 5)];
      const fprime = [3 * G[0], 2 * G[1], G[2]];
      const x0 = rng.int(-1, 2);
      const x1 = other(rng, -2, 3, [x0]);
      const y0 = rng.int(-6, 9);
      const at = (x: number) => polyAt([...G, 0], x);
      const C = y0 - at(x0);
      const value = at(x1) + C;
      const item = number(`$F'(x) = ${polyTex(fprime)}$ and $F(${x0}) = ${y0}$. What is $F(${x1})$?`, value, {
        check: `${y0} + ${simpson(`lambda x: ${polyPython(fprime)}`, x0, x1)}`,
        explanation: `Every antiderivative of ${polyText(fprime)} is ${polyText([...G, 0])} + C. F(${signed(x0)}) = ${signed(at(x0))} + C = ${signed(y0)} makes C = ${signed(C)}, so F(${signed(x1)}) = ${signed(at(x1))} + ${C < 0 ? `(${signed(C)})` : C} = ${signed(value)}.`,
        hints: ["Find any antiderivative, then add a constant C.", `Choose C so that F(${x0}) = ${y0}.`],
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [at(x1), at(x1) + y0, y0 - (at(x1) - at(x0)), y0 + polyAt(fprime, x1) - polyAt(fprime, x0)].map(String),
        ),
      };
    },
  }),
  short({
    id: "calc.ftc.rate",
    concept: "calc.antiderivatives",
    slot: "ftc-change",
    seconds: 90,
    make(rng) {
      const A = rng.int(0, 2);
      const B = rng.int(0, 3);
      const C = rng.int(1, 6);
      const t1 = rng.int(0, 2);
      const t2 = t1 + rng.int(1, 3);
      const rate = [3 * A, 2 * B, C];
      const total = (t: number) => A * t ** 3 + B * t ** 2 + C * t;
      const value = total(t2) - total(t1);
      const story = rng.pick([
        ["Water flows into a tank at", "litres a minute", "minutes after a tap is opened", "How many litres flow in"],
        [
          "A cyclist's speed is",
          "metres a second",
          "seconds after the start",
          "How many metres does the cyclist cover",
        ],
        [
          "A server receives requests at",
          "thousand a minute",
          "minutes after midnight",
          "How many thousand requests arrive",
        ],
      ] as const);
      return number(
        `${story[0]} $${polyTex(rate, "t")}$ ${story[1]}, $t$ ${story[2]}. ${story[3]} between $t = ${t1}$ and $t = ${t2}$?`,
        value,
        {
          check: simpson(`lambda t: ${polyPython(rate, "t")}`, t1, t2),
          explanation: `The total is the integral of the rate. ${polyText([A, B, C, 0], "t")} has derivative ${polyText(rate, "t")}, so it is its value at ${t2} minus its value at ${t1}: ${total(t2)} − ${total(t1)} = ${value}.`,
          hints: ["The total change is the integral of the rate.", "Find a function whose derivative is the rate."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
