/**
 * Polynomials in x, y and z for the generators of Multivariable and matrix
 * calculus, each written three ways: as TeX for a prompt, as Python for a
 * check, and as plain text with superscripts for an explanation. A
 * polynomial is a list of terms, each a coefficient and the powers of x, y
 * and z, so [[3, 2, 1, 0]] is 3x²y.
 *
 * And the Python the checks work answers out with, independently of the
 * generators: partial derivatives, gradients, Jacobians and Hessians by a
 * five-point difference, exact in fractions for polynomials up to degree
 * four; integrals by Romberg's method, exact in fractions for polynomials
 * up to degree thirteen; and the exact linear algebra of LA_PY.
 */
import { LA_PY } from "@/content/linear";
import type { Rng } from "@/engine/review/random";

/** A term: its coefficient, then the powers of x, y and z. */
export type Term = [number, number, number, number];
export type Poly = Term[];

const VARS = ["x", "y", "z"];
const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k: number) => String(k).replace(/\d/g, (d) => SUPERSCRIPTS[Number(d)]);

/** Like terms collected, zero terms dropped, highest total degree first, then x before y before z. */
export function tidy(p: Poly): Poly {
  const by = new Map<string, Term>();
  for (const [c, a, b, d] of p) {
    const key = `${a},${b},${d}`;
    const t = by.get(key);
    if (t) t[0] += c;
    else by.set(key, [c, a, b, d]);
  }
  return [...by.values()]
    .filter((t) => t[0] !== 0)
    .map((t): Term => [t[0] + 0, t[1], t[2], t[3]])
    .sort((s, t) => t[1] + t[2] + t[3] - (s[1] + s[2] + s[3]) || t[1] - s[1] || t[2] - s[2] || t[3] - s[3]);
}

function write(p: Poly, power: (v: string, k: number) => string, times: string, minus: string): string {
  const ts = tidy(p);
  if (ts.length === 0) return "0";
  return ts
    .map(([c, ...powers], i) => {
      const letters = powers
        .map((k, j) => (k === 0 ? "" : power(VARS[j], k)))
        .filter(Boolean)
        .join(times);
      const size = Math.abs(c);
      const body = letters === "" ? String(size) : size === 1 ? letters : `${size}${times}${letters}`;
      if (i === 0) return c < 0 ? `${minus}${body}` : body;
      return `${c < 0 ? ` ${minus} ` : " + "}${body}`;
    })
    .join("");
}

/** A polynomial as TeX, such as 3x^{2}y - xy + 5. */
export const pTex = (p: Poly) => write(p, (v, k) => (k === 1 ? v : `${v}^{${k}}`), "", "-");
/** A polynomial as Python, such as 3 * x ** 2 * y - x * y + 5. */
export const pPy = (p: Poly) => write(p, (v, k) => (k === 1 ? v : `${v} ** ${k}`), " * ", "-");
/** A polynomial as plain text, such as 3x²y − xy + 5. */
export const pText = (p: Poly) => write(p, (v, k) => (k === 1 ? v : `${v}${sup(k)}`), "", "−");

/** A polynomial's value at a point (x, y, z), missing coordinates 0. */
export const pAt = (p: Poly, point: readonly number[]) =>
  p.reduce((t, [c, a, b, d]) => t + c * (point[0] ?? 0) ** a * (point[1] ?? 0) ** b * (point[2] ?? 0) ** d, 0) + 0;

/** The partial derivative with respect to variable k: 0 for x, 1 for y, 2 for z. */
export function pDiff(p: Poly, k: number): Poly {
  return tidy(
    p
      .filter((t) => t[1 + k] > 0)
      .map((t) => {
        const out: Term = [t[0] * t[1 + k], t[1], t[2], t[3]];
        out[1 + k] -= 1;
        return out;
      }),
  );
}

/** A Python function of x and y (and z) for a polynomial, for a check. */
export const pLambda = (p: Poly, vars = 2) => `lambda ${VARS.slice(0, vars).join(", ")}: ${pPy(p)}`;

/**
 * A polynomial in the first `vars` variables with `count` different terms,
 * each of total degree 1 to `top` and with a coefficient from −5 to 5, not
 * 0, and at least one term holding two variables, so that holding one
 * still matters.
 */
export function randomPoly(rng: Rng, vars = 2, count = 3, top = 3): Poly {
  for (;;) {
    const terms: Term[] = [];
    const seen = new Set<string>();
    while (terms.length < count) {
      const powers = [0, 0, 0];
      const degree = rng.int(1, top);
      for (let k = 0; k < degree; k++) powers[rng.int(0, vars - 1)] += 1;
      const key = powers.join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      let c = 0;
      while (c === 0) c = rng.int(-5, 5);
      terms.push([c, powers[0], powers[1], powers[2]]);
    }
    if (terms.some((t) => t.slice(1).filter((k) => k > 0).length >= 2)) return tidy(terms);
  }
}

/** The name of a variable: x, y or z. */
export const varName = (k: number) => VARS[k];

/**
 * Calculus in Python for the checks: partial derivatives by the five-point
 * difference with h a thousandth, exact in fractions for a polynomial of
 * degree four or less and within about 1e-12 for the smooth functions
 * here; gradients, Jacobians, Hessians and directional derivatives built
 * from them; and Romberg integration, exact in fractions for a polynomial
 * of degree thirteen or less. Functions take their coordinates as
 * arguments: f(x, y).
 */
export const MV_PY =
  LA_PY +
  String.raw`
H = F(1, 1000)
def num(v): return v if isinstance(v, float) else F(v)
def diff1(g, h=H): return (g(-2 * h) - 8 * g(-h) + 8 * g(h) - g(2 * h)) / (12 * h)
def d(f, x, i):
    x = [num(v) for v in x]
    return diff1(lambda t: f(*[v + t if j == i else v for j, v in enumerate(x)]))
def grad(f, x): return [d(f, x, i) for i in range(len(x))]
def jac(g, x): return [[d(lambda *y, k=k: g(*y)[k], x, j) for j in range(len(x))] for k in range(len(g(*[num(v) for v in x])))]
def hess(f, x): return [[d(lambda *y, i=i: d(f, y, i), x, j) for j in range(len(x))] for i in range(len(x))]
def along(f, x, u): return diff1(lambda t: f(*[num(a) + t * b for a, b in zip(x, u)]))
def taylor2(f, a, h): return f(*[num(v) for v in a]) + sum(g * s for g, s in zip(grad(f, a), h)) + sum(e * h[i] * h[j] for i, row in enumerate(hess(f, a)) for j, e in enumerate(row)) / 2
def romberg(g, a, b, m=6):
    a, b = num(a), num(b)
    r = [[(b - a) * (g(a) + g(b)) / 2]]
    for k in range(1, m + 1):
        n = 2 ** k
        h = (b - a) / n
        row = [r[-1][0] / 2 + h * sum(g(a + (2 * j - 1) * h) for j in range(1, n // 2 + 1))]
        for j in range(1, k + 1):
            row.append(row[j - 1] + (row[j - 1] - r[-1][j - 1]) / (4 ** j - 1))
        r.append(row)
    return r[-1][-1]
def iint(f, a, b, lo, hi, m=6): return romberg(lambda x: romberg(lambda y: f(x, y), lo(x), hi(x), m), a, b, m)
def iiint(f, a, b, lo, hi, low, high, m=5): return romberg(lambda x: romberg(lambda y: romberg(lambda z: f(x, y, z), low(x, y), high(x, y), m), lo(x), hi(x), m), a, b, m)
def eig2(s):
    t, q = s[0][0] + s[1][1], s[0][0] * s[1][1] - s[0][1] * s[1][0]
    r = math.sqrt(max(t * t - 4 * q, 0))
    return [(t - r) / 2, (t + r) / 2]
`;

/** A Python check, worked out with MV_PY: the value of `expr`, with fractions as numbers. */
export const mvpy = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(MV_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with MV_PY: `expr` as a fraction's text, such as "-3/4". */
export const mvpyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(MV_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;
