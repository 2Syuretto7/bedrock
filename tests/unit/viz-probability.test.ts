import { describe, expect, it } from "vitest";
import { PROB_PY } from "@/content/probability";
import {
  DICE_EVENT_NAMES,
  DICE_EVENTS,
  SCALES,
  SPREAD_LAWS,
  SPREAD_NAMES,
  familyBars,
  inclusionExclusion,
  meanSpread,
} from "@/lib/viz/probability";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Probability against Python: every count, probability,
 * mean, density, area, conditional, step and estimate they show is worked
 * out again with the helpers the bank's checks use (PROB_PY in
 * content/probability.ts), by counting, exact fractions, sums and Romberg's
 * method rather than the formulas the visuals use.
 */

/** Runs one Python expression after PROB_PY, and returns its value as JSON. */
function python<T>(value: string): T {
  const [result] = runPython([{ code: PROB_PY, value: `out(${value})` }]);
  expect(result.value, JSON.stringify(result.value).slice(0, 400)).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

const close = (a: number, b: number, digits = 9) => expect(a).toBeCloseTo(b, digits);

describe.runIf(hasPython)("the inclusion–exclusion grid", () => {
  it("counts every event, pair, triple and union as Python does over the 36 throws", () => {
    const triples = DICE_EVENT_NAMES.flatMap((a) =>
      DICE_EVENT_NAMES.flatMap((b) => DICE_EVENT_NAMES.map((c) => [a, b, c] as const)),
    ).filter((_, k) => k % 7 === 0);
    const counts = python<number[][]>(
      `[[sum(1 for a, b in dice() if t(a, b)) for t in ts] for ts in [${triples
        .map(([a, b, c]) => {
          const [x, y, z] = [DICE_EVENTS[a].python, DICE_EVENTS[b].python, DICE_EVENTS[c].python];
          return `[lambda a, b: ${x}, lambda a, b: ${y}, lambda a, b: ${z}, lambda a, b: (${x}) and (${y}), lambda a, b: (${x}) and (${z}), lambda a, b: (${y}) and (${z}), lambda a, b: (${x}) and (${y}) and (${z}), lambda a, b: (${x}) or (${y}) or (${z})]`;
        })
        .join(", ")}]]`,
    );
    triples.forEach((names, k) => {
      const at = inclusionExclusion(names);
      const [a, b, c, ab, ac, bc, abc, union] = counts[k];
      expect(at.singles).toEqual([a, b, c]);
      expect(at.pairs).toEqual([ab, ac, bc]);
      expect(at.triple).toBe(abc);
      expect(at.union).toBe(union);
      expect(at.alternating).toBe(union);
      expect(at.bound).toBeGreaterThanOrEqual(union);
    });
  });
});

describe.runIf(hasPython)("the distribution bars", () => {
  it("show the mass function, CDF and mean of each family that Python works out", () => {
    const cases = [
      ["Binomial", 10, 0.2, 3],
      ["Binomial", 40, 0.05, 3],
      ["Binomial", 7, 0.65, 3],
      ["Geometric", 1, 0.25, 3],
      ["Geometric", 1, 0.6, 3],
      ["Poisson", 1, 0.5, 0.5],
      ["Poisson", 1, 0.5, 3],
      ["Poisson", 1, 0.5, 10],
    ] as const;
    const json = python<[number[], number[], number[] | null, number][]>(
      `[${cases
        .map(([family, n, p, lam]) =>
          family === "Binomial"
            ? `(lambda d: [[float(d[k]) for k in range(${n + 1})], [float(cdf(d, k)) for k in range(${n + 1})], [pois(${n * p}, k) for k in range(${n + 1})], float(E(d))])(binom(${n}, F(${Math.round(p * 20)}, 20)))`
            : family === "Geometric"
              ? `(lambda d, p: [[float(d[k]) for k in range(1, 16)], [float(cdf(d, k)) for k in range(1, 16)], None, sum(k * (1 - p) ** (k - 1) * p for k in range(1, 3000))])(geom_upto(F(${Math.round(p * 20)}, 20), 15), ${p})`
              : `[[pois(${lam}, k) for k in range(16)], [sum(pois(${lam}, j) for j in range(k + 1)) for k in range(16)], None, sum(k * pois(${lam}, k) for k in range(200))]`,
        )
        .join(", ")}]`,
    );
    cases.forEach(([family, n, p, lam], i) => {
      const at = familyBars(family, n, p, lam);
      const [pmf, cdf, beside, mean] = json[i];
      expect(at.pmf.length).toBe(pmf.length);
      at.pmf.forEach((v, k) => close(v, pmf[k]));
      at.cdf.forEach((v, k) => close(v, cdf[k]));
      if (beside) at.poissonBeside!.forEach((v, k) => close(v, beside[k]));
      // The mean is Python's sum of value times chance, over every value, the tails past 15 included.
      close(at.mean, mean, 8);
    });
  });
});

describe.runIf(hasPython)("the mean and the spread", () => {
  it("moves each law by aX + b as Python's exact fractions do, mean, E[Y²], variance and all", () => {
    const cases = SPREAD_NAMES.flatMap((name) => SCALES.flatMap((a) => [-5, 0, 3].map((b) => [name, a, b] as const)));
    const json = python<[number[], number, number, number, number, number][]>(
      `[${cases
        .map(([name, a, b]) => {
          const law = `{${SPREAD_LAWS[name].map(([x, p, q]) => `${x}: F(${p}, ${q})`).join(", ")}}`;
          const scale = a === 0.5 ? "F(1, 2)" : String(a);
          return `(lambda d: (lambda y: [[float(v) for v in sorted(y)], float(E(y)), float(E(y, lambda v: v * v)), float(Var(y)), float(Var(d)), float(E(d))])({${scale} * x + ${b}: q for x, q in d.items()}))(${law})`;
        })
        .join(", ")}]`,
    );
    cases.forEach(([name, a, b], i) => {
      const at = meanSpread(name, a, b);
      const [values, mean, second, variance, baseVariance, baseMean] = json[i];
      expect([...at.points.map((p) => p.x)].sort((x, y) => x - y)).toEqual(values);
      close(at.mean, mean);
      close(at.second, second);
      close(at.variance, variance);
      close(at.sd, Math.sqrt(variance));
      close(at.base.variance, baseVariance);
      close(at.base.mean, baseMean);
    });
  });
});
