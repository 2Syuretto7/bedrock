/**
 * Helpers for the generators of Optimisation, and the Python the checks
 * work answers out with, independently of the generators. STATS_PY comes
 * first, so every helper of Statistics, Probability and Multivariable
 * calculus is there too: exact Fractions, gradients and Hessians by a
 * five-point difference that is exact for polynomials up to degree four,
 * exact linear algebra and Romberg integration.
 */
import { STATS_PY } from "@/content/statistics";
import { number } from "@/content/make";
import { opt, three } from "@/content/statistics";
import type { QuickItem } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
export { draw, frac, listed, opt, pick, round, dec, three } from "@/content/statistics";

/**
 * Optimisation in Python for the checks. Every method runs its own steps
 * from the function and its gradient, so an answer the generator found by a
 * formula is checked by descending: `gd`, `heavy` (heavy-ball momentum),
 * `nag` (Nesterov's look-ahead) and `newton` take a function of the
 * coordinates, a start and their settings as decimals in text, and stay
 * exact in Fractions; `adagrad`, `rmsprop` and `adam` take the list of one
 * coordinate's gradients and give its size of step each time. `zero` finds
 * where an increasing function crosses 0 by bisection, jumps included, so a
 * penalty with a corner is minimised by the sign of its slope, never by a
 * soft-threshold formula. `lp` solves a small linear programme by trying
 * every corner, and `least` is the smallest value of a function over a grid.
 */
export const OPT_PY =
  STATS_PY +
  String.raw`
def gd(f, x, eta, k=1):
    x = [num(v) for v in x]
    for _ in range(k):
        x = [a - num(eta) * b for a, b in zip(x, grad(f, x))]
    return x
def heavy(f, x, eta, beta, k=1, look=False):
    x, eta, beta = [num(v) for v in x], num(eta), num(beta)
    v = [F(0)] * len(x)
    for _ in range(k):
        at = [a - eta * beta * b for a, b in zip(x, v)] if look else x
        v = [beta * b + g for b, g in zip(v, grad(f, at))]
        x = [a - eta * b for a, b in zip(x, v)]
    return x
def velocity(gs, beta):
    v = F(0)
    for g in gs:
        v = num(beta) * v + num(g)
    return v
def nag(f, x, eta, beta, k=1): return heavy(f, x, eta, beta, k, True)
def newton(f, x, k=1):
    x = [num(v) for v in x]
    for _ in range(k):
        x = [a - b for a, b in zip(x, solve(hess(f, x), grad(f, x)))]
    return x
def adagrad(gs, eta, eps=0):
    s, out_ = 0.0, []
    for g in gs:
        s += float(g) ** 2
        out_.append(float(eta) * float(g) / (math.sqrt(s) + float(eps)))
    return out_
def rmsprop(gs, eta, rho, eps=0):
    s, out_ = 0.0, []
    for g in gs:
        s = float(rho) * s + (1 - float(rho)) * float(g) ** 2
        out_.append(float(eta) * float(g) / (math.sqrt(s) + float(eps)))
    return out_
def adam(gs, eta, b1="0.9", b2="0.999", eps=0, correct=True):
    m = v = 0.0
    out_ = []
    for t, g in enumerate(gs, 1):
        m = float(b1) * m + (1 - float(b1)) * float(g)
        v = float(b2) * v + (1 - float(b2)) * float(g) ** 2
        mh, vh = (m / (1 - float(b1) ** t), v / (1 - float(b2) ** t)) if correct else (m, v)
        out_.append(float(eta) * mh / (math.sqrt(vh) + float(eps)))
    return out_
def zero(g, lo=-1000, hi=1000):
    lo, hi = float(lo), float(hi)
    for _ in range(300):
        mid = (lo + hi) / 2
        if g(mid) < 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2
def sgn(x): return (x > 0) - (x < 0)
def lp(c, rows):
    best = None
    for (a, b, r), (d, e, s) in itertools.combinations([tuple(F(v) for v in row) for row in rows], 2):
        D = a * e - b * d
        if D == 0:
            continue
        p = ((r * e - b * s) / D, (a * s - r * d) / D)
        if all(u * p[0] + w * p[1] <= t for u, w, t in [tuple(F(v) for v in row) for row in rows]):
            z = dot(c, p)
            best = z if best is None or z > best else best
    return best
def grid(lo, hi, n): return [F(lo) + (F(hi) - F(lo)) * F(i, n) for i in range(n + 1)]
def least(f, xs): return min(f(x) for x in xs)
def norm(v): return math.sqrt(float(sum(F(a) * a for a in v)))
def bfgs(C, s, y):
    n, sy, Cy = len(s), dot(s, y), mv(C, y)
    return [[F(C[i][j]) + (sy + dot(y, Cy)) * s[i] * s[j] / sy ** 2 - (Cy[i] * s[j] + s[i] * Cy[j]) / sy for j in range(n)] for i in range(n)]
`;

/** A Python check, worked out with OPT_PY: the value of `expr`, with Fractions as numbers. */
export const optpy = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(OPT_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with OPT_PY: `expr` as a Fraction's text, such as "5/36". */
export const optpyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(OPT_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;

/** A Python check for an answer rounded to `places` decimal places, worked out with OPT_PY. */
export const optpyr = (expr: string, places = 3) =>
  `(lambda env: (exec(${JSON.stringify(OPT_PY)}, env), round(float(eval(${JSON.stringify(expr)}, env)), ${places}))[1])({})`;

/** A number as it is typed, to `places` places at most, with a real minus sign, for prose. */
export const say = (x: number, places = 4) => opt(x, places).replace("-", "−");

/** True when x has at most `places` decimal places, so it can be typed exactly. */
export const exact = (x: number, places = 4) => Math.abs(Number(x.toFixed(places)) - x) < 1e-10;

/** A whole number from lo to hi that is not 0. */
export function nonzero(rng: Rng, lo: number, hi: number): number {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n !== 0) return n;
  }
}

/** A coefficient in front of a letter in TeX: nothing for 1, a minus sign for −1, and the number otherwise. */
export const co = (c: number) => (c === 1 ? "" : c === -1 ? "-" : opt(c));

/** A number after a plus or minus sign, for TeX or prose: "+ 3" or "- 3". */
export const plus = (c: number, minus = "-") => `${c < 0 ? minus : "+"} ${opt(Math.abs(c))}`;

/** (x − p) in TeX, for a whole number or decimal p, with the sign folded in: (x + 2) or x when p is 0. */
export const shifted = (letter: string, p: number) => (p === 0 ? letter : `(${letter} ${plus(-p)})`);

/** The 0.xx or whole-number text of x for a Fraction in Python, quoted: F("0.1"). */
export const q = (x: number, places = 6) => `F("${opt(x, places)}")`;

type NumberWords = Parameters<typeof number>[2];

/** A short answer that is a number of at most `places` decimal places, or null, to draw again, when it is longer. */
export const typed = (prompt: string, value: number, w: NumberWords, places = 4): QuickItem | null =>
  exact(value, places) ? number(prompt, Number(opt(value, places)), w) : null;

/**
 * A number offered among four: its answer and the first three of `wrong`
 * that differ from it and from each other. Null, to draw again, when there
 * are not three, or when the answer has more than `places` decimal places.
 */
export function offered(
  prompt: string,
  value: number,
  wrong: readonly number[],
  w: NumberWords,
  places = 4,
): QuickItem | null {
  const item = typed(prompt, value, w, places);
  const others = three(
    opt(value, places),
    wrong.map((x) => opt(x, places)),
  );
  return item && others ? { ...item, wrong: others } : null;
}
