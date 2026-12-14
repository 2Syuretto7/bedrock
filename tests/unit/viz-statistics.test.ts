import { describe, expect, it } from "vitest";
import { STATS_PY } from "@/content/statistics";
import { dataSummary, SUMMARY_NAMES, SUMMARY_SETS } from "@/lib/viz/statistics";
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
