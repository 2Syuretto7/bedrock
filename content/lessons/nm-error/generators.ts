import "server-only";
import { nmpy, offered, opt, pick, roundDigits, say, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** x to `d` significant digits, or null when it is a tie or nearly one, so that no answer hangs on how ties are broken. */
function dig(x: number, d: number): number | null {
  const at = roundDigits(x, d);
  return roundDigits(x * (1 + 1e-9), d) === at && roundDigits(x * (1 - 1e-9), d) === at ? at : null;
}

/** Questions on Cancellation and stable formulas, each made afresh from a seed. */
const templates: Generator[] = [
  // Cancellation.
  quick({
    id: "nm.cancellation.factor",
    concept: "nm.cancellation",
    slot: "er-cancel",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const factor = 2 * rng.int(4, 250) + 1;
        const gap = pick(rng, [0.02, 0.2, 2, 4, 10]);
        const [x, y] = [(gap * (factor + 1)) / 2, (gap * (factor - 1)) / 2].map((v) => Number(opt(v)));
        return offered(
          `Two measurements, ${opt(x)} and ${opt(y)}, each have a relative error of at most $\\delta$. The relative error of their difference is at most $k\\delta$. What is $k$?`,
          factor,
          [1, 2, (factor + 1) / 2, factor * 2, Number(opt(gap * factor))],
          {
            explanation: `k = (${opt(x)} + ${opt(y)}) / (${opt(x)} − ${opt(y)}) = ${opt(gap * factor)} / ${opt(gap)} = ${factor}.`,
            hints: ["Add the sizes, then divide by the size of the difference."],
            check: nmpy(`(F("${opt(x)}") + F("${opt(y)}")) / (F("${opt(x)}") - F("${opt(y)}"))`),
          },
        );
      }),
  }),
  quick({
    id: "nm.cancellation.stored",
    concept: "nm.cancellation",
    slot: "er-cancel",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const whole = rng.int(1, 9);
        const lead = rng.int(100, 990);
        const [a, b] = [rng.int(1, 99), rng.int(1, 99)];
        const step = rng.int(1, 6);
        const x = whole + (lead + step) / 1000 + a / 100000;
        const y = whole + lead / 1000 + b / 100000;
        const [sx, sy] = [dig(x, 4), dig(y, 4)];
        if (sx === null || sy === null || sx <= sy) return null;
        const got = Number((sx - sy).toFixed(3));
        const exact = Number((x - y).toFixed(5));
        if (exact <= 0 || got === exact) return null;
        const [tx, ty] = [x.toFixed(5), y.toFixed(5)];
        return offered(
          `A machine rounds every number it stores to 4 significant digits. What does it get for $x - y$ when $x = ${tx}$ and $y = ${ty}$?`,
          got,
          [
            exact,
            Number((got + 0.001).toFixed(3)),
            Number((got - 0.001).toFixed(3)),
            Number((got * 10).toFixed(3)),
          ].filter((v) => v >= 0),
          {
            explanation: `It stores ${sx.toFixed(3)} and ${sy.toFixed(3)}, and their difference is ${opt(got)}. The true difference is ${opt(exact, 5)}.`,
            hints: ["Round x and y first.", "Then subtract what was stored."],
            check: nmpy(`dig("${tx}", 4) - dig("${ty}", 4)`),
          },
          5,
        );
      }),
  }),
  short({
    id: "nm.cancellation.percent",
    concept: "nm.cancellation",
    slot: "er-cancel",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        // The true difference in units of the fifth decimal, chosen so that the percentage is a short decimal.
        const true5 = pick(rng, [40, 50, 80, 125, 160, 200, 250, 320, 400, 500]);
        const y5 = rng.int(110000, 990000);
        const [x, y] = [(y5 + true5) / 100000, y5 / 100000];
        const [sx, sy] = [dig(x, 4), dig(y, 4)];
        if (sx === null || sy === null || Math.trunc(x) !== Math.trunc(y)) return null;
        const got = Number((sx - sy).toFixed(3));
        const percent = Number(((Math.abs(got - true5 / 100000) / (true5 / 100000)) * 100).toFixed(6));
        if (got <= 0 || percent === 0) return null;
        return typed(
          `A machine rounds what it stores to 4 significant digits, then subtracts. For $x = ${x.toFixed(5)}$ and $y = ${y.toFixed(5)}$, by how many per cent of the true $x - y$ is its answer out?`,
          percent,
          {
            explanation: `It works out ${sx.toFixed(3)} − ${sy.toFixed(3)} = ${opt(got)}. The true difference is ${opt(true5 / 100000, 5)}, so it is out by ${opt(Math.abs(got - true5 / 100000), 5)}, which is ${opt(percent, 6)} per cent of it.`,
            hints: ["Find the stored numbers, then their difference.", "Divide the error by the true difference."],
            check: nmpy(
              `100 * rel(dig("${x.toFixed(5)}", 4) - dig("${y.toFixed(5)}", 4), F("${x.toFixed(5)}") - F("${y.toFixed(5)}"))`,
            ),
          },
          6,
        );
      }),
  }),

  // Stable formulas.
  quick({
    id: "nm.stable-formulas.product",
    concept: "nm.stable-formulas",
    slot: "er-stable",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const large = pick(rng, [20, 25, 40, 50, 80, 100, 200, 500]);
        const c0 = rng.int(1, 9);
        const small = c0 / large;
        const a = rng.int(1, 4);
        const sign = rng.next() < 0.5 ? 1 : -1;
        const b = -sign * a * (large + small);
        const c = a * c0;
        const middle = `${b < 0 ? "-" : "+"} ${opt(Math.abs(b), 6)}x`;
        return offered(
          `The large root of $${a === 1 ? "" : a}x^2 ${middle} + ${c} = 0$ is ${say(sign * large)}. Get the small one from it without subtracting.`,
          sign * small,
          [sign * c * (1 / large), sign * small * 2, sign * (large - small), sign / large, sign * a * small * a].map(
            (v) => Number(opt(v, 6)),
          ),
          {
            explanation: `The roots multiply to c/a = ${c0}, so the small one is ${c0} / ${say(sign * large)} = ${say(sign * small, 6)}.`,
            hints: ["The two roots multiply to c/a.", "Divide that product by the root you have."],
            check: nmpy(`F(${c}, ${a}) / ${sign * large}`),
          },
          6,
        );
      }),
  }),
  quick({
    id: "nm.stable-formulas.conjugate",
    concept: "nm.stable-formulas",
    slot: "er-stable",
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const root = pick(rng, [1, 2, 4, 5]);
        const e = rng.int(4, 7);
        const add = rng.int(1, 12);
        // √(x + k) − √x is near k / (2√x), here (k / 2root) × 10^−e.
        const value = add / (2 * root);
        if (Number(value.toFixed(3)) !== value) return null;
        const square = root * root;
        const x = `${square === 1 ? "" : `${square} \\times `}10^{${2 * e}}`;
        const bottom = `${root === 1 ? "" : `${root} × `}10${"⁴⁵⁶⁷"[e - 4]}`;
        return offered(
          `Let $x = ${x}$. Rewritten so that nothing cancels, $\\sqrt{x + ${add}} - \\sqrt{x}$ is ${add} over the sum of the two roots. That is about $k \\times 10^{-${e}}$. What is $k$?`,
          value,
          [add / root, value * 4, add, value / 2, add / square].map((v) => Number(opt(v))),
          {
            explanation: `Each root is about ${bottom}, so the value is about ${add} / (2 × ${bottom}), and k = ${opt(value)}.`,
            hints: [
              "What is the square root of x?",
              "The two roots are nearly equal, so their sum is about twice one.",
            ],
            check: nmpy(
              `round(${add} / (math.sqrt(${square} * 10 ** ${2 * e} + ${add}) + ${root} * 10 ** ${e}) * 10 ** ${e}, 4)`,
            ),
          },
        );
      }),
  }),
  short({
    id: "nm.stable-formulas.toy",
    concept: "nm.stable-formulas",
    slot: "er-stable",
    seconds: 120,
    make: (rng) =>
      retry(() => {
        const half = rng.int(12, 49);
        const b = 2 * half;
        const c = rng.int(1, 4);
        const root = dig(Math.sqrt(b * b - 4 * c), 4);
        if (root === null || root >= b) return null;
        const safe = rng.next() < 0.5;
        const top = safe ? dig(b + root, 4) : dig(b - root, 4);
        if (top === null) return null;
        const first = dig(top / 2, 4);
        if (first === null || Math.abs(first - top / 2) > 1e-12) return null;
        const value = safe ? dig(c / first, 4) : first;
        if (value === null) return null;
        const r = Number(root.toFixed(4));
        return typed(
          safe
            ? `A machine rounds every result to 4 significant digits. For $x^2 - ${b}x + ${c} = 0$ it finds $\\sqrt{${b}^2 - ${4 * c}} = ${r}$. It then works out the large root, $\\frac{${b} + ${r}}{2}$, and divides ${c} by it. What does it get for the small root?`
            : `A machine rounds every result to 4 significant digits. For $x^2 - ${b}x + ${c} = 0$ it finds $\\sqrt{${b}^2 - ${4 * c}} = ${r}$. What does it get for the small root as $\\frac{${b} - ${r}}{2}$?`,
          Number(value.toFixed(8)),
          {
            explanation: safe
              ? `${b} + ${r} is stored as ${opt(top)}, and half of it is ${opt(first)}. Then ${c} / ${opt(first)} = ${opt(value, 8)} to 4 digits, with nothing lost.`
              : `${b} − ${r} = ${opt(top)}, and half of it is ${opt(first)}. The true root is ${opt(c / ((b + Math.sqrt(b * b - 4 * c)) / 2), 6)}: most digits cancelled.`,
            hints: [
              "Do one operation at a time, and round each result to 4 digits.",
              "Significant digits are counted from the first digit that is not 0.",
            ],
            check: nmpy(
              safe
                ? `(lambda r: dig(${c} / dig(dig(${b} + r, 4) / 2, 4), 4))(dig(math.sqrt(${b * b - 4 * c}), 4))`
                : `(lambda r: dig(dig(${b} - r, 4) / 2, 4))(dig(math.sqrt(${b * b - 4 * c}), 4))`,
            ),
          },
          8,
        );
      }),
  }),

  // Log-sum-exp.
  quick({
    id: "nm.log-sum-exp.shift",
    concept: "nm.log-sum-exp",
    slot: "er-lse",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const n = rng.int(2, 4);
        const scores = Array.from({ length: n }, () => rng.int(0, 4));
        const lse = Number(Math.log(scores.reduce((t, x) => t + Math.exp(x), 0)).toFixed(2));
        const shift = rng.int(3, 90) * 10;
        const value = Number((lse + shift).toFixed(2));
        return offered(
          `To 2 decimal places, $\\operatorname{LSE}(${scores.join(", ")}) = ${opt(lse)}$. What is $\\operatorname{LSE}(${scores.map((x) => x + shift).join(", ")})$, to 2 places?`,
          value,
          [Number((lse + n * shift).toFixed(2)), shift, lse, Number((lse * shift).toFixed(2))],
          {
            explanation: `Every score has gone up by ${shift}, so the log-sum-exp has too: ${opt(lse)} + ${shift} = ${opt(value)}.`,
            hints: [
              "How much has every score gone up by?",
              "A shift of every score moves the log-sum-exp by the same amount.",
            ],
            check: nmpy(`round(lse([${scores.join(", ")}]) + ${shift}, 2)`),
          },
        );
      }),
  }),
  quick({
    id: "nm.log-sum-exp.equal",
    concept: "nm.log-sum-exp",
    slot: "er-lse",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const k = rng.int(1, 5);
        const score = rng.int(-60, 60) * 10;
        const value = Number((score + 0.7 * k).toFixed(1));
        return offered(
          `Take $\\ln 2$ as 0.7. What is the log-sum-exp of ${2 ** k} scores, each ${say(score)}?`,
          value,
          [score, Number((score + 0.7).toFixed(1)), score + 2 ** k, score * 2 ** k, Number((0.7 * k).toFixed(1))],
          {
            explanation: `It is ${say(score)} + ln ${2 ** k}. Since ${2 ** k} = 2${"⁰¹²³⁴⁵"[k]}, ln ${2 ** k} = ${k} × 0.7 = ${opt(0.7 * k)}, which gives ${say(value)}.`,
            hints: [
              "Take the common score away first. What is each exponential then?",
              `Write ${2 ** k} as a power of 2.`,
            ],
            check: nmpy(`${score} + round(lse([0] * ${2 ** k}) / math.log(2)) * F("0.7")`),
          },
        );
      }),
  }),
  short({
    id: "nm.log-sum-exp.log-chance",
    concept: "nm.log-sum-exp",
    slot: "er-lse",
    seconds: 80,
    make: (rng) => {
      const top = rng.int(-30, 95) * 10;
      const gaps = [rng.int(20, 60), rng.int(61, 300)];
      const scores = rng.shuffle([top, top - gaps[0], top - gaps[1]]);
      const which = pick(rng, [0, 1]);
      const score = top - gaps[which];
      return typed(
        `A model's three scores are ${scores.map((s) => say(s)).join(", ")}. To the nearest whole number, what is the natural logarithm of the chance that a softmax gives the one with score ${say(score)}?`,
        -gaps[which],
        {
          explanation: `The largest score is far above the others, so the log-sum-exp is ${say(top)}. The log-chance is ${say(score)} − ${top < 0 ? `(${say(top)})` : top} = ${say(-gaps[which])}.`,
          hints: [
            "The log-chance is the score less the log-sum-exp.",
            "One score is far above the rest. What is the log-sum-exp near to?",
          ],
          check: nmpy(`round(${score - top} - lse([0, ${-gaps[0]}, ${-gaps[1]}]))`),
        },
      )!;
    },
  }),
];

export const generators = generated(templates);
