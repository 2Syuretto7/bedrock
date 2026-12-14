import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { frac, opt, pick, statpy, statpyq, statpyr, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A list in words: 1, 2 and 3. */
const words = (xs: readonly (string | number)[]) => `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;
/** p/q in words, in lowest terms. */
const ratio = (p: number, q: number) => frac(p, q).replace(/\\frac\{(\d+)\}\{(\d+)\}/, "$1/$2");

/** Questions on Experiments and A/B tests, each made afresh from a seed. */
const templates: Generator[] = [
  // Randomised experiments.
  quick({
    id: "stats.experiments.ate",
    concept: "stats.experiments",
    slot: "ex-ab",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        if (rng.next() < 0.5) {
          const units = Array.from({ length: 4 }, () => {
            const y0 = rng.int(0, 9);
            return [y0, y0 + rng.int(0, 4)] as const;
          });
          const effects = units.map(([y0, y1]) => y1 - y0);
          const total = effects.reduce((a, b) => a + b, 0);
          const ate = total / 4;
          const right = opt(ate);
          const wrong = three(right, [
            opt(total),
            opt(units.reduce((t, [, y1]) => t + y1, 0) / 4),
            opt(units.reduce((t, [y0]) => t + y0, 0) / 4),
            opt(Math.max(...effects)),
          ]);
          if (!wrong) continue;
          return {
            ...number(
              `Four units have potential outcomes $(Y_i(0), Y_i(1))$ of ${words(units.map(([a, b]) => `(${a}, ${b})`))}. What is the average treatment effect?`,
              ate,
              {
                explanation: `The units' effects are ${words(effects)}, and their average is ${total}/4 = ${right}.`,
                hints: ["Each unit's effect is Y(1) − Y(0).", "Average the four effects."],
                check: statpy(`avg([y1 - y0 for y0, y1 in [${units.map(([a, b]) => `(${a}, ${b})`).join(", ")}]])`),
              },
            ),
            wrong,
          };
        }
        const control = rng.int(40, 160) / 10;
        const treated = control + rng.int(1, 40) / 10;
        const n = pick(rng, [50, 100, 200, 500] as const);
        const metric = pick(rng, ["minutes on the site", "pages read", "seconds to finish a task"] as const);
        const diff = Number((treated - control).toFixed(1));
        const right = opt(diff);
        const wrong = three(right, [
          opt(treated + control),
          opt((treated + control) / 2),
          opt(diff / 2),
          opt(diff * 2),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `In a randomised experiment with ${n} users in each group, the treated users average ${opt(treated)} ${metric} and the control users ${opt(control)}. What is the estimated average treatment effect?`,
            diff,
            {
              explanation: `Randomisation makes the difference in means an unbiased estimate of the average effect: ${opt(treated)} − ${opt(control)} = ${right}.`,
              hints: ["The estimate is a difference in means.", "Treated minus control."],
              check: statpy(`F("${opt(treated)}") - F("${opt(control)}")`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.experiments.scale",
    concept: "stats.experiments",
    slot: "ex-ab",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const base = rng.int(2, 40) * 500;
        if (rng.next() < 0.6) {
          const from = rng.int(1, 6);
          const to = rng.int(1, 6);
          if (from === to) continue;
          const value = (base * from * from) / (to * to);
          if (!Number.isInteger(value)) continue;
          const right = String(value);
          const wrong = three(
            right,
            [(base * from) / to, (base * to * to) / (from * from), base, (base * from * from) / to]
              .filter(Number.isInteger)
              .map(String),
          );
          if (!wrong) continue;
          return {
            ...number(
              `An A/B test needs ${base} users in each group to find a lift of ${from} percentage ${from === 1 ? "point" : "points"} with 80 per cent power. How many per group does it need to find a lift of ${to} ${to === 1 ? "point" : "points"}, at the same level and power?`,
              value,
              {
                explanation: `The sample size grows as 1/δ², so it is multiplied by (${from}/${to})²: ${base} × ${ratio(from * from, to * to)} = ${right}.`,
                hints: ["n is proportional to 1/δ².", `Multiply by (${from}/${to})².`],
                check: statpy(`${base} * (F(${from}) / ${to}) ** 2`),
              },
            ),
            wrong,
          };
        }
        const k = pick(rng, [2, 3, 1.5, 0.5] as const);
        const value = base * k * k;
        if (!Number.isInteger(value)) continue;
        const right = String(value);
        const wrong = three(
          right,
          [base * k, base / (k * k), base, base * k * 2, base * (k * k + 1)].filter(Number.isInteger).map(String),
        );
        if (!wrong) continue;
        const change = k === 2 ? "doubles" : k === 3 ? "triples" : k === 0.5 ? "halves" : "grows by half";
        return {
          ...number(
            `An A/B test needs ${base} users in each group for 80 per cent power. If the metric's standard deviation ${change}, how many per group does it need for the same lift, level and power?`,
            value,
            {
              explanation: `The sample size grows as σ², so it is multiplied by ${opt(k)}² = ${opt(k * k)}: ${right}.`,
              hints: ["n is proportional to σ².", `Multiply by the square of ${opt(k)}.`],
              check: statpy(`${base} * F("${opt(k)}") ** 2`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.experiments.z",
    concept: "stats.experiments",
    slot: "ex-ab",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = pick(rng, [500, 1000, 2000, 4000, 5000] as const);
        const a = rng.int(5, 30) / 100;
        const b = a + (pick(rng, [-1, 1] as const) * rng.int(1, 6)) / 100;
        if (b <= 0) continue;
        const buyA = Math.round(a * n);
        const buyB = Math.round(b * n);
        const se = Math.sqrt((a * (1 - a)) / n + (b * (1 - b)) / n);
        const z = (b - a) / se;
        const shown = Number(z.toFixed(2));
        const item = number(
          `An A/B test sends ${n} users to each version. ${buyA} buy on version A and ${buyB} on version B. What is the z statistic for B's rate minus A's, with the unpooled standard error, to two decimal places?`,
          shown,
          {
            explanation: `The rates are ${opt(a)} and ${opt(b)}, so the difference is ${opt(b - a).replace("-", "−")}, with standard error √(${opt(a)} × ${opt(1 - a)}/${n} + ${opt(b)} × ${opt(1 - b)}/${n}) ≈ ${opt(se)}. Then z ≈ ${z.toFixed(2).replace("-", "−")}.`,
            hints: ["Turn the counts into rates first.", "z is the difference over its standard error."],
            check: statpyr(
              `(lambda a, b, n: (b - a) / math.sqrt(a * (1 - a) / n + b * (1 - b) / n))(F(${buyA}, ${n}), F(${buyB}, ${n}), ${n})`,
              2,
            ),
          },
        );
        return { ...item, key: { kind: "number", value: shown, tolerance: 0.005 } };
      }
    },
  }),

  // Confounding.
  quick({
    id: "stats.confounding.overall",
    concept: "stats.confounding",
    slot: "ex-confounding",
    difficulty: -0.5,
    seconds: 50,
    make(rng) {
      for (;;) {
        const mild = rng.int(70, 99);
        const severe = rng.int(20, mild - 10);
        if (rng.next() < 0.5) {
          const nMild = rng.int(1, 9) * 50;
          const nSevere = rng.int(1, 9) * 50;
          const sMild = (mild * nMild) / 100;
          const sSevere = (severe * nSevere) / 100;
          if (!Number.isInteger(sMild) || !Number.isInteger(sSevere) || nMild === nSevere) continue;
          const value = (sMild + sSevere) / (nMild + nSevere);
          const right = opt(value);
          const wrong = three(right, [
            opt((mild + severe) / 200),
            opt(mild / 100),
            opt(severe / 100),
            opt((nSevere * mild + nMild * severe) / (100 * (nMild + nSevere))),
          ]);
          if (!wrong || right.length > 6) continue;
          return {
            ...number(
              `A hospital treats ${nMild} mild cases, of whom ${sMild} survive, and ${nSevere} severe cases, of whom ${sSevere} survive. What is its overall survival rate?`,
              value,
              {
                explanation: `${sMild + sSevere} of its ${nMild + nSevere} patients survive, ${right}: the groups' rates averaged with weights ${nMild} and ${nSevere}, not equally.`,
                hints: ["Add up all the survivors and all the patients.", "The larger group carries more weight."],
                check: statpy(`F(${sMild} + ${sSevere}, ${nMild} + ${nSevere})`),
              },
            ),
            wrong,
          };
        }
        const share = rng.int(1, 9) / 10;
        const value = (share * mild + (1 - share) * severe) / 100;
        const right = opt(value);
        const wrong = three(right, [
          opt((mild + severe) / 200),
          opt(((1 - share) * mild + share * severe) / 100),
          opt(mild / 100),
          opt(severe / 100),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A treatment cures ${mild} per cent of mild cases and ${severe} per cent of severe ones. Standardised to a population that is ${opt(share * 100)} per cent mild, what is its cure rate?`,
            value,
            {
              explanation: `Weight each group's rate by its share of the population: ${opt(share)} × ${opt(mild / 100)} + ${opt(1 - share)} × ${opt(severe / 100)} = ${right}.`,
              hints: ["Weight the rates by the population's shares.", `${opt(share)} goes with the mild cases.`],
              check: statpy(
                `st.fmean([F(${mild}, 100), F(${severe}, 100)], weights=[F("${opt(share)}"), 1 - F("${opt(share)}")])`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.confounding.naive",
    concept: "stats.confounding",
    slot: "ex-confounding",
    seconds: 60,
    make(rng) {
      for (;;) {
        const effect = rng.int(0, 3);
        const trait = rng.int(1, 6);
        const take = rng.int(6, 10);
        const value = effect + (trait * (2 * take - 10)) / 10;
        const right = opt(value);
        const wrong = three(right, [
          opt(effect),
          opt(effect + trait),
          opt(effect + (trait * take) / 10),
          opt((trait * (2 * take - 10)) / 10),
        ]);
        if (!wrong) continue;
        const p = opt(take / 10);
        const q = opt(1 - take / 10);
        const taking =
          take === 10
            ? "Exactly those with it take a treatment"
            : `Those with it take a treatment with chance ${p}, the rest with chance ${q}`;
        return {
          ...number(
            `Half of a population has a trait. ${taking}. The treatment adds ${effect} to an outcome and the trait adds ${trait}. What is the mean outcome of the treated minus that of the untreated?`,
            value,
            {
              explanation: `Of the treated, ${p} have the trait, and of the untreated, ${q}. So the difference is the treatment's ${effect} plus ${trait} × (${p} − ${q}) from the trait: ${right}, though the effect is ${effect}.`,
              hints: [
                "Find the share with the trait among the treated, and among the untreated.",
                `Add ${trait} times the difference in those shares to the treatment's effect.`,
              ],
              check: statpy(
                `(lambda w: (lambda m: m(1) - m(0))(lambda t: sum(p * (${effect} * t + ${trait} * u) for (u, s), p in w.items() if s == t) / sum(p for (u, s), p in w.items() if s == t)))({(u, t): F(1, 2) * (F(${take}, 10) if u else 1 - F(${take}, 10)) ** t * (1 - (F(${take}, 10) if u else 1 - F(${take}, 10))) ** (1 - t) for u in (0, 1) for t in (0, 1)})`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.confounding.reversal",
    concept: "stats.confounding",
    slot: "ex-confounding",
    seconds: 130,
    make(rng) {
      for (;;) {
        const a1 = rng.int(75, 98);
        const a2 = rng.int(30, a1 - 15);
        const b1 = a1 - rng.int(2, 8);
        const b2 = a2 - rng.int(2, 8);
        const t = rng.int(1, 4);
        // B's overall rate in per cent, times 10, and the share at which A's falls to it.
        const bo10 = (10 - t) * b1 + t * b2;
        const top = 10 * a1 - bo10;
        const bottom = 10 * (a1 - a2);
        if (b2 < 5 || top <= 0 || top >= bottom) continue;
        return expression(
          `Treatment A cures ${a1} per cent of mild cases and ${a2} per cent of severe ones; B cures ${b1} and ${b2} per cent. Of B's patients, ${t * 10} per cent are severe. Above what share of severe cases among A's patients is A's overall cure rate lower than B's? Give a fraction.`,
          frac(top, bottom),
          {
            explanation: `B's overall rate is ${opt(1 - t / 10)} × ${b1} + ${opt(t / 10)} × ${b2} = ${opt(bo10 / 10)} per cent. With a share s severe, A's is ${a1} − ${a1 - a2}s, which falls below ${opt(bo10 / 10)} once s > ${ratio(top, bottom)}.`,
            hints: ["Work out B's overall rate.", "Write A's overall rate in terms of its severe share s, and solve."],
            check: statpyq(
              `(lambda f: f(0) / (f(0) - f(1)))(lambda s: (1 - s) * ${a1} + s * ${a2} - (F(${10 - t}, 10) * ${b1} + F(${t}, 10) * ${b2}))`,
            ),
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
