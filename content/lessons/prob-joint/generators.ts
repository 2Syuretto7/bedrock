import "server-only";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { choose, frac, pick, probpy, probpyq, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number) => String(round(x, 4));

/** A power in words: 1, x, x^2, (1 − p)^3, with 1 for the zeroth. */
const term = (v: string, k: number) => (k === 0 ? "" : k === 1 ? v : `${v}^${k}`);

/** x^k or y^k in TeX: nothing, x, x^{2}. */
const power = (v: string, k: number) => (k === 0 ? "" : k === 1 ? v : `${v}^{${k}}`);

/**
 * The joint mass function (x + ky + m)/N on {0, 1, 2}², with N = 9(1 + k + m),
 * as a TeX formula, a cell's weight, the sums of its rows and columns, and Python.
 */
function formulaTable(k: number, m: number) {
  const N = 9 * (1 + k + m);
  const weight = (x: number, y: number) => x + k * y + m;
  const row = (y: number) => [0, 1, 2].reduce((s, x) => s + weight(x, y), 0);
  const col = (x: number) => [0, 1, 2].reduce((s, y) => s + weight(x, y), 0);
  const tex = `p(x, y) = (x ${k === 1 ? "+ y" : `+ ${k}y`}${m === 0 ? "" : ` + ${m}`})/${N}`;
  const py = `{(x, y): F(x + ${k} * y + ${m}, ${N}) for x in range(3) for y in range(3)}`;
  return { N, weight, row, col, tex, py };
}

const TABLE_PROMPT = (tex: string) => `$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $${tex}$.`;

/** Chances in tenths for two independent Bernoulli variables. */
const TENTHS = [1, 2, 3, 4, 6, 7, 8, 9] as const;

const templates: Generator[] = [
  // Joint laws and marginals.
  quick({
    id: "prob.joint.table",
    concept: "prob.joint",
    slot: "pj-joint",
    seconds: 55,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 3);
        const m = rng.int(0, 2);
        const t = formulaTable(k, m);
        const kind = rng.int(0, 3);
        const a = rng.int(0, 2);
        const s = rng.int(1, 3);
        const cells = [0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => ({ x, y, w: t.weight(x, y) })));
        const sum = (keep: (c: { x: number; y: number }) => boolean) =>
          cells.filter(keep).reduce((total, c) => total + c.w, 0);
        const [ask, top, mistakes, pyKeep, why] =
          kind === 0
            ? ([
                `P(X = ${a})`,
                t.col(a),
                [t.weight(a, a), t.row(a), t.N / 3],
                `x == ${a}`,
                `Add the column for x = ${a} over y = 0, 1, 2`,
              ] as const)
            : kind === 1
              ? ([
                  `P(Y = ${a})`,
                  t.row(a),
                  [t.weight(a, a), t.col(a), t.N / 3],
                  `y == ${a}`,
                  `Add the row for y = ${a} over x = 0, 1, 2`,
                ] as const)
              : kind === 2
                ? ([
                    `P(X + Y = ${s})`,
                    sum((c) => c.x + c.y === s),
                    [sum((c) => c.x + c.y <= s), sum((c) => c.x + c.y === s && c.x <= c.y), t.weight(s - 1, 1)],
                    `x + y == ${s}`,
                    `Add the cells with x + y = ${s}`,
                  ] as const)
                : ([
                    "P(X < Y)",
                    sum((c) => c.x < c.y),
                    [sum((c) => c.x <= c.y), sum((c) => c.x > c.y), t.N / 3],
                    "x < y",
                    "Add the cells (0, 1), (0, 2) and (1, 2)",
                  ] as const);
        const right = frac(top, t.N);
        const wrong = three(
          right,
          mistakes.map((w) => frac(w, t.N)),
        );
        if (!wrong) continue;
        return {
          ...expression(`${TABLE_PROMPT(t.tex)} What is $${ask}$?`, right, {
            check: probpyq(`(lambda p: sum(q for (x, y), q in p.items() if ${pyKeep}))(${t.py})`),
            explanation: `${why}: ${top}/${t.N} = ${fracText(top, t.N)}.`,
            hints: [
              kind < 2 ? "A marginal adds the joint chances over the other variable." : "List the cells in the event.",
              "Each cell's chance comes from the formula.",
            ],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.joint.density",
    concept: "prob.joint",
    slot: "pj-joint",
    seconds: 60,
    make(rng) {
      for (;;) {
        const i = rng.int(0, 2);
        const j = rng.int(0, 2);
        if (i === 0 && j === 0) continue;
        const a = rng.int(1, 2);
        const b = rng.int(1, 2);
        const kind = rng.int(0, 2);
        // ∫∫ x^i y^j over [0, a] × [0, b] = a^(i+1) b^(j+1) / ((i + 1)(j + 1)).
        const [cp, cq] = [(i + 1) * (j + 1), a ** (i + 1) * b ** (j + 1)];
        const c = frac(cp, cq);
        const shape = `${power("x", i)}${power("y", j)}`;
        const where = `on the rectangle $0 \\le x \\le ${a}$, $0 \\le y \\le ${b}$, and 0 elsewhere`;
        const cPy = `F(${cp}, ${cq})`;
        const xy = `x ** ${i} * y ** ${j}`;
        if (kind === 0) {
          const wrong = three(c, [frac(cq, cp), frac(1, cq), frac(cp, a * b), frac(1, a * b)]);
          if (!wrong) continue;
          return {
            ...expression(`$f(x, y) = c${shape}$ ${where}, is a joint density. What is $c$?`, c, {
              check: probpyq(`1 / iint(lambda x, y: ${xy}, 0, ${a}, lambda x: 0, lambda x: ${b})`),
              explanation: `On a rectangle the volume splits: ∫ ${term("x", i) || "1"} dx from 0 to ${a} times ∫ ${term("y", j) || "1"} dy from 0 to ${b} is ${fracText(cq, cp)}. So c = ${fracText(cp, cq)}.`,
              hints: [
                "The total volume under a joint density is 1.",
                "On a rectangle the double integral splits into two.",
              ],
            }),
            wrong,
          };
        }
        const density = `f(x, y) = ${c === "1" ? "" : c}${shape}`;
        if (kind === 1) {
          const right = frac(1, 2 ** (i + j + 2));
          const wrong = three(right, [frac(1, 4), frac(1, 2 ** (i + 1)), frac(1, 2 ** (i + j)), frac(1, 2 ** (j + 1))]);
          if (!wrong) continue;
          return {
            ...expression(
              `$(X, Y)$ has joint density $${density}$ ${where}. What is $P(X \\le ${frac(a, 2)}, Y \\le ${frac(b, 2)})$?`,
              right,
              {
                check: probpyq(`${cPy} * iint(lambda x, y: ${xy}, 0, F(${a}, 2), lambda x: 0, lambda x: F(${b}, 2))`),
                explanation: `The density is a product, so the chance is the product of (1/2)^${i + 1} from x and (1/2)^${j + 1} from y: ${fracText(1, 2 ** (i + j + 2))}. It is not 1/4, the share of the area, as the density is not flat.`,
                hints: [
                  "Integrate over the rectangle up to the halfway points.",
                  "The double integral splits into a product.",
                ],
              },
            ),
            wrong,
          };
        }
        // The marginal of X at x = a/2: (i + 1)(a/2)^i / a^(i+1).
        const right = frac((i + 1) * a ** i, 2 ** i * a ** (i + 1));
        const wrong = three(right, [
          frac(cp * a ** i * b ** j, cq * 2 ** (i + j)),
          frac(1, a),
          frac(cp * a ** i, cq * 2 ** i),
          frac((i + 1) * a ** i, 2 ** i * a ** (i + 1) * b),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `$(X, Y)$ has joint density $${density}$ ${where}. What is the marginal density of $X$ at $x = ${frac(a, 2)}$?`,
            right,
            {
              check: probpyq(`mass(lambda y: ${cPy} * F(${a}, 2) ** ${i} * y ** ${j}, 0, ${b})`),
              explanation: `f_X(x) is the integral of f(x, y) over y from 0 to ${b}, which is ${i === 0 ? fracText(1, a) : `${fracText(i + 1, a ** (i + 1))} x^${i}`}. At x = ${fracText(a, 2)} that is ${fracText((i + 1) * a ** i, 2 ** i * a ** (i + 1))}.`,
              hints: ["Integrate the joint density over y.", "Then put in the value of x."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.joint.dice",
    concept: "prob.joint",
    slot: "pj-joint",
    seconds: 120,
    make(rng) {
      for (;;) {
        const sides = pick(rng, [4, 5, 6, 8, 10] as const);
        const kind = rng.int(0, 2);
        // The written question asks E[Y − X] for six-sided dice.
        if (kind === 0 && sides === 6) continue;
        const d = rng.int(1, sides - 1);
        const lo = rng.int(1, sides - 1);
        const hi = rng.int(lo, sides);
        const intro = `Two fair ${sides}-sided dice, numbered 1 to ${sides}, are thrown; $X$ is the smaller number and $Y$ the larger.`;
        const sq = sides * sides;
        if (kind === 0) {
          return expression(`${intro} What is $E[Y - X]$? Give an exact fraction.`, frac(sq - 1, 3 * sides), {
            check: probpyq(`E(law(lambda a, b: max(a, b) - min(a, b), dice(2, ${sides})))`),
            explanation: `Y − X is the gap between the dice: d on 2(${sides} − d) of the ${sq} throws for d ≥ 1. Adding d times that gives ${fracText(sq - 1, 3 * sides)}.`,
            hints: [
              "Y − X is the larger minus the smaller, the gap between the dice.",
              "Count the throws with each gap.",
            ],
          });
        }
        if (kind === 1) {
          return expression(
            `${intro} What is $P(Y - X \\ge ${d})$? Give an exact fraction.`,
            frac((sides - d) * (sides - d + 1), sq),
            {
              check: probpyq(`prob(lambda a, b: max(a, b) - min(a, b) >= ${d}, dice(2, ${sides}))`),
              explanation: `The gap is exactly g on 2(${sides} − g) throws. Adding g = ${d} to ${sides - 1} gives (${sides} − ${d})(${sides} − ${d} + 1) = ${(sides - d) * (sides - d + 1)} throws of ${sq}: ${fracText((sides - d) * (sides - d + 1), sq)}.`,
              hints: ["Count the cells of the joint table above each diagonal.", "Both orders of the dice count."],
            },
          );
        }
        const width = hi - lo + 1;
        return expression(
          `${intro} What is $P(X \\ge ${lo}, Y \\le ${hi})$? Give an exact fraction.`,
          frac(width * width, sq),
          {
            check: probpyq(`prob(lambda a, b: min(a, b) >= ${lo} and max(a, b) <= ${hi}, dice(2, ${sides}))`),
            explanation: `The smaller is at least ${lo} and the larger at most ${hi} exactly when both dice lie in ${lo} to ${hi}: (${width}/${sides})² = ${fracText(width * width, sq)}.`,
            hints: ["Say the event in terms of each die on its own.", "The dice are independent."],
          },
        );
      }
    },
  }),

  // Conditional laws and independence.
  quick({
    id: "prob.conditional-distributions.table",
    concept: "prob.conditional-distributions",
    slot: "pj-conditional",
    seconds: 55,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 3);
        const m = rng.int(0, 2);
        const t = formulaTable(k, m);
        const a = rng.int(0, 2);
        const b = rng.int(0, 2);
        const givenY = rng.int(0, 1) === 1;
        const cell = t.weight(a, b);
        const [base, other] = givenY ? [t.row(b), t.col(a)] : [t.col(a), t.row(b)];
        const right = frac(cell, base);
        // The joint cell, the other conditional, or the marginal.
        const wrong = three(right, [
          frac(cell, t.N),
          frac(cell, other),
          frac(givenY ? t.col(a) : t.row(b), t.N),
          frac(1, 3),
        ]);
        if (!wrong || cell === 0) continue;
        return {
          ...expression(
            `${TABLE_PROMPT(t.tex)} What is $${givenY ? `P(X = ${a} \\mid Y = ${b})` : `P(Y = ${b} \\mid X = ${a})`}$?`,
            right,
            {
              check: probpyq(
                `(lambda p: p[(${a}, ${b})] / sum(q for (x, y), q in p.items() if ${givenY ? `y == ${b}` : `x == ${a}`}))(${t.py})`,
              ),
              explanation: `p(${a}, ${b}) = ${cell}/${t.N}, and the ${givenY ? `row for y = ${b}` : `column for x = ${a}`} adds up to ${base}/${t.N}. Dividing, the conditional chance is ${fracText(cell, base)}.`,
              hints: [
                `Keep only the ${givenY ? `row y = ${b}` : `column x = ${a}`}.`,
                "Divide the cell by that row or column's total.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.conditional-distributions.independent",
    concept: "prob.conditional-distributions",
    slot: "pj-independence",
    seconds: 45,
    make(rng) {
      for (;;) {
        const p = pick(rng, TENTHS) / 10;
        const q = pick(rng, TENTHS) / 10;
        const kind = rng.int(0, 3);
        const a = rng.int(1, 3);
        const [ask, exact, mistakes, keep] =
          kind === 0
            ? (["P(X = 1, Y = 1)", p * q, [p + q, Math.min(p, q), p + q - p * q], "x == 1 and y == 1"] as const)
            : kind === 1
              ? (["P(X = 1 \\text{ or } Y = 1)", p + q - p * q, [p + q, p * q, 1 - p * q], "x == 1 or y == 1"] as const)
              : kind === 2
                ? ([
                    "P(X \\ne Y)",
                    p * (1 - q) + q * (1 - p),
                    [p + q - p * q, 1 - p * q, p * (1 - q)],
                    "x != y",
                  ] as const)
                : ([
                    `\\operatorname{Var}(X + ${a}Y)`,
                    p * (1 - p) + a * a * q * (1 - q),
                    [p * (1 - p) + a * q * (1 - q), p + a * a * q, p * (1 - p) + a * a * q * (1 - q) + 2 * a * p * q],
                    "",
                  ] as const);
        const right = round(exact, 4);
        const wrong = three(
          opt(right),
          mistakes.map(opt).filter((w) => Number(w) > 0 && (kind === 3 || Number(w) < 1)),
        );
        if (!wrong) continue;
        const law = `{(x, y): (F(${p * 10}, 10) if x else 1 - F(${p * 10}, 10)) * (F(${q * 10}, 10) if y else 1 - F(${q * 10}, 10)) for x in range(2) for y in range(2)}`;
        return {
          ...number(
            `$X$ and $Y$ are independent, each 1 or 0, with $P(X = 1) = ${p}$ and $P(Y = 1) = ${q}$. What is $${ask}$?`,
            right,
            {
              check:
                kind === 3
                  ? probpy(
                      `(lambda d: Var({v: sum(c for (x, y), c in d.items() if x + ${a} * y == v) for v in {x + ${a} * y for (x, y) in d}}))(${law})`,
                    )
                  : probpy(`(lambda d: sum(c for (x, y), c in d.items() if ${keep}))(${law})`),
              explanation:
                kind === 0
                  ? `Independence multiplies: ${p} × ${q} = ${opt(right)}.`
                  : kind === 1
                    ? `P(X = 1) + P(Y = 1) − P(both) = ${p} + ${q} − ${opt(p * q)} = ${opt(right)}, the product giving P(both).`
                    : kind === 2
                      ? `X ≠ Y when one is 1 and the other 0: ${p} × ${opt(1 - q)} + ${opt(1 - p)} × ${q} = ${opt(right)}.`
                      : `Independent variables have covariance 0, so Var(X + ${a}Y) = Var X + ${a * a} Var Y = ${opt(p * (1 - p))} + ${a * a} × ${opt(q * (1 - q))} = ${opt(right)}.`,
              hints:
                kind === 3
                  ? [
                      "A 0 or 1 variable with P(1) = p has variance p(1 − p).",
                      "Independence removes the covariance term.",
                    ]
                  : ["Independence makes the joint chance a product of the marginals.", "Split the event into cells."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.conditional-distributions.posterior",
    concept: "prob.conditional-distributions",
    slot: "pj-conditional",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = rng.int(1, 6);
        const k = rng.int(0, n);
        const kind = rng.int(0, 1);
        // The written question asks the density at 1/2 after two heads in two tosses.
        if (kind === 1 && n === 2 && k === 2) continue;
        const likelihood = `[0] * ${k} + [math.comb(${n - k}, i) * (-1) ** i for i in range(${n - k + 1})]`;
        const tails = n - k;
        const story = `A coin's chance of heads, $P$, is taken to be uniform on $[0, 1]$. In ${n} toss${n === 1 ? "" : "es"} it lands heads ${k} time${k === 1 ? "" : "s"} and tails ${tails} time${tails === 1 ? "" : "s"}.`;
        // The posterior is (n + 1)!/(k!(n − k)!) p^k (1 − p)^(n − k).
        const scale = (n + 1) * choose(n, k);
        const shape = [term("p", k), term("(1 − p)", tails)].filter(Boolean).join(" ") || "1";
        if (kind === 0) {
          return expression(`${story} What is the posterior mean of $P$? Give an exact fraction.`, frac(k + 1, n + 2), {
            check: probpyq(`(lambda L: pint([0] + L, 0, 1) / pint(L, 0, 1))(${likelihood})`),
            explanation: `The posterior density is proportional to ${shape}, which normalised is ${scale} ${shape}. Its mean works out to (k + 1)/(n + 2) = ${fracText(k + 1, n + 2)}, a little nearer 1/2 than the share of heads seen.`,
            hints: [
              "The likelihood of the data given P = p is p^k (1 − p)^(n − k).",
              "Normalise it, then find the mean as an integral.",
            ],
          });
        }
        return expression(
          `${story} What is the posterior density of $P$ at $p = \\tfrac12$? Give an exact fraction.`,
          frac(scale, 2 ** n),
          {
            check: probpyq(`(lambda L: sum(c * F(1, 2) ** i for i, c in enumerate(L)) / pint(L, 0, 1))(${likelihood})`),
            explanation: `The posterior is ${shape} divided by its integral, which is ${fracText(1, scale)}, so the density is ${scale} ${shape}. At p = 1/2 it is ${scale}/${2 ** n}${fracText(scale, 2 ** n) === `${scale}/${2 ** n}` ? "" : ` = ${fracText(scale, 2 ** n)}`}.`,
            hints: [
              "Write the likelihood of the data given P = p, times the flat prior.",
              "Divide by its integral from 0 to 1, then put p = 1/2.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
