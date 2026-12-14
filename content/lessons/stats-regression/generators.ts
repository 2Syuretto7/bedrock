import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { draw, frac, opt, pick, statpy, statpyq, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");
/** True when x has at most four decimal places, so it can be typed exactly. */
const exact = (x: number) => Math.abs(Number(x.toFixed(4)) - x) < 1e-12;
/** Points in words: (1, 2), (2, 3) and (3, 7). */
const points = (xs: readonly number[], ys: readonly number[]) =>
  xs
    .map((x, i) => `(${x}, ${ys[i]})`)
    .join(", ")
    .replace(/, (\([^)]*\))$/, " and $1");

/** The least-squares line through points: Sxx, Sxy, the slope and the intercept, and the sum of squared residuals. */
function fit(xs: readonly number[], ys: readonly number[]) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((t, x) => t + (x - mx) ** 2, 0);
  const sxy = xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0);
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const sse = xs.reduce((t, x, i) => t + (ys[i] - intercept - slope * x) ** 2, 0);
  return { mx, my, sxx, sxy, slope, intercept, sse };
}

/** Questions on Regression as a model, each made afresh from a seed. */
const templates: Generator[] = [
  // The model and its fit.
  quick({
    id: "stats.linear-regression.slope",
    concept: "stats.linear-regression",
    slot: "rg-fit",
    difficulty: -0.5,
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 4);
        const start = rng.int(0, 3);
        const xs = Array.from({ length: n }, (_, i) => start + i * pick(rng, [1, 2] as const));
        if (new Set(xs).size < n) continue;
        const ys = draw(rng, n, 0, 12);
        const f = fit(xs, ys);
        if (f.sxy === 0 || !exact(f.slope)) continue;
        const right = opt(f.slope);
        const wrong = three(right, [opt(f.sxy), opt(f.sxx / f.sxy), opt(f.my / f.mx), opt(-f.slope), opt(f.intercept)]);
        if (!wrong) continue;
        return {
          ...number(`What is the slope of the least-squares line through ${points(xs, ys)}?`, f.slope, {
            explanation: `x̄ = ${say(f.mx)} and ȳ = ${say(f.my)}, so Sxx = ${say(f.sxx)} and Sxy = ${say(f.sxy)}, and the slope is Sxy/Sxx = ${say(f.slope)}.`,
            hints: ["Work out the means first.", "The slope is Sxy/Sxx."],
            check: statpy(`ols([${xs.join(", ")}], [${ys.join(", ")}])[1]`),
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.linear-regression.r2",
    concept: "stats.linear-regression",
    slot: "rg-fit",
    seconds: 40,
    make(rng) {
      for (;;) {
        if (rng.next() < 0.5) {
          const r = (pick(rng, [-1, 1] as const) * rng.int(1, 9)) / 10;
          const value = r * r;
          const right = opt(value);
          const wrong = three(right, [opt(r), opt(Math.abs(r)), opt(-value), opt(1 - value)]);
          if (!wrong) continue;
          return {
            ...number(`In a simple regression, $x$ and $y$ have correlation $${say(r)}$. What is $R^2$?`, value, {
              explanation: `In simple regression R² is the squared correlation: (${say(r)})² = ${say(value)}.`,
              hints: ["R² = r² in simple regression.", "A square is never negative."],
              check: statpy(`F("${opt(r)}") ** 2`),
            }),
            wrong,
          };
        }
        const sst = rng.int(2, 40) * 5;
        const sse = rng.int(1, sst / 5 - 1) * 5;
        const value = 1 - sse / sst;
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [
          opt(sse / sst),
          opt(sst / sse),
          opt(1 - sst / (sse + sst)),
          opt(sse / (sst - sse)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A regression has a sum of squared residuals of ${sse} and a total sum of squares of ${sst}. What is $R^2$?`,
            value,
            {
              explanation: `R² = 1 − SSE/SST = 1 − ${sse}/${sst} = ${say(value)}.`,
              hints: ["R² = 1 − SSE/SST.", "SSE/SST is the share left unexplained."],
              check: statpy(`1 - F(${sse}, ${sst})`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.linear-regression.predict",
    concept: "stats.linear-regression",
    slot: "rg-fit",
    seconds: 110,
    make(rng) {
      for (;;) {
        const step = pick(rng, [1, 2] as const);
        const xs = [0, 1, 2, 3].map((i) => i * step);
        const ys = draw(rng, 4, 0, 12);
        const f = fit(xs, ys);
        const at = rng.int(1, 8);
        const value = f.intercept + f.slope * at;
        if (f.sxy === 0 || !exact(f.slope) || !exact(value)) continue;
        return number(
          `A least-squares line is fitted to ${points(xs, ys)}. What does it predict at $x = ${at}$?`,
          value,
          {
            explanation: `Sxx = ${say(f.sxx)} and Sxy = ${say(f.sxy)}, so b̂ = ${say(f.slope)} and â = ${say(f.my)} − ${say(f.slope)} × ${say(f.mx)} = ${say(f.intercept)}. At x = ${at}, ŷ = ${say(value)}.`,
            hints: ["Find the slope Sxy/Sxx and the intercept ȳ − b̂x̄.", `Then put x = ${at} into the line.`],
            check: statpy(`(lambda c: c[0] + c[1] * ${at})(ols([${xs.join(", ")}], [${ys.join(", ")}]))`),
          },
        );
      }
    },
  }),

  // Inference for the slope.
  quick({
    id: "stats.regression-inference.se-and-t",
    concept: "stats.regression-inference",
    slot: "rg-inference",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        if (rng.next() < 0.5) {
          const root = rng.int(2, 12);
          const sxx = root * root;
          const s = rng.int(1, 20) / pick(rng, [1, 2, 10] as const);
          const se = s / root;
          if (!exact(se)) continue;
          const right = opt(se);
          const wrong = three(right, [opt(s / sxx), opt((s * s) / sxx), opt(s * root), opt(sxx / s)]);
          if (!wrong) continue;
          return {
            ...number(
              `A regression has residual standard deviation $s = ${say(s)}$ and $S_{xx} = ${sxx}$. What is the standard error of its slope?`,
              se,
              {
                explanation: `SE(b̂) = s/√Sxx = ${say(s)}/${root} = ${say(se)}.`,
                hints: ["SE(b̂) = s/√Sxx.", `√${sxx} = ${root}.`],
                check: statpy(`F("${opt(s)}") / math.isqrt(${sxx})`),
              },
            ),
            wrong,
          };
        }
        const se = rng.int(1, 20) / 10;
        const t = (pick(rng, [-1, 1] as const) * rng.int(1, 16)) / 4;
        const b = se * t;
        if (!exact(b) || !exact(t)) continue;
        const right = opt(t);
        const wrong = three(right, [opt(b * se), opt(se / b), opt(-t), opt(b - se)]);
        if (!wrong) continue;
        return {
          ...number(
            `A slope estimate is ${say(b)} with standard error ${say(se)}. What is the t statistic for $H_0: b = 0$?`,
            t,
            {
              explanation: `T = b̂/SE(b̂) = ${say(b)}/${say(se)} = ${say(t)}.`,
              hints: ["Divide the estimate less 0 by its standard error.", `${say(b)}/${say(se)}.`],
              check: statpy(`F("${opt(b)}") / F("${opt(se)}")`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.regression-inference.interval",
    concept: "stats.regression-inference",
    slot: "rg-inference",
    seconds: 50,
    make(rng) {
      for (;;) {
        const n = rng.int(5, 30);
        // The 0.975 quantile of t with n − 2 degrees of freedom, to three places, as a lesson would quote it.
        const quantiles: Record<number, number> = {
          3: 3.182,
          4: 2.776,
          5: 2.571,
          6: 2.447,
          7: 2.365,
          8: 2.306,
          9: 2.262,
          10: 2.228,
          11: 2.201,
          12: 2.179,
          13: 2.16,
          14: 2.145,
          15: 2.131,
          16: 2.12,
          17: 2.11,
          18: 2.101,
          19: 2.093,
          20: 2.086,
          21: 2.08,
          22: 2.074,
          23: 2.069,
          24: 2.064,
          25: 2.06,
          26: 2.056,
          27: 2.052,
          28: 2.048,
        };
        const df = n - 2;
        const t = quantiles[df];
        const b = rng.int(-40, 40) / 10;
        const se = rng.int(1, 10) / 10;
        const upper = rng.next() < 0.5;
        const value = upper ? b + t * se : b - t * se;
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [
          opt(upper ? b + 1.96 * se : b - 1.96 * se),
          opt(upper ? b + se : b - se),
          opt(upper ? b - t * se : b + t * se),
          opt(upper ? b + quantiles[Math.min(28, df + 1)] * se : b - quantiles[Math.min(28, df + 1)] * se),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A line fitted to ${n} points has slope ${say(b)} with standard error ${say(se)}. The t quantile at 0.975 with ${df} degrees of freedom is ${t}. What is the ${upper ? "upper" : "lower"} end of the 95 per cent interval for the slope?`,
            value,
            {
              explanation: `b̂ ${upper ? "+" : "−"} t × SE = ${say(b)} ${upper ? "+" : "−"} ${t} × ${say(se)} = ${say(value)}.`,
              hints: ["The interval is b̂ ± t × SE(b̂).", `Use the t quantile with n − 2 = ${df} degrees of freedom.`],
              check: statpy(`F("${opt(b)}") ${upper ? "+" : "-"} F("${t}") * F("${opt(se)}")`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.regression-inference.residual-variance",
    concept: "stats.regression-inference",
    slot: "rg-inference",
    seconds: 150,
    make(rng) {
      for (;;) {
        const n = rng.int(4, 5);
        const xs = Array.from({ length: n }, (_, i) => i);
        const ys = draw(rng, n, 0, 9);
        const f = fit(xs, ys);
        if (f.sse < 1e-9) continue;
        // n Sxx × SSE is a whole number for whole-number data, so s² is an exact fraction.
        const scale = n * f.sxx;
        const top = Math.round(f.sse * scale);
        if (Math.abs(top / scale - f.sse) > 1e-9) continue;
        const right = frac(top, scale * (n - 2));
        return expression(
          `A line is fitted to ${points(xs, ys)}. What is the estimate $s^2 = \\text{SSE}/(n - 2)$ of the error variance? Give an exact fraction.`,
          right,
          {
            explanation: `The line is ŷ = ${say(f.intercept)} + ${say(f.slope)}x, and its residuals' squares add up to SSE = ${say(f.sse)}. Dividing by n − 2 = ${n - 2} gives s² = ${say(f.sse / (n - 2))}.`,
            hints: ["Fit the line and find each residual.", `Divide the sum of their squares by ${n - 2}.`],
            check: statpyq(`sse([${xs.join(", ")}], [${ys.join(", ")}]) / ${n - 2}`),
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
