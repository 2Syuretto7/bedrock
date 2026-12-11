/**
 * Graphs for the visuals of Functions and graphs: points sampled along a function's
 * curve, fractions in lowest terms, and numbers and rules written as the
 * lessons write them, with a true minus sign. Pure, and safe to send to the
 * browser; tests/unit/graphs.test.ts checks it.
 */

export type View = { xMin: number; xMax: number; yMin: number; yMax: number };

/** A function that may be undefined at some inputs, such as 1 ÷ x at 0. */
export type Rule = (x: number) => number | null;

/**
 * The curve of a function as SVG path data: sampled across the view, and
 * broken wherever the function is undefined or leaves the view far behind,
 * so a curve never joins across a gap.
 */
export function curvePath(f: Rule, view: View, toX: (x: number) => number, toY: (y: number) => number, steps = 240) {
  const span = view.yMax - view.yMin;
  const parts: string[] = [];
  let drawing = false;
  for (let i = 0; i <= steps; i++) {
    const x = view.xMin + ((view.xMax - view.xMin) * i) / steps;
    const y = f(x);
    if (y === null || !Number.isFinite(y) || y < view.yMin - span || y > view.yMax + span) {
      drawing = false;
      continue;
    }
    parts.push(`${drawing ? "L" : "M"}${toX(x).toFixed(2)} ${toY(y).toFixed(2)}`);
    drawing = true;
  }
  return parts.join(" ");
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** n ÷ d in lowest terms, with the sign on top; d is never 0. */
export function fraction(n: number, d: number): { n: number; d: number } {
  if (d === 0) throw new Error("A fraction cannot have 0 below the line");
  const g = gcd(n, d) || 1;
  const sign = d < 0 ? -1 : 1;
  return { n: (sign * n) / g, d: (sign * d) / g };
}

/** A number with a true minus sign: −3. */
export const minus = (text: string) => text.replace(/-/g, "−");

/** A number as the lessons write it: whole, or to two decimal places at most. */
export function num(x: number): string {
  const near = Math.round(x * 100) / 100;
  return minus(String(Object.is(near, -0) ? 0 : near));
}

/** n ÷ d as text in lowest terms: 3, −1/2. */
export function fractionText(n: number, d: number): string {
  const f = fraction(n, d);
  return minus(f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);
}

/** y = mx + c as text, for a gradient and an intercept given as fractions. */
export function lineText(m: { n: number; d: number }, c: { n: number; d: number }): string {
  const slope = fraction(m.n, m.d);
  const cut = fraction(c.n, c.d);
  const mx =
    slope.n === 0
      ? ""
      : slope.d === 1
        ? slope.n === 1
          ? "x"
          : slope.n === -1
            ? "−x"
            : `${minus(String(slope.n))}x`
        : `(${minus(`${slope.n}/${slope.d}`)})x`;
  if (!mx) return `y = ${fractionText(cut.n, cut.d)}`;
  if (cut.n === 0) return `y = ${mx}`;
  return `y = ${mx} ${cut.n < 0 ? "−" : "+"} ${fractionText(Math.abs(cut.n), cut.d)}`;
}

/** a·x² + b·x + c as text: x² − 4x + 3. */
export function quadraticText(a: number, b: number, c: number): string {
  const terms: string[] = [];
  const add = (k: number, letters: string) => {
    if (k === 0) return;
    const size = Math.abs(k) === 1 && letters ? "" : num(Math.abs(k));
    const body = `${size}${letters}`;
    if (terms.length === 0) terms.push(k < 0 ? `−${body}` : body);
    else terms.push(`${k < 0 ? "−" : "+"} ${body}`);
  };
  add(a, "x²");
  add(b, "x");
  add(c, "");
  return terms.length ? terms.join(" ") : "0";
}

/** (x − h)² + k as text, with the signs worked out: (x + 2)² − 1. */
export function vertexText(h: number, k: number, a = 1): string {
  const lead = a === 1 ? "" : a === -1 ? "−" : num(a);
  const square = h === 0 ? "x²" : `(x ${h > 0 ? "−" : "+"} ${num(Math.abs(h))})²`;
  if (k === 0) return `${lead}${square}`;
  return `${lead}${square} ${k < 0 ? "−" : "+"} ${num(Math.abs(k))}`;
}

/** The real roots of a·x² + b·x + c, smallest first: none, one repeated, or two. */
export function roots(a: number, b: number, c: number): number[] {
  const disc = b * b - 4 * a * c;
  if (disc < 0) return [];
  if (disc === 0) return [-b / (2 * a)];
  const r = Math.sqrt(disc);
  return [(-b - r) / (2 * a), (-b + r) / (2 * a)].sort((p, q) => p - q);
}

/** The coefficients of lead·(x − r₁)(x − r₂)…, highest power first. */
export function expandRoots(lead: number, rootList: readonly number[]): number[] {
  let c = [lead];
  for (const r of rootList) {
    const next: number[] = new Array(c.length + 1).fill(0);
    c.forEach((k, i) => {
      next[i] += k;
      next[i + 1] -= r * k;
    });
    c = next;
  }
  return c.map((v) => (Object.is(v, -0) ? 0 : v));
}

const POWERS = ["", "x", "x²", "x³", "x⁴", "x⁵", "x⁶"];

/** A polynomial as text from its coefficients, highest power first: x³ − 4x + 1. */
export function polynomialText(coefficients: readonly number[]): string {
  const n = coefficients.length - 1;
  const terms: string[] = [];
  coefficients.forEach((k, i) => {
    if (k === 0) return;
    const letters = POWERS[n - i];
    const size = Math.abs(k) === 1 && letters ? "" : num(Math.abs(k));
    const body = `${size}${letters}`;
    terms.push(terms.length === 0 ? (k < 0 ? `−${body}` : body) : `${k < 0 ? "−" : "+"} ${body}`);
  });
  return terms.length ? terms.join(" ") : "0";
}

/** A polynomial's value at x, from its coefficients, highest power first. */
export function evaluate(coefficients: readonly number[], x: number): number {
  const v = coefficients.reduce((total, k) => total * x + k, 0);
  return Object.is(v, -0) ? 0 : v;
}

/** lead·(x − r₁)(x − r₂)… as text, a repeated factor written once with its power: −(x − 1)²(x + 2). */
export function factorisedText(lead: number, rootList: readonly number[]): string {
  const counts = new Map<number, number>();
  for (const r of [...rootList].sort((p, q) => p - q)) counts.set(r, (counts.get(r) ?? 0) + 1);
  const power = (k: number) => (k === 1 ? "" : (POWERS[k]?.slice(1) ?? `^${k}`));
  const factors = [...counts].map(([r, k]) =>
    r === 0 ? `x${power(k)}` : `(x ${r > 0 ? "−" : "+"} ${num(Math.abs(r))})${power(k)}`,
  );
  const front = lead === 1 ? "" : lead === -1 ? "−" : num(lead);
  return `${front}${factors.join("")}`;
}

/** Which way a polynomial's graph heads at its two ends, from its degree and its leading coefficient. */
export function endsText(degree: number, lead: number): string {
  const right = lead > 0 ? "rises" : "falls";
  const left = degree % 2 === 0 ? right : right === "rises" ? "falls" : "rises";
  return left === right ? `${right} at both ends` : `${left} to the left and ${right} to the right`;
}

/** An axis drawn to an ordinary scale, or to a logarithmic one in base 10. */
export type Scale = "linear" | "log";

/** Where a value sits along an axis of a scale: itself, or its logarithm to base 10. */
export const place = (scale: Scale, v: number) => (scale === "log" ? Math.log10(v) : v);

/** The value at a place along an axis of a scale: the place itself, or 10 to its power. */
export const unplace = (scale: Scale, p: number) => (scale === "log" ? 10 ** p : p);

/**
 * Whether a curve, drawn over x from `from` to `to` on axes of the given
 * scales, is a straight line there, and its gradient from end to end as the
 * axes measure it. Straight means the gradient between each pair of
 * neighbouring points is the same along the whole curve.
 */
export function straightness(
  f: (x: number) => number,
  across: Scale,
  up: Scale,
  from: number,
  to: number,
  samples = 48,
): { straight: boolean; gradient: number } {
  const a = place(across, from);
  const b = place(across, to);
  const points = Array.from({ length: samples + 1 }, (_, i) => {
    const p = a + ((b - a) * i) / samples;
    return [p, place(up, f(unplace(across, p)))] as const;
  });
  const slopes = points.slice(1).map(([p, q], i) => (q - points[i][1]) / (p - points[i][0]));
  const gradient = (points[samples][1] - points[0][1]) / (b - a);
  const straight = slopes.every((s) => Math.abs(s - gradient) <= 1e-6 * (1 + Math.abs(gradient)));
  return { straight, gradient };
}

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
};

/** The mark for a power of ten on a log axis: 0.01, 1, 1000, and 10⁴ or 10⁻⁴ beyond them. */
export function decadeText(n: number): string {
  if (n >= 0 && n <= 3) return String(10 ** n);
  if (n < 0 && n >= -3) return `0.${"0".repeat(-n - 1)}1`;
  return `10${[...String(n)].map((c) => SUPERSCRIPT[c]).join("")}`;
}

/** The smallest of 1, 2, 5 or 10 times a power of ten that is not less than x, for the top of an ordinary axis. */
export function niceCeiling(x: number): number {
  if (x <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(x));
  const step = [1, 2, 5, 10].find((m) => m * power >= x * (1 - 1e-12)) ?? 10;
  return Number((step * power).toPrecision(12));
}

/** A power law y = xᵏ as text, with a negative or fractional power in brackets: y = x^(−0.5). */
export function powerLawText(k: number): string {
  if (k === 0) return "y = 1";
  if (k === 1) return "y = x";
  return `y = x^${Number.isInteger(k) && k > 0 ? num(k) : `(${num(k)})`}`;
}
