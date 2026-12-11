import "server-only";
import { mistakes } from "@/content/algebra";
import { cancelling, MATH, other, polyPython, polyTex, polyText, rounded, signed } from "@/content/calculus";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const bottomTex = (r: number) => polyTex([1, -r]);

/** A linear piece px + q as TeX, with q left out when it is 0. */
const lineTex = (p: number, q: number) => polyTex([p, q]);

const templates: Generator[] = [
  // Limits of functions.
  quick({
    id: "calc.limits.cancel",
    concept: "calc.limits",
    slot: "lm-limits",
    seconds: 50,
    make(rng) {
      const c = cancelling(rng);
      const item = number(`What is $\\lim_{x \\to ${c.r}} \\dfrac{${polyTex(c.top)}}{${bottomTex(c.r)}}$?`, c.limit, {
        check: `(lambda x: ${c.leftPython})(${c.r})`,
        explanation: `The top is 0 at x = ${signed(c.r)}, so ${polyText([1, -c.r])} is a factor of it, and for x ≠ ${signed(c.r)} the fraction is ${c.left}. That tends to its value at ${signed(c.r)}, which is ${signed(c.limit)}.`,
        hints: ["Putting x in gives 0 ÷ 0: factorise the top.", "Cancel the factor the top and the bottom share."],
      });
      return {
        ...item,
        wrong: mistakes(String(c.limit), ["0", String(-c.limit), String(c.slip), String(c.limit + 1)]),
      };
    },
  }),
  quick({
    id: "calc.limits.laws",
    concept: "calc.limits",
    slot: "lm-limits",
    seconds: 50,
    make(rng) {
      const L = other(rng, -6, 6, [0]);
      const M = other(rng, -6, 6, [0, L, -L]);
      const k = other(rng, 2, 5, []);
      const shapes = [
        {
          tex: `${k}f(x) - g(x)^2`,
          value: k * L - M * M,
          python: `${k} * (${L}) - (${M}) ** 2`,
          words: `${k} × ${signed(L)} − (${signed(M)})² = ${signed(k * L - M * M)}`,
          slips: [k * L + M * M, k * L - M, L - M * M],
        },
        {
          tex: `f(x)\\,g(x) + ${k}`,
          value: L * M + k,
          python: `(${L}) * (${M}) + ${k}`,
          words: `${signed(L)} × ${signed(M)} + ${k} = ${signed(L * M + k)}`,
          slips: [L + M + k, L * M, L * M - k],
        },
        {
          tex: `\\left(f(x) + g(x)\\right)^2`,
          value: (L + M) ** 2,
          python: `((${L}) + (${M})) ** 2`,
          words: `(${signed(L)} + ${signed(M)})² = ${(L + M) ** 2}`,
          slips: [L * L + M * M, L + M, (L - M) ** 2],
        },
      ];
      const s = rng.pick(shapes);
      const a = rng.int(-5, 5);
      const item = number(
        `As $x \\to ${a}$, $f(x) \\to ${L}$ and $g(x) \\to ${M}$. What is $\\lim_{x \\to ${a}} \\left(${s.tex}\\right)$?`,
        s.value,
        {
          check: s.python,
          explanation: `By the limit laws, a limit of sums, multiples, products and powers is the same combination of the limits: ${s.words}.`,
          hints: ["Put each function's limit in its place.", "Mind the signs of negative limits."],
        },
      );
      return { ...item, wrong: mistakes(String(s.value), s.slips.map(String)) };
    },
  }),
  quick({
    id: "calc.limits.one-sided",
    concept: "calc.limits",
    slot: "lm-sides",
    seconds: 50,
    make(rng) {
      const c = other(rng, -3, 4, [0]);
      const p = other(rng, -4, 4, [0]);
      const q = rng.int(-6, 6);
      const r = other(rng, -3, 3, [0]);
      const s = rng.int(-6, 6);
      const leftValue = p * c + q;
      const rightValue = r * c * c + s;
      const fromLeft = rng.int(0, 1) === 0;
      const value = fromLeft ? leftValue : rightValue;
      const side = fromLeft ? `${c}^-` : `${c}^+`;
      const item = number(
        `$f(x) = ${lineTex(p, q)}$ for $x < ${c}$, and $f(x) = ${polyTex([r, 0, s])}$ for $x \\ge ${c}$. What is $\\lim_{x \\to ${side}} f(x)$?`,
        value,
        {
          check: fromLeft ? `(${p}) * (${c}) + (${q})` : `(${r}) * (${c}) ** 2 + (${s})`,
          explanation: fromLeft
            ? `From below, x < ${signed(c)}, so f follows the first piece, ${polyText([p, q])}, which tends to ${signed(leftValue)} as x → ${signed(c)}. The second piece plays no part from this side.`
            : `From above, x > ${signed(c)}, so f follows the second piece, ${polyText([r, 0, s])}, which tends to ${signed(rightValue)} as x → ${signed(c)}.`,
          hints: [
            fromLeft ? `Which piece is f for x just below ${c}?` : `Which piece is f for x just above ${c}?`,
            "Put x = c into that piece alone.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [fromLeft ? rightValue : leftValue, -value, value + 1].map(String)),
      };
    },
  }),
  short({
    id: "calc.limits.conjugate",
    concept: "calc.limits",
    slot: "lm-limits",
    seconds: 90,
    make(rng) {
      const root = rng.pick([2, 4, 5, 10, 20]);
      const a = root * root;
      if (rng.int(0, 3) === 0) {
        // (√x − r) / (x − r²) = 1 / (√x + r).
        const value = rounded(1 / (2 * root), 6);
        return number(`What is $\\lim_{x \\to ${a}} \\dfrac{\\sqrt{x} - ${root}}{x - ${a}}$?`, value, {
          check: `1 / (${MATH}.sqrt(${a}) + ${root})`,
          explanation: `x − ${a} = (√x − ${root})(√x + ${root}), so for x ≠ ${a} the fraction is 1 ÷ (√x + ${root}), which tends to 1 ÷ ${2 * root} = ${value}.`,
          hints: [`Write x − ${a} as a difference of two squares.`, "Cancel the factor the top and the bottom share."],
        });
      }
      const k = rng.pick([1, 2, 3, 4, 5, 6, 8]);
      const value = rounded(k / (2 * root), 6);
      const top = k === 1 ? "x" : `${k}x`;
      return number(`What is $\\lim_{x \\to 0} \\dfrac{\\sqrt{${a} + ${top}} - ${root}}{x}$?`, value, {
        check: `(lambda x: ${k} / (${MATH}.sqrt(${a} + ${k} * x) + ${root}))(0)`,
        explanation: `Multiply top and bottom by √(${a} + ${top}) + ${root}. The top becomes (${a} + ${top}) − ${a} = ${top}, and the x cancels, leaving ${k} ÷ (√(${a} + ${top}) + ${root}), which tends to ${k} ÷ ${2 * root} = ${value}.`,
        hints: ["Multiply top and bottom by the conjugate, with a plus sign.", "Then cancel x and put x = 0 in."],
      });
    },
  }),

  // Limits at infinity.
  quick({
    id: "calc.limits.infinity",
    concept: "calc.limits-at-infinity",
    slot: "li-infinity",
    seconds: 45,
    make(rng) {
      const d = rng.int(1, 3);
      const q = rng.pick([1, 2, 4, 5]);
      const m = rng.int(1, 6) * (rng.int(0, 1) === 0 ? 1 : -1);
      const lower = rng.int(0, 2) === 0;
      // The bottom: q x^d plus smaller terms; the top: m q x^d, or a lower power when the limit is 0.
      const bottom = [q, ...Array.from({ length: d }, () => rng.int(-9, 9))];
      bottom[d] = bottom[d] === 0 ? 5 : bottom[d];
      const top = lower
        ? [0, ...Array.from({ length: d }, () => rng.int(1, 9))]
        : [m * q, ...Array.from({ length: d }, () => rng.int(-9, 9))];
      const value = lower ? 0 : m;
      const item = number(`What is $\\lim_{x \\to \\infty} \\dfrac{${polyTex(top)}}{${polyTex(bottom)}}$?`, value, {
        check: `round((lambda x: (${polyPython(top)}) / (${polyPython(bottom)}))(1e9), 6)`,
        explanation: lower
          ? `The top's highest power is below the bottom's x^${d}, so dividing both by x^${d} leaves the top tending to 0 and the bottom to ${q}: the limit is 0.`
          : `Dividing top and bottom by x^${d} leaves ${m * q} on top and ${q} below as x grows, the other terms tending to 0: ${m * q} ÷ ${q} = ${m}.`,
        hints: ["Divide top and bottom by the highest power of x in the bottom.", "Which terms tend to 0?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), lower ? ["1", String(top[1]), String(q)] : ["0", String(m * q), String(q)]),
      };
    },
  }),
  quick({
    id: "calc.limits-at-infinity.asymptote",
    concept: "calc.limits-at-infinity",
    slot: "li-infinity",
    seconds: 45,
    make(rng) {
      const p = other(rng, -6, 6, [0]);
      const r = other(rng, -6, 6, [0]);
      const q = other(rng, -9, 9, [0, -p * r]);
      const vertical = rng.int(0, 1) === 0;
      const f = `\\dfrac{${lineTex(p, q)}}{${bottomTex(r)}}`;
      const value = vertical ? r : p;
      const item = number(
        vertical
          ? `The graph of $y = ${f}$ has one vertical asymptote, the line $x = c$. What is $c$?`
          : `The graph of $y = ${f}$ has one horizontal asymptote, the line $y = L$. What is $L$?`,
        value,
        {
          check: vertical ? `${r}` : `round((lambda x: (${p} * x + (${q})) / (x - (${r})))(1e12), 6)`,
          explanation: vertical
            ? `The bottom is 0 at x = ${signed(r)}, where the top is ${signed(p * r + q)}, not 0, so the fraction blows up there: the asymptote is x = ${signed(r)}.`
            : `Dividing top and bottom by x leaves ${signed(p)} on top and 1 below once the terms with 1/x have tended to 0, as x grows either way: the asymptote is y = ${signed(p)}.`,
          hints: vertical
            ? ["Where is the bottom 0?", "Check the top is not 0 there too."]
            : ["Divide top and bottom by x.", "What do the terms with 1/x tend to?"],
        },
      );
      return { ...item, wrong: mistakes(String(value), [vertical ? -r : -p, vertical ? p : r, q].map(String)) };
    },
  }),
  quick({
    id: "calc.limits-at-infinity.dominant",
    concept: "calc.limits-at-infinity",
    slot: "li-growth",
    seconds: 50,
    make(rng) {
      const b = rng.pick([2, 3]);
      const c = rng.pick([2, 4, 5]);
      const a = other(rng, 1, 9, [c, 2 * c]);
      const k = rng.int(3, 12);
      const j = rng.int(2, 9);
      const m = rng.int(2, 9);
      const value = rounded(a / c, 6);
      const item = number(
        `What is $\\lim_{x \\to \\infty} \\dfrac{${a === 1 ? "" : a} \\cdot ${b}^x + x^{${k}}}{${c} \\cdot ${b}^x + ${m}x^{${j}}}$?`.replace(
          "{ \\cdot",
          "{",
        ),
        value,
        {
          check: `(lambda x: (${a} * ${b} ** x + x ** ${k}) / (${c} * ${b} ** x + ${m} * x ** ${j}))(2000)`,
          explanation: `${b}ˣ outgrows every power of x, so divide top and bottom by ${b}ˣ: the powers over ${b}ˣ tend to 0, leaving ${a} ÷ ${c} = ${value}.`,
          hints: ["Which term grows fastest, top and bottom?", `Divide everything by ${b}ˣ.`],
        },
      );
      return { ...item, wrong: mistakes(String(value), ["0", String(a), "1"]) };
    },
  }),
  short({
    id: "calc.limits-at-infinity.root-difference",
    concept: "calc.limits-at-infinity",
    slot: "li-infinity",
    seconds: 100,
    make(rng) {
      const k = rng.int(1, 9);
      const m = rng.int(-9, 9);
      const inside = polyTex([1, 2 * k, m]);
      return number(`What is $\\lim_{x \\to \\infty} \\left(\\sqrt{${inside}} - x\\right)$?`, k, {
        check: `round((lambda x: (${2 * k} * x + (${m})) / (${MATH}.sqrt(x * x + ${2 * k} * x + (${m})) + x))(1e12), 6)`,
        explanation: `Multiply and divide by √(${polyText([1, 2 * k, m])}) + x: the top becomes ${polyText([2 * k, m])}. Dividing top and bottom by x leaves (${2 * k} + ${m}/x) ÷ (√(1 + ${2 * k}/x + ${m}/x²) + 1), which tends to ${2 * k} ÷ 2 = ${k}.`,
        hints: ["Multiply by the conjugate, √(…) + x, top and bottom.", "Then divide top and bottom by x."],
      });
    },
  }),

  // The squeeze theorem.
  short({
    id: "calc.limits.trig",
    concept: "calc.squeeze",
    slot: "sq-squeeze",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["sin", "tan", "ratio", "cos"] as const);
      const b = rng.pick([1, 2, 4, 5]);
      const a = rng.int(2, 9);
      if (kind === "cos") {
        const value = (a * a) / 2;
        return number(`What is $\\lim_{x \\to 0} \\dfrac{1 - \\cos ${a}x}{x^2}$?`, value, {
          check: `(lambda x: 2 * ${MATH}.sin(${a} * x / 2) ** 2 / x ** 2)(1e-7)`,
          explanation: `1 − cos ${a}x = 2 sin²(${a}x/2), so the fraction is 2 × (sin(${a}x/2) ÷ x)², and sin(${a}x/2) ÷ x tends to ${a}/2. So the limit is 2 × (${a}/2)² = ${value}.`,
          hints: [`Write 1 − cos ${a}x using sin(${a}x/2).`, "Then use sin t ÷ t → 1."],
        });
      }
      const value = a / b;
      const below = b === 1 ? "x" : `${b}x`;
      if (kind === "ratio") {
        const c = rng.pick([2, 4, 5].filter((v) => v !== a));
        const ratio = a / c;
        return number(`What is $\\lim_{x \\to 0} \\dfrac{\\sin ${a}x}{\\sin ${c}x}$?`, ratio, {
          check: `(lambda x: ${MATH}.sin(${a} * x) / ${MATH}.sin(${c} * x))(1e-7)`,
          explanation: `Write it as (sin ${a}x ÷ ${a}x) × (${c}x ÷ sin ${c}x) × (${a} ÷ ${c}). The first two tend to 1, so the limit is ${a} ÷ ${c} = ${ratio}.`,
          hints: ["Use sin t ÷ t → 1 as t → 0, twice.", `Multiply and divide by ${a}x and by ${c}x.`],
        });
      }
      const fn = kind === "sin" ? "\\sin" : "\\tan";
      return number(`What is $\\lim_{x \\to 0} \\dfrac{${fn} ${a}x}{${below}}$?`, value, {
        check: `(lambda x: ${MATH}.${kind}(${a} * x) / (${b} * x))(1e-7)`,
        explanation:
          kind === "sin"
            ? `sin ${a}x ÷ ${below} = (sin ${a}x ÷ ${a}x) × ${a}/${b}, and sin ${a}x ÷ ${a}x → 1, so the limit is ${a}/${b} = ${value}.`
            : `tan ${a}x = sin ${a}x ÷ cos ${a}x, and cos ${a}x → 1, so this behaves as sin ${a}x ÷ ${below}, which tends to ${a}/${b} = ${value}.`,
        hints: ["Make the angle and the bottom match, as in sin t ÷ t.", "sin t ÷ t → 1 as t → 0."],
      });
    },
  }),
  quick({
    id: "calc.squeeze.scaled",
    concept: "calc.squeeze",
    slot: "sq-squeeze",
    seconds: 45,
    make(rng) {
      const b = rng.pick([2, 4, 5, 10]);
      const a = other(rng, 1, 9, [b]);
      const value = rounded(a / b, 6);
      const tan = rng.int(0, 1) === 0;
      const top = tan ? `\\tan ${a === 1 ? "" : a}x` : `${a === 1 ? "" : a}x`;
      const bottom = tan ? `${b}x` : `\\sin ${b}x`;
      const item = number(`What is $\\lim_{x \\to 0} \\dfrac{${top}}{${bottom}}$?`, value, {
        check: tan
          ? `(lambda x: ${MATH}.tan(${a} * x) / (${b} * x))(1e-7)`
          : `(lambda x: ${a} * x / ${MATH}.sin(${b} * x))(1e-7)`,
        explanation: tan
          ? `tan ${a}x ÷ ${b}x = (sin ${a}x ÷ ${a}x) × (1 ÷ cos ${a}x) × ${a}/${b}. The first two factors tend to 1, so the limit is ${a}/${b} = ${value}.`
          : `${a}x ÷ sin ${b}x = (${b}x ÷ sin ${b}x) × ${a}/${b}, and ${b}x ÷ sin ${b}x tends to 1, so the limit is ${a}/${b} = ${value}.`,
        hints: ["sin t ÷ t → 1 as t → 0, whatever t is made of.", "Make the angle and the x below match."],
      });
      return { ...item, wrong: mistakes(String(value), ["1", "0", String(a), String(b)]) };
    },
  }),
  quick({
    id: "calc.squeeze.bounded",
    concept: "calc.squeeze",
    slot: "sq-squeeze",
    seconds: 45,
    make(rng) {
      const b = rng.pick([1, 2, 4, 5]);
      const a = rng.int(1, 9);
      const q = other(rng, 1, 9, [a]);
      const r = rng.int(1, 9);
      const fn = rng.pick(["sin", "cos"] as const);
      const value = rounded(a / b, 6);
      const top = `${a === 1 ? "" : a}x + ${q}\\${fn} x`;
      const bottom = `${b === 1 ? "" : b}x + ${r}`;
      const item = number(`What is $\\lim_{x \\to \\infty} \\dfrac{${top}}{${bottom}}$?`, value, {
        check: `(lambda x: (${a} * x + ${q} * ${MATH}.${fn}(x)) / (${b} * x + ${r}))(1e13)`,
        explanation: `Divide top and bottom by x: (${a} + ${q} ${fn} x ÷ x) ÷ (${b} + ${r}/x). ${q} ${fn} x ÷ x lies between −${q}/x and ${q}/x, so it is squeezed to 0, and the limit is ${a} ÷ ${b} = ${value}.`,
        hints: [`${fn} x never gets larger than 1 in size.`, "Divide top and bottom by x."],
      });
      return { ...item, wrong: mistakes(String(value), [String(rounded((a + q) / b, 3)), "0", String(a), "1"]) };
    },
  }),
];

export const generators = generated(templates);
