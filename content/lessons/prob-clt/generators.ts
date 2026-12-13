import "server-only";
import { number, quick, short } from "@/content/make";
import { normalCdf, pick, probpy, probpyr, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 4) => String(round(x, places));

/** A number for an explanation, with a real minus sign. */
const txt = (x: number, places = 4) => String(round(x, places)).replace("-", "−");

/** True when x sits so near a rounding boundary at 3 places that two careful computations might round it apart. */
const edgy = (x: number) => Math.abs(((x * 1000) % 1) - 0.5) < 1e-4;

const templates: Generator[] = [
  // The central limit theorem.
  quick({
    id: "prob.clt.standardise",
    concept: "prob.clt",
    slot: "cl-clt",
    seconds: 50,
    make(rng) {
      for (;;) {
        const root = pick(rng, [2, 3, 4, 5, 6, 8, 10] as const);
        const n = root * root;
        const mu = rng.int(-3, 12);
        const sigma = rng.int(1, 6);
        const z = pick(rng, [-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3] as const);
        const s = n * mu + z * sigma * root;
        if (!Number.isInteger(s * 10)) continue;
        // The standard deviation taken as σ, as σn, or the mean of one draw subtracted.
        const wrong = three(opt(z), [
          opt((s - n * mu) / sigma),
          opt((s - n * mu) / (sigma * n)),
          opt((s - mu) / (sigma * root)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `$S$ is the sum of ${n} independent draws, each with mean ${mu} and standard deviation ${sigma}. What is the standardised value of $S = ${round(s, 1)}$?`,
            z,
            {
              check: probpy(`(F("${s}") - ${n} * ${mu}) / (${sigma} * math.sqrt(${n}))`),
              explanation: `S has mean ${n} × ${mu < 0 ? `(${txt(mu)})` : mu} = ${txt(n * mu)} and standard deviation ${sigma} × √${n} = ${sigma * root}, so (${txt(s, 1)} − ${n * mu < 0 ? `(${txt(n * mu)})` : n * mu})/${sigma * root} = ${txt(z)}.`,
              hints: ["The sum has mean nμ and standard deviation σ√n.", "Subtract the mean and divide."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.clt.mean",
    concept: "prob.clt",
    slot: "cl-clt",
    seconds: 55,
    make(rng) {
      for (;;) {
        const root = pick(rng, [3, 4, 5, 6, 8, 10, 12, 20] as const);
        const n = root * root;
        const mu = rng.int(0, 50);
        const sigma = pick(rng, [2, 3, 4, 5, 6, 10, 12, 15, 20] as const);
        const se = sigma / root;
        const z = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const);
        const c = mu + z * se;
        if (!Number.isInteger(c * 100) || c < 0) continue;
        const above = rng.int(0, 1) === 1;
        const right = round(above ? 1 - normalCdf(z) : normalCdf(z), 3);
        if (edgy(above ? 1 - normalCdf(z) : normalCdf(z))) continue;
        const tail = (w: number) => (above ? 1 - normalCdf(w) : normalCdf(w));
        // σ left undivided, the other tail, or σ/n for σ/√n.
        const wrong = three(
          opt(right, 3),
          [tail((c - mu) / sigma), 1 - tail(z), tail((c - mu) / (sigma / n)), tail(2 * z)]
            .filter((m) => m > 0.0005 && m < 0.9995)
            .map((m) => opt(m, 3)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `Draws have mean ${mu} and standard deviation ${sigma}. By the central limit theorem, roughly what is the chance that the mean of ${n} of them is ${above ? "at least" : "at most"} ${round(c, 2)}, to 3 decimal places?`,
            right,
            {
              check: probpyr(`${above ? "1 - " : ""}Phi((${round(c, 2)} - ${mu}) / (${sigma} / math.sqrt(${n})))`, 3),
              explanation: `The mean has standard deviation ${sigma}/√${n} = ${txt(se)}, so ${round(c, 2)} is ${txt(Math.abs(z))} standard deviations ${z > 0 ? "above" : "below"} ${mu}, and the chance is ${above ? `1 − Φ(${txt(z)})` : `Φ(${txt(z)})`} ≈ ${opt(right, 3)}.`,
              hints: ["The mean of n draws has standard deviation σ/√n.", "Standardise and use Φ."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.clt.sum",
    concept: "prob.clt",
    slot: "cl-clt",
    seconds: 150,
    make(rng) {
      for (;;) {
        const kind = rng.int(0, 1);
        const n = pick(rng, [12, 27, 48, 75, 100, 108, 192, 300] as const);
        let words: string;
        let mean: number;
        let sd: number;
        let py: string;
        let one: string;
        if (kind === 0) {
          // Uniform on [0, a]: mean a/2, variance a²/12.
          const a = pick(rng, [1, 2, 3, 6] as const);
          words = `independent uniforms on $[0, ${a}]$`;
          mean = (n * a) / 2;
          sd = Math.sqrt((n * a * a) / 12);
          py = `(lambda f, lo, hi: [${n} * mean_of(f, lo, hi), ${n} * (mean_of(lambda x: x * f(x), lo, hi) - mean_of(f, lo, hi) ** 2)])(lambda x: F(1, ${a}), 0, ${a})`;
          one = `A uniform on [0, ${a}] has mean ${a / 2} and variance ${a}²/12`;
        } else {
          const m = pick(rng, [1, 2, 3, 5] as const);
          words = `independent exponential waits, each with mean ${m}`;
          mean = n * m;
          sd = m * Math.sqrt(n);
          py = `(lambda f, lo, hi: [${n} * mean_of(f, lo, hi), ${n} * (mean_of(lambda x: x * f(x), lo, hi) - mean_of(f, lo, hi) ** 2)])(lambda x: math.exp(-x / ${m}) / ${m}, 0, ${80 * m})`;
          one = `An exponential with mean ${m} has standard deviation ${m}`;
        }
        const z = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const);
        const c = round(mean + z * sd, 1);
        if (c <= 0) continue;
        const above = rng.int(0, 1) === 1;
        const exact = (c - mean) / sd;
        const value = above ? 1 - normalCdf(exact) : normalCdf(exact);
        if (edgy(value)) continue;
        return number(
          `$S$ is the sum of ${n} ${words}. By the central limit theorem, roughly what is $P(S ${above ? "\\ge" : "\\le"} ${c})$, to 3 decimal places?`,
          round(value, 3),
          {
            check: probpyr(`(lambda ms: ${above ? "1 - " : ""}Phi((${c} - ms[0]) / math.sqrt(ms[1])))(${py})`, 3),
            explanation: `${one}, so S has mean ${txt(mean)} and standard deviation ${txt(sd, 3)}. Then ${c} standardises to ${txt(exact, 3)}, and the chance is about ${above ? `1 − Φ(${txt(exact, 3)})` : `Φ(${txt(exact, 3)})`} ≈ ${opt(value, 3)}.`,
            hints: ["Find the mean and variance of one draw, and multiply by n.", "Standardise and use Φ."],
          },
        );
      }
    },
  }),

  // Normal approximations.
  quick({
    id: "prob.normal-approximation.binomial",
    concept: "prob.normal-approximation",
    slot: "cl-approx",
    seconds: 60,
    make(rng) {
      for (;;) {
        const [n, p, sd] = pick(rng, [
          [100, 0.5, 5],
          [400, 0.5, 10],
          [36, 0.5, 3],
          [64, 0.5, 4],
          [100, 0.2, 4],
          [400, 0.2, 8],
          [225, 0.2, 6],
          [625, 0.2, 10],
          [900, 0.1, 9],
          [400, 0.1, 6],
        ] as const);
        const mean = n * p;
        const k = mean + rng.int(-2 * sd, 2 * sd);
        if (k === mean) continue;
        const atLeast = rng.int(0, 1) === 1;
        const cut = atLeast ? k - 0.5 : k + 0.5;
        const f = (x: number) => (atLeast ? 1 - normalCdf((x - mean) / sd) : normalCdf((x - mean) / sd));
        const right = f(cut);
        if (edgy(right)) continue;
        // No correction, the correction the wrong way, or the variance taken as the spread.
        const wrong = three(opt(right, 3), [
          opt(f(k), 3),
          opt(f(atLeast ? k + 0.5 : k - 0.5), 3),
          opt(atLeast ? 1 - normalCdf((cut - mean) / (sd * sd)) : normalCdf((cut - mean) / (sd * sd)), 3),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `$X \\sim \\text{Binomial}(${n}, ${p})$. With a continuity correction, what does the normal approximation give for $P(X ${atLeast ? "\\ge" : "\\le"} ${k})$, to 3 decimal places?`,
            round(right, 3),
            {
              check: probpyr(
                `(lambda d: ${atLeast ? "1 - " : ""}Phi((${cut} - E(d)) / math.sqrt(Var(d))))(binom(${n}, F(${Math.round(p * 10)}, 10)))`,
                3,
              ),
              explanation: `X has mean ${mean} and standard deviation √(${n} × ${p} × ${round(1 - p, 1)}) = ${sd}. ${atLeast ? `At least ${k} starts at ${cut}` : `At most ${k} ends at ${cut}`}, so the chance is about ${atLeast ? "1 − " : ""}Φ((${cut} − ${mean})/${sd}) = ${atLeast ? "1 − " : ""}Φ(${txt((cut - mean) / sd)}) ≈ ${opt(right, 3)}.`,
              hints: [
                "The variance is np(1 − p); take its root.",
                atLeast ? "At least k starts at k − 0.5." : "At most k ends at k + 0.5.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.normal-approximation.correction",
    concept: "prob.normal-approximation",
    slot: "cl-approx",
    seconds: 40,
    make(rng) {
      for (;;) {
        const k = rng.int(5, 200);
        const kind = rng.int(0, 3);
        const [sign, right, words] = (
          [
            ["\\le", k + 0.5, `S ≤ ${k} includes the bar at ${k}, which reaches up to ${k + 0.5}.`],
            ["<", k - 0.5, `S < ${k} is S ≤ ${k - 1}, whose last bar reaches up to ${k - 0.5}.`],
            ["\\ge", k - 0.5, `S ≥ ${k} includes the bar at ${k}, which starts at ${k - 0.5}.`],
            [">", k + 0.5, `S > ${k} is S ≥ ${k + 1}, whose first bar starts at ${k + 0.5}.`],
          ] as const
        )[kind];
        // The cut left at k, shifted the wrong way, or moved a whole unit.
        const shifts = [
          [k, k - 0.5, k + 1],
          [k + 0.5, k, k - 1],
          [k + 0.5, k, k - 1],
          [k - 0.5, k, k + 1],
        ][kind];
        const wrong = three(
          opt(right),
          shifts.map((m) => opt(m)),
        );
        if (!wrong) continue;
        const upper = kind <= 1;
        return {
          ...number(
            `$S$ is a whole-number count with mean $m$ and standard deviation $s$. With a continuity correction, $P(S ${sign} ${k})$ is approximated by ${upper ? "" : "$1 - $"}$\\Phi((c - m)/s)$. What is $c$?`,
            right,
            {
              check: probpy(
                kind === 0
                  ? `max(v for v in range(400) if v <= ${k}) + F(1, 2)`
                  : kind === 1
                    ? `max(v for v in range(400) if v < ${k}) + F(1, 2)`
                    : kind === 2
                      ? `min(v for v in range(400) if v >= ${k}) - F(1, 2)`
                      : `min(v for v in range(400) if v > ${k}) - F(1, 2)`,
              ),
              explanation: words,
              hints: [
                "Rewrite a strict inequality for whole numbers.",
                "Each whole value owns the interval half either side of it.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.normal-approximation.poisson",
    concept: "prob.normal-approximation",
    slot: "cl-approx",
    seconds: 150,
    make(rng) {
      for (;;) {
        const root = pick(rng, [5, 6, 7, 8, 9, 10, 12, 15, 20] as const);
        const lam = root * root;
        const a = lam + rng.int(-2 * root, 0);
        const b = lam + rng.int(1, 2 * root);
        const value = normalCdf((b + 0.5 - lam) / root) - normalCdf((a - 0.5 - lam) / root);
        if (edgy(value) || a < 0) continue;
        return number(
          `$X \\sim \\text{Poisson}(${lam})$. With a continuity correction, what does the normal approximation give for $P(${a} \\le X \\le ${b})$, to 3 decimal places?`,
          round(value, 3),
          {
            check: probpyr(
              `(lambda m, v: Phi((${b} + 0.5 - m) / math.sqrt(v)) - Phi((${a} - 0.5 - m) / math.sqrt(v)))(sum(k * pois(${lam}, k) for k in range(${lam * 4})), sum(k * k * pois(${lam}, k) for k in range(${lam * 4})) - sum(k * pois(${lam}, k) for k in range(${lam * 4})) ** 2)`,
              3,
            ),
            explanation: `A Poisson's mean and variance are both ${lam}, so its standard deviation is ${root}. The range runs from ${a - 0.5} to ${b + 0.5}, so the chance is about Φ(${txt((b + 0.5 - lam) / root)}) − Φ(${txt((a - 0.5 - lam) / root)}) ≈ ${opt(value, 3)}.`,
            hints: ["A Poisson's variance equals its mean.", "Widen the range by a half at each end."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
