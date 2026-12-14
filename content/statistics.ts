/**
 * Helpers for the generators of Statistics, and the Python the checks work
 * answers out with, independently of the generators: Python's own
 * statistics module where it has the answer (means, medians, quantiles,
 * variances, the normal's quantiles and linear regression), exact
 * Fractions where an answer is a fraction, and Student's t worked out by
 * integrating its density. PROB_PY comes first, so every helper of
 * Probability is there too.
 */
import { PROB_PY } from "@/content/probability";
import type { Rng } from "@/engine/review/random";
export { frac, pick, round, dec, three, choose } from "@/content/probability";

/**
 * Statistics in Python for the checks. Data are lists of numbers; exact
 * answers are Fractions. `q7` is the quantile numpy and statistics.quantiles
 * with method="inclusive" agree on, written out so a check can use either.
 * `argmax` finds the peak of a function that rises then falls, such as a
 * concave log-likelihood, by ternary search, so a maximum likelihood estimate
 * is checked by maximising the likelihood itself, not by its formula.
 * `post` is Bayes' theorem over a discrete prior, a dict from each value to
 * its probability, and `tosses` the likelihood of a string of H and T. A
 * Beta posterior is checked without the Beta formulas: `bpost` multiplies
 * the prior's density p^(a−1)(1−p)^(b−1) by the likelihood as polynomials
 * in p, with exact coefficients, `pmean` integrates them exactly, and
 * `pmode` finds their peak by `argmax`, with the coefficients made floats once.
 */
export const STATS_PY =
  PROB_PY +
  String.raw`
import statistics as st
def S(xs): return sorted(F(x) for x in xs)
def avg(xs): return sum(F(x) for x in xs) / len(xs)
def pvar(xs): return st.pvariance([F(x) for x in xs])
def svar(xs): return st.variance([F(x) for x in xs])
def q7(xs, q):
    s = S(xs)
    h = (len(s) - 1) * F(q)
    i = int(h)
    return s[i] if i + 1 >= len(s) else s[i] + (h - i) * (s[i + 1] - s[i])
def zq(p): return st.NormalDist().inv_cdf(float(p))
def tpdf(x, k): return math.exp(math.lgamma((k + 1) / 2) - math.lgamma(k / 2)) / math.sqrt(k * math.pi) * (1 + float(x) ** 2 / k) ** (-(k + 1) / 2)
def tcdf(x, k): return 0.5 + romberg(lambda u: tpdf(u, k), 0, abs(float(x)), 12) * (1 if x >= 0 else -1)
def tq(p, k): return quantile(lambda x: tcdf(x, k), p, -60, 60)
def ols(xs, ys):
    xs, ys = [F(x) for x in xs], [F(y) for y in ys]
    mx, my = avg(xs), avg(ys)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return [my - b * mx, b]
def argmax(f, lo, hi):
    lo, hi = float(lo), float(hi)
    for _ in range(300):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        if f(a) < f(b):
            lo = a
        else:
            hi = b
    return (lo + hi) / 2
def sse(xs, ys):
    a, b = ols(xs, ys)
    return sum((F(y) - a - b * F(x)) ** 2 for x, y in zip(xs, ys))
def post(prior, like):
    z = sum(F(q) * like(v) for v, q in prior.items())
    return {v: F(q) * like(v) / z for v, q in prior.items()}
def tosses(seq): return lambda p: math.prod((F(p) if c == "H" else 1 - F(p)) for c in seq)
def pmul(a, b):
    out = [F(0)] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            out[i + j] += F(x) * F(y)
    return out
def bern(h, t):
    c = [F(1)]
    for _ in range(h):
        c = pmul(c, [0, 1])
    for _ in range(t):
        c = pmul(c, [1, -1])
    return c
def bpost(a, b, k, n): return pmul(bern(a - 1, b - 1), bern(k, n - k))
def peval(c, x): return sum(ck * x ** i for i, ck in enumerate(c))
def pmean(c): return pint([0] + c, 0, 1) / pint(c, 0, 1)
def pmode(c):
    c = [float(x) for x in c]
    return argmax(lambda p: peval(c, p), 0, 1)
`;

/** A Python check, worked out with STATS_PY: the value of `expr`, with Fractions as numbers. */
export const statpy = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(STATS_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with STATS_PY: `expr` as a Fraction's text, such as "5/36". */
export const statpyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(STATS_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;

/** A Python check for an answer rounded to `places` decimal places, worked out with STATS_PY. */
export const statpyr = (expr: string, places = 3) =>
  `(lambda env: (exec(${JSON.stringify(STATS_PY)}, env), round(float(eval(${JSON.stringify(expr)}, env)), ${places}))[1])({})`;

/** The sum of a list. */
export const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** The mean of a list. */
export const meanOf = (xs: readonly number[]) => total(xs) / xs.length;

/** The variance of a list about its mean, dividing by n, or by n − 1 with `ddof` 1. */
export function varianceOf(xs: readonly number[], ddof = 0): number {
  const m = meanOf(xs);
  return total(xs.map((x) => (x - m) ** 2)) / (xs.length - ddof);
}

/** The q-quantile of a list, as numpy and statistics.quantiles(method="inclusive") take it: position (n − 1)q, counted from 0, between neighbours. */
export function quantileOf(xs: readonly number[], q: number): number {
  const s = [...xs].sort((a, b) => a - b);
  const h = (s.length - 1) * q;
  const i = Math.floor(h + 1e-12);
  const f = h - i;
  return i + 1 >= s.length || f < 1e-12 ? s[i] : s[i] + f * (s[i + 1] - s[i]);
}

/** The median of a list: the middle value, or the mean of the middle two. */
export const medianOf = (xs: readonly number[]) => quantileOf(xs, 0.5);

/** Numbers for prose: 2, 7, −3 and 9. */
export function listed(xs: readonly (number | string)[]): string {
  const words = xs.map((x) => (typeof x === "number" ? String(x).replace("-", "−") : x));
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** n whole numbers from lo to hi, drawn with the seed. */
export const draw = (rng: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => rng.int(lo, hi));

/** A number as an option is typed: rounded, with a plain minus sign. */
export const opt = (x: number, places = 4) => String(Number(x.toFixed(places)) + 0);

/** The standard normal quantiles a question may quote, by two-sided confidence or one-sided level. */
export const Z = { 0.8: 1.282, 0.9: 1.645, 0.95: 1.96, 0.98: 2.326, 0.99: 2.576 } as const;
