import "server-only";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { choose, dec, frac, pick, probpy, probpyq, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number) => String(round(x));

/** A sum of terms with whole coefficients and a constant, in TeX: 2X - Y + 3. */
function combination(terms: [number, string][], constant = 0): string {
  let tex = "";
  for (const [c, name] of terms) {
    if (c === 0) continue;
    const size = Math.abs(c) === 1 ? "" : String(Math.abs(c));
    tex += tex === "" ? `${c < 0 ? "-" : ""}${size}${name}` : ` ${c < 0 ? "-" : "+"} ${size}${name}`;
  }
  if (constant !== 0) tex += ` ${constant < 0 ? "-" : "+"} ${Math.abs(constant)}`;
  return tex;
}

/** Positive whole numbers adding up to `total`, `parts` of them. */
function split(rng: { int: (a: number, b: number) => number }, parts: number, total: number): number[] | null {
  const cuts = Array.from({ length: parts - 1 }, () => rng.int(1, total - 1)).sort((x, y) => x - y);
  const sizes = [...cuts, total].map((c, i) => c - (i === 0 ? 0 : cuts[i - 1]));
  return sizes.some((s) => s === 0) ? null : sizes;
}

/** A law in tenths as Python: {0: F(3, 10), 1: F(7, 10)}. */
const lawPy = (values: number[], tenths: number[]) =>
  `{${values.map((v, i) => `${v}: F(${tenths[i]}, 10)`).join(", ")}}`;

/** A law in tenths for a prompt: P(X = 0) = 0.3, P(X = 1) = 0.7. */
const lawTex = (values: number[], tenths: number[]) =>
  values.map((v, i) => `$P(X = ${v}) = ${tenths[i] / 10}$`).join(", ");

/** Functions of a fair die for E[g(X)]: TeX, the value at x, and the same in Python. */
const DIE_FUNCTIONS = [
  { tex: () => "X^2", of: (x: number) => x * x, py: () => "v * v", atMean: (m: number) => m * m },
  {
    tex: (c: number) => `\\max(X, ${c})`,
    of: (x: number, c: number) => Math.max(x, c),
    py: (c: number) => `max(v, ${c})`,
    atMean: (m: number, c: number) => Math.max(m, c),
  },
  {
    tex: (c: number) => `\\min(X, ${c})`,
    of: (x: number, c: number) => Math.min(x, c),
    py: (c: number) => `min(v, ${c})`,
    atMean: (m: number, c: number) => Math.min(m, c),
  },
  {
    tex: (c: number) => `|X - ${c}|`,
    of: (x: number, c: number) => Math.abs(x - c),
    py: (c: number) => `abs(v - ${c})`,
    atMean: (m: number, c: number) => Math.abs(m - c),
  },
  {
    tex: (c: number) => `(X - ${c})^2`,
    of: (x: number, c: number) => (x - c) ** 2,
    py: (c: number) => `(v - ${c}) ** 2`,
    atMean: (m: number, c: number) => (m - c) ** 2,
  },
] as const;

/** Dice for the expected largest or smallest: [how many, sides], small enough to add the tails by hand. */
const TAIL_DICE: [number, number][] = [
  ...[2, 3].flatMap((n) => [3, 4, 5, 6, 8, 10, 12].map((s): [number, number] => [n, s])),
  ...[4, 5].flatMap((n) => [3, 4, 5, 6].map((s): [number, number] => [n, s])),
];

/** Balls and boxes small enough for Python to try every way they fall: [balls, boxes]. */
const BALLS_AND_BOXES: [number, number][] = [
  ...[3, 4, 5, 6, 7, 8, 9, 10].map((m): [number, number] => [3, m]),
  ...[3, 4, 5, 6, 7, 8, 9, 10].map((m): [number, number] => [4, m]),
  ...[3, 4, 5, 6, 7, 8].map((m): [number, number] => [5, m]),
  ...[3, 4, 5, 6].map((m): [number, number] => [6, m]),
];

const templates: Generator[] = [
  // Expectation.
  quick({
    id: "prob.expectation.table",
    concept: "prob.expectation",
    slot: "ex-expectation",
    seconds: 45,
    make(rng) {
      for (;;) {
        const start = rng.int(-2, 2);
        const step = rng.int(1, 2);
        const values = [0, 1, 2, 3].map((i) => start + i * step);
        const tenths = split(rng, 4, 10);
        if (!tenths) continue;
        const kind = rng.int(0, 2);
        const t = values[rng.int(1, 2)];
        const g = [(v: number) => v, (v: number) => v * v, (v: number) => Math.max(v, t)][kind];
        const gTex = ["X", "X^2", `\\max(X, ${t})`][kind];
        const gPy = ["v", "v * v", `max(v, ${t})`][kind];
        const sum = (f: (v: number) => number) => values.reduce((s, v, i) => s + f(v) * tenths[i], 0);
        const right = sum(g) / 10;
        const mean = sum((v) => v) / 10;
        const plain = values.reduce((s, v) => s + g(v), 0) / 4;
        const likeliest = g(values[tenths.indexOf(Math.max(...tenths))]);
        // The plain average, g at the mean, the likeliest value, or a term left out.
        const wrong = three(opt(right), [
          opt(plain),
          opt(g(mean)),
          opt(likeliest),
          opt((sum(g) - g(values[3]) * tenths[3]) / 10),
        ]);
        if (!wrong) continue;
        return {
          ...number(`$X$ has ${lawTex(values, tenths)}. What is $E[${gTex}]$?`, right, {
            check: probpy(`E(${lawPy(values, tenths)}, lambda v: ${gPy})`),
            explanation:
              `E[${["X", "X²", `max(X, ${t})`][kind]}] = ${values.map((v, i) => `${g(v)} × ${tenths[i] / 10}`).join(" + ")} = ${dec(right)}.`.replace(
                /-/g,
                "−",
              ),
            hints: [
              kind === 0 ? "Multiply each value by its chance." : "Apply the function to each value first.",
              "Weight by the chances and add.",
            ],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.expectation.die-function",
    concept: "prob.expectation",
    slot: "ex-expectation",
    seconds: 60,
    make(rng) {
      for (;;) {
        const sides = pick(rng, [4, 5, 6, 8, 10] as const);
        const f = pick(rng, DIE_FUNCTIONS);
        const c = rng.int(2, sides - 1);
        const faces = Array.from({ length: sides }, (_, i) => i + 1);
        const total = faces.reduce((s, x) => s + f.of(x, c), 0);
        const right = frac(total, sides);
        // g at the mean, the total not divided, or the ends averaged.
        const mean = (sides + 1) / 2;
        const wrong = three(right, [
          frac(f.atMean(mean, c) * 4, 4),
          String(total),
          frac(f.of(1, c) + f.of(sides, c), 2),
          frac(total, sides - 1),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `$X$ is the number shown by a fair ${sides}-sided die, numbered 1 to ${sides}. What is $E[${f.tex(c)}]$?`,
            right,
            {
              check: probpyq(`E(law(lambda x: x, list(range(1, ${sides + 1}))), lambda v: ${f.py(c)})`),
              explanation: `Each face has chance 1/${sides}, so E[g(X)] is the average of g over the faces: (${faces.map((x) => f.of(x, c)).join(" + ")})/${sides} = ${fracText(total, sides)}. It is not g(E[X]).`,
              hints: ["Use E[g(X)] = Σ g(x) p(x).", "Work out g at each face first."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.expectation.tail",
    concept: "prob.expectation",
    slot: "ex-expectation",
    seconds: 150,
    make(rng) {
      for (;;) {
        const [n, sides] = pick(rng, TAIL_DICE);
        const larger = rng.int(0, 1) === 0;
        if (n === 2 && sides === 6 && larger) continue;
        // E[M] = Σ_{k=1}^{s} P(M ≥ k). Largest: 1 − ((k − 1)/s)^n. Smallest: ((s − k + 1)/s)^n.
        let top = 0;
        for (let k = 1; k <= sides; k++) top += larger ? sides ** n - (k - 1) ** n : (sides - k + 1) ** n;
        const bottom = sides ** n;
        return expression(
          `${n} fair ${sides}-sided dice, numbered 1 to ${sides}, are thrown. What is the expected value of the ${larger ? "largest" : "smallest"} number shown? Give an exact fraction.`,
          frac(top, bottom),
          {
            check: probpyq(`E(law(lambda *t: ${larger ? "max" : "min"}(t), dice(${n}, ${sides})))`),
            explanation: larger
              ? `For the largest M, P(M ≥ k) = 1 − ((k − 1)/${sides})^${n}. Adding these for k = 1 to ${sides} gives E[M] = ${fracText(top, bottom)}.`
              : `For the smallest M, P(M ≥ k) = ((${sides} − k + 1)/${sides})^${n}, every die at least k. Adding these for k = 1 to ${sides} gives E[M] = ${fracText(top, bottom)}.`,
            hints: [
              "For a count that takes the values 1, 2, 3, …, E[M] = Σ P(M ≥ k).",
              larger ? "M < k when every die is below k." : "M ≥ k when every die is at least k.",
            ],
          },
        );
      }
    },
  }),

  // Linearity and indicators.
  quick({
    id: "prob.linearity.combination",
    concept: "prob.linearity",
    slot: "ex-linearity",
    seconds: 40,
    make(rng) {
      for (;;) {
        const a = pick(rng, [1, 2, 3, -1, -2] as const);
        const b = pick(rng, [1, 2, 4, -1, -3] as const);
        const c = rng.int(-6, 6);
        const named = rng.int(0, 1) === 1;
        // Either two means given, or X binomial and Y a fair die.
        const n = rng.int(4, 12);
        const tenth = rng.int(1, 9);
        const sides = pick(rng, [4, 6, 8, 10] as const);
        const mx = named ? (n * tenth) / 10 : pick(rng, [-3, -2, 2, 3, 4, 5, 6] as const);
        const my = named ? (sides + 1) / 2 : pick(rng, [-4, -1, 1, 2, 3, 5] as const);
        const right = round(a * mx + b * my + c, 6);
        // The constant left out, the sign of b's term turned, or the coefficients forgotten.
        const wrong = three(opt(right), [
          opt(a * mx + b * my),
          opt(a * mx - b * my + c),
          opt(mx + my + c),
          opt(a * mx + b * my - c),
        ]);
        if (!wrong) continue;
        const given = named
          ? `$X \\sim \\text{Binomial}(${n}, ${tenth / 10})$ and $Y$ is the number shown by a fair ${sides}-sided die, numbered 1 to ${sides}, thrown at the same time.`
          : `$E[X] = ${mx}$ and $E[Y] = ${my}$.`;
        return {
          ...number(
            `${given} What is $E[${combination(
              [
                [a, "X"],
                [b, "Y"],
              ],
              c,
            )}]$?`,
            right,
            {
              check: named
                ? probpy(
                    `${a} * E(binom(${n}, F(${tenth}, 10))) + ${b} * E(law(lambda x: x, list(range(1, ${sides + 1})))) + ${c}`,
                  )
                : probpy(`${a} * ${mx} + ${b} * (${my}) + ${c}`),
              explanation: `By linearity, E[${combination(
                [
                  [a, "X"],
                  [b, "Y"],
                ],
                c,
              )}] = ${combination(
                [
                  [a, "E[X]"],
                  [b, "E[Y]"],
                ],
                c,
              )}, with E[X] = ${mx} and E[Y] = ${my}. That is ${dec(right)}.`.replace(/-/g, "−"),
              hints: [
                named
                  ? "E[X] = np for a binomial, and a fair die numbered 1 to s has mean (s + 1)/2."
                  : "Expectation passes through sums, multiples and constants.",
                "Independence is not needed.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.linearity.indicators",
    concept: "prob.linearity",
    slot: "ex-linearity",
    seconds: 60,
    make(rng) {
      for (;;) {
        const kind = rng.int(0, 2);
        if (kind < 2) {
          const [n, m] = pick(rng, BALLS_AND_BOXES);
          // Each box is missed by every ball with chance ((m − 1)/m)^n.
          const missed = (m - 1) ** n;
          const empty = frac(m * missed, m ** n);
          const right = kind === 0 ? empty : frac(m * (m ** n - missed), m ** n);
          const wrong = three(right, [
            frac(missed, m ** n),
            frac(m ** n - missed, m ** n),
            kind === 0 ? frac(m * (m - 1), m ** 2) : frac(Math.min(n, m), 1),
            frac(m, m ** n),
            kind === 0 ? String(Math.max(m - n, 0)) : frac(m * (m - 1) ** (n - 1), m ** (n - 1)),
          ]);
          if (!wrong) continue;
          return {
            ...expression(
              kind === 0
                ? `${n} balls are each thrown into one of ${m} boxes, every box equally likely and each ball on its own. What is the expected number of empty boxes?`
                : `A fair ${m}-sided die is thrown ${n} times. What is the expected number of different faces seen?`,
              right,
              {
                check:
                  kind === 0
                    ? probpyq(
                        `E(law(lambda *t: ${m} - len(set(t)), list(itertools.product(range(${m}), repeat=${n}))))`,
                      )
                    : probpyq(`E(law(lambda *t: len(set(t)), list(itertools.product(range(${m}), repeat=${n}))))`),
                explanation:
                  kind === 0
                    ? `Write the count as a sum of ${m} indicators, one for each box. A box is missed by all ${n} balls with chance (${m - 1}/${m})^${n}, so the expected count is ${m} × (${m - 1}/${m})^${n} = ${fracText(m * missed, m ** n)}.`
                    : `Write the count as a sum of ${m} indicators, one for each face. A face is seen with chance 1 − (${m - 1}/${m})^${n}, so the expected count is ${m}(1 − (${m - 1}/${m})^${n}) = ${fracText(m * (m ** n - missed), m ** n)}.`,
                hints: [
                  kind === 0 ? "Use one indicator for each box." : "Use one indicator for each face.",
                  "The indicators need not be independent for their means to add.",
                ],
              },
            ),
            wrong,
          };
        }
        // Neighbouring heads in n tosses of a coin with chance a/b.
        const n = rng.int(4, 9);
        const [a, b] = pick(rng, [
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
          [3, 4],
          [2, 5],
          [3, 5],
        ] as const);
        const right = frac((n - 1) * a * a, b * b);
        const wrong = three(right, [
          frac(n * a * a, b * b),
          frac((n - 1) * a, b),
          frac(2 * (n - 1) * a * (b - a), b * b),
          frac(a * a, b * b),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `A coin that lands heads with chance $\\tfrac{${a}}{${b}}$ is tossed ${n} times. What is the expected number of places where a head is followed straight away by another head?`,
            right,
            {
              check: probpyq(
                `sum(math.prod(F(${a}, ${b}) if x else 1 - F(${a}, ${b}) for x in t) * sum(t[i] and t[i + 1] for i in range(${n - 1})) for t in itertools.product([0, 1], repeat=${n}))`,
              ),
              explanation: `There are ${n - 1} neighbouring pairs of tosses, and each is two heads with chance (${a}/${b})². Linearity gives ${n - 1} × ${fracText(a * a, b * b)} = ${fracText((n - 1) * a * a, b * b)}, though the pairs overlap.`,
              hints: [
                "Use one indicator for each neighbouring pair of tosses.",
                "How many neighbouring pairs are there?",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.linearity.pairs",
    concept: "prob.linearity",
    slot: "ex-linearity",
    seconds: 100,
    make(rng) {
      const [n, m] = pick(rng, BALLS_AND_BOXES);
      const triples = rng.int(0, 1) === 1;
      const size = triples ? 3 : 2;
      const [p, q] = [choose(n, size), m ** (size - 1)];
      return expression(
        `${n} people each choose a whole number from 1 to ${m} at random, each on their own. What is the expected number of ${triples ? "groups of three people who all choose" : "pairs of people who choose"} the same number? Give an exact fraction.`,
        frac(p, q),
        {
          check: probpyq(
            `E(law(lambda *t: sum(len(set(t[i] for i in g)) == 1 for g in itertools.combinations(range(${n}), ${size})), list(itertools.product(range(${m}), repeat=${n}))))`,
          ),
          explanation: triples
            ? `There are C(${n}, 3) = ${choose(n, 3)} groups of three, and a group all chooses the same number with chance 1/${m}². Linearity gives an expected count of ${fracText(p, q)}.`
            : `There are C(${n}, 2) = ${choose(n, 2)} pairs, and a pair chooses the same number with chance 1/${m}. Linearity gives an expected count of ${fracText(p, q)}.`,
          hints: [
            triples
              ? "Use one indicator for each group of three people."
              : "Use one indicator for each pair of people.",
            "Count the indicators, and find the chance of each.",
          ],
        },
      );
    },
  }),

  // Variance.
  quick({
    id: "prob.variance.table",
    concept: "prob.variance",
    slot: "ex-variance",
    seconds: 60,
    make(rng) {
      for (;;) {
        const parts = rng.int(3, 4);
        const start = rng.int(-2, 2);
        const step = rng.int(1, 3);
        const values = Array.from({ length: parts }, (_, i) => start + i * step);
        const tenths = split(rng, parts, 10);
        if (!tenths) continue;
        const s1 = values.reduce((s, v, i) => s + v * tenths[i], 0);
        const s2 = values.reduce((s, v, i) => s + v * v * tenths[i], 0);
        const right = (10 * s2 - s1 * s1) / 100;
        // E[X²] alone, E[X] taken away rather than its square, or the square of the mean.
        const wrong = three(opt(right), [opt(s2 / 10), opt(s2 / 10 - s1 / 10), opt((s1 * s1) / 100), opt(right * 10)]);
        if (!wrong) continue;
        return {
          ...number(`$X$ has ${lawTex(values, tenths)}. What is $\\operatorname{Var} X$?`, right, {
            check: probpy(`Var(${lawPy(values, tenths)})`),
            explanation: `E[X] = ${dec(s1 / 10)} and E[X²] = ${dec(s2 / 10)}, so Var X = E[X²] − E[X]² = ${dec(s2 / 10)} − ${dec((s1 * s1) / 100)} = ${dec(right)}.`,
            hints: ["Work out E[X] and E[X²].", "Var X = E[X²] − E[X]²."],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.variance.affine",
    concept: "prob.variance",
    slot: "ex-variance",
    seconds: 35,
    make(rng) {
      for (;;) {
        const sd = rng.int(1, 6);
        const a = pick(rng, [-4, -3, -2, 2, 3, 4, 5] as const);
        const b = rng.int(-8, 8);
        const askSd = rng.int(0, 1) === 1;
        const givenSd = rng.int(0, 1) === 1;
        const right = askSd ? Math.abs(a) * sd : a * a * sd * sd;
        // The shift kept, the scale not squared, or squared for a standard deviation.
        const wrong = three(
          opt(right),
          askSd
            ? [
                String(a * a * sd),
                String(Math.abs(a) * sd + Math.abs(b)),
                String(a * a * sd * sd),
                String(Math.abs(a) * sd * sd),
              ]
            : [
                String(Math.abs(a) * sd * sd),
                String(a * a * sd * sd + Math.abs(b)),
                String(Math.abs(a) * sd),
                String(a * a * sd),
              ],
        );
        if (!wrong) continue;
        const Y = combination([[a, "X"]], b);
        return {
          ...number(
            `${givenSd ? `$X$ has standard deviation ${sd}` : `$\\operatorname{Var} X = ${sd * sd}$`}. What is ${askSd ? `the standard deviation of $${Y}$` : `$\\operatorname{Var}(${Y})$`}?`,
            right,
            {
              check: probpy(askSd ? `abs(${a}) * ${sd}` : `(${a}) ** 2 * ${sd * sd}`),
              explanation: askSd
                ? `Adding ${b} moves X without spreading it, and multiplying by ${a} multiplies the standard deviation by |${a}| = ${Math.abs(a)}: ${Math.abs(a)} × ${sd} = ${right}.`.replace(
                    /-(\d)/g,
                    "−$1",
                  )
                : `Adding ${b} moves X without spreading it, and multiplying by ${a} multiplies the variance by ${a}² = ${a * a}: ${a * a} × ${sd * sd} = ${right}.`.replace(
                    /-(\d)/g,
                    "−$1",
                  ),
              hints: ["Var(aX + b) = a² Var X.", "A shift changes the mean, not the spread."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.variance.uniform",
    concept: "prob.variance",
    slot: "ex-variance",
    seconds: 90,
    make(rng) {
      const k = rng.int(3, 12);
      const d = pick(rng, [1, 2, 3, 5, 10] as const);
      const a = rng.int(-5, 5);
      const values = Array.from({ length: k }, (_, i) => a + i * d);
      const listed = k <= 5 ? values.join(", ") : `${values[0]}, ${values[1]}, ${values[2]}, \\dots, ${values[k - 1]}`;
      return expression(
        `$X$ is equally likely to be each of the ${k} numbers $${listed}$${k <= 5 || d === 1 ? "" : `, going up in steps of ${d}`}. What is $\\operatorname{Var} X$? Give an exact answer.`,
        frac(d * d * (k * k - 1), 12),
        {
          check: probpyq(`Var(law(lambda x: x, list(range(${a}, ${a + k * d}, ${d}))))`),
          explanation:
            d === 1
              ? `Shifting the values does not change the variance, so Var X is the variance of a uniform choice from 1 to ${k}, which is (${k}² − 1)/12 = ${fracText(k * k - 1, 12)}.`
              : `Shifting the values does not change the variance, and scaling them by ${d} multiplies it by ${d * d}. So Var X is ${d * d} times the variance of a uniform choice from 1 to ${k}, which is (${k}² − 1)/12: ${fracText(d * d * (k * k - 1), 12)}.`,
          hints: [
            "Shift and scale the values to 1, 2, …, k first.",
            "For 1 to k, E[X] = (k + 1)/2 and E[X²] = (k + 1)(2k + 1)/6.",
          ],
        },
      );
    },
  }),

  // Covariance and correlation.
  quick({
    id: "prob.covariance.var-combination",
    concept: "prob.covariance",
    slot: "ex-covariance",
    seconds: 50,
    make(rng) {
      for (;;) {
        const vx = rng.int(1, 9);
        const vy = rng.int(1, 9);
        const c = rng.int(-Math.floor(Math.sqrt(vx * vy)), Math.floor(Math.sqrt(vx * vy)));
        const a = pick(rng, [1, 2, 3, -1, -2] as const);
        const b = pick(rng, [1, 2, -1, -2, 3] as const);
        if (c === 0) continue;
        // The worked Try it on the page.
        if (vx === 4 && vy === 9 && c === -3 && a === 1 && b === -1) continue;
        const right = a * a * vx + b * b * vy + 2 * a * b * c;
        // The covariance left out, counted once, with its sign turned, or the coefficients not squared.
        const wrong = three(String(right), [
          String(a * a * vx + b * b * vy),
          String(a * a * vx + b * b * vy + a * b * c),
          String(a * a * vx + b * b * vy - 2 * a * b * c),
          String(Math.abs(a) * vx + Math.abs(b) * vy + 2 * a * b * c),
        ]);
        if (!wrong) continue;
        const sum = combination([
          [a, "X"],
          [b, "Y"],
        ]);
        return {
          ...number(
            `$\\operatorname{Var} X = ${vx}$, $\\operatorname{Var} Y = ${vy}$ and $\\operatorname{Cov}(X, Y) = ${c}$. What is $\\operatorname{Var}(${sum})$?`,
            right,
            {
              check: probpy(`(${a}) ** 2 * ${vx} + (${b}) ** 2 * ${vy} + 2 * ${a} * (${b}) * (${c})`),
              explanation:
                `Var(aX + bY) = a² Var X + b² Var Y + 2ab Cov(X, Y) = ${a * a} × ${vx} + ${b * b} × ${vy} + 2 × ${a * b} × ${c} = ${right}.`.replace(
                  /-(\d)/g,
                  "−$1",
                ),
              hints: ["Var(aX + bY) = a² Var X + b² Var Y + 2ab Cov(X, Y).", "Watch the signs in the cross term."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.covariance.table",
    concept: "prob.covariance",
    slot: "ex-covariance",
    seconds: 60,
    make(rng) {
      for (;;) {
        const cells = split(rng, 4, 10);
        if (!cells) continue;
        const [p00, p01, p10, p11] = cells;
        const x1 = rng.int(1, 3);
        const y1 = rng.int(1, 3);
        // Cov = x1 y1 (p11 − (p10 + p11)(p01 + p11)), in hundredths.
        const hundredths = x1 * y1 * (10 * p11 - (p10 + p11) * (p01 + p11));
        if (hundredths === 0) continue;
        const right = hundredths / 100;
        const exy = (x1 * y1 * p11) / 10;
        const ex = (x1 * (p10 + p11)) / 10;
        const ey = (y1 * (p01 + p11)) / 10;
        // E[XY] alone, E[X]E[Y] alone, or the sign turned.
        const wrong = three(opt(right), [opt(exy), opt(ex * ey), opt(-right), opt(exy - ex)]);
        if (!wrong) continue;
        const cell = (x: number, y: number, p: number) => `P(X = ${x}, Y = ${y}) = ${p / 10}`;
        return {
          ...number(
            `$X$ takes the values 0 and ${x1}, and $Y$ the values 0 and ${y1}, with $${cell(0, 0, p00)}$, $${cell(0, y1, p01)}$, $${cell(x1, 0, p10)}$ and $${cell(x1, y1, p11)}$. What is $\\operatorname{Cov}(X, Y)$?`,
            right,
            {
              check: probpy(
                `(lambda d: E(d, lambda v: v[0] * v[1]) - E(d, lambda v: v[0]) * E(d, lambda v: v[1]))({(0, 0): F(${p00}, 10), (0, ${y1}): F(${p01}, 10), (${x1}, 0): F(${p10}, 10), (${x1}, ${y1}): F(${p11}, 10)})`,
              ),
              explanation: `E[XY] = ${x1 * y1} × ${p11 / 10} = ${dec(exy)}, E[X] = ${dec(ex)} and E[Y] = ${dec(ey)}, so Cov(X, Y) = ${dec(exy)} − ${dec(ex)} × ${dec(ey)} = ${dec(right)}.`,
              hints: ["Cov(X, Y) = E[XY] − E[X]E[Y].", "Only one cell has XY different from 0."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.covariance.sum-of-n",
    concept: "prob.covariance",
    slot: "ex-covariance",
    seconds: 120,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        // Reds among k cards drawn without replacement from N, R of them red.
        const N = rng.int(6, 12);
        const R = rng.int(2, N - 2);
        const k = rng.int(2, Math.min(5, N - 1));
        const [p, q] = [k * R * (N - R) * (N - k), N * N * (N - 1)];
        return expression(
          `${k} cards are drawn without replacement from ${R} red and ${N - R} black. What is the variance of the number of red cards drawn? Give an exact fraction.`,
          frac(p, q),
          {
            check: probpyq(
              `Var(law(lambda *s: sum(x < ${R} for x in s), list(itertools.combinations(range(${N}), ${k}))))`,
            ),
            explanation: `Write the count as a sum of ${k} indicators, one for each draw. Each has variance pq with p = ${R}/${N}, and each pair has covariance −pq/${N - 1}. So the variance is ${k}pq − ${k * (k - 1)}pq/${N - 1} = ${fracText(p, q)}, less than for draws with replacement.`,
            hints: [
              "Write the count as a sum of indicators, one for each draw.",
              "Two draws are both red with chance (R/N)((R − 1)/(N − 1)).",
            ],
          },
        );
      }
      // n readings, each with variance v, every pair with covariance c: the variance of their mean.
      const n = rng.int(3, 9);
      const v = rng.int(2, 9);
      const c = rng.int(-1, 3);
      if (c < 0 && v < n - 1) return expression(...sumOf(n, v, 0));
      return expression(...sumOf(n, v, c));
    },
  }),
];

/** The variance of the mean of n variables with variance v and pairwise covariance c, as expression() takes it. */
function sumOf(n: number, v: number, c: number): Parameters<typeof expression> {
  const [p, q] = [n * v + n * (n - 1) * c, n * n];
  return [
    `$${n === 3 ? "X_1, X_2, X_3" : `X_1, \\dots, X_{${n}}`}$ each have variance ${v}, and every two of them have covariance $${c}$. What is the variance of their mean $\\bar X = (${n === 3 ? "X_1 + X_2 + X_3" : `X_1 + \\dots + X_{${n}}`})/${n}$? Give an exact answer.`,
    frac(p, q),
    {
      check: probpyq(
        `(lambda S: sum(S[i][j] for i in range(${n}) for j in range(${n})) / F(${n}) ** 2)([[${v} if i == j else ${c} for j in range(${n})] for i in range(${n})])`,
      ),
      explanation:
        `The sum's variance adds ${n} variances and ${n * (n - 1)} covariances, one for each ordered pair: ${n} × ${v} + ${n * (n - 1)} × ${c} = ${n * v + n * (n - 1) * c}. Dividing by ${n} divides it by ${n * n}: ${fracText(p, q)}.`.replace(
          /× -(\d)/g,
          "× −$1",
        ),
      hints: ["Find the variance of the sum first, covariances and all.", `Var(S/${n}) = Var(S)/${n * n}.`],
    },
  ];
}

export const generators = generated(templates);
