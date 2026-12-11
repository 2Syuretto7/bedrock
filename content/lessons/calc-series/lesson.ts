import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-series",
  title: "Infinite series",
  dek: "An infinite sum means the limit of its partial sums, and it may have none even when its terms shrink to nothing: the harmonic series creeps past every number. Settle convergence with the comparison, ratio and integral tests, and see the p-series and the geometric series as the yardsticks. Then power series: sums of powers of x that converge on an interval set by a radius, and the Taylor series that make eˣ, sin x and ln(1 + x) into infinite polynomials.",
  minutes: 55,
  teaches: [
    {
      id: "calc.series-tests",
      title: "Infinite series: the harmonic series, and the comparison, ratio and integral tests",
    },
    {
      id: "calc.power-series",
      title: "Power series, the radius of convergence, and Taylor series of eˣ, sin and ln(1 + x)",
    },
  ],
  requires: [
    "seq.infinite-sum",
    "seq.limits",
    "calc.improper-integrals",
    "calc.taylor-polynomials",
    "calc.taylor-remainder",
  ],
  revisits: [
    "calc.substitution",
    "calc.by-parts",
    "seq.geometric-sum",
    "seq.sigma",
    "calc.gd-convergence",
    "calc.limits-at-infinity",
    "calc.integral-properties",
    "calc.monotonic",
    "ex.natural-log",
    "py.float-representation",
  ],
  links: [
    {
      type: "formalises",
      from: "seq.infinite-sum",
      to: "calc.series-tests",
      note: "A sum to infinity is the limit of the partial sums, as for a geometric series; the tests say when that limit exists for series with no formula for their partial sums.",
    },
    {
      type: "applies",
      from: "calc.improper-integrals",
      to: "calc.series-tests",
      note: "The integral test compares a series of positive, decreasing terms with the improper integral of the same function: one converges exactly when the other does.",
    },
    {
      type: "formalises",
      from: "calc.taylor-polynomials",
      to: "calc.power-series",
      note: "A Taylor series is the Taylor polynomial carried on forever; it equals its function wherever the remainder tends to 0.",
    },
    {
      type: "applies",
      from: "calc.series-tests",
      to: "calc.gd-convergence",
      note: "When gradient descent closes in on a minimum, its errors shrink by a fixed factor each step, so the distances it travels form a geometric series, and their sum bounds how far it goes in all.",
    },
  ],
  tries: [
    {
      id: "se-try-sums",
      fileName: "series.py",
      code: 'import math\n\n\ndef exp_series(x, terms):\n    total, term = 0.0, 1.0\n    for n in range(terms):\n        total += term\n        term *= x / (n + 1)\n    return total\n\n\nfor terms in [5, 10, 20]:\n    print(terms, "terms of the series for e^2:", exp_series(2, terms))\nprint("math.exp(2) is", math.exp(2))\n\nln2 = sum((-1) ** (n + 1) / n for n in range(1, 1001))\nprint("1000 terms of the series for ln 2:", ln2, "off by", abs(ln2 - math.log(2)))\n',
    },
  ],
});
