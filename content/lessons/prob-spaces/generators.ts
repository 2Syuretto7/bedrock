import "server-only";
import { diceEvent } from "@/content/dice";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { frac, probpy, probpyq, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

const FACES = [1, 2, 3, 4, 5, 6];

const templates: Generator[] = [
  // The axioms.
  quick({
    id: "prob.axioms.loaded-die",
    concept: "prob.axioms",
    slot: "ps-axioms",
    seconds: 50,
    make(rng) {
      for (;;) {
        const weights = FACES.map(() => rng.int(1, 5));
        const faces = FACES.filter(() => rng.int(0, 1) === 1);
        if (faces.length < 2 || faces.length > 4) continue;
        const total = weights.reduce((t, w) => t + w, 0);
        const inside = faces.reduce((t, k) => t + weights[k - 1], 0);
        const right = frac(inside, total);
        // Counting faces as if equally likely, the complement, or the weights not scaled to add up to 1.
        const wrong = three(right, [
          frac(faces.length, 6),
          frac(total - inside, total),
          frac(inside, 6 * Math.max(...weights)),
          frac(inside, total + 1),
        ]);
        if (!wrong) continue;
        const shown = FACES.map((k) => `${k}: ${weights[k - 1]}`).join(", ");
        const set = `\\{${faces.join(", ")}\\}`;
        return {
          ...expression(
            `A die is loaded so that the chance of each face is proportional to its weight. The weights are ${shown}. What is the probability that it shows a face in $${set}$?`,
            right,
            {
              check: probpyq(
                `F(sum(w for k, w in zip(range(1, 7), ${JSON.stringify(weights)}) if k in ${JSON.stringify(faces)}), sum(${JSON.stringify(weights)}))`,
              ),
              explanation: `The chances are the weights divided by their total, ${total}, so that they add up to 1. The faces ${faces.join(", ")} have weights adding up to ${inside}, so the chance is ${fracText(inside, total)}.`,
              hints: [
                "The chances must add up to 1: divide each weight by the total.",
                "Add the chances of the faces in the event.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.axioms.waiting",
    concept: "prob.axioms",
    slot: "ps-axioms",
    seconds: 55,
    make(rng) {
      for (;;) {
        // P({k}) = (1 − r) r^(k − 1) for k = 1, 2, …, with r = a/b.
        const [a, b] = rng.pick([
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
          [3, 4],
          [1, 5],
          [2, 5],
          [3, 5],
          [4, 5],
        ] as const);
        const m = rng.int(2, 5);
        const kind = rng.int(0, 2);
        const rTex = `\\frac{${a}}{${b}}`;
        if (kind < 2) {
          // At least m: r^(m − 1). At most m: 1 − r^m.
          const [p, q] = kind === 0 ? [a ** (m - 1), b ** (m - 1)] : [b ** m - a ** m, b ** m];
          const right = frac(p, q);
          const wrong = three(
            right,
            kind === 0
              ? [
                  frac(a ** m, b ** m),
                  frac(b ** (m - 1) - a ** (m - 1), b ** (m - 1)),
                  frac((b - a) * a ** (m - 1), b ** m),
                ]
              : [
                  frac(b ** (m - 1) - a ** (m - 1), b ** (m - 1)),
                  frac(a ** m, b ** m),
                  frac((b - a) * a ** (m - 1), b ** m),
                ],
          );
          if (!wrong) continue;
          const event = kind === 0 ? `k \\ge ${m}` : `k \\le ${m}`;
          return {
            ...expression(
              `On $\\Omega = \\{1, 2, 3, \\dots\\}$, $P(\\{k\\}) = (1 - r) r^{k - 1}$ with $r = ${rTex}$. What is $P(\\{k : ${event}\\})$?`,
              right,
              {
                check: probpyq(
                  kind === 0
                    ? `1 - sum((1 - F(${a}, ${b})) * F(${a}, ${b}) ** (k - 1) for k in range(1, ${m}))`
                    : `sum((1 - F(${a}, ${b})) * F(${a}, ${b}) ** (k - 1) for k in range(1, ${m + 1}))`,
                ),
                explanation:
                  kind === 0
                    ? `The complement is k = 1 to ${m - 1}, whose chances add up to 1 − r^${m - 1}. So the answer is r^${m - 1} = ${fracText(p, q)}.`
                    : `The chances for k = 1 to ${m} add up to (1 − r)(1 + r + ⋯ + r^${m - 1}) = 1 − r^${m} = ${fracText(p, q)}.`,
                hints:
                  kind === 0
                    ? [`Work out the complement, k from 1 to ${m - 1}.`, "A finite geometric sum."]
                    : [
                        "Add (1 − r) r^(k − 1) for k = 1 to " + m + ".",
                        "A finite geometric sum telescopes to 1 − r^m.",
                      ],
              },
            ),
            wrong,
          };
        }
        // An even k: r/(1 + r) = a/(a + b).
        const right = frac(a, a + b);
        const wrong = three(right, [frac(1, 2), frac(b, a + b), frac(a * a, b * b), frac(a, b)]);
        if (!wrong) continue;
        return {
          ...expression(
            `On $\\Omega = \\{1, 2, 3, \\dots\\}$, $P(\\{k\\}) = (1 - r) r^{k - 1}$ with $r = ${rTex}$. What is the probability that $k$ is even?`,
            right,
            {
              check: probpyq(
                `F(sum((1 - F(${a}, ${b})) * F(${a}, ${b}) ** (k - 1) for k in range(2, 600, 2))).limit_denominator(1000)`,
              ),
              explanation: `By countable additivity, P(even) = (1 − r)(r + r³ + r⁵ + ⋯) = (1 − r) r/(1 − r²) = r/(1 + r) = ${fracText(a, a + b)}.`,
              hints: ["Add (1 − r) r^(k − 1) over k = 2, 4, 6, …", "It is a geometric series with ratio r²."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.axioms.intervals",
    concept: "prob.axioms",
    slot: "ps-axioms",
    seconds: 75,
    make(rng) {
      for (;;) {
        const length = rng.pick([10, 12, 20] as const);
        const a = rng.int(0, length - 4);
        const b = rng.int(a + 2, length - 1);
        const c = rng.int(1, length - 3);
        const d = rng.int(c + 2, length);
        if (c > b + 1 || a === c) continue;
        // Integer ends, so the union's length is the count of unit cells inside either interval.
        let covered = 0;
        for (let t = 0; t < length; t++) if ((t >= a && t < b) || (t >= c && t < d)) covered += 1;
        return expression(
          `A point is picked uniformly from $[0, ${length}]$. What is the probability that it lies in $[${a}, ${b}] \\cup [${c}, ${d}]$? Give an exact fraction.`,
          frac(covered, length),
          {
            check: probpyq(`F(len(set(range(${a}, ${b})) | set(range(${c}, ${d}))), ${length})`),
            explanation: `The union covers ${covered} of the ${length} units of the interval${b >= c ? ", counting the overlap once" : ""}, so its probability is ${fracText(covered, length)}.`,
            hints: ["The probability of an interval is its length over " + length + ".", "Count any overlap once."],
          },
        );
      }
    },
  }),

  // What follows from the axioms.
  quick({
    id: "prob.consequences.two-events",
    concept: "prob.consequences",
    slot: "ps-consequences",
    seconds: 45,
    make(rng) {
      for (;;) {
        const both = rng.int(1, 3) * 5;
        const pa = both + rng.int(1, 6) * 5;
        const pb = both + rng.int(1, 6) * 5;
        const union = pa + pb - both;
        if (union > 100) continue;
        const kind = rng.int(0, 2);
        const [ask, value, mistakes] =
          kind === 0
            ? (["P(A \\cup B)", union, [pa + pb, union - both, both]] as const)
            : kind === 1
              ? (["P(A^c \\cap B^c)", 100 - union, [100 - pa - pb, 100 - both, 100 - union + both]] as const)
              : (["P(A \\cap B^c)", pa - both, [pa, pa + both, 100 - pb]] as const);
        const wrong = three(
          String(value / 100),
          mistakes.filter((m) => m >= 0 && m <= 100).map((m) => String(m / 100)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `$P(A) = ${pa / 100}$, $P(B) = ${pb / 100}$ and $P(A \\cap B) = ${both / 100}$. What is $${ask}$?`,
            value / 100,
            {
              check: probpy(
                kind === 0
                  ? `F(${pa}, 100) + F(${pb}, 100) - F(${both}, 100)`
                  : kind === 1
                    ? `1 - (F(${pa}, 100) + F(${pb}, 100) - F(${both}, 100))`
                    : `F(${pa}, 100) - F(${both}, 100)`,
              ),
              explanation:
                kind === 0
                  ? `P(A ∪ B) = ${pa / 100} + ${pb / 100} − ${both / 100} = ${union / 100}.`
                  : kind === 1
                    ? `Neither is the complement of A ∪ B: 1 − (${pa / 100} + ${pb / 100} − ${both / 100}) = ${(100 - union) / 100}.`
                    : `A splits into A ∩ B and A ∩ Bᶜ, so P(A ∩ Bᶜ) = ${pa / 100} − ${both / 100} = ${(pa - both) / 100}.`,
              hints:
                kind === 2
                  ? ["Split A into the part in B and the part outside it.", "The two parts are disjoint."]
                  : ["P(A ∪ B) = P(A) + P(B) − P(A ∩ B).", "Neither A nor B is the complement of A ∪ B."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.consequences.dice-union",
    concept: "prob.consequences",
    slot: "ps-consequences",
    seconds: 60,
    make(rng) {
      for (;;) {
        const A = diceEvent(rng);
        const B = diceEvent(rng);
        if (A.words === B.words) continue;
        let a = 0;
        let b = 0;
        let ab = 0;
        for (const x of FACES)
          for (const y of FACES) {
            if (A.holds(x, y)) a += 1;
            if (B.holds(x, y)) b += 1;
            if (A.holds(x, y) && B.holds(x, y)) ab += 1;
          }
        if (ab === 0 || a === 36 || b === 36) continue;
        const right = frac(a + b - ab, 36);
        const wrong = three(right, [
          frac(a + b, 36),
          frac(ab, 36),
          frac(36 * (a + b) - a * b, 36 * 36),
          frac(a + b - 2 * ab, 36),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `Two fair dice are thrown. $A$ is the event that ${A.words}, and $B$ that ${B.words}. What is $P(A \\cup B)$?`,
            right,
            {
              check: probpyq(`prob(lambda a, b: (${A.py}) or (${B.py}), dice())`),
              explanation: `|A| = ${a}, |B| = ${b} and |A ∩ B| = ${ab} of the 36 throws, so P(A ∪ B) = (${a} + ${b} − ${ab})/36 = ${fracText(a + b - ab, 36)}.`,
              hints: ["Count A, B and A ∩ B out of 36.", "Take the overlap away once."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.consequences.multiples",
    concept: "prob.consequences",
    slot: "ps-consequences",
    seconds: 100,
    make(rng) {
      for (;;) {
        const n = rng.pick([60, 100, 120, 200, 300] as const);
        const [p, q] = rng.pick([
          [2, 3],
          [2, 5],
          [3, 5],
          [3, 4],
          [4, 5],
          [2, 7],
          [3, 7],
        ] as const);
        const count = Math.floor(n / p) + Math.floor(n / q) - Math.floor(n / (p * q));
        if (count === 0) continue;
        return expression(
          `A whole number is picked uniformly from 1 to ${n}. What is the probability that it is divisible by ${p} or by ${q}? Give an exact fraction.`,
          frac(count, n),
          {
            check: probpyq(`prob(lambda k: k % ${p} == 0 or k % ${q} == 0, list(range(1, ${n + 1})))`),
            explanation: `${Math.floor(n / p)} multiples of ${p} and ${Math.floor(n / q)} of ${q}, of which ${Math.floor(n / (p * q))} are multiples of both, that is of ${p * q}. So ${count} numbers, and the chance is ${fracText(count, n)}.`,
            hints: [
              `A number divisible by both ${p} and ${q} is a multiple of ${p * q}.`,
              "Add the two counts and take the overlap away.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
