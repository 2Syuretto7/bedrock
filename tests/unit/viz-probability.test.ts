import { describe, expect, it } from "vitest";
import { PROB_PY } from "@/content/probability";
import {
  CHAINS,
  CHAIN_NAMES,
  CLT_LAWS,
  CLT_LAW_NAMES,
  DART_TARGETS,
  DART_TARGET_NAMES,
  DENSITY_LAWS,
  DENSITY_NAMES,
  DICE_EVENT_NAMES,
  DICE_PAIRS,
  DICE_EVENTS,
  JOINT_NAMES,
  JOINT_TABLES,
  MEAN_LAWS,
  MEAN_LAW_NAMES,
  type MeanLaw,
  SCALES,
  SPREAD_LAWS,
  SPREAD_NAMES,
  SUM_LAWS,
  SUM_LAW_NAMES,
  chainSteps,
  familyBars,
  gaussianView,
  inclusionExclusion,
  cltRange,
  cltSum,
  convolution,
  darts,
  densityArea,
  jointView,
  lawOfLargeNumbers,
  meanSpread,
  mixtureSplit,
  normalCdf,
  normalQuantile,
  runningMeans,
  sumRange,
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

describe.runIf(hasPython)("the density and its area", () => {
  it("gives every area and CDF as Python's Romberg integral of the density does", () => {
    const cases = DENSITY_NAMES.flatMap((name) => {
      const { lo, hi } = DENSITY_LAWS[name];
      return [0.1, 0.3, 0.55, 0.8].flatMap((u) =>
        [0.2, 0.6, 0.95].map((v) => [name, lo + u * (hi - lo), lo + v * (hi - lo)] as const),
      );
    });
    // The CDF at x integrates the density over its support up to x; the area between a and b over the part of [a, b] inside the support.
    const json = python<[number, number, number][]>(
      `[${cases
        .map(([name, a, b]) => {
          const { f, from, to } = DENSITY_LAWS[name].python;
          const upto = (x: number) => (x <= from ? "0" : `mass(${f}, ${from}, ${Math.min(x, to)})`);
          const [l, r] = [Math.max(Math.min(a, b), from), Math.min(Math.max(a, b), to)];
          return `[${upto(a)}, ${upto(b)}, ${l < r ? `mass(${f}, ${l}, ${r})` : "0"}]`;
        })
        .join(", ")}]`,
    );
    cases.forEach(([name, a, b], i) => {
      const at = densityArea(name, a, b);
      const [Fa, Fb, area] = json[i];
      close(DENSITY_LAWS[name].F(a), Fa);
      close(DENSITY_LAWS[name].F(b), Fb);
      close(at.area, area);
    });
  });

  it("has the mean and variance Python integrates, and Φ and its inverse agree with math.erf", () => {
    const moments = python<[number, number][]>(
      `[${DENSITY_NAMES.map((name) => {
        const { f, from, to } = DENSITY_LAWS[name].python;
        return `(lambda m: [m, mass(lambda x: x * x * (${f})(x), ${from}, ${to}) - m * m])(mass(lambda x: x * (${f})(x), ${from}, ${to}))`;
      }).join(", ")}]`,
    );
    DENSITY_NAMES.forEach((name, i) => {
      close(DENSITY_LAWS[name].mean, moments[i][0]);
      close(DENSITY_LAWS[name].variance, moments[i][1]);
    });
    const zs = [-6, -3.5, -2, -1, -0.3, 0, 0.7, 1.96, 2.9, 3.1, 5];
    const phis = python<number[]>(`[Phi(z) for z in [${zs.join(", ")}]]`);
    zs.forEach((z, i) => close(normalCdf(z), phis[i], 12));
    for (const q of [0.025, 0.1, 0.5, 0.9, 0.975, 0.999]) close(normalCdf(normalQuantile(q)), q, 12);
  });
});

describe.runIf(hasPython)("the joint table", () => {
  it("finds the marginals, covariance, independence and every conditional law as Python's Fractions do", () => {
    const json = python<[string[], string[], string, boolean, (string[] | null)[]][]>(
      `[${JOINT_NAMES.map((name) => {
        const { xs, ys, counts } = JOINT_TABLES[name];
        const cells = ys.flatMap((y, j) => xs.map((x, i) => `(${x}, ${y}): ${counts[j][i]}`)).join(", ");
        return `(lambda w: (lambda t: (lambda p: (lambda px, py: [[str(px[x]) for x in [${xs}]], [str(py[y]) for y in [${ys}]], str(sum(x * y * q for (x, y), q in p.items()) - sum(x * q for x, q in px.items()) * sum(y * q for y, q in py.items())), all(p[(x, y)] == px[x] * py[y] for x in px for y in py), [[str(F(w[(x, y)], sum(w[(u, y)] for u in [${xs}]))) for x in [${xs}]] for y in [${ys}]]])({x: sum(q for (u, v), q in p.items() if u == x) for x in [${xs}]}, {y: sum(q for (u, v), q in p.items() if v == y) for y in [${ys}]}))({k: F(c, t) for k, c in w.items()}))(sum(w.values())))({${cells}})`;
      }).join(", ")}]`,
    );
    JOINT_NAMES.forEach((name, n) => {
      const [px, py, cov, independent, conditionals] = json[n];
      const frac = (s: string) => (s.includes("/") ? Number(s.split("/")[0]) / Number(s.split("/")[1]) : Number(s));
      const at = jointView(name, null);
      expect(at.pxText).toEqual(px);
      expect(at.pyText).toEqual(py);
      close(at.cov, frac(cov));
      expect(at.independent).toBe(independent);
      JOINT_TABLES[name].ys.forEach((y, j) => {
        const given = jointView(name, y);
        expect(given.conditionalText).toEqual(conditionals[j]);
        close(
          given.conditionalMean!,
          JOINT_TABLES[name].xs.reduce((s, x, i) => s + x * frac(conditionals[j]![i]), 0),
        );
      });
    });
  });
});

describe.runIf(hasPython)("the mixture's variance split", () => {
  it("splits the mixture's variance into within and between as Python's Fractions do, and both add to its variance", () => {
    const ps = Array.from({ length: 21 }, (_, t) => t);
    const json = python<[string, string[], string, string, string, string][][]>(
      `[[(lambda A, B, p: (lambda M: [str(E(M)), [str(M.get(x, 0)) for x in range(1, max(len(A), len(B)) + 1)], str(p * Var(A) + (1 - p) * Var(B)), str(p * (E(A) - E(M)) ** 2 + (1 - p) * (E(B) - E(M)) ** 2), str(Var(M)), str(E(law(lambda c: E(A) if c else E(B), [1] * t + [0] * (20 - t))))])({x: p * A.get(x, 0) + (1 - p) * B.get(x, 0) for x in set(A) | set(B)}))(law(lambda v: v, list(range(1, a + 1))), law(lambda v: v, list(range(1, b + 1))), F(t, 20)) for t in range(21)] for a, b in [${DICE_PAIRS.map((pair) => `(${pair.split(" and ").join(", ")})`).join(", ")}]]`,
    );
    const frac = (s: string) => (s.includes("/") ? Number(s.split("/")[0]) / Number(s.split("/")[1]) : Number(s));
    DICE_PAIRS.forEach((pair, n) => {
      ps.forEach((t) => {
        const [mean, pmf, within, between, total, tower] = json[n][t];
        const at = mixtureSplit(pair, t / 20);
        close(at.mean, frac(mean));
        close(at.mean, frac(tower));
        expect(at.pmf).toHaveLength(pmf.length);
        at.pmf.forEach((q, i) => close(q, frac(pmf[i])));
        close(at.within, frac(within));
        close(at.between, frac(between));
        close(at.total, frac(total));
        close(at.direct, frac(total));
      });
    });
  });
});

describe.runIf(hasPython)("the convolution bars", () => {
  it("give the law of every sum, its terms, means and variances as Python's convolution of Fractions does", () => {
    const pairs = SUM_LAW_NAMES.flatMap((a) => SUM_LAW_NAMES.map((b) => [a, b] as const));
    const lawPy = (name: string) => {
      const { from, weights } = SUM_LAWS[name];
      const total = weights.reduce((s, w) => s + w, 0);
      return `{${weights.map((w, i) => `${from + i}: F(${w}, ${total})`).join(", ")}}`;
    };
    const json = python<[[number, string][], string[], string[]][]>(
      `[${pairs.map(([a, b]) => `(lambda A, B: (lambda S: [[[v, str(S[v])] for v in sorted(S)], [str(E(A)), str(E(B)), str(E(S))], [str(Var(A)), str(Var(B)), str(Var(S))]])(conv(A, B)))(${lawPy(a)}, ${lawPy(b)})`).join(", ")}]`,
    );
    const frac = (s: string) => (s.includes("/") ? Number(s.split("/")[0]) / Number(s.split("/")[1]) : Number(s));
    pairs.forEach(([a, b], n) => {
      const [law, means, variances] = json[n];
      const [lo, hi] = sumRange(a, b);
      expect([lo, hi]).toEqual([law[0][0], law[law.length - 1][0]]);
      for (let s = lo; s <= hi; s++) {
        const at = convolution(a, b, s);
        expect(at.values).toEqual(law.map(([v]) => v));
        expect(at.pmfText).toEqual(law.map(([, q]) => q));
        expect(at.chance).toBe(law[s - lo][1]);
        // The terms add up to the chance, and each is the product of its two factors.
        const sum = at.terms.reduce((t, term) => t + frac(term.product), 0);
        close(sum, frac(at.chance));
        at.terms.forEach((term) => close(frac(term.px) * frac(term.py), frac(term.product)));
        at.means.forEach((m, i) => close(m, frac(means[i])));
        at.variances.forEach((v, i) => close(v, frac(variances[i])));
      }
    });
  });
});

describe.runIf(hasPython)("the running mean", () => {
  it("draws the same numbers as the Park–Miller generator in Python, and counts the far runs as Python does", () => {
    const n = 300;
    const eps = 0.1;
    // Each law's mean and variance, worked out exactly: by counting, or by integrating for the uniform.
    const exact: Record<MeanLaw, string> = {
      "Fair die": "(lambda d: [E(d), Var(d)])(law(lambda x: x, list(range(1, 7))))",
      "Fair coin": "(lambda d: [E(d), Var(d)])({0: F(1, 2), 1: F(1, 2)})",
      "Uniform on [0, 1]": "[pint([0, 1], 0, 1), pint([0, 0, 1], 0, 1) - pint([0, 1], 0, 1) ** 2]",
      "A rare win": "(lambda d: [E(d), Var(d)])({0: F(9, 10), 1: F(1, 10)})",
    };
    const code = MEAN_LAW_NAMES.map(
      (name) =>
        `(lambda draw: (lambda run: [[sum(run(1)[:k]) / k for k in range(1, ${n} + 1)], sum(1 for r in range(1, 201) if abs(sum(run(r)) / ${n} - ${MEAN_LAWS[name].mean}) >= ${eps}), [str(F(v)) for v in ${exact[name]}]])(lambda r: [draw(s / 2147483647) for s in states(r)]))(lambda u: ${MEAN_LAWS[name].python})`,
    );
    const json = python<[number[], number, string[]][]>(
      `(lambda states: [${code.join(", ")}])(lambda r: (lambda acc: [acc.append(acc[-1] * 48271 % 2147483647) for _ in range(${n})] and acc[1:])([(r * 7919 + 12345) % 2147483646 + 1]))`,
    );
    const frac = (s: string) => (s.includes("/") ? Number(s.split("/")[0]) / Number(s.split("/")[1]) : Number(s));
    MEAN_LAW_NAMES.forEach((name, i) => {
      const [means, far, [mean, variance]] = json[i];
      runningMeans(name, 1, n).forEach((m, k) => close(m, means[k], 12));
      expect(lawOfLargeNumbers(name, n, eps).far, name).toBe(far);
      close(MEAN_LAWS[name].mean, frac(mean));
      close(MEAN_LAWS[name].variance, frac(variance));
    });
  });
});

describe.runIf(hasPython)("the sums tending to the normal", () => {
  it("convolve each law as Python's Fractions do, and set the same normal beside it", () => {
    const ns = [1, 2, 5, 12, 30];
    const lawPy = (name: string) => {
      const { from, weights } = CLT_LAWS[name];
      const total = weights.reduce((s, w) => s + w, 0);
      return `{${weights.map((w, i) => `${from + i}: F(${w}, ${total})`).join(", ")}}`;
    };
    const cases = CLT_LAW_NAMES.flatMap((name) => ns.map((n) => [name, n] as const));
    const json = python<[number[], number, number, number[], number[], number][]>(
      `[${cases
        .map(
          ([name, n]) =>
            `(lambda A: (lambda S: (lambda m, s: [[float(S[v]) for v in sorted(S)], float(m), s, [float(sum(q for v, q in S.items() if v <= c)) for c in sorted(S)], [Phi((c + 0.5 - float(m)) / s) for c in sorted(S)], max(abs(float(sum(q for v, q in S.items() if v <= c)) - Phi((c + 0.5 - float(m)) / s)) for c in sorted(S))])(E(S), math.sqrt(Var(S))))(__import__("functools").reduce(lambda a, _: conv(a, A), range(${n} - 1), A)))(${lawPy(name)})`,
        )
        .join(", ")}]`,
    );
    cases.forEach(([name, n], i) => {
      const [pmf, mean, sd, cdf, normal, gap] = json[i];
      const [lo, hi] = cltRange(name, n);
      expect(hi - lo + 1).toBe(pmf.length);
      for (const c of [lo, Math.round((lo + hi) / 2), hi]) {
        const at = cltSum(name, n, c);
        at.pmf.forEach((p, k) => close(p, pmf[k], 12));
        close(at.mean, mean, 9);
        close(at.sd, sd, 9);
        close(at.exact, cdf[c - lo], 9);
        close(at.corrected, normal[c - lo], 9);
        close(at.gap, gap, 9);
        at.density.forEach((d, k) =>
          close(d, Math.exp(-(((lo + k - mean) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI)), 12),
        );
      }
    });
  });
});

describe.runIf(hasPython)("the Gaussian ellipse", () => {
  it("has the axes, ellipses and conditional laws that Python integrates from the joint density", () => {
    const cases = [
      [1, 1, 0.6, 1.5],
      [2, 1, -0.5, 0.8],
      [1, 2, 0, -1],
      [1.5, 0.5, 0.9, 0.4],
      [1, 1, -0.95, -1.2],
    ] as const;
    const json = python<[number, number, number, number, number][]>(
      `[${cases
        .map(
          ([sx, sy, rho, y]) =>
            `(lambda f: (lambda Z: [mean_of(lambda x: f(x, ${y}), -12 * ${sx}, 12 * ${sx}) / Z, math.sqrt(mean_of(lambda x: x * f(x, ${y}), -12 * ${sx}, 12 * ${sx}) / Z - (mean_of(lambda x: f(x, ${y}), -12 * ${sx}, 12 * ${sx}) / Z) ** 2), float(det([[F("${sx}") ** 2, F("${rho}") * F("${sx}") * F("${sy}")], [F("${rho}") * F("${sx}") * F("${sy}"), F("${sy}") ** 2]])), 0, mass(lambda th: math.exp(-math.sin(th) ** 2 / 2) / math.sqrt(2 * math.pi) * (2 * Phi(math.cos(th)) - 1) * math.cos(th), -math.pi / 2, math.pi / 2)])(mass(lambda x: f(x, ${y}), -12 * ${sx}, 12 * ${sx})))(lambda x, y: math.exp(-(x * x / ${sx} ** 2 - 2 * ${rho} * x * y / (${sx} * ${sy}) + y * y / ${sy} ** 2) / (2 * (1 - (${rho}) ** 2))))`,
        )
        .join(", ")}]`,
    );
    cases.forEach(([sx, sy, rho, y], i) => {
      const [mean, sd, determinant, , inside1] = json[i];
      const at = gaussianView(sx, sy, rho, y);
      close(at.conditionalMean, mean, 8);
      close(at.conditionalSd, sd, 8);
      close(at.det, determinant, 9);
      close(at.inside[0], inside1, 9);
      // Each eigenvector is one: Σv = λv, and the two are perpendicular unit vectors.
      const [[a, b], [, c]] = at.sigma;
      for (const [v, l] of [
        [at.major, at.eigen[0]],
        [at.minor, at.eigen[1]],
      ] as const) {
        close(a * v[0] + b * v[1], l * v[0], 9);
        close(b * v[0] + c * v[1], l * v[1], 9);
        close(Math.hypot(v[0], v[1]), 1, 12);
      }
      close(at.eigen[0] * at.eigen[1], determinant, 9);
      // Every point of the k-ellipse has (x, y) Σ⁻¹ (x, y)ᵀ = k².
      for (const k of [1, 2]) {
        for (const [px, py] of at.ellipse(k, 12))
          close((c * px * px - 2 * b * px * py + a * py * py) / at.det, k * k, 9);
      }
    });
  });
});

describe.runIf(hasPython)("the chain steps", () => {
  it("move each chain's law by its transition matrix, and find its stationary distribution, as Python's Fractions do", () => {
    const cases = CHAIN_NAMES.flatMap((name) =>
      CHAINS[name].states.map((_, start) => [name, start, [0, 1, 2, 7, 30][start % 5]] as const),
    );
    const json = python<[number[], number[]][]>(
      `[${cases
        .map(([name, start, n]) => {
          const P = `[${CHAINS[name].P.map((row) => `[${row.map((q) => `F("${q}")`).join(", ")}]`).join(", ")}]`;
          // The law after n steps, one step at a time, and π from the null space of Pᵀ − I, scaled to add to 1.
          return `(lambda P: [(lambda d: [d := [sum(d[i] * P[i][j] for i in range(len(P))) for j in range(len(P))] for _ in range(${n})] and d or d)([F(int(i == ${start})) for i in range(len(P))]), (lambda v: [x / sum(v) for x in v])(null([[P[j][i] - (i == j) for j in range(len(P))] for i in range(len(P))])[0])])(${P})`;
        })
        .join(", ")}]`,
    );
    cases.forEach(([name, start, n], i) => {
      const [law, pi] = json[i];
      const at = chainSteps(name, start, n);
      at.dist.forEach((q, j) => close(q, law[j], 12));
      at.pi.forEach((q, j) => close(q, pi[j], 12));
      close(at.distance, at.dist.reduce((sum, q, j) => sum + Math.abs(q - pi[j]), 0) / 2, 12);
      expect(at.distances).toHaveLength(n + 1);
      // Each row of every chain adds to 1.
      at.P.forEach((row) =>
        close(
          row.reduce((a, b) => a + b, 0),
          1,
          12,
        ),
      );
    });
  });
});

describe.runIf(hasPython)("the Monte Carlo darts", () => {
  it("throw the same darts as the Park–Miller generator in Python, and count the hits and covering intervals as Python does", () => {
    const cases = DART_TARGET_NAMES.flatMap((target) => [10, 250, 1000].map((n) => [target, n] as const));
    const json = python<[number, number[][], number][]>(
      `(lambda throw: [${cases
        .map(
          ([target, n]) =>
            `(lambda inside, scale, truth: (lambda pts: [sum(1 for x, y in pts if inside(x, y)), pts[:5], sum(1 for r in range(1, 101) if (lambda h: abs(scale * h / ${n} - truth) <= 1.96 * scale * math.sqrt(h / ${n} * (1 - h / ${n}) / ${n}))(sum(1 for x, y in throw(r, ${n}) if inside(x, y))))])(throw(3, ${n})))(lambda x, y: ${DART_TARGETS[target].python}, ${DART_TARGETS[target].scale}, ${target === "Quarter circle" ? "math.pi" : "pint([0, 0, 1], 0, 1)"})`,
        )
        .join(
          ", ",
        )}])(lambda r, n: (lambda s: [(s[2 * k] / 2147483647, s[2 * k + 1] / 2147483647) for k in range(n)])((lambda acc: [acc.append(acc[-1] * 48271 % 2147483647) for _ in range(2 * n)] and acc[1:])([(r * 7919 + 12345) % 2147483646 + 1])))`,
    );
    cases.forEach(([target, n], i) => {
      const [hits, first, covered] = json[i];
      const at = darts(target, 3, n);
      expect(at.hits, `${target} ${n}`).toBe(hits);
      first.forEach(([x, y], k) => {
        close(at.points[k].x, x, 15);
        close(at.points[k].y, y, 15);
      });
      expect(at.covered, `${target} ${n}`).toBe(covered);
      close(at.estimate, (DART_TARGETS[target].scale * hits) / n, 12);
      close(at.truth, DART_TARGETS[target].scale * DART_TARGETS[target].area, 12);
    });
  });
});
