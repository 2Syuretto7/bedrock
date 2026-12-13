/**
 * Helpers for the generators of Probability, and the Python the checks work
 * answers out with, independently of the generators: exact distributions
 * as dictionaries from values to Fractions, counted over equally likely
 * outcomes; the binomial, geometric and Poisson probabilities; expectations,
 * variances and convolutions; the normal CDF through math.erf; and, from
 * MV_PY, Romberg integration for densities, double integrals and the exact
 * linear algebra of LA_PY.
 */
import { mistakes } from "@/content/algebra";
import { fracTex } from "@/content/linear";
import { MV_PY } from "@/content/multivariable";
import type { Rng } from "@/engine/review/random";
export { normalCdf } from "@/lib/viz/probability";

/**
 * Probability in Python for the checks. A distribution is a dict from each
 * value to its probability, a Fraction where it can be. Nothing here uses
 * the formulas the generators use where a count or a sum can stand in.
 */
export const PROB_PY =
  MV_PY +
  String.raw`
def law(f, outcomes):
    d = {}
    for w in outcomes:
        v = f(*w) if isinstance(w, tuple) else f(w)
        d[v] = d.get(v, 0) + F(1, len(outcomes))
    return d
def dice(n=2, sides=6): return list(itertools.product(range(1, sides + 1), repeat=n))
def prob(event, outcomes): return F(sum(1 for w in outcomes if (event(*w) if isinstance(w, tuple) else event(w))), len(outcomes))
def E(d, g=lambda v: v): return sum(g(v) * q for v, q in d.items())
def Var(d): return E(d, lambda v: v * v) - E(d) ** 2
def cdf(d, x): return sum(q for v, q in d.items() if v <= x)
def conv(a, b):
    d = {}
    for u, p in a.items():
        for v, q in b.items():
            d[u + v] = d.get(u + v, 0) + p * q
    return d
def binom(n, p): return {k: math.comb(n, k) * F(p) ** k * (1 - F(p)) ** (n - k) for k in range(n + 1)}
def geom_upto(p, top): return {k: (1 - F(p)) ** (k - 1) * F(p) for k in range(1, top + 1)}
def pois(lam, k): return math.exp(k * math.log(lam) - lam - math.lgamma(k + 1))
def Phi(z): return (1 + math.erf(z / math.sqrt(2))) / 2
def mean_of(f, a, b, m=10): return romberg(lambda x: x * f(x), a, b, m)
def mass(f, a, b, m=10): return romberg(f, a, b, m)
def pint(c, a, b): return sum(F(ck) * (F(b) ** (k + 1) - F(a) ** (k + 1)) / (k + 1) for k, ck in enumerate(c))
def quantile(G, q, lo, hi):
    lo, hi = float(lo), float(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        if G(mid) < q:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2
`;

/** A Python check, worked out with PROB_PY: the value of `expr`, with Fractions as numbers. */
export const probpy = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(PROB_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with PROB_PY: `expr` as a Fraction's text, such as "5/36". */
export const probpyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(PROB_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;

/** A Python check for an answer rounded to `places` decimal places, worked out with PROB_PY. */
export const probpyr = (expr: string, places = 3) =>
  `(lambda env: (exec(${JSON.stringify(PROB_PY)}, env), round(float(eval(${JSON.stringify(expr)}, env)), ${places}))[1])({})`;

/**
 * Python for the density of N(m, S) in two dimensions, a function of x and
 * y, built from det and inv alone; `S` and `m` are Python lists.
 */
export const gaussPy = (S: string, m: string) =>
  `(lambda S, m: (lambda Si, D: lambda x, y: math.exp(-dot([x - m[0], y - m[1]], mv(Si, [x - m[0], y - m[1]])) / 2) / (2 * math.pi * math.sqrt(D)))(inv(S), det(S)))(M(${S}), [F(v) for v in ${m}])`;

/**
 * Python for [E[X | Y = y], Var(X | Y = y)] under N(m, S) in two
 * dimensions, found by integrating the joint density across x over
 * [lo, hi]: the mean first, then the variance about it, with no formula
 * for either.
 */
export const givenPy = (S: string, m: string, y: number | string, lo: number, hi: number) =>
  `(lambda f, y: (lambda p: (lambda mu: [mu, mass(lambda x: (x - mu) ** 2 * f(x, y), ${lo}, ${hi}, 11) / p])(mean_of(lambda x: f(x, y), ${lo}, ${hi}, 11) / p))(mass(lambda x: f(x, y), ${lo}, ${hi}, 11)))(${gaussPy(S, m)}, F("${y}"))`;

/**
 * Python for the stationary distribution of the transition matrix `P`, a
 * Python list of rows: the null space of Pᵀ − I, scaled to add to 1.
 */
export const stationaryPy = (P: string) =>
  `(lambda P: (lambda v: [x / sum(v) for x in v])(null([[P[j][i] - (i == j) for j in range(len(P))] for i in range(len(P))])[0]))(M(${P}))`;

/**
 * Python for the chances of reaching N before 0 from 1, …, N − 1, stepping
 * up with chance `p` and down otherwise: first-step analysis solved as a
 * linear system.
 */
export const ruinPy = (p: string, N: number) =>
  `(lambda p, N: solve([[1 if r == c else (-p if c == r + 1 else (-(1 - p) if c == r - 1 else 0)) for c in range(1, N)] for r in range(1, N)], [p if r == N - 1 else 0 for r in range(1, N)]))(F("${p}"), ${N})`;

/**
 * Python for the expected number of rounds until a fair walk from 1, …,
 * N − 1 reaches 0 or N: first-step analysis solved as a linear system.
 */
export const durationPy = (N: number) =>
  `(lambda N: solve([[1 if r == c else (-F(1, 2) if abs(c - r) == 1 else 0) for c in range(1, N)] for r in range(1, N)], [F(1)] * (N - 1)))(${N})`;

/** One of the options, chosen by the seed. */
export const pick = <T>(rng: Rng, options: readonly T[]) => options[rng.int(0, options.length - 1)];

/** Three distinct wrong answers, or null when the mistakes coincide with each other or the answer. */
export function three(right: string, wrong: string[]): string[] | null {
  const w = mistakes(right, wrong);
  return w.length >= 3 ? w.slice(0, 3) : null;
}

/** A number rounded to `places` decimal places, as a number. */
export const round = (x: number, places = 3) => Number(x.toFixed(places)) + 0;

/** A rounded number as text, with a minus sign: −0.25. */
export const dec = (x: number, places = 3) => String(round(x, places)).replace("-", "−");

/** n choose k, exactly for the small n used here. */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

/** n factorial, for small n. */
export const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

/** p/q in TeX, or a whole number: the form the expression checker writes. */
export const frac = fracTex;
