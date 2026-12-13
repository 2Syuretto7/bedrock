import "server-only";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { frac, pick, probpy, probpyq, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number) => String(round(x, 4));

/** The laws of X given Y = y for the least-error question: words, the conditional variance's Python, and its exact value. */
const GIVEN = [
  {
    words: "equally likely to be each of $0, 1, \\dots, Y$",
    py: (y: string) => `Var(law(lambda x: x, list(range(${y} + 1))))`,
    // Var = y(y + 2)/12, as [numerator, denominator] for a value y.
    variance: (y: number): [number, number] => [y * (y + 2), 12],
    why: "uniform on Y + 1 values, with variance Y(Y + 2)/12",
  },
  {
    words: "equally likely to be each of $1, 2, \\dots, Y$",
    py: (y: string) => `Var(law(lambda x: x, list(range(1, ${y} + 1))))`,
    variance: (y: number): [number, number] => [y * y - 1, 12],
    why: "uniform on Y values, with variance (Y² − 1)/12",
  },
  {
    words: "the number of heads in $Y$ tosses of a fair coin",
    py: (y: string) => `Var(binom(${y}, F(1, 2)))`,
    variance: (y: number): [number, number] => [y, 4],
    why: "Binomial(Y, 1/2), with variance Y/4",
  },
  {
    words: "the number of sixes in $Y$ throws of a fair die",
    py: (y: string) => `Var(binom(${y}, F(1, 6)))`,
    variance: (y: number): [number, number] => [5 * y, 36],
    why: "Binomial(Y, 1/6), with variance 5Y/36",
  },
  {
    words: "the number of heads in $Y$ tosses of a coin that lands heads with chance $\\tfrac13$",
    py: (y: string) => `Var(binom(${y}, F(1, 3)))`,
    variance: (y: number): [number, number] => [2 * y, 9],
    why: "Binomial(Y, 1/3), with variance 2Y/9",
  },
] as const;

/** Adds p/q fractions exactly, for small whole numbers: [numerator, denominator]. */
function add(terms: [number, number][]): [number, number] {
  const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  return terms.reduce<[number, number]>(
    ([a, b], [c, d]) => {
      const n = a * d + c * b;
      const m = b * d;
      const g = gcd(n, m) || 1;
      return [n / g, m / g];
    },
    [0, 1],
  );
}

const templates: Generator[] = [
  // Conditional expectation.
  quick({
    id: "prob.conditional-expectation.table",
    concept: "prob.conditional-expectation",
    slot: "pce-conditional",
    seconds: 55,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 3);
        const m = rng.int(0, 2);
        const N = 9 * (1 + k + m);
        const w = (x: number, y: number) => x + k * y + m;
        const b = rng.int(0, 2);
        const givenY = rng.int(0, 1) === 1;
        // The mean of X along the row y = b, or of Y down the column x = b.
        const cells = [0, 1, 2].map((v) => (givenY ? w(v, b) : w(b, v)));
        const total = cells.reduce((s, c) => s + c, 0);
        const top = cells.reduce((s, c, v) => s + v * c, 0);
        const right = frac(top, total);
        // The plain average of the values, the joint sum over N, or the unconditional mean.
        const all = [0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => ({ x, y, c: w(x, y) })));
        const overall = all.reduce((s, c) => s + (givenY ? c.x : c.y) * c.c, 0);
        const wrong = three(right, [frac(1, 1), frac(top, N), frac(overall, N), frac(top, total + 1)]);
        if (!wrong) continue;
        const [X, Y] = givenY ? ["X", "Y"] : ["Y", "X"];
        return {
          ...expression(
            `$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x ${k === 1 ? "+ y" : `+ ${k}y`}${m === 0 ? "" : ` + ${m}`})/${N}$. What is $E[${X} \\mid ${Y} = ${b}]$?`,
            right,
            {
              check: probpyq(
                `(lambda p: sum(${givenY ? "x" : "y"} * q for (x, y), q in p.items() if ${givenY ? "y" : "x"} == ${b}) / sum(q for (x, y), q in p.items() if ${givenY ? "y" : "x"} == ${b}))({(x, y): F(x + ${k} * y + ${m}, ${N}) for x in range(3) for y in range(3)})`,
              ),
              explanation: `The ${givenY ? `row y = ${b}` : `column x = ${b}`} holds ${cells.join(", ")} parts of ${N}, ${total} in all. Rescaled, ${X} is 0, 1, 2 with chances ${cells.map((c) => fracText(c, total)).join(", ")}, so its mean is ${fracText(top, total) === `${top}/${total}` ? `${top}/${total}` : `${top}/${total} = ${fracText(top, total)}`}.`,
              hints: [
                `Rescale the ${givenY ? "row" : "column"} into a conditional mass function.`,
                "Then take its mean.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.conditional-expectation.dice",
    concept: "prob.conditional-expectation",
    slot: "pce-conditional",
    seconds: 40,
    make(rng) {
      for (;;) {
        const sides = pick(rng, [4, 6, 8, 10, 12] as const);
        const kind = rng.int(0, 2);
        const t = rng.int(3, 2 * sides - 1);
        const a = rng.int(1, sides);
        const half = (sides + 1) / 2;
        const intro = `Two fair ${sides}-sided dice, numbered 1 to ${sides}, show $D_1$ and $D_2$, with total $S = D_1 + D_2$.`;
        const [ask, right, mistakes, py, why] =
          kind === 0
            ? ([
                `E[D_1 \\mid S = ${t}]`,
                t / 2,
                [half, t, t - half],
                `E(law(lambda a, b: a, [(a, b) for a, b in dice(2, ${sides}) if a + b == ${t}]))`,
                `Given S = ${t}, the two dice are interchangeable and their means add up to ${t}, so each is ${t / 2}.`,
              ] as const)
            : kind === 1
              ? ([
                  `E[S \\mid D_1 = ${a}]`,
                  a + half,
                  [2 * a, a + 1, 2 * half],
                  `E(law(lambda a, b: a + b, [(u, b) for u, b in dice(2, ${sides}) if u == ${a}]))`,
                  `Given D₁ = ${a}, S = ${a} + D₂, and D₂ is independent of D₁ with mean ${half}: ${a + half}.`,
                ] as const)
              : ([
                  `E[D_1 S \\mid D_1 = ${a}]`,
                  a * (a + half),
                  [a + half, a * half, a * 2 * a],
                  `E(law(lambda a, b: a * (a + b), [(u, b) for u, b in dice(2, ${sides}) if u == ${a}]))`,
                  `D₁ is known given D₁, so it comes out: ${a} × E[S | D₁ = ${a}] = ${a} × ${a + half} = ${a * (a + half)}.`,
                ] as const);
        const wrong = three(opt(right), mistakes.map(opt));
        if (!wrong) continue;
        return {
          ...number(`${intro} What is $${ask}$?`, right, {
            check: probpy(py),
            explanation: why,
            hints:
              kind === 0
                ? ["The two dice play the same part.", "E[D₁ | S] + E[D₂ | S] = S."]
                : ["Knowing D₁ leaves D₂'s law unchanged.", "Take out what is known."],
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.conditional-expectation.least-error",
    concept: "prob.conditional-expectation",
    slot: "pce-conditional",
    seconds: 150,
    make(rng) {
      for (;;) {
        const sides = pick(rng, [3, 4, 5, 6, 8, 10, 12, 20] as const);
        const g = pick(rng, GIVEN);
        // The written question takes the first law with a six-sided die.
        if (g === GIVEN[0] && sides === 6) continue;
        const [p, q] = add(
          Array.from({ length: sides }, (_, i) => {
            const [n, d] = g.variance(i + 1);
            return [n, d * sides] as [number, number];
          }),
        );
        return expression(
          `$Y$ is a fair ${sides}-sided die, numbered 1 to ${sides}, and given $Y$, $X$ is ${g.words}. You predict $X$ by some function of $Y$. What is the least possible mean squared error? Give an exact fraction.`,
          frac(p, q),
          {
            check: probpyq(`sum(F(1, ${sides}) * ${g.py("y")} for y in range(1, ${sides + 1}))`),
            explanation: `The best predictor is E[X | Y], and its mean squared error is E[Var(X | Y)]. Given Y, X is ${g.why}; averaging that over the ${sides} faces gives ${fracText(p, q)}.`,
            hints: [
              "The best predictor is E[X | Y], and its error given Y is the conditional variance.",
              "Average the conditional variance over the values of Y.",
            ],
          },
        );
      }
    },
  }),

  // The tower property, random sums and total variance.
  quick({
    id: "prob.total-expectation.mixture",
    concept: "prob.total-expectation",
    slot: "pce-tower",
    seconds: 40,
    make(rng) {
      for (;;) {
        const three_ = rng.int(0, 1) === 1;
        const cuts = three_ ? [rng.int(1, 8), rng.int(1, 8)].sort((x, y) => x - y) : [rng.int(1, 9)];
        const tenths = [...cuts, 10].map((c, i) => c - (i === 0 ? 0 : cuts[i - 1]));
        if (tenths.some((t) => t === 0)) continue;
        const means = tenths.map(() => rng.int(2, 30));
        if (new Set(means).size < means.length) continue;
        const right = tenths.reduce((s, t, i) => s + t * means[i], 0) / 10;
        const plain = means.reduce((s, m) => s + m, 0) / means.length;
        const wrong = three(opt(right), [
          opt(plain),
          opt(tenths.reduce((s, t, i) => s + t * means[means.length - 1 - i], 0) / 10),
          opt(Math.max(...means)),
          opt(right * 10),
        ]);
        if (!wrong) continue;
        const names = ["A", "B", "C"];
        const groups = tenths.map((t, i) => `group ${names[i]} with chance ${t / 10}, where its mean is ${means[i]}`);
        return {
          ...number(
            `A value $X$ is drawn from ${groups.slice(0, -1).join(", ")}${groups.length > 2 ? "," : ""} or ${groups.at(-1)}. What is $E[X]$?`,
            right,
            {
              check: probpy(`sum(F(t, 10) * m for t, m in zip([${tenths}], [${means}]))`),
              explanation: `By the tower property, E[X] = ${tenths.map((t, i) => `${t / 10} × ${means[i]}`).join(" + ")} = ${opt(right)}. The plain average of the group means, ${opt(plain)}, ignores how often each group is drawn.`,
              hints: ["E[X] = Σ E[X | group] P(group).", "Weight each mean by its chance."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.total-expectation.random-sum",
    concept: "prob.total-expectation",
    slot: "pce-tower",
    seconds: 45,
    make(rng) {
      for (;;) {
        const kind = rng.int(0, 2);
        const mu = pick(rng, [2, 3, 5, 10, 20, 50] as const);
        const [count, mean, py] =
          kind === 0
            ? ((lam: number) =>
                [`$N \\sim \\text{Poisson}(${lam})$`, lam, `sum(pois(${lam}, n) * n for n in range(300))`] as const)(
                pick(rng, [2, 3, 5, 8, 12] as const),
              )
            : kind === 1
              ? ((s: number) =>
                  [
                    `$N$ is the number shown by a fair ${s}-sided die, numbered 1 to ${s}`,
                    (s + 1) / 2,
                    `E(law(lambda n: n, list(range(1, ${s + 1}))))`,
                  ] as const)(pick(rng, [4, 6, 8, 10, 12, 20] as const))
              : ((n: number, t: number) =>
                  [
                    `$N \\sim \\text{Binomial}(${n}, ${t / 10})$`,
                    (n * t) / 10,
                    `E(binom(${n}, F(${t}, 10)))`,
                  ] as const)(rng.int(5, 20), rng.int(1, 9));
        const right = round(mean * mu, 6);
        const wrong = three(opt(right), [opt(mean + mu), opt(mu), opt(mean), opt(mean * mean * mu)]);
        if (!wrong) continue;
        return {
          ...number(
            `${count}, and $X_1, X_2, \\dots$ each have mean ${mu}, independently of $N$. What is $E[X_1 + \\dots + X_N]$?`,
            right,
            {
              check: probpy(`(${py}) * ${mu}`),
              explanation: `Given N, the sum has mean ${mu}N, so by the tower property its mean is E[N] × ${mu} = ${opt(mean)} × ${mu} = ${opt(right)}.`,
              hints: ["Find E[sum | N] first.", "Then average over N."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.total-expectation.variance",
    concept: "prob.total-expectation",
    slot: "pce-variance",
    seconds: 120,
    make(rng) {
      for (;;) {
        const t = rng.int(1, 9);
        const p = t / 10;
        const [ma, mb] = [rng.int(0, 20), rng.int(0, 20)];
        const [sa, sb] = [rng.int(1, 5), rng.int(1, 5)];
        if (ma === mb) continue;
        const exact = p * sa * sa + (1 - p) * sb * sb + p * (1 - p) * (ma - mb) ** 2;
        const value = round(exact, 6);
        return number(
          `With chance ${p}, $X$ is drawn from a group with mean ${ma} and standard deviation ${sa}; otherwise from a group with mean ${mb} and standard deviation ${sb}. What is $\\operatorname{Var} X$?`,
          value,
          {
            // From the moments: E[X²] = Σ p (σ² + μ²), less the square of the mean.
            check: probpy(
              `F(${t}, 10) * (${sa * sa} + ${ma * ma}) + F(${10 - t}, 10) * (${sb * sb} + ${mb * mb}) - (F(${t}, 10) * ${ma} + F(${10 - t}, 10) * ${mb}) ** 2`,
            ),
            explanation: `Within the groups: E[Var(X | group)] = ${p} × ${sa * sa} + ${round(1 - p, 1)} × ${sb * sb} = ${opt(p * sa * sa + (1 - p) * sb * sb)}. Between them: the group mean is ${ma} or ${mb}, with variance ${p} × ${round(1 - p, 1)} × ${(ma - mb) ** 2} = ${opt(p * (1 - p) * (ma - mb) ** 2)}. The total is ${opt(value)}.`,
            hints: [
              "Var X = E[Var(X | group)] + Var(E[X | group]).",
              "A variable taking two values u and v with chances p and 1 − p has variance p(1 − p)(u − v)².",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
