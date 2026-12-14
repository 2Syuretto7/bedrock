import { describe, expect, it } from "vitest";
import { STATS_PY } from "@/content/statistics";
import { dataSummary, FACE_ESTIMATORS, facesEstimate, SUMMARY_NAMES, SUMMARY_SETS } from "@/lib/viz/statistics";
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
