/**
 * Polynomials for the calculus lessons' generators, written once three
 * ways: as TeX for a prompt, as Python for a check, and as plain text with
 * superscripts for an explanation. Coefficients run from the highest power
 * down, so [1, -3, 2] is x² − 3x + 2.
 */
import type { Rng } from "@/engine/review/random";

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** A whole number in superscript digits, such as ³ or ¹². */
export const sup = (k: number) => String(k).replace(/\d/g, (d) => SUPERSCRIPTS[Number(d)]);

type Term = { c: number; k: number };

function terms(coeffs: readonly number[]): Term[] {
  const top = coeffs.length - 1;
  return coeffs.map((c, i) => ({ c, k: top - i })).filter((t) => t.c !== 0);
}

function write(coeffs: readonly number[], power: (k: number) => string, times: string, minus: string): string {
  const ts = terms(coeffs);
  if (ts.length === 0) return "0";
  return ts
    .map((t, i) => {
      const size = Math.abs(t.c);
      const body = t.k === 0 ? String(size) : `${size === 1 ? "" : `${size}${times}`}${power(t.k)}`;
      if (i === 0) return t.c < 0 ? `${minus}${body}` : body;
      return `${t.c < 0 ? ` ${minus} ` : " + "}${body}`;
    })
    .join("");
}

/** A polynomial in x as TeX, such as x^{2} - 3x + 2. */
export const polyTex = (coeffs: readonly number[], v = "x") =>
  write(coeffs, (k) => (k === 1 ? v : `${v}^{${k}}`), "", "-");

/** A polynomial in x as Python, such as x ** 2 - 3 * x + 2. */
export const polyPython = (coeffs: readonly number[], v = "x") =>
  write(coeffs, (k) => (k === 1 ? v : `${v} ** ${k}`), " * ", "-");

/** A polynomial in x as plain text, such as x² − 3x + 2. */
export const polyText = (coeffs: readonly number[], v = "x") =>
  write(coeffs, (k) => (k === 1 ? v : `${v}${sup(k)}`), "", "−");

/** A polynomial's value at x. */
export const polyAt = (coeffs: readonly number[], x: number) => coeffs.reduce((acc, c) => acc * x + c, 0);

/** The product of two polynomials. */
export function polyTimes(a: readonly number[], b: readonly number[]): number[] {
  const out = Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/** A signed number as text with a true minus sign, such as −3. */
export const signed = (n: number) => String(n).replace("-", "−");

/** A polynomial's derivative, coefficients from the highest power down. */
export function differentiate(coeffs: readonly number[]): number[] {
  const top = coeffs.length - 1;
  const out = coeffs.slice(0, -1).map((c, i) => c * (top - i));
  return out.length === 0 ? [0] : out;
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** A fraction in lowest terms as the checker writes it: a whole number, or \frac with any minus sign in front. */
export function fractionTex(p: number, q: number): string {
  const g = gcd(p, q) || 1;
  let [n, d] = [p / g, q / g];
  if (d < 0) [n, d] = [-n, -d];
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
}

/** A fraction in lowest terms as plain text, such as 3/4 or −1/2. */
export function fractionText(p: number, q: number): string {
  const g = gcd(p, q) || 1;
  let [n, d] = [p / g, q / g];
  if (d < 0) [n, d] = [-n, -d];
  return d === 1 ? signed(n) : `${signed(n)}/${d}`;
}

/** A number as it is typed: at most `places` decimals, without float noise. */
export const rounded = (x: number, places = 3) => {
  const r = Number(x.toFixed(places));
  return Object.is(r, -0) ? 0 : r;
};

/** Python's math module, for a check written as one expression. */
export const MATH = "__import__('math')";

/** Python for f'(x) by a five-point difference, accurate to about 1e-12 for the smooth functions here. */
export const slopePython = (f: string, x: string, h = "1e-3") =>
  `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(${f}, ${x}, ${h})`;

/**
 * Python for the c in (lo, hi) where f' equals the slope of f's chord over
 * [a, b], by bisection on f' minus that slope; f' minus the slope must
 * change sign once between lo and hi.
 */
export const meanPointPython = (f: string, a: number, b: number, lo: number, hi: number) =>
  `(lambda f, m: __import__('functools').reduce(lambda ab, _: (ab[0], (ab[0] + ab[1]) / 2) if (${slopePython("f", "(ab[0] + ab[1]) / 2")} - m) * (${slopePython("f", `${lo}`)} - m) < 0 else ((ab[0] + ab[1]) / 2, ab[1]), range(60), (${lo}, ${hi}))[0])(${f}, ((${f})(${b}) - (${f})(${a})) / (${b} - ${a}))`;

/** Python's Fraction, for checks worked in exact arithmetic. */
export const FRACTION = "__import__('fractions').Fraction";

/**
 * Python for f''(x) by a second difference with h a millionth, in exact
 * fractions when f is a polynomial and x a Fraction: exact for a cubic,
 * and within 1e-11 for a quartic.
 */
export const bendPython = (f: string, x: string) =>
  `(lambda f, x, h: (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2)(${f}, ${x}, ${FRACTION}(1, 10 ** 6))`;

/** Python's cmath module, for functions of a complex number. */
export const CMATH = "__import__('cmath')";

/**
 * Python for the coefficient of x to the k in the Taylor series of f about
 * 0, worked out from f's values on a circle of radius r in the complex
 * plane: Cauchy's formula by the trapezium rule, accurate to rounding when
 * f has no singularity on or inside the circle. f must take complex
 * numbers, as cmath's functions do.
 */
export const taylorCoefficientPython = (f: string, k: number | string, r = 0.5) =>
  `(lambda cm, f, k, r, N: sum(f(r * cm.rect(1, 2 * cm.pi * j / N)) * cm.rect(1, -2 * cm.pi * j * k / N) for j in range(N)).real / N / r ** k)(${CMATH}, ${f}, ${k}, ${r}, 64)`;

/**
 * Python for the limit of g(h) as h tends to 0, worked out from values of g
 * near 0 alone: the average of g(h) and g(-h) loses the odd powers of h,
 * and one Richardson step loses the h squared term. Accurate to about 1e-11
 * when g is computed without cancellation (expm1, log1p, a sine for 1 - cos).
 */
export const limitAtZero = (g: string, h = 2e-4) =>
  `(lambda G: (4 * G(${h / 2}) - G(${h})) / 3)(lambda h: ((${g})(h) + (${g})(-h)) / 2)`;

/**
 * Python for the integral of f from a to b by Simpson's rule with n strips
 * (n even), in exact fractions when f is a polynomial: exact for a cubic,
 * and for a function made of straight pieces whose corners fall on even
 * points. With a few thousand strips it is accurate to about 1e-12 for
 * the smooth functions here.
 */
export const simpsonPython = (f: string, a: number | string, b: number | string, n = 2) =>
  `float((lambda f, a, b, n: (b - a) / (3 * n) * (f(a) + f(b) + sum((4 if k % 2 else 2) * f(a + k * (b - a) / n) for k in range(1, n))))(${f}, ${FRACTION}(${a}), ${FRACTION}(${b}), ${n}))`;

/**
 * Python for the integral of f from a to b by Simpson's rule in floats,
 * with no antiderivative used: within about 1e-11 for the smooth functions
 * here, on intervals of moderate length.
 */
export const integralPython = (f: string, a: number | string, b: number | string, n = 20000) =>
  `(lambda f, a, b, n: (b - a) / (3 * n) * (f(a) + f(b) + sum((4 if k % 2 else 2) * f(a + k * (b - a) / n) for k in range(1, n))))(${f}, ${a}, ${b}, ${n})`;

/**
 * Python for the derivative at x of the area under f from lo to hi, where
 * lo and hi are Python in x: a central difference of one-panel Simpson
 * areas in exact fractions, with no fundamental theorem used. It is exact
 * but for a term in h² = 1e-16 when f is a polynomial of degree at most
 * three and lo and hi are polynomials.
 */
export const areaSlopePython = (f: string, lo: string, hi: string, x: number | string) =>
  `(lambda A, x, h: float((A(x + h) - A(x - h)) / (2 * h)))(lambda x: (lambda f, a, b: (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b)))(${f}, ${lo}, ${hi}), ${FRACTION}(${x}), ${FRACTION}(1, 10 ** 8))`;

/** A whole number from lo to hi other than those listed. */
export function other(rng: Rng, lo: number, hi: number, not: number[]): number {
  for (;;) {
    const n = rng.int(lo, hi);
    if (!not.includes(n)) return n;
  }
}

/** A fraction that cancels at x = r: its top, its bottom, the factor left after cancelling, and its limit. */
export function cancelling(rng: Rng): {
  top: number[];
  r: number;
  left: string;
  leftPython: string;
  limit: number;
  slip: number;
} {
  const r = other(rng, -6, 6, [0]);
  if (rng.int(0, 2) === 0) {
    // (x³ − r³) / (x − r) = x² + rx + r².
    return {
      top: [1, 0, 0, -(r ** 3)],
      r,
      left: polyText([1, r, r * r]),
      leftPython: polyPython([1, r, r * r]),
      limit: 3 * r * r,
      slip: r * r,
    };
  }
  const s = other(rng, -7, 7, [r]);
  return {
    top: polyTimes([1, -r], [1, -s]),
    r,
    left: polyText([1, -s]),
    leftPython: polyPython([1, -s]),
    limit: r - s,
    slip: r + s,
  };
}
