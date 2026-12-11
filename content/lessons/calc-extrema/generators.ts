import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { bendPython, FRACTION, other, polyAt, polyPython, polyTex, polyText, signed } from "@/content/calculus";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const templates: Generator[] = [
  // Maxima and minima.
  quick({
    id: "calc.extrema.vertex",
    concept: "calc.extrema",
    slot: "ex-critical",
    seconds: 55,
    make(rng) {
      const a = rng.pick([1, 2, 3, -1, -2]);
      const h = nonZero(rng, -6, 6);
      const c = rng.int(-9, 9);
      const coeffs = [a, -2 * a * h, c];
      const best = polyAt(coeffs, h);
      const where = rng.int(0, 1) === 0;
      const word = a > 0 ? "least" : "greatest";
      const item = where
        ? number(`At what $x$ is the derivative of $f(x) = ${polyTex(coeffs)}$ equal to 0?`, h, {
            check: `${a > 0 ? "min" : "max"}(range(-50, 51), key=lambda x: ${polyPython(coeffs)})`,
            explanation: `f′(x) = ${polyText([2 * a, -2 * a * h])}, which is 0 when x = ${signed(h)}.`,
            hints: ["Differentiate term by term.", "Set the derivative equal to 0 and solve."],
          })
        : number(`What is the ${word} value of $f(x) = ${polyTex(coeffs)}$?`, best, {
            check: `${a > 0 ? "min" : "max"}((lambda x: ${polyPython(coeffs)})(k / 100) for k in range(-1000, 1001))`,
            explanation: `f′(x) = ${polyText([2 * a, -2 * a * h])} is 0 at x = ${signed(h)}, and as the parabola opens ${a > 0 ? "upwards" : "downwards"} that is its ${a > 0 ? "lowest" : "highest"} point. The ${word} value is f(${signed(h)}) = ${signed(best)}.`,
            hints: ["Find where f′(x) = 0 first.", "Then put that x back into f."],
          });
      const wrong = where ? [-h, 2 * a * h, -2 * a * h, 2 * h] : [h, c, polyAt(coeffs, -h), -best];
      return { ...item, wrong: mistakes(String(where ? h : best), wrong.map(String)) };
    },
  }),
  quick({
    id: "calc.extrema.classify",
    concept: "calc.extrema",
    slot: "ex-test",
    seconds: 60,
    make(rng) {
      const p = rng.int(2, 6);
      const k = rng.pick([1, 2, -1, -2]);
      const q = rng.int(-9, 9);
      const coeffs = [k, 0, -3 * k * p * p, q];
      const max = rng.int(0, 1) === 0;
      // f′(x) = 3k(x − p)(x + p), and f′′(x) = 6kx: with k > 0 the maximum is at −p.
      const value = k > 0 === max ? -p : p;
      const item = number(
        `At which $x$ does $f(x) = ${polyTex(coeffs)}$ have its local ${max ? "maximum" : "minimum"}?`,
        value,
        {
          check: `(lambda f: next(c for c in (${-p}, ${p}) if f(c) ${max ? ">" : "<"} f(c - 0.01) and f(c) ${max ? ">" : "<"} f(c + 0.01)))(lambda x: ${polyPython(coeffs)})`,
          explanation: `f′(x) = ${polyText([3 * k, 0, -3 * k * p * p])} = ${3 * k === 1 ? "" : 3 * k === -1 ? "−" : signed(3 * k)}(x − ${p})(x + ${p}), which is 0 at x = ±${p}. f′′(x) = ${signed(6 * k)}x, so f′′(${signed(value)}) = ${signed(6 * k * value)}, ${max ? "negative: a maximum" : "positive: a minimum"}.`,
          hints: ["Find the two points where f′(x) = 0.", "Use the sign of f′′ at each to tell them apart."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [-value, 0, p * p, -p * p, q].map(String)) };
    },
  }),
  short({
    id: "calc.extrema.interval",
    concept: "calc.extrema",
    slot: "ex-interval",
    seconds: 100,
    make(rng) {
      const p = rng.int(1, 4);
      const coeffs = [1, 0, -3 * p * p, rng.int(-5, 5)];
      const lo = rng.int(-2 * p, 0);
      const hi = rng.int(1, 2 * p + 1);
      const greatest = rng.int(0, 1) === 0;
      const inside = [-p, p].filter((x) => x > lo && x < hi);
      const candidates = [lo, ...inside, hi];
      const values = candidates.map((x) => polyAt(coeffs, x));
      const value = greatest ? Math.max(...values) : Math.min(...values);
      const ats = candidates.filter((_, i) => values[i] === value);
      const fx = polyPython(coeffs);
      return number(
        `What is the ${greatest ? "greatest" : "least"} value of $f(x) = ${polyTex(coeffs)}$ on the interval $[${lo}, ${hi}]$?`,
        value,
        {
          check: `${greatest ? "max" : "min"}((lambda x: ${fx})(x) for x in [${candidates.join(", ")}])`,
          explanation: `f′(x) = 3x² − ${3 * p * p} is 0 at x = ±${p}${inside.length === 0 ? ", neither of them inside the interval" : inside.length === 1 ? `, and only ${signed(inside[0])} is inside the interval` : ", both inside the interval"}. The candidates are ${candidates.map((x, i) => `f(${signed(x)}) = ${signed(values[i])}`).join(", ")}, so the ${greatest ? "greatest" : "least"} is ${signed(value)}, at x = ${ats.map(signed).join(" and at x = ")}.`,
          hints: ["Find the critical points inside the interval.", "Compare f at those points and at the two ends."],
        },
      );
    },
  }),

  // The way a graph bends.
  quick({
    id: "calc.convexity.inflection",
    concept: "calc.convexity",
    slot: "cv-convex",
    seconds: 45,
    make(rng) {
      const a = rng.pick([1, -1, 2, -2]);
      const t = nonZero(rng, -4, 4);
      const coeffs = [a, -3 * a * t, rng.int(-9, 9), rng.int(-9, 9)];
      const second = [6 * a, -6 * a * t];
      const item = number(`At what $x$ does $f(x) = ${polyTex(coeffs)}$ have a point of inflection?`, t, {
        check: `(lambda f: (lambda b0, b1: float(-b0 / (b1 - b0)))(${bendPython("f", `${FRACTION}(0)`)}, ${bendPython("f", `${FRACTION}(1)`)}))(lambda x: ${polyPython(coeffs)})`,
        explanation: `f′′(x) = ${polyText(second)}, which is 0 at x = ${signed(t)} and changes sign there, as a straight line that is not flat does.`,
        hints: ["Differentiate twice.", "Where does f′′ change sign?"],
      });
      return { ...item, wrong: mistakes(String(t), [String(-t), String(2 * t), String(3 * t), String(-3 * a * t)]) };
    },
  }),
  quick({
    id: "calc.convexity.interval",
    concept: "calc.convexity",
    slot: "cv-convex",
    seconds: 50,
    make(rng) {
      const s = rng.int(1, 5);
      const q = rng.int(-9, 9);
      const lean = rng.pick([1, -1]);
      // f′′(x) = ±12(x² − s²): negative or positive between −s and s.
      const coeffs = [lean, 0, -6 * lean * s * s, 0, q];
      const bend = lean > 0 ? "down" : "up";
      const item = number(
        `$f(x) = ${polyTex(coeffs)}$ is concave ${bend} exactly on an interval $[-a, a]$. What is $a$?`,
        s,
        {
          check: `(lambda f: (lambda b0, b1: float(-b0 / (b1 - b0)) ** 0.5)(${bendPython("f", `${FRACTION}(0)`)}, ${bendPython("f", `${FRACTION}(1)`)}))(lambda x: ${polyPython(coeffs)})`,
          explanation: `f′′(x) = ${polyText([12 * lean, 0, -12 * lean * s * s])} = ${lean > 0 ? "" : "−"}12(x² − ${s * s}), which is ${lean > 0 ? "negative" : "positive"} exactly when x² < ${s * s}, between ${signed(-s)} and ${s}. So a = ${s}.`,
          hints: ["Differentiate twice.", `Concave ${bend} means f′′ ${lean > 0 ? "<" : ">"} 0.`],
        },
      );
      return { ...item, wrong: mistakes(String(s), [String(s * s), String(2 * s), String(3 * s), String(s * s * 6)]) };
    },
  }),
  short({
    id: "calc.convexity.chord",
    concept: "calc.convexity",
    slot: "cv-convex",
    seconds: 75,
    make(rng) {
      const a = rng.int(-3, 3);
      const width = rng.pick([2, 4, 5]);
      const b = a + width;
      const A = rng.int(-6, 9);
      const B = other(rng, -6, 9, [A]);
      const inside = rng.int(0, 2) > 0;
      const t = inside ? a + rng.int(1, width - 1) : rng.pick([a - rng.int(1, 3), b + rng.int(1, 3)]);
      const value = A + ((B - A) * (t - a)) / width;
      const slope = (B - A) / width;
      return number(
        `$f$ is convex on the whole real line, with $f(${a}) = ${A}$ and $f(${b}) = ${B}$. What is the ${inside ? "largest" : "smallest"} value $f(${t})$ can have?`,
        value,
        {
          check: `float((lambda line: line(${t}))(lambda x: ${A} + ${FRACTION}(${B - A}, ${width}) * (x - (${a}))))`,
          explanation: `The line through (${signed(a)}, ${signed(A)}) and (${signed(b)}, ${signed(B)}) has slope ${signed(slope)}. ${inside ? `Between ${signed(a)} and ${signed(b)} a convex graph lies on or below that chord` : `Outside [${signed(a)}, ${signed(b)}] a convex graph lies on or above that line: were f(${t}) below it, the chord from (${t}, f(${t})) to the farther of the two points would pass under the nearer one`}, and the line itself is convex, so the ${inside ? "largest" : "smallest"} f(${t}) is the line's height there: ${signed(A)} + ${signed(slope)} × ${t - a < 0 ? `(${signed(t - a)})` : t - a} = ${signed(value)}.`,
          hints: [
            "Where does a convex graph lie compared with the line through two of its points?",
            `Is ${t} between ${a} and ${b}, or outside?`,
          ],
        },
      );
    },
  }),

  // Optimisation.
  quick({
    id: "calc.optimisation.fence",
    concept: "calc.optimisation",
    slot: "op-optimise",
    seconds: 60,
    make(rng) {
      const wall = rng.int(0, 1) === 1;
      const k = wall ? other(rng, 5, 30, [15]) : rng.int(5, 30);
      const L = 4 * k;
      const value = wall ? 2 * k * k : k * k;
      const prompt = wall
        ? `A rectangular pen is built against a long wall, which makes one side, with ${L} m of fence for the other three. What is the largest area it can have, in m²?`
        : `A rectangular pen is fenced on all four sides with ${L} m of fence. What is the largest area it can have, in m²?`;
      const item = number(prompt, value, {
        check: wall
          ? `max(x * (${L} - 2 * x) for x in [j / 4 for j in range(0, ${2 * L + 1})])`
          : `max(x * (${L / 2} - x) for x in [j / 4 for j in range(0, ${2 * L + 1})])`,
        explanation: wall
          ? `With the two sides off the wall x m long, the third is ${L} − 2x and the area A(x) = x(${L} − 2x). A′(x) = ${L} − 4x is 0 at x = ${k}, a maximum as A′′ = −4: ${k} × ${L - 2 * k} = ${value}. The best pen is twice as long as it is deep.`
          : `With one side x m, the next is ${L / 2} − x and the area A(x) = x(${L / 2} − x). A′(x) = ${L / 2} − 2x is 0 at x = ${k}, a maximum as A′′ = −2: the ${k} by ${k} square, ${value} m².`,
        hints: ["Name one side x and write the others in terms of it.", "Maximise the area as a function of x."],
      });
      const other4 = wall ? [k * k, (L * L) / 8, 2 * k * k * 2, L * k] : [2 * k * k, (L * L) / 4, k * 4, L];
      return { ...item, wrong: mistakes(String(value), other4.map(String)) };
    },
  }),
  quick({
    id: "calc.optimisation.product",
    concept: "calc.optimisation",
    slot: "op-optimise",
    seconds: 60,
    make(rng) {
      const S = 6 * rng.int(1, 15);
      const kind = rng.pick(["xy", "xy2", "x2y", "x2y-sum"] as const);
      // Each kind's best x and y, and the product there.
      const best = {
        xy: { x: S / 2, y: S / 2 },
        xy2: { x: S / 3, y: (2 * S) / 3 },
        x2y: { x: (2 * S) / 3, y: S / 3 },
        "x2y-sum": { x: S / 2, y: S / 4 },
      }[kind];
      const product = { xy: "xy", xy2: "xy^2", x2y: "x^2y", "x2y-sum": "xy" }[kind];
      const productPython = { xy: "x * y", xy2: "x * y ** 2", x2y: "x ** 2 * y", "x2y-sum": "x * y" }[kind];
      const sum = kind === "x2y-sum" ? `x + 2y = ${S}` : `x + y = ${S}`;
      const yOf = kind === "x2y-sum" ? `(${S} - x) / 2` : `${S} - x`;
      const value = {
        xy: best.x * best.y,
        xy2: best.x * best.y ** 2,
        x2y: best.x ** 2 * best.y,
        "x2y-sum": best.x * best.y,
      }[kind];
      const item = number(
        `$x$ and $y$ are at least 0, and $${sum}$. What is the largest value $${product}$ can have?`,
        value,
        {
          check: `max((lambda x, y: ${productPython})(x, ${yOf}) for x in [j / 2 for j in range(0, ${2 * S + 1})])`,
          explanation: `Put y = ${kind === "x2y-sum" ? `(${S} − x)/2` : `${S} − x`} into ${product.replace("^2", "²")}, a function of x alone on [0, ${S}]. Its derivative is 0 at x = ${best.x}, where y = ${best.y}; the ends give 0. So the largest value is ${value}.`,
          hints: [
            "Use the condition to write y in terms of x.",
            "Then maximise a function of x alone, checking the ends too.",
          ],
        },
      );
      const named = {
        xy: [(S * S) / 2, S * S, 2 * S],
        xy2: [(S / 2) ** 3, value / 2, (S * S) / 4],
        x2y: [(S / 2) ** 3, value / 2, (S * S) / 4],
        "x2y-sum": [(S * S) / 9, (S * S) / 4, (S * S) / 16],
      }[kind];
      return { ...item, wrong: mistakes(String(value), named.map(String)) };
    },
  }),
  short({
    id: "calc.optimisation.mean",
    concept: "calc.optimisation",
    slot: "op-optimise",
    seconds: 75,
    make(rng) {
      const n = rng.int(3, 5);
      const xs = Array.from({ length: n - 1 }, () => rng.int(-9, 12));
      const partial = xs.reduce((s, x) => s + x, 0);
      // The last number makes the sum a multiple of n, so the mean is whole.
      let last = rng.int(-9, 12);
      while ((partial + last) % n !== 0) last += 1;
      xs.push(last);
      const mean = (partial + last) / n;
      const terms = xs.map((x) => (x === 0 ? "c^2" : `(c ${x < 0 ? "+" : "-"} ${Math.abs(x)})^2`)).join(" + ");
      return number(`Which number $c$ makes $${terms}$ as small as possible?`, mean, {
        check: `min(range(-20, 21), key=lambda c: sum((c - x) ** 2 for x in [${xs.join(", ")}]))`,
        explanation: `The derivative is 2(c − ${xs.map((x) => (x < 0 ? `(${signed(x)})` : String(x))).join(") + 2(c − ")}) = ${2 * n}c − ${2 * (partial + last) < 0 ? `(${signed(2 * (partial + last))})` : 2 * (partial + last)}, which is 0 at c = ${signed(mean)}, and the second derivative, ${2 * n}, is positive. The best c is the mean of the numbers.`,
        hints: ["Differentiate each square by the chain rule.", "Set the sum of the derivatives to 0."],
      });
    },
  }),
];

/** The generators for Maxima and minima, ready to serve. */
export const generators = generated(templates);
