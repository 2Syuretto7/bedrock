/**
 * Helpers for the generators of Numerical methods and floating point, and
 * the Python the checks work answers out with, independently of the
 * generators. MV_PY comes first, so exact Fractions, exact linear algebra
 * and Romberg integration are there too.
 */
import { MV_PY } from "@/content/multivariable";
export { offered, say, typed } from "@/content/optimisation";
export { frac, listed, opt, pick, round, three } from "@/content/statistics";
export {
  BF16,
  biasOf,
  decodeFloat,
  floorLog2,
  FP16,
  FP32,
  halfEven,
  largest,
  roundBits,
  roundDigits,
  smallest,
  smallestNormal,
  store,
} from "@/lib/viz/numerical";

/**
 * Numerical methods in Python for the checks. Real numbers are Fractions,
 * so rounding is done by the check and never by the machine: `rnd` rounds
 * to p significant bits and `dig` to d significant decimal digits, ties to
 * even; `keep` stores a number in a binary format, with subnormals and
 * infinity; and `f16` and `f32` go through struct, the machine's own
 * conversion. `val` reads a pattern of bits. `ge` eliminates in d digits,
 * `jac`, `gs`, `cg` and `pcg` take exact steps of the iterative solvers,
 * and `euler`, `rk4`, `rk2`, `heun` and `ieuler` step y′ = f(t, y), the last
 * for f linear in y, by finding where its equation balances.
 */
export const NM_PY =
  MV_PY +
  String.raw`
import struct, sys
from decimal import Decimal, localcontext
def expo(x):
    x = abs(F(x))
    e = x.numerator.bit_length() - x.denominator.bit_length()
    return e if F(2) ** e <= x else e - 1
def rnd(x, p=53):
    x = F(x)
    if x == 0:
        return x
    u = F(2) ** (expo(x) - p + 1)
    return round(x / u) * u
def dig(x, d):
    x = F(x)
    if x == 0:
        return x
    e = 0
    while abs(x) >= F(10) ** (e + 1):
        e += 1
    while abs(x) < F(10) ** e:
        e -= 1
    u = F(10) ** (e - d + 1)
    return round(x / u) * u
def keep(x, eb, fb):
    x, b = F(x), 2 ** (eb - 1) - 1
    if x == 0:
        return x
    u = F(2) ** (max(expo(x), 1 - b) - fb)
    y = round(x / u) * u
    return y if abs(y) <= (2 - F(1, 2 ** fb)) * F(2) ** b else math.copysign(math.inf, x)
def f16(x):
    try:
        return struct.unpack("<e", struct.pack("<e", float(x)))[0]
    except OverflowError:
        return math.copysign(math.inf, x)
def f32(x): return struct.unpack("<f", struct.pack("<f", float(x)))[0]
def b16(x): return keep(x, 8, 7)
def val(bits, eb, fb):
    b, top = 2 ** (eb - 1) - 1, 2 ** eb - 1
    s, E, f = bits >> (eb + fb), (bits >> fb) & top, bits & (2 ** fb - 1)
    if E == top:
        return math.nan if f else (-1) ** s * math.inf
    return (-1) ** s * ((1 if E else 0) + F(f, 2 ** fb)) * F(2) ** ((E or 1) - b)
def bits64(x): return struct.unpack("<Q", struct.pack("<d", x))[0]
def fields(x): return [bits64(x) >> 63, (bits64(x) >> 52) & 2047, bits64(x) & (2 ** 52 - 1)]
def run(xs, r):
    s = F(0)
    for x in xs:
        s = r(s + F(x))
    return s
def pairs(xs, r): return F(xs[0]) if len(xs) == 1 else r(pairs(xs[:len(xs) // 2], r) + pairs(xs[len(xs) // 2:], r))
def kahan(xs, r):
    s = c = F(0)
    for x in xs:
        y = r(F(x) - c)
        t = r(s + y)
        c = r(r(t - s) - y)
        s = t
    return s
def ge(A, b, d, swap=False):
    r = lambda x: dig(x, d)
    rows = [[F(v) for v in row] + [F(c)] for row, c in zip(A, b)]
    if swap:
        rows.reverse()
    (p, q, e), (s, t, g) = rows
    m = r(s / p)
    u, c = r(t - r(m * q)), r(g - r(m * e))
    y = r(c / u)
    return [r(r(e - r(q * y)) / p), y]
def sv(A): return sv2(M(A))
def cond(A): return sv(A)[0] / sv(A)[1]
def chol(A):
    n = len(A)
    L = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1):
            s = float(A[i][j]) - sum(L[i][k] * L[j][k] for k in range(j))
            L[i][j] = math.sqrt(s) if i == j else s / L[j][j]
    return L
def jac(A, b, x, k=1):
    for _ in range(k):
        x = [(F(b[i]) - sum(F(a) * x[j] for j, a in enumerate(r) if j != i)) / F(r[i]) for i, r in enumerate(A)]
    return x
def gs(A, b, x, k=1):
    x = [F(v) for v in x]
    for _ in range(k):
        for i, r in enumerate(A):
            x[i] = (F(b[i]) - sum(F(a) * x[j] for j, a in enumerate(r) if j != i)) / F(r[i])
    return x
def pcg(A, b, m, k):
    x, r = [F(0)] * len(b), [F(v) for v in b]
    z = [v / F(d) for v, d in zip(r, m)]
    p = z
    for _ in range(k):
        if not any(r):
            break
        q = mv(A, p)
        al = dot(r, z) / dot(p, q)
        x = [a + al * c for a, c in zip(x, p)]
        s = [a - al * c for a, c in zip(r, q)]
        w = [v / F(d) for v, d in zip(s, m)]
        be = dot(s, w) / dot(r, z)
        p = [a + be * c for a, c in zip(w, p)]
        r, z = s, w
    return x
def cg(A, b, k): return pcg(A, b, [1] * len(b), k)
def steps(rule, f, t, y, h, n):
    t, y, h = num(t), num(y), num(h)
    for _ in range(n):
        y = rule(f, t, y, h)
        t += h
    return y
def euler(f, t, y, h, n=1): return steps(lambda f, t, y, h: y + h * f(t, y), f, t, y, h, n)
def rk2(f, t, y, h, n=1): return steps(lambda f, t, y, h: y + h * f(t + h / 2, y + h / 2 * f(t, y)), f, t, y, h, n)
def heun(f, t, y, h, n=1): return steps(lambda f, t, y, h: y + h / 2 * (f(t, y) + f(t + h, y + h * f(t, y))), f, t, y, h, n)
def rk4(f, t, y, h, n=1):
    def one(f, t, y, h):
        a = f(t, y)
        b = f(t + h / 2, y + h / 2 * a)
        c = f(t + h / 2, y + h / 2 * b)
        return y + h / 6 * (a + 2 * b + 2 * c + f(t + h, y + h * c))
    return steps(one, f, t, y, h, n)
def ieuler(f, t, y, h, n=1):
    def one(f, t, y, h):
        g = lambda v: v - y - h * f(t + h, v)
        return -g(F(0)) / (g(F(1)) - g(F(0)))
    return steps(one, f, t, y, h, n)
def lse(xs): return math.log(math.fsum(math.exp(float(x)) for x in xs))
def rel(got, true): return abs(F(got) - F(true)) / abs(F(true))
`;

/** A Python check, worked out with NM_PY: the value of `expr`, with Fractions as numbers. */
export const nmpy = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(NM_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with NM_PY: `expr` as a Fraction's text, such as "5/36". */
export const nmpyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(NM_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;

/** A Python check for an answer rounded to `places` decimal places, worked out with NM_PY. */
export const nmpyr = (expr: string, places = 3) =>
  `(lambda env: (exec(${JSON.stringify(NM_PY)}, env), round(float(eval(${JSON.stringify(expr)}, env)), ${places}))[1])({})`;

/** A list of numbers as Python source, kept exact as text: ["0.1", "2"]. */
export const pylist = (xs: readonly (number | string)[]) => `[${xs.map((x) => JSON.stringify(String(x))).join(", ")}]`;

/** A matrix as Python source, kept exact as text. */
export const pyrows = (rows: readonly (readonly (number | string)[])[]) => `[${rows.map(pylist).join(", ")}]`;

/** A power of ten in TeX. */
export const tens = (k: number) => (k === 0 ? "1" : k === 1 ? "10" : `10^{${k}}`);

/** A whole number as a superscript in plain text: ⁻¹². */
export const sup = (n: number) => String(n).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);

/** A matrix in TeX. */
export const matrixTex = (rows: readonly (readonly (number | string)[])[]) =>
  `\\begin{pmatrix} ${rows.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;

/** A vector in TeX, across: (1, 2, 3). */
export const vecTex = (xs: readonly (number | string)[]) => `(${xs.join(", ")})`;
