import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { exact, frac, nonzero, opt, optpy, optpyq, pick, plus, q, say, shifted, three } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Convexity, each made afresh from a seed. */
const templates: Generator[] = [
  // Optimisation problems.
  quick({
    id: "opt.problems.parabola-on-an-interval",
    concept: "opt.problems",
    slot: "cx-problems",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 3);
        const p = rng.int(-6, 6);
        const c = rng.int(-5, 9);
        const lo = rng.int(-8, 5);
        const hi = lo + rng.int(2, 6);
        const best = Math.min(hi, Math.max(lo, p));
        const f = (x: number) => a * (x - p) ** 2 + c;
        const value = f(best);
        const wrong = three(opt(value), [opt(c), opt(best), opt(f(best === lo ? hi : lo)), opt(f(0)), opt(p)]);
        if (!wrong) continue;
        const inside = best === p;
        return {
          ...number(
            `What is the optimal value of minimising $${a === 1 ? "" : a}${p === 0 ? "x" : shifted("x", p)}^2${c === 0 ? "" : ` ${plus(c)}`}$ subject to $${lo} \\le x \\le ${hi}$?`,
            value,
            {
              explanation: inside
                ? `The square is 0 at x = ${say(p)}, which is feasible, so the optimal value is ${say(c)}.`
                : `The square would be 0 at x = ${say(p)}, which is not feasible. The nearest feasible point is x = ${say(best)}, where the value is ${say(value)}.`,
              hints: ["Where would the function be smallest without the constraint?", "Is that point feasible?"],
              check: optpy(`least(lambda x: ${a} * (x - (${p})) ** 2 + (${c}), range(${lo}, ${hi + 1}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "opt.problems.change-of-form",
    concept: "opt.problems",
    slot: "cx-problems",
    seconds: 40,
    make(rng) {
      for (;;) {
        const m = nonzero(rng, -9, 9);
        const k = rng.int(2, 5);
        const c = rng.int(1, 12);
        const down = rng.next() < 0.6;
        const value = down ? c - k * m : k * m + c;
        const wrong = three(opt(value), [
          opt(down ? c + k * m : c - k * m),
          opt(down ? c - m : m + c),
          opt(m),
          opt(k * (m + c)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            down
              ? `The largest value of $f$ is $${m}$. What is the smallest value of $${c} - ${k}f$?`
              : `The smallest value of $f$ is $${m}$. What is the smallest value of $${k}f + ${c}$?`,
            value,
            {
              explanation: down
                ? `${c} − ${k}f is smallest where f is largest: ${c} − ${k} × ${m < 0 ? `(${say(m)})` : m} = ${say(value)}.`
                : `${k}f + ${c} increases with f, so it is smallest at the same point: ${k} × ${m < 0 ? `(${say(m)})` : m} + ${c} = ${say(value)}.`,
              hints: ["At which point is the new objective smallest?", "Put the value of f there into it."],
              check: optpy(
                `least(lambda x: ${down ? `${c} - ${k} * (${m} - (x - 2) ** 2)` : `${k} * (${m} + (x - 2) ** 2) + ${c}`}, range(-9, 10))`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "opt.problems.linear-programme",
    concept: "opt.problems",
    slot: "cx-problems",
    seconds: 110,
    make(rng) {
      for (;;) {
        const [p, r] = [rng.int(1, 6), rng.int(1, 6)];
        const s = rng.int(4, 9);
        const u = rng.int(1, s - 1);
        if (p === r) continue;
        const corners = [
          [0, 0],
          [u, 0],
          [u, s - u],
          [0, s],
        ];
        const values = corners.map(([x, y]) => p * x + r * y);
        const value = Math.max(...values);
        const at = corners[values.indexOf(value)];
        return number(
          `What is the largest value of $${p === 1 ? "" : p}x + ${r === 1 ? "" : r}y$ subject to $x + y \\le ${s}$, $0 \\le x \\le ${u}$ and $y \\ge 0$?`,
          value,
          {
            explanation: `A linear objective is best at a corner. The corners are ${corners.map(([x, y]) => `(${x}, ${y})`).join(", ")}, with values ${values.join(", ")}, so the largest is ${value}, at (${at[0]}, ${at[1]}).`,
            hints: ["Draw the feasible set and list its corners.", "Work out the objective at each corner."],
            check: optpy(`lp([${p}, ${r}], [(1, 1, ${s}), (1, 0, ${u}), (-1, 0, 0), (0, -1, 0)])`),
          },
        );
      }
    },
  }),

  // Convex sets.
  quick({
    id: "opt.convex-sets.on-the-segment",
    concept: "opt.convex-sets",
    slot: "cx-sets",
    difficulty: -1,
    seconds: 45,
    make(rng) {
      for (;;) {
        const [x1, x2, y1, y2] = [rng.int(-8, 8), rng.int(-8, 8), rng.int(-8, 8), rng.int(-8, 8)];
        const t = pick(rng, [0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8, 0.9]);
        const second = rng.next() < 0.5;
        const [a, b] = second ? [x2, y2] : [x1, y1];
        if (a === b) continue;
        const value = t * a + (1 - t) * b;
        const wrong = three(opt(value), [
          opt((1 - t) * a + t * b),
          opt((a + b) / 2),
          opt(t * a + b),
          opt(second ? t * x1 + (1 - t) * y1 : t * x2 + (1 - t) * y2),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `With $x = (${x1}, ${x2})$, $y = (${y1}, ${y2})$ and $t = ${t}$, what is the ${second ? "second" : "first"} coordinate of $tx + (1 - t)y$?`,
            Number(opt(value)),
            {
              explanation: `${t} × ${say(a)} + ${opt(1 - t)} × ${say(b)} = ${say(value)}.`,
              hints: [
                `Only the ${second ? "second" : "first"} coordinates matter.`,
                `The weight on y is 1 − ${t} = ${opt(1 - t)}.`,
              ],
              check: optpy(`${q(t)} * (${a}) + (1 - ${q(t)}) * (${b})`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "opt.convex-sets.midpoint-inside",
    concept: "opt.convex-sets",
    slot: "cx-sets",
    seconds: 55,
    make(rng) {
      for (;;) {
        // Two points on the circle x² + y² = r², from right-angled triangles with whole sides.
        const [p, s, r] = pick(rng, [
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 15, 17],
        ] as const);
        const turn = (x: number, y: number): [number, number] => {
          const [a, b] = rng.next() < 0.5 ? [x, y] : [y, x];
          return [rng.next() < 0.5 ? a : -a, rng.next() < 0.5 ? b : -b];
        };
        const [a, b] = turn(p, s);
        const [c, d] = rng.next() < 0.5 ? turn(p, s) : turn(r, 0);
        if (a === c && b === d) continue;
        const value = ((a + c) / 2) ** 2 + ((b + d) / 2) ** 2;
        const wrong = three(opt(value), [opt(r * r), opt((r * r) / 2), opt(value * 4), opt(Math.sqrt(value), 2)]);
        if (!wrong) continue;
        return {
          ...number(
            `The points $(${a}, ${b})$ and $(${c}, ${d})$ lie on the circle $x^2 + y^2 = ${r * r}$. What is $x^2 + y^2$ at their midpoint?`,
            value,
            {
              explanation: `The midpoint is (${say((a + c) / 2)}, ${say((b + d) / 2)}), and the squares add up to ${say(value)}, less than ${r * r}: the midpoint is inside the circle, so the circle is not a convex set, and the disc is.`,
              hints: ["Average each coordinate.", "Then square and add."],
              check: optpy(`(F(${a} + (${c})) / 2) ** 2 + (F(${b} + (${d})) / 2) ** 2`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "opt.convex-sets.weight-of-a-corner",
    concept: "opt.convex-sets",
    slot: "cx-sets",
    difficulty: 1,
    seconds: 110,
    make(rng) {
      for (;;) {
        const [a, b] = [rng.int(3, 10), rng.int(3, 10)];
        const [x, y] = [rng.int(1, a - 1), rng.int(1, b - 1)];
        const top = a * b - x * b - y * a;
        if (top <= 0) continue;
        return expression(
          `$(${x}, ${y})$ is a convex combination of $(0, 0)$, $(${a}, 0)$ and $(0, ${b})$. What is the weight on $(0, 0)$? Give an exact fraction.`,
          frac(top, a * b),
          {
            explanation: `The first coordinate gives a weight of ${x}/${a} on (${a}, 0), and the second ${y}/${b} on (0, ${b}). The weights add up to 1, so (0, 0) has 1 − ${x}/${a} − ${y}/${b}, which is ${top}/${a * b} before cancelling.`,
            hints: ["Each coordinate fixes one weight.", "Then use that the weights add up to 1."],
            check: optpyq(`solve([[1, 1, 1], [0, ${a}, 0], [0, 0, ${b}]], [1, ${x}, ${y}])[0]`),
          },
        );
      }
    },
  }),

  // Convex functions.
  quick({
    id: "opt.convex-functions.under-the-chord",
    concept: "opt.convex-functions",
    slot: "cx-functions",
    difficulty: -0.5,
    seconds: 50,
    make(rng) {
      for (;;) {
        const x1 = rng.int(-5, 3);
        const x2 = x1 + rng.int(2, 8);
        const [f1, f2] = [rng.int(-6, 12), rng.int(-6, 12)];
        const x = rng.int(x1 + 1, x2 - 1);
        const t = (x2 - x) / (x2 - x1);
        const value = t * f1 + (1 - t) * f2;
        if (f1 === f2 || !exact(value, 2)) continue;
        const wrong = three(opt(value), [
          opt((1 - t) * f1 + t * f2, 2),
          opt((f1 + f2) / 2),
          opt(Math.max(f1, f2)),
          opt(Math.min(f1, f2)),
          opt(value + 1, 2),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `$f$ is convex, with $f(${x1}) = ${f1}$ and $f(${x2}) = ${f2}$. What is the largest that $f(${x})$ can be?`,
            Number(opt(value)),
            {
              explanation: `The graph lies on or below the chord between the two points, which climbs by ${say(f2 - f1)} over ${x2 - x1} and is ${x - x1} along at x = ${say(x)}: its height there is ${say(value)}.`,
              hints: [
                "The graph of a convex function lies under its chords.",
                `How high is the chord at x = ${say(x)}?`,
              ],
              check: optpy(
                `solve([[1, ${x1}], [1, ${x2}]], [${f1}, ${f2}])[0] + solve([[1, ${x1}], [1, ${x2}]], [${f1}, ${f2}])[1] * (${x})`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "opt.convex-functions.jensen-gap",
    concept: "opt.convex-functions",
    slot: "cx-functions",
    seconds: 60,
    make(rng) {
      for (;;) {
        const [a, b] = [rng.int(-4, 6), rng.int(-4, 9)];
        const p = pick(rng, [0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
        if (a >= b) continue;
        const mean = p * a + (1 - p) * b;
        const square = p * a * a + (1 - p) * b * b;
        const value = square - mean * mean;
        if (!exact(value)) continue;
        const wrong = three(opt(value), [opt(square), opt(mean * mean), opt(Math.sqrt(value), 2), opt(square - mean)]);
        if (!wrong) continue;
        return {
          ...number(
            `$X$ is $${a}$ with probability $${p}$ and $${b}$ with probability $${opt(1 - p)}$. By how much does $E[X^2]$ exceed $E[X]^2$?`,
            Number(opt(value)),
            {
              explanation: `E[X] = ${say(mean)} and E[X²] = ${say(square)}, so the gap in Jensen's inequality for the square is ${say(square)} − ${say(mean * mean)} = ${say(value)}, the variance of X.`,
              hints: ["Work out E[X] and E[X²] apart.", "Then square the first and subtract it from the second."],
              check: optpy(`Var({F(${a}): ${q(p)}, F(${b}): 1 - ${q(p)}})`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "opt.convex-functions.beyond-two-points",
    concept: "opt.convex-functions",
    slot: "cx-functions",
    difficulty: 1,
    seconds: 100,
    make(rng) {
      const x1 = rng.int(-4, 3);
      const gap = rng.int(1, 4);
      const [f1, slope] = [rng.int(-5, 8), nonzero(rng, -4, 5)];
      const x2 = x1 + gap;
      const x3 = x2 + rng.int(1, 6);
      const f2 = f1 + slope * gap;
      const value = f1 + slope * (x3 - x1);
      return number(
        `$f$ is convex, with $f(${x1}) = ${f1}$ and $f(${x2}) = ${f2}$. What is the smallest that $f(${x3})$ can be?`,
        value,
        {
          explanation: `Were f(${say(x3)}) any lower than the line through the two points, the chord from ${say(x1)} to ${say(x3)} would pass below f(${say(x2)}). So f(${say(x3)}) is at least that line's height: slope ${say(slope)}, so ${say(f1)} ${slope < 0 ? "−" : "+"} ${Math.abs(slope)} × ${x3 - x1} = ${say(value)}.`,
          hints: [
            `${say(x2)} lies between ${say(x1)} and ${say(x3)}: which chord must it be under?`,
            "Beyond two points, a convex graph stays on or above the line through them.",
          ],
          check: optpy(`(${f2} - F(${x3 - x2}, ${x3 - x1}) * (${f1})) / F(${x2 - x1}, ${x3 - x1})`),
        },
      );
    },
  }),

  // Tests for convexity.
  quick({
    id: "opt.convexity-tests.above-the-tangent",
    concept: "opt.convexity-tests",
    slot: "cx-tests",
    difficulty: -0.5,
    seconds: 55,
    make(rng) {
      for (;;) {
        const [a, b] = [rng.int(-4, 4), rng.int(-4, 4)];
        const [g1, g2] = [nonzero(rng, -5, 5), nonzero(rng, -5, 5)];
        const [h, k] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const f = rng.int(0, 15);
        const value = f + g1 * h + g2 * k;
        const wrong = three(opt(value), [
          opt(f),
          opt(f - g1 * h - g2 * k),
          opt(g1 * h + g2 * k),
          opt(f + g1 * (a + h) + g2 * (b + k)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `$f$ is convex, with $f(${a}, ${b}) = ${f}$ and $\\nabla f(${a}, ${b}) = (${g1}, ${g2})$. What is the smallest that $f(${a + h}, ${b + k})$ can be, going by this alone?`,
            value,
            {
              explanation: `The graph lies on or above its tangent plane, whose height there is ${f} + (${say(g1)}) × (${say(h)}) + (${say(g2)}) × (${say(k)}) = ${say(value)}.`,
              hints: [
                "A convex graph lies above its tangent planes.",
                "The step from the first point to the second is what the gradient multiplies.",
              ],
              check: optpy(`${f} + dot([${g1}, ${g2}], [${a + h} - (${a}), ${b + k} - (${b})])`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "opt.convexity-tests.largest-cross-term",
    concept: "opt.convexity-tests",
    slot: "cx-tests",
    seconds: 60,
    make(rng) {
      for (;;) {
        const [r, s] = [rng.int(1, 7), rng.int(1, 7)];
        const k = pick(rng, [1, 2, 3]);
        const [a, b] = [k * r * r, k * s * s];
        const value = 2 * k * r * s;
        if (r === s && k === 1) continue;
        const wrong = three(opt(value), [opt(k * r * s), opt(4 * a * b), opt(a * b), opt(2 * value), opt(a + b)]);
        if (!wrong) continue;
        return {
          ...number(
            `What is the largest $c$ for which $f(x, y) = ${a === 1 ? "" : a}x^2 + cxy + ${b === 1 ? "" : b}y^2$ is convex?`,
            value,
            {
              explanation: `The Hessian has diagonal ${2 * a} and ${2 * b} and off-diagonal c, so it is positive semidefinite when c² is at most ${2 * a} × ${2 * b} = ${4 * a * b}: c is at most ${value}.`,
              hints: ["Write down the Hessian.", "Its determinant must not be negative."],
              check: optpy(`max(c for c in range(0, ${4 * value}) if det([[${2 * a}, c], [c, ${2 * b}]]) >= 0)`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "opt.convexity-tests.where-a-quartic-is-convex",
    concept: "opt.convexity-tests",
    slot: "cx-tests",
    seconds: 80,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 3);
        const b = pick(rng, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]);
        const c = 6 * k * b * b;
        const [m, n] = [rng.int(-9, 9), rng.int(-9, 9)];
        if (!exact(c, 1) || m === 0) continue;
        return number(
          `What is the smallest $b \\ge 0$ for which $f(x) = ${k === 1 ? "" : k}x^4 - ${opt(c)}x^2 ${plus(m).replace(/^([+-]) 1$/, "$1 ")}x${n === 0 ? "" : ` ${plus(n)}`}$ is convex on $[b, \\infty)$?`,
          b,
          {
            explanation: `f″(x) = ${12 * k}x² − ${opt(2 * c)}, which is at least 0 when x² is at least ${opt(2 * c)}/${12 * k} = ${opt(b * b)}. For x ≥ 0 that is x ≥ ${b}.`,
            hints: ["The linear and constant terms do not affect the second derivative.", "Where does it change sign?"],
            check: optpy(
              `min(F(b, 4) for b in range(0, 60) if d(lambda x: d(lambda y: ${k} * y ** 4 - ${q(c)} * y ** 2 + (${m}) * y, [x], 0), [F(b, 4)], 0) >= 0)`,
            ),
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
