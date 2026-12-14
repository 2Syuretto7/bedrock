import { describe, expect, it } from "vitest";
import { STATS_PY } from "@/content/statistics";
import {
  BETA_PRIOR_NAMES,
  BETA_PRIORS,
  BETA_SIZES,
  betaDensity,
  betaPosterior,
  dataSummary,
  FACE_ESTIMATORS,
  facesEstimate,
  LIKELIHOOD_MODELS,
  LIKELIHOOD_NAMES,
  LIKELIHOOD_SIZES,
  PERMUTATION_NAMES,
  PERMUTATION_SETS,
  permutationTest,
  POWER_LEVELS,
  POWER_SIZES,
  powerAt,
  REGRESSION_NAMES,
  REGRESSION_SETS,
  regressionFit,
  SIMPSON_NAMES,
  SIMPSON_SETS,
  simpson,
  likelihoodAt,
  likelihoodData,
  logLikelihood,
  SUMMARY_NAMES,
  SUMMARY_SETS,
  WALD_LEVELS,
  WALD_RUNS,
  WALD_SIZES,
  WALD_Z,
  waldCoverage,
  waldRuns,
} from "@/lib/viz/statistics";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Statistics against Python: every summary, sampling
 * distribution, likelihood, interval, power, permutation count, fitted line,
 * posterior and table they show is worked out again with Python's
 * statistics module, exact Fractions, itertools and the helpers the bank's
 * checks use (STATS_PY in content/statistics.ts), rather than the formulas
 * the visuals use.
 */

/** Runs one Python expression after STATS_PY, and returns its value as JSON. */
function python<T>(value: string): T {
  const [result] = runPython([{ code: STATS_PY, value: `out(${value})` }]);
  expect(result.value, JSON.stringify(result.value).slice(0, 400)).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

const close = (a: number, b: number, digits = 9) => expect(a).toBeCloseTo(b, digits);

describe.runIf(hasPython)("the data summary", () => {
  it("gives the mean, median, quartiles, spread and outliers Python's statistics module gives", () => {
    const cases = SUMMARY_NAMES.flatMap((name) => {
      const { low, high } = SUMMARY_SETS[name];
      return [low, Math.round((low + high) / 4), high].map((last) => ({ name, last }));
    });
    const got = python<[number, number, number[], number, number[]][]>(
      `[(lambda xs: (lambda qs: [float(st.mean(xs)), float(st.median(xs)), [float(q) for q in qs], st.pstdev([float(x) for x in xs]), sorted(x for x in xs if x < qs[0] - 1.5 * (qs[2] - qs[0]) or x > qs[2] + 1.5 * (qs[2] - qs[0]))])(st.quantiles(xs, n=4, method="inclusive")))(xs) for xs in ${JSON.stringify(
        cases.map(({ name, last }) => [...SUMMARY_SETS[name].values, last]),
      )}]`,
    );
    cases.forEach(({ name, last }, k) => {
      const at = dataSummary(name, last);
      const [mean, median, [q1, , q3], sd, outliers] = got[k];
      close(at.mean, mean);
      close(at.median, median);
      close(at.q1, q1);
      close(at.q3, q3);
      close(at.sd, sd);
      expect(at.outliers, `${name} with ${last}`).toEqual(outliers);
    });
  });
});

describe.runIf(hasPython)("estimating a die's faces", () => {
  it("gives each estimate's exact sampling distribution, mean, bias, standard error and mean squared error", () => {
    const cases = [
      [6, 1],
      [6, 3],
      [6, 5],
      [10, 4],
      [20, 2],
    ].flatMap(([faces, n]) => FACE_ESTIMATORS.map((estimator, e) => ({ estimator, e, faces, n })));
    // Every sample is enumerated, and each estimate worked out from it in Fractions.
    const got = python<[number, number][][]>(
      `[(lambda d: sorted([float(v), float(p)] for v, p in d.items()))(law([lambda *w: F(max(w)), lambda *w: 2 * avg(w) - 1, lambda *w: F(len(w) + 1, len(w)) * max(w)][e], dice(n, faces))) for e, faces, n in ${JSON.stringify(
        cases.map(({ e, faces, n }) => [e, faces, n]),
      )}]`,
    );
    cases.forEach(({ estimator, faces, n }, k) => {
      const at = facesEstimate(estimator, faces, n);
      const shown = at.values.filter(({ p }) => p > 1e-15).sort((a, b) => a.x - b.x);
      expect(shown.length, `${estimator}, ${faces} faces, ${n} throws`).toBe(got[k].length);
      shown.forEach(({ x, p }, i) => {
        close(x, got[k][i][0]);
        close(p, got[k][i][1]);
      });
      const mean = got[k].reduce((t, [x, p]) => t + x * p, 0);
      const variance = got[k].reduce((t, [x, p]) => t + (x - mean) ** 2 * p, 0);
      close(at.mean, mean);
      close(at.bias, mean - faces);
      close(at.se, Math.sqrt(variance));
      close(at.mse, variance + (mean - faces) ** 2);
    });
  });
});

describe.runIf(hasPython)("the likelihood curve", () => {
  it("gives the log-likelihood, its peak and its curvature that Python works out from the data", () => {
    const cases = LIKELIHOOD_NAMES.flatMap((model) => {
      const { low, high } = LIKELIHOOD_MODELS[model];
      return LIKELIHOOD_SIZES.flatMap((size) => [low, (low + high) / 2, high].map((theta) => ({ model, size, theta })));
    });
    // The log of each observation's chance or density, summed; the peak found by ternary search on a fine
    // bracket; the curvature by a central second difference at the peak.
    const logs = {
      "Coin tosses": "lambda t, x: math.log(t if x == 1 else 1 - t)",
      "Waiting times": "lambda t, x: math.log(t * math.exp(-t * x))",
      Counts: "lambda t, x: math.log(t ** x * math.exp(-t) / math.factorial(int(x)))",
    };
    const got = python<[number, number, number][]>(
      `[(lambda f, xs, t, lo, hi: (lambda l: (lambda m: [m, l(t) - l(m), -(l(m + 1e-4) - 2 * l(m) + l(m - 1e-4)) / 1e-8])((lambda g: g(g, lo, hi, 200))(lambda g, a, b, k: (a + b) / 2 if k == 0 else (g(g, (2 * a + b) / 3, b, k - 1) if l((2 * a + b) / 3) < l((a + 2 * b) / 3) else g(g, a, (a + 2 * b) / 3, k - 1)))))(lambda s: sum(f(s, x) for x in xs)))(${"{"}${Object.entries(
        logs,
      )
        .map(([k, v]) => `${JSON.stringify(k)}: ${v}`)
        .join(", ")}${"}"}[m], xs, t, lo, hi) for m, xs, t, lo, hi in ${JSON.stringify(
        cases.map(({ model, size, theta }) => [
          model,
          likelihoodData(model, size),
          theta,
          LIKELIHOOD_MODELS[model].low,
          LIKELIHOOD_MODELS[model].high,
        ]),
      )}]`,
    );
    cases.forEach(({ model, size, theta }, k) => {
      const at = likelihoodAt(model, size, theta);
      const [mle, relative, information] = got[k];
      close(at.mle, mle, 6);
      close(at.relative, relative, 6);
      expect(at.information / information, `${model}, ${size}`).toBeCloseTo(1, 4);
      close(logLikelihood(model, size, at.mle) - logLikelihood(model, size, theta), -relative, 6);
    });
  });
});

describe.runIf(hasPython)("the coverage of Wald intervals", () => {
  it("gives the exact coverage the binomial law gives, and draws the samples the same generator draws", () => {
    const cases = WALD_SIZES.flatMap((n) =>
      WALD_LEVELS.flatMap((level) => [0.02, 0.1, 0.37, 0.5, 0.93].map((p) => ({ n, z: WALD_Z[level], p }))),
    );
    // Coverage summed in Fractions over every count of heads; samples from Park–Miller, as the visual draws them.
    const got = python<[number, number[]][]>(
      `[[float(sum(F(math.comb(n, k)) * F(p) ** k * (1 - F(p)) ** (n - k) for k in range(n + 1) if abs(F(k, n) - F(p)) <= F(z) * F(math.sqrt(F(k, n) * (1 - F(k, n)) / n)))), (lambda s: [sum(1 for _ in range(n) if (s.__setitem__(0, s[0] * 16807 % 2147483647) or s[0] / 2147483647) < p) for _ in range(${WALD_RUNS})])([20240607])] for n, z, p in ${JSON.stringify(
        cases.map(({ n, z, p }) => [n, z, p]),
      )}]`,
    );
    cases.forEach(({ n, z, p }, k) => {
      const [coverage, heads] = got[k];
      close(waldCoverage(p, n, z), coverage, 9);
      expect(
        waldRuns(p, n, z).map((r) => r.k),
        `${n} tosses at p = ${p}`,
      ).toEqual(heads);
    });
  });
});

describe.runIf(hasPython)("the power of a z-test", () => {
  it("gives the critical value, size and power Python's NormalDist gives", () => {
    const cases = POWER_SIZES.flatMap((n) =>
      POWER_LEVELS.flatMap((level) => [0, 0.15, 0.4, 1].map((delta) => ({ n, level, delta }))),
    );
    const got = python<[number, number, number, number, number][]>(
      `[(lambda se: (lambda c: [c, 1 - st.NormalDist(0, se).cdf(c), 1 - st.NormalDist(d, se).cdf(c), st.NormalDist(0, se).pdf(0.2), st.NormalDist(d, se).pdf(0.2)])(st.NormalDist(0, se).inv_cdf(1 - a)))(1 / math.sqrt(n)) for n, a, d in ${JSON.stringify(
        cases.map(({ n, level, delta }) => [n, Number(level), delta]),
      )}]`,
    );
    cases.forEach(({ n, level, delta }, k) => {
      const at = powerAt(delta, n, level);
      const [critical, alpha, power, nullDensity, truthDensity] = got[k];
      close(at.critical, critical, 9);
      close(at.alpha, alpha, 9);
      close(at.power, power, 9);
      close(at.beta, 1 - power, 9);
      close(at.null(0.2), nullDensity, 9);
      close(at.truth(0.2), truthDensity, 9);
    });
  });
});

describe.runIf(hasPython)("the permutation test", () => {
  it("counts the splits at least as extreme that itertools.combinations counts, in Fractions", () => {
    const cases = PERMUTATION_NAMES.flatMap((name) => {
      const { low, high, start } = PERMUTATION_SETS[name];
      return [low, start, high / 4, high].map((shift) => ({ name, shift }));
    });
    const got = python<[number, number, number, number][]>(
      `[(lambda a, b: (lambda pool, d: (lambda obs, ds: [float(obs), len(ds), sum(1 for x in ds if x >= obs), sum(1 for x in ds if abs(x) >= abs(obs))])(d(a), [d([pool[i] for i in c]) for c in itertools.combinations(range(len(pool)), len(a))]))(a + b, lambda g: sum(g) / F(len(a)) - (sum(a + b) - sum(g)) / F(len(b))))([F(x) for x in a], [F(x) + F(s) for x in b]) for a, b, s in ${JSON.stringify(
        cases.map(({ name, shift }) => [PERMUTATION_SETS[name].a, PERMUTATION_SETS[name].b, String(shift)]),
      )}]`,
    );
    cases.forEach(({ name, shift }, k) => {
      const at = permutationTest(name, shift);
      const [observed, count, upper, both] = got[k];
      close(at.observed, observed, 9);
      expect([at.count, at.upper, at.both], `${name} shifted by ${shift}`).toEqual([count, upper, both]);
    });
  });
});

describe.runIf(hasPython)("the regression fit", () => {
  it("gives the line Python's statistics.linear_regression gives, and R², s and the slope's standard error in Fractions", () => {
    const cases = REGRESSION_NAMES.flatMap((name) => {
      const { low, high, start } = REGRESSION_SETS[name];
      return [low, start, high].map((last) => ({ name, last }));
    });
    const got = python<[number, number, number, number, number][]>(
      `[(lambda xs, ys: (lambda fit, a, b: (lambda sse_, sst: [fit.slope, fit.intercept, float(1 - sse_ / sst), math.sqrt(sse_ / (len(xs) - 2)), math.sqrt(sse_ / (len(xs) - 2) / sum((x - avg(xs)) ** 2 for x in xs))])(sse(xs, ys), sum((y - avg(ys)) ** 2 for y in ys)))(st.linear_regression([float(x) for x in xs], [float(y) for y in ys]), *ols(xs, ys)))([F(x) for x in xs], [F(str(y)) for y in ys]) for xs, ys in ${JSON.stringify(
        cases.map(({ name, last }) => [REGRESSION_SETS[name].x, [...REGRESSION_SETS[name].y, last]]),
      )}]`,
    );
    cases.forEach(({ name, last }, k) => {
      const at = regressionFit(name, last);
      const [slope, intercept, r2, s, se] = got[k];
      close(at.slope, slope, 9);
      close(at.intercept, intercept, 9);
      close(at.r2, r2, 9);
      close(at.s, s, 9);
      close(at.se, se, 9);
      close(at.t, slope / se, 6);
    });
  });
});

describe.runIf(hasPython)("the Beta posterior", () => {
  it("gives the posterior, its mean, mode, density and credible interval that integrating the density in Python gives", () => {
    const cases = BETA_PRIOR_NAMES.flatMap((prior) =>
      BETA_SIZES.flatMap((n) => [0, Math.round(n * 0.3), n].map((k) => ({ prior, n, k }))),
    );
    // The density from math.lgamma, its CDF by Romberg integration, and its
    // quantiles by bisection on that, forty halvings, far finer than the check
    // needs: one run for each case, as each takes a while.
    const bisect = [
      "def bisect(G, q):",
      "    lo, hi = 0.0, 1.0",
      "    for _ in range(40):",
      "        mid = (lo + hi) / 2",
      "        lo, hi = (mid, hi) if G(mid) < q else (lo, mid)",
      "    return (lo + hi) / 2",
    ].join("\n");
    const got = runPython(
      cases.map(({ prior, n, k }) => {
        const [a0, b0] = BETA_PRIORS[prior];
        return {
          code: `${STATS_PY}\n${bisect}`,
          value: `out((lambda a, b: (lambda f: (lambda G: [a, b, float(F(a, a + b)), f(0.3), bisect(G, 0.025), bisect(G, 0.975)])(lambda x: romberg(f, 0, x, 9) if x > 0 else 0))(lambda p: math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b)) * p ** (a - 1) * (1 - p) ** (b - 1)))(${a0 + k}, ${b0 + n - k}))`,
        };
      }),
    ).map((result) => {
      expect(result.value, JSON.stringify(result).slice(0, 400)).toMatchObject({ ok: true });
      return (result.value as { json: [number, number, number, number, number, number] }).json;
    });
    cases.forEach(({ prior, n, k }, i) => {
      const at = betaPosterior(prior, n, k);
      const [a, b, mean, density, low, high] = got[i];
      expect(at.posterior, `${prior}, ${k} of ${n}`).toEqual([a, b]);
      close(at.mean, mean, 9);
      close(betaDensity(a, b, 0.3), density, 7);
      close(at.low, low, 5);
      close(at.high, high, 5);
      close(at.map, a > 1 || b > 1 ? (a - 1) / (a + b - 2) : 0.5, 9);
      close(at.mle, k / n, 9);
    });
    // About a second here; CI, running the other test files beside it, has taken seven.
  }, 30_000);
});

describe.runIf(hasPython)("Simpson's paradox", () => {
  it("gives the rates within groups, overall and for an even mix that Python's weighted means give", () => {
    const cases = SIMPSON_NAMES.flatMap((name) =>
      Array.from({ length: 21 }, (_, i) => i * 5).map((share) => ({ name, share })),
    );
    // Each overall rate as statistics.fmean of the two groups' rates, weighted by the arm's units in each.
    const got = python<[number[][], number[], number[]][]>(
      `[(lambda rates, other, share: ([[float(F(*r)) for r in arm] for arm in rates], [st.fmean([F(*r) for r in arm], weights=[1 - w, w]) for arm, w in zip(rates, [F(share, 100), F(*other)])], [st.fmean([F(*r) for r in arm]) for arm in rates]))(rates, other, share) for rates, other, share in ${JSON.stringify(
        cases.map(({ name, share }) => [SIMPSON_SETS[name].rates, SIMPSON_SETS[name].otherHard, share]),
      )}]`,
    );
    cases.forEach(({ name, share }, i) => {
      const at = simpson(name, share);
      const [within, overall, adjusted] = got[i];
      within.forEach((arm, a) => arm.forEach((r, g) => close(at.within[a][g], r)));
      overall.forEach((r, a) => close(at.overall[a], r));
      adjusted.forEach((r, a) => close(at.adjusted[a], r));
      expect(at.reversed, `${name}, ${share}%`).toBe(overall[0] < overall[1]);
      // The first arm does better within both groups, so only the overall rates can turn round.
      expect(within[0][0] > within[1][0] && within[0][1] > within[1][1]).toBe(true);
    });
    // Both data sets show the paradox where they start.
    for (const name of SIMPSON_NAMES) expect(simpson(name, SIMPSON_SETS[name].start).reversed).toBe(true);
  });
});
