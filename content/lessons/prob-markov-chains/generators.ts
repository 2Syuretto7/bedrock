import "server-only";
import { number, quick, short } from "@/content/make";
import { durationPy, pick, probpy, probpyr, round, ruinPy, stationaryPy, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";
import { stationaryOf } from "@/lib/viz/probability";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 4) => String(round(x, places));

/** True when x sits so near a rounding boundary at 3 places that two careful computations might round it apart. */
const edgy = (x: number) => Math.abs(((x * 1000) % 1) - 0.5) < 1e-4;

type Rng = Parameters<Generator["make"]>[0];

/** A whole number as subscript digits, for an explanation: 12 as ₁₂. */
const sub = (n: number) => String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

/** A row of k chances in tenths, each at least `least` tenths, adding to 1. */
function row(rng: Rng, k: number, least = 0): number[] {
  for (;;) {
    const cuts = Array.from({ length: k - 1 }, () => rng.int(0, 10)).sort((a, b) => a - b);
    const parts = [...cuts, 10].map((c, i) => c - (i === 0 ? 0 : cuts[i - 1]));
    if (parts.every((p) => p >= least)) return parts.map((p) => p / 10);
  }
}

/** A transition matrix of k states with entries in tenths. */
const matrix = (rng: Rng, k: number, least = 0) => Array.from({ length: k }, () => row(rng, k, least));

/** A matrix in TeX. */
const tex = (P: number[][]) => `\\begin{pmatrix} ${P.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;

/** A matrix as a Python list of exact fractions. */
const py = (P: number[][]) => `[${P.map((r) => `[${r.map((q) => `F("${q}")`).join(", ")}]`).join(", ")}]`;

const templates: Generator[] = [
  // Chains and their transition matrices.
  quick({
    id: "prob.markov-chains.two-step",
    concept: "prob.markov-chains",
    slot: "mc-chains",
    seconds: 60,
    make(rng) {
      for (;;) {
        const k = rng.int(2, 3);
        const P = matrix(rng, k);
        const i = rng.int(0, k - 1);
        let j = rng.int(0, k - 1);
        if (k === 2 && rng.int(0, 1) === 0) j = 1 - i;
        const terms = P.map((_, m) => P[i][m] * P[m][j]);
        const right = round(
          terms.reduce((a, b) => a + b, 0),
          4,
        );
        // One step only, the entry squared, the transposed entry, or a column read as a row.
        const wrong = three(opt(right), [
          opt(P[i][j]),
          opt(P[i][j] * P[i][j]),
          opt(P.reduce((a, _, m) => a + P[j][m] * P[m][i], 0)),
          opt(P.reduce((a, _, m) => a + P[i][m] * P[j][m], 0)),
        ]);
        if (!wrong) continue;
        const shown = P.map((_, m) => `${P[i][m]} × ${P[m][j]}`).join(" + ");
        return {
          ...number(`A chain has $P = ${tex(P)}$. What is $P(X_2 = ${j + 1} \\mid X_0 = ${i + 1})$?`, right, {
            check: probpy(`(lambda P: mul(P, P)[${i}][${j}])(${py(P)})`),
            explanation: `Add over the state after one step: ${shown} = ${right}, the entry in row ${i + 1} and column ${j + 1} of P².`,
            hints: ["Split on where the chain is after one step.", "It is an entry of P²."],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.markov-chains.law",
    concept: "prob.markov-chains",
    slot: "mc-chains",
    seconds: 55,
    make(rng) {
      for (;;) {
        const k = rng.int(2, 3);
        const P = matrix(rng, k);
        const start = row(rng, k);
        const j = rng.int(0, k - 1);
        const right = round(
          start.reduce((a, q, i) => a + q * P[i][j], 0),
          4,
        );
        // A row read as a column, the start unchanged, the column's plain average, or one start state only.
        const wrong = three(opt(right), [
          opt(start.reduce((a, q, i) => a + q * P[j][i], 0)),
          opt(start[j]),
          opt(P.reduce((a, r) => a + r[j], 0) / k),
          opt(P[start.indexOf(Math.max(...start))][j]),
        ]);
        if (!wrong) continue;
        const shown = start.map((q, i) => `${q} × ${P[i][j]}`).join(" + ");
        return {
          ...number(
            `A chain with $P = ${tex(P)}$ starts with law $\\pi_0 = (${start.join(", ")})$. What is $P(X_1 = ${j + 1})$?`,
            right,
            {
              check: probpy(`(lambda P, d: sum(d[i] * P[i][${j}] for i in range(${k})))(${py(P)}, ${py([start])}[0])`),
              explanation: `π₁ = π₀P, and its entry ${j + 1} uses column ${j + 1} of P: ${shown} = ${right}.`,
              hints: ["The law after one step is π₀P.", `Entry ${j + 1} of π₀P uses column ${j + 1} of P.`],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.markov-chains.hitting",
    concept: "prob.markov-chains",
    slot: "mc-chains",
    seconds: 150,
    make(rng) {
      for (;;) {
        const N = rng.int(3, 7);
        const i = rng.int(1, N - 1);
        if (rng.int(0, 1) === 0) {
          const k = (i * (N - i)) as number;
          return number(
            `A player with ${i} counter${i === 1 ? "" : "s"} plays a fair game, winning or losing one counter each round, until they have 0 or ${N}. What is the expected number of rounds?`,
            k,
            {
              check: probpy(`${durationPy(N)}[${i - 1}]`),
              explanation: `With k₀ = k${sub(N)} = 0 and k_j = 1 + ½(k_{j−1} + k_{j+1}) between, the differences k_{j+1} − k_j fall by 2 at each step, which gives k_j = j(${N} − j). From ${i} that is ${i} × ${N - i} = ${k} rounds.`,
              hints: [
                "Write k_j = 1 + ½(k_{j−1} + k_{j+1}) for each j between 0 and N.",
                "Look at the differences k_{j+1} − k_j.",
              ],
            },
          );
        }
        const [p, words] = pick(rng, [
          [0.4, "0.4"],
          [0.6, "0.6"],
          [0.3, "0.3"],
          [0.7, "0.7"],
          [0.55, "0.55"],
          [0.45, "0.45"],
        ] as const);
        const r = (1 - p) / p;
        const h = (1 - r ** i) / (1 - r ** N);
        if (edgy(h)) continue;
        return number(
          `A player with ${i} counter${i === 1 ? "" : "s"} wins each round with chance ${words}, gaining a counter, and otherwise loses one, and stops at 0 or ${N}. What is the chance they reach ${N}, to 3 decimal places?`,
          round(h, 3),
          {
            check: probpyr(`${ruinPy(words, N)}[${i - 1}]`, 3),
            explanation: `First-step analysis gives h_j = ${words}h_{j+1} + ${round(1 - p, 2)}h_{j−1}, with h₀ = 0 and h${sub(N)} = 1. Its solution is h_j = (1 − r^j)/(1 − r^${N}) with r = ${round(1 - p, 2)}/${words}, so h${sub(i)} ≈ ${h.toFixed(3)}.`,
            hints: ["Write h_j by conditioning on the next round.", "Try h_j = A + Br^j with r = q/p."],
          },
        );
      }
    },
  }),

  // Stationary distributions.
  quick({
    id: "prob.stationary.two-state",
    concept: "prob.stationary",
    slot: "mc-stationary",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 9) / 10;
        const b = rng.int(1, 9) / 10;
        if (a === b) continue;
        const first = rng.int(0, 1) === 0;
        const value = first ? b / (a + b) : a / (a + b);
        if (edgy(value)) continue;
        const right = round(value, 3);
        // The two swapped, the chance of leaving read as the share, or one minus it.
        const wrong = three(
          opt(right, 3),
          [first ? a / (a + b) : b / (a + b), first ? b : a, first ? 1 - a : 1 - b, 0.5].map((w) => opt(w, 3)),
        );
        if (!wrong) continue;
        const P = [
          [round(1 - a, 1), a],
          [b, round(1 - b, 1)],
        ];
        return {
          ...number(
            `A chain has $P = ${tex(P)}$. What is $\\pi_${first ? 1 : 2}$ in its stationary distribution, to 3 decimal places?`,
            right,
            {
              check: probpyr(`${stationaryPy(py(P))}[${first ? 0 : 1}]`, 3),
              explanation: `The flows balance: ${a}π₁ = ${b}π₂. With π₁ + π₂ = 1, π₁ = ${b}/(${a} + ${b}) and π₂ = ${a}/(${a} + ${b}), so π${first ? "₁" : "₂"} ≈ ${value.toFixed(3)}.`,
              hints: ["The flow from 1 to 2 equals the flow back.", "Then use π₁ + π₂ = 1."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.stationary.return",
    concept: "prob.stationary",
    slot: "mc-stationary",
    seconds: 45,
    make(rng) {
      for (;;) {
        const k = rng.int(3, 4);
        const pi = row(rng, k, 1);
        const j = rng.int(0, k - 1);
        const steps = pick(rng, [100, 500, 1000, 2000] as const);
        const share = rng.int(0, 1) === 0;
        // A mean return time is asked only where 1/π ends: π of 0.1, 0.2, 0.4, 0.5 or 0.8.
        if (!share && ![0.1, 0.2, 0.4, 0.5, 0.8].includes(pi[j])) continue;
        const right = share ? round(steps * pi[j], 4) : round(1 / pi[j], 4);
        // The reciprocal for the share, the share for the reciprocal, another state's, or the plain average.
        const other = pi[(j + 1) % k];
        const wrong = three(
          opt(right),
          (share
            ? [steps / k, steps * other, steps * (1 - pi[j]), 1 / pi[j]]
            : [pi[j], 1 / other, k, 1 / (1 - pi[j])]
          ).map((w) => opt(w)),
        );
        if (!wrong) continue;
        return {
          ...number(
            share
              ? `An irreducible chain has stationary distribution $(${pi.join(", ")})$. In the long run, about how many of every ${steps} steps does it spend in state ${j + 1}?`
              : `An irreducible chain has stationary distribution $(${pi.join(", ")})$. Started in state ${j + 1}, how many steps does it take on average to return to state ${j + 1}?`,
            right,
            {
              check: share ? probpy(`${steps} * F("${pi[j]}")`) : probpy(`1 / F("${pi[j]}")`),
              explanation: share
                ? `The long-run share of steps in state ${j + 1} is π${sub(j + 1)} = ${pi[j]}, so about ${pi[j]} × ${steps} = ${right}.`
                : `The mean return time to a state is 1/π: 1/${pi[j]} = ${right}.`,
              hints: share
                ? ["The share of time in a state tends to its stationary chance.", "Multiply by the number of steps."]
                : ["Mean return times and stationary chances are reciprocals.", "Find π for this state."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.stationary.three",
    concept: "prob.stationary",
    slot: "mc-stationary",
    seconds: 180,
    make(rng) {
      for (;;) {
        const P = matrix(rng, 3, 1);
        const pi = stationaryOf(P);
        const j = rng.int(0, 2);
        if (edgy(pi[j])) continue;
        return number(
          `A chain has $P = ${tex(P)}$. What is $\\pi_${j + 1}$ in its stationary distribution, to 3 decimal places?`,
          round(pi[j], 3),
          {
            check: probpyr(`${stationaryPy(py(P))}[${j}]`, 3),
            explanation: `Solve πP = π with π₁ + π₂ + π₃ = 1: two of the three equations of πP = π and the sum to 1 fix π. Every entry of P is positive, so the chain is irreducible and aperiodic and π is unique: π ≈ (${pi.map((q) => q.toFixed(3)).join(", ")}).`,
            hints: [
              "Write πP = π column by column.",
              "Replace one of the three equations by π₁ + π₂ + π₃ = 1, and solve.",
            ],
          },
        );
      }
    },
  }),
];

/** The generators for Markov chains and their stationary distributions. */
export const generators = generated(templates);
