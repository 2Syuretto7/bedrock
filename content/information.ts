/**
 * Helpers for the generators of Information theory, and the Python the
 * checks work answers out with, independently of the generators. STATS_PY
 * comes first, so every helper of Statistics, Probability and Multivariable
 * calculus is there too: exact Fractions, joint laws, Romberg integration
 * and exact linear algebra.
 */
import { STATS_PY } from "@/content/statistics";
import type { Rng } from "@/engine/review/random";
export { exact, offered, q, say, typed } from "@/content/optimisation";
export { draw, frac, listed, opt, pick, round, dec, three } from "@/content/statistics";
export { binaryEntropy, crossEntropy, entropy, kl, lg, surprise } from "@/lib/viz/information";

/**
 * Information theory in Python for the checks. Probabilities are Fractions,
 * written as text such as "1/4" or "0.2", and logarithms are base 2 unless
 * a name says nats. `kl` and `ce` are infinite where q rules out something
 * p can do. A joint law is a table with a row for each x: `mi` is the KL
 * divergence of the table from the product of its marginals, so a mutual
 * information the generator found from entropies is checked another way.
 * A channel is a table of P(y | x), and `cap` finds its capacity by raising
 * mutual information over the input, never by a formula. `best` finds the
 * least average length of any prefix code by trying every list of lengths
 * that Kraft allows, not by Huffman's algorithm. `rate` finds the entropy
 * rate of a chain as the extra entropy of a third symbol after two.
 * `interval`, `shortest` and `decode` are an arithmetic coder in exact
 * Fractions, and `dent` and `dkl` integrate densities by Romberg's rule.
 */
export const INFO_PY =
  STATS_PY +
  String.raw`
def fr(ps): return [num(p) for p in ps]
def dist(ws): return [F(w) / sum(F(v) for v in ws) for w in ws]
def bits(p): return -math.log2(num(p)) + 0.0
def ent(ps): return math.fsum(float(p) * bits(p) for p in fr(ps) if p > 0)
def nats(ps): return math.fsum(-float(p) * math.log(p) for p in fr(ps) if p > 0)
def ce(p, q):
    p, q = fr(p), fr(q)
    if any(a > 0 and b == 0 for a, b in zip(p, q)):
        return math.inf
    return math.fsum(float(a) * bits(b) for a, b in zip(p, q) if a > 0)
def kl(p, q):
    p, q = fr(p), fr(q)
    if any(a > 0 and b == 0 for a, b in zip(p, q)):
        return math.inf
    return math.fsum(float(a) * math.log2(a / b) for a, b in zip(p, q) if a > 0)
def joint(rows):
    t = sum(F(c) for r in rows for c in r)
    return [[F(c) / t for c in r] for r in rows]
def flat(T): return [p for r in T for p in r]
def mx(T): return [sum(r) for r in T]
def my(T): return [sum(c) for c in zip(*T)]
def hygx(T): return math.fsum(float(sum(r)) * ent([p / sum(r) for p in r]) for r in T if sum(r) > 0)
def hxgy(T): return hygx([list(c) for c in zip(*T)])
def mi(T): return kl(flat(T), [a * b for a in mx(T) for b in my(T)])
def bsc(f): return [[1 - num(f), num(f)], [num(f), 1 - num(f)]]
def bec(e): return [[1 - num(e), num(e), 0], [0, num(e), 1 - num(e)]]
def through(px, W): return [[num(p) * num(w) for w in r] for p, r in zip(px, W)]
def after(W, V): return [[sum(num(a) * num(V[k][j]) for k, a in enumerate(r)) for j in range(len(V[0]))] for r in W]
def cap(W):
    f = lambda p: mi(through([1 - p, p], W))
    return f(argmax(f, 1e-9, 1 - 1e-9))
def kraft(ls, r=2): return sum(F(1, r ** l) for l in ls)
def free(ws): return all(not b.startswith(a) for i, a in enumerate(ws) for j, b in enumerate(ws) if i != j)
def ways(ws, s): return 1 if s == "" else sum(ways(ws, s[len(w):]) for w in ws if s.startswith(w))
def avg_len(ps, ls): return sum(num(p) * l for p, l in zip(ps, ls))
def best(ws, most=6):
    ws = sorted((F(w) for w in ws), reverse=True)
    return min(sum(w * l for w, l in zip(ws, ls)) for ls in itertools.combinations_with_replacement(range(1, most + 1), len(ws)) if kraft(ls) <= 1)
def station(P): return (lambda v: [x / sum(v) for x in v])(null([[num(P[j][i]) - (i == j) for j in range(len(P))] for i in range(len(P))])[0])
def runs(P, n):
    s = station(P)
    return [s[w[0]] * math.prod(num(P[a][b]) for a, b in zip(w, w[1:])) for w in itertools.product(range(len(P)), repeat=n)]
def rate(P): return ent(runs(P, 3)) - ent(runs(P, 2))
def interval(model, msg):
    lo, w = F(0), F(1)
    for c in msg:
        lo += w * sum((num(p) for k, p in model.items() if k < c), F(0))
        w *= num(model[c])
    return [lo, lo + w]
def shortest(lo, hi):
    k = 0
    while True:
        m = math.ceil(F(lo) * 2 ** k)
        if F(m + 1, 2 ** k) <= hi:
            return format(m, "0%db" % k) if k else ""
        k += 1
def decode(model, bits_, n):
    x, out_ = F(int(bits_, 2), 2 ** len(bits_)), ""
    for _ in range(n):
        out_ += next(c for c in sorted(model) if interval(model, out_ + c)[0] <= x < interval(model, out_ + c)[1])
    return out_
def perp(ps): return 2 ** (math.fsum(bits(p) for p in ps) / len(ps))
def npdf(m, s): return lambda x: math.exp(-((float(x) - float(m)) / float(s)) ** 2 / 2) / (float(s) * math.sqrt(2 * math.pi))
def dent(f, a, b, m=12): return romberg(lambda x: (lambda y: -y * math.log(y) if y > 0 else 0.0)(f(x)), float(a), float(b), m)
def dkl(f, g, a, b, m=12): return romberg(lambda x: (lambda y, z: y * math.log(y / z) if y > 0 else 0.0)(f(x), g(x)), float(a), float(b), m)
def cells(G, lo, hi, w): return ent([G(lo + (i + 1) * w) - G(lo + i * w) for i in range(round((hi - lo) / w))])
`;

/** A Python check, worked out with INFO_PY: the value of `expr`, with Fractions as numbers. */
export const infopy = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(INFO_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with INFO_PY: `expr` as a Fraction's text, such as "5/36". */
export const infopyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(INFO_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;

/** A Python check for an answer rounded to `places` decimal places, worked out with INFO_PY. */
export const infopyr = (expr: string, places = 3) =>
  `(lambda env: (exec(${JSON.stringify(INFO_PY)}, env), round(float(eval(${JSON.stringify(expr)}, env)), ${places}))[1])({})`;

/** A Python list of chances as text, so that they stay exact Fractions: ["0.5", "1/4"]. */
export const pylist = (xs: readonly (number | string)[]) => `[${xs.map((x) => JSON.stringify(String(x))).join(", ")}]`;

/**
 * True when x rounds to `places` places without doubt: it is not so near a
 * halfway point that a value the learner rounded on the way could tip it.
 */
export function clearlyRounds(x: number, places: number, margin = 0.1): boolean {
  const scaled = Math.abs(x) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) > margin;
}

/** Every list of n powers of ½, from ½ to 1/2ᵐ and largest first, that adds to 1, as the powers: [1, 2, 2] is ½, ¼, ¼. */
export function halvings(n: number, most: number): number[][] {
  const found: number[][] = [];
  const build = (powers: number[], left: number, from: number) => {
    if (powers.length === n) {
      if (left === 0) found.push(powers);
      return;
    }
    for (let k = from; k <= most; k++) {
      if (2 ** -k <= left) build([...powers, k], left - 2 ** -k, k);
    }
  };
  build([], 1, 1);
  return found;
}

/** 1/2ᵏ in TeX: \frac12, \frac14, \frac{1}{16}. */
export const half = (k: number) => (k === 0 ? "1" : 2 ** k < 10 ? `\\frac1${2 ** k}` : `\\frac{1}{${2 ** k}}`);

/** 1/2ᵏ as text for an explanation: 1/8. */
export const halfText = (k: number) => (k === 0 ? "1" : `1/${2 ** k}`);

/** Chances that are powers of ½, in TeX, with "and" before the last. */
export function chances(powers: readonly number[]): string {
  const all = powers.map((k) => `$${half(k)}$`);
  return `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
}

/** Some of a list, in a random order. */
export const some = <T>(rng: Rng, xs: readonly T[], n: number) => rng.shuffle([...xs]).slice(0, n);

/** A joint table of X and Y in TeX, a row for each value of X: cells as TeX, and the values from 0 unless given. */
export function jointTex(
  cells: readonly (readonly string[])[],
  xs?: readonly string[],
  ys?: readonly string[],
): string {
  const across = cells[0].map((_, j) => `Y{=}${ys?.[j] ?? j}`).join(" & ");
  const rows = cells.map((row, i) => `X{=}${xs?.[i] ?? i} & ${row.join(" & ")}`).join(" \\\\[3pt] ");
  return `$\\begin{array}{c|${"c".repeat(cells[0].length)}} & ${across} \\\\ \\hline ${rows} \\end{array}$`;
}
