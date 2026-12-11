import "server-only";
import { mistakes } from "@/content/algebra";
import { FRACTION as F, fractionTex, fractionText, MATH } from "@/content/calculus";
import { expression, quick } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Ratios for geometric series, as [top, bottom], each between −1 and 1. */
const RATIOS: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [-1, 2],
  [-1, 3],
  [2, 5],
  [1, 5],
  [-2, 3],
  [3, 5],
  [-1, 4],
];

/** p/q as TeX inside brackets: \frac{2}{3} or -\frac{1}{2}. */
const ratioTex = (p: number, q: number) => (p < 0 ? `-\\frac{${-p}}{${q}}` : `\\frac{${p}}{${q}}`);

/** n to the power k as TeX: n, n^{2}. */
const nPower = (k: number) => (k === 1 ? "n" : `n^{${k}}`);

/** Angles as a multiple of π, with the TeX, Python and plain text for each, and sin and cos there. */
const ANGLES = [
  { tex: "\\frac{\\pi}{6}", python: `${MATH}.pi / 6`, text: "π/6", sin: [1, 2], cos: null },
  { tex: "\\frac{\\pi}{2}", python: `${MATH}.pi / 2`, text: "π/2", sin: [1, 1], cos: [0, 1] },
  { tex: "\\pi", python: `${MATH}.pi`, text: "π", sin: [0, 1], cos: [-1, 1] },
  { tex: "\\frac{5\\pi}{6}", python: `5 * ${MATH}.pi / 6`, text: "5π/6", sin: [1, 2], cos: null },
  { tex: "\\frac{3\\pi}{2}", python: `3 * ${MATH}.pi / 2`, text: "3π/2", sin: [-1, 1], cos: [0, 1] },
  { tex: "\\frac{\\pi}{3}", python: `${MATH}.pi / 3`, text: "π/3", sin: null, cos: [1, 2] },
  { tex: "\\frac{2\\pi}{3}", python: `2 * ${MATH}.pi / 3`, text: "2π/3", sin: null, cos: [-1, 2] },
] as const;

const templates: Generator[] = [
  // Series and their sums.
  quick({
    id: "calc.series-tests.geometric",
    concept: "calc.series-tests",
    slot: "st-sums",
    seconds: 55,
    make(rng) {
      for (;;) {
        const [p, q] = rng.pick(RATIOS);
        const a = rng.int(1, 9);
        const start = rng.pick([0, 1]);
        if (start === 0 && a === 1 && p === 2 && q === 3) continue;
        // a rˢ/(1 − r) with r = p/q: a pˢ q^(1 − s)/(q − p).
        const num = a * p ** start * q ** (1 - start);
        const answer = fractionTex(num, q - p);
        const item = expression(
          `What is $\\sum_{n=${start}}^{\\infty} ${a === 1 ? "" : a}\\left(${ratioTex(p, q)}\\right)^n$?`,
          answer,
          {
            check: `sum(${a} * ${F}(${p}, ${q}) ** n for n in range(${start}, 300))`,
            explanation: `It is geometric with first term ${fractionText(a * p ** start, q ** start)} and ratio ${fractionText(p, q)}, which lies between −1 and 1, so it adds up to the first term over 1 − r: ${fractionText(num, q - p)}.`,
            hints: [`What is the first term, at n = ${start}, and what is the ratio?`, "Use a/(1 − r)."],
          },
        );
        const wrong = [
          fractionTex(a * q, q + p),
          start === 1 ? fractionTex(a * q, q - p) : fractionTex(a * p, q - p),
          fractionTex(a * (q - p), q),
          fractionTex(num, q),
        ];
        return { ...item, wrong: mistakes(answer, wrong) };
      }
    },
  }),

  // Tests for convergence.
  quick({
    id: "calc.series-tests.ratio",
    concept: "calc.series-tests",
    slot: "st-tests",
    seconds: 55,
    make(rng) {
      const kind = rng.pick(["power-geometric", "factorial", "geometric-power"] as const);
      if (kind === "factorial") {
        const c = rng.int(2, 9);
        const item = expression(
          `For $\\sum \\frac{${c}^n}{n!}$, what does the ratio $\\frac{a_{n+1}}{a_n}$ tend to?`,
          "0",
          {
            // The ratio simplifies to c/(n + 1): take it at a very large n.
            check: `float((lambda n: ${F}(${c}, n + 1))(10 ** 12))`,
            explanation: `a_{n+1}/a_n = ${c}^(n+1)/(n + 1)! × n!/${c}ⁿ = ${c}/(n + 1), which tends to 0. That is less than 1, so the series converges.`,
            hints: [
              "Divide the (n + 1)th term by the nth; most of the factorial cancels.",
              `What does ${c}/(n + 1) do as n grows?`,
            ],
          },
        );
        return { ...item, wrong: mistakes("0", [String(c), "1", fractionTex(1, c)]) };
      }
      const k = rng.int(1, 3);
      if (kind === "geometric-power") {
        const c = rng.int(2, 5);
        const item = expression(
          `For $\\sum \\frac{${c}^n}{${nPower(k)}}$, what does the ratio $\\frac{a_{n+1}}{a_n}$ tend to?`,
          String(c),
          {
            // The ratio simplifies to c (n/(n + 1))ᵏ: take it at a very large n.
            check: `float((lambda n: ${c} * ${F}(n, n + 1) ** ${k})(10 ** 12))`,
            explanation: `a_{n+1}/a_n = ${c} × (n/(n + 1))${k === 1 ? "" : `^${k}`}, and n/(n + 1) tends to 1, so the ratio tends to ${c}. That is more than 1, so the series diverges: its terms grow.`,
            hints: ["Divide the (n + 1)th term by the nth.", "What does n/(n + 1) tend to?"],
          },
        );
        return { ...item, wrong: mistakes(String(c), [fractionTex(1, c), "1", String(k)]) };
      }
      const [p, q] = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [3, 2],
        [1, 4],
        [3, 4],
        [2, 5],
        [5, 2],
      ] as const);
      const answer = fractionTex(p, q);
      const top = p === 1 ? nPower(k) : `${nPower(k)} \\cdot ${p}^n`;
      const item = expression(
        `For $\\sum \\frac{${top}}{${q}^n}$, what does the ratio $\\frac{a_{n+1}}{a_n}$ tend to?`,
        answer,
        {
          // The ratio simplifies to ((n + 1)/n)ᵏ p/q: take it at a very large n.
          check: `float((lambda n: ${F}(n + 1, n) ** ${k} * ${F}(${p}, ${q}))(10 ** 12))`,
          explanation: `a_{n+1}/a_n = ((n + 1)/n)${k === 1 ? "" : `^${k}`} × ${fractionText(p, q)}, and (n + 1)/n tends to 1, so the ratio tends to ${fractionText(p, q)}. That is ${p < q ? "less than 1, so the series converges" : "more than 1, so the series diverges"}.`,
          hints: ["Divide the (n + 1)th term by the nth.", "The power of n only adds a factor that tends to 1."],
        },
      );
      return { ...item, wrong: mistakes(answer, [fractionTex(q, p), "1", fractionTex(k * p, q)]) };
    },
  }),

  // Power series.
  quick({
    id: "calc.power-series.radius",
    concept: "calc.power-series",
    slot: "ps-series",
    seconds: 50,
    make(rng) {
      const c = rng.int(2, 9);
      const kind = rng.pick(["divided", "times", "with-n"] as const);
      const k = rng.int(1, 3);
      const [num, den] = kind === "times" ? [1, c] : [c, 1];
      const answer = fractionTex(num, den);
      const series =
        kind === "divided"
          ? `\\frac{x^n}{${c}^n}`
          : kind === "times"
            ? `${c}^n x^n`
            : `\\frac{${nPower(k)} \\, x^n}{${c}^n}`;
      // |c_n / c_(n+1)| simplifies to a power of n/(n + 1) times c or 1/c: take it at a very large n.
      const ratio = kind === "with-n" ? `${F}(n, n + 1) ** ${k} * ${c}` : `${F}(${num}, ${den})`;
      const item = expression(
        `What is the radius of convergence of $\\sum_{n=${kind === "with-n" ? 1 : 0}}^{\\infty} ${series}$?`,
        answer,
        {
          check: `float((lambda n: ${ratio})(10 ** 12))`,
          explanation:
            kind === "times"
              ? `It is geometric with ratio ${c}x, so it converges exactly when |${c}x| < 1, that is |x| < 1/${c}.`
              : `|c_n/c_{n+1}| = ${kind === "with-n" ? `(n/(n + 1))${k === 1 ? "" : `^${k}`} × ` : ""}${c}^(n+1)/${c}ⁿ${kind === "with-n" ? ", which tends to" : " ="} ${c}, so R = ${c}.`,
          hints: ["Work out |c_n/c_{n+1}|, the coefficient of xⁿ over that of xⁿ⁺¹.", "Take its limit as n grows."],
        },
      );
      return { ...item, wrong: mistakes(answer, [fractionTex(den, num), "1", String(c * c)]) };
    },
  }),
  quick({
    id: "calc.power-series.sum",
    concept: "calc.power-series",
    slot: "ps-series",
    seconds: 55,
    make(rng) {
      const kind = rng.pick(["exp", "ln", "sin", "cos"] as const);
      if (kind === "exp") {
        const a = rng.pick([-4, -3, -2, -1, 2, 3, 4, 5, 6]);
        const answer = `e^{${a}}`;
        const item = expression(`What is $\\sum_{n=0}^{\\infty} \\frac{${a < 0 ? `(${a})` : a}^n}{n!}$?`, answer, {
          check: `sum(${F}(${a}) ** n / ${MATH}.factorial(n) for n in range(80))`,
          explanation: `It is the series for eˣ, the sum of xⁿ/n!, at x = ${a < 0 ? `−${-a}` : a}, so it adds up to e^(${a < 0 ? `−${-a}` : a}).`,
          hints: ["Which function has the series of xⁿ/n!?", "What is x here?"],
        });
        return {
          ...item,
          wrong: mistakes(answer, [`e^{${-a}}`, `e^{${a + 1}}`, `\\frac{1}{1-${a < 0 ? `(${a})` : a}}`]),
        };
      }
      if (kind === "ln") {
        const k = rng.int(2, 9);
        const negative = rng.int(0, 1) === 0;
        // ln(1 + x) at x = 1/k, or at x = −1/k.
        const [top, bottom] = negative ? [k - 1, k] : [k + 1, k];
        const answer = `\\ln\\frac{${top}}{${bottom}}`;
        const prompt = negative
          ? `What is $-\\sum_{n=1}^{\\infty} \\frac{1}{n \\cdot ${k}^n}$?`
          : `What is $\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}}{n \\cdot ${k}^n}$?`;
        const item = expression(prompt, answer, {
          check: `sum((-1) ** (n + 1) * ${F}(${negative ? -1 : 1}, ${k}) ** n / n for n in range(1, 120))`,
          explanation: `It is the series for ln(1 + x), x − x²/2 + x³/3 − …, at x = ${negative ? "−" : ""}1/${k}, so it adds up to ln(1 ${negative ? "−" : "+"} 1/${k}) = ln(${top}/${bottom}).`,
          hints: [
            "Which series has terms xⁿ/n with signs taking turns?",
            "Write each term as a power of one number, and find x.",
          ],
        });
        return {
          ...item,
          wrong: mistakes(answer, [
            `\\ln\\frac{${bottom}}{${top}}`,
            `\\ln ${top}`,
            `\\frac{${negative ? "-" : ""}1}{${k}}`,
          ]),
        };
      }
      const options = ANGLES.filter((angle) => angle[kind] !== null);
      const angle = rng.pick(options);
      const [p, q] = angle[kind] as readonly [number, number];
      const other = (kind === "sin" ? angle.cos : angle.sin) as readonly [number, number] | null;
      const answer = fractionTex(p, q);
      const series =
        kind === "sin"
          ? `\\sum_{k=0}^{\\infty} \\frac{(-1)^k}{(2k+1)!} \\left(${angle.tex}\\right)^{2k+1}`
          : `\\sum_{k=0}^{\\infty} \\frac{(-1)^k}{(2k)!} \\left(${angle.tex}\\right)^{2k}`;
      const power = kind === "sin" ? "2 * j + 1" : "2 * j";
      const item = expression(`What is $${series}$?`, answer, {
        check: `sum((-1) ** j * (${angle.python}) ** (${power}) / ${MATH}.factorial(${power}) for j in range(40))`,
        explanation: `It is the series for ${kind} x at x = ${angle.text}, so it adds up to ${kind} ${angle.text} = ${fractionText(p, q)}.`,
        hints: [
          kind === "sin"
            ? "Which function has a series of odd powers over odd factorials?"
            : "Which function has a series of even powers over even factorials?",
          "What is x here?",
        ],
      });
      const wrong = [fractionTex(-p, q), other ? fractionTex(other[0], other[1]) : "1", p === 0 ? "1" : "0", "2"];
      return { ...item, wrong: mistakes(answer, wrong) };
    },
  }),
];

export const generators = generated(templates);
