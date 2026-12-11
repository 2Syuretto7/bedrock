/**
 * Intervals for the inequality questions: a set of solutions written in
 * interval notation as LaTeX, such as $[-2,4)$ or
 * $(-\infty,-1)\cup[3,\infty)$, and the Python that works the same set out
 * by testing the condition at every half and every quarter between −50 and
 * 50, so a bank check never takes the algebra on trust.
 */

/** One end of an interval: a number, or null for no end on that side. */
type End = number | null;
/** A stretch of the line, each end in or out, or a single point. */
export type Piece = { lo: End; hi: End; loIn?: boolean; hiIn?: boolean } | { point: number };

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** A number as the checks write it: -3, or \frac{7}{2} for a half, -\frac{1}{4} for a quarter. */
export function endTex(n: number): string {
  if (Number.isInteger(n)) return String(n);
  const q = Number.isInteger(n * 2) ? 2 : 4;
  const p = Math.round(n * q);
  const g = gcd(p, q);
  return `${p < 0 ? "-" : ""}\\frac{${Math.abs(p) / g}}{${q / g}}`;
}

/** The set as interval notation in LaTeX, between dollars, as a word answer. */
export function intervalTex(pieces: Piece[]): string {
  if (pieces.length === 0) return "$\\varnothing$";
  const one = (piece: Piece) => {
    if ("point" in piece) return `\\{${endTex(piece.point)}\\}`;
    const left = piece.lo === null ? "(-\\infty" : `${piece.loIn ? "[" : "("}${endTex(piece.lo)}`;
    const right = piece.hi === null ? "\\infty)" : `${endTex(piece.hi)}${piece.hiIn ? "]" : ")"}`;
    return `${left},${right}`;
  };
  return `$${pieces.map(one).join("\\cup")}$`;
}

/** The Python that writes a condition's set of solutions as intervalTex does. */
const PY_INTERVAL = String.raw`from fractions import Fraction as F
def end(v):
    if v.denominator == 1:
        return str(v.numerator)
    return ("-" if v < 0 else "") + "\\frac{%d}{%d}" % (abs(v.numerator), v.denominator)
def interval(f):
    pts = [F(k, 4) for k in range(-200, 201)]
    samples = [pts[0] - F(1, 8)]
    for p in pts:
        samples += [p, p + F(1, 8)]
    inside = [bool(f(s)) for s in samples]
    n, i, pieces = len(samples), 0, []
    while i < n:
        if not inside[i]:
            i += 1
            continue
        j = i
        while j + 1 < n and inside[j + 1]:
            j += 1
        if i % 2 == 1 and i == j:
            pieces.append("\\{" + end(samples[i]) + "\\}")
        else:
            left = "(-\\infty" if i == 0 else ("[" + end(samples[i]) if i % 2 == 1 else "(" + end(samples[i - 1]))
            right = "\\infty)" if j == n - 1 else (end(samples[j]) + "]" if j % 2 == 1 else end(samples[j + 1]) + ")")
            pieces.append(left + "," + right)
        i = j + 1
    return "$" + "\\cup".join(pieces) + "$" if pieces else "$\\varnothing$"
`;

/** A bank check: the set where a Python condition in x holds, as interval notation. */
export function intervalCheck(condition: string): string {
  return `(lambda g: (exec(${JSON.stringify(PY_INTERVAL)}, g), g["interval"](lambda x: ${condition}))[1])({})`;
}

/**
 * A bank check for a question whose answer is one of several sentences:
 * the one, of the labels given with their Python conditions, whose set of
 * solutions is the interval named.
 */
export function pickIntervalCheck(target: string, options: [label: string, condition: string][]): string {
  const pairs = options.map(([label, condition]) => `(${JSON.stringify(label)}, lambda x: ${condition})`).join(", ");
  return `(lambda g: (exec(${JSON.stringify(PY_INTERVAL)}, g), [w for w, f in [${pairs}] if g["interval"](f) == ${JSON.stringify(target)}][0])[1])({})`;
}
