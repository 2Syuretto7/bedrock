/**
 * Polynomials for the calculus lessons' generators, written once three
 * ways: as TeX for a prompt, as Python for a check, and as plain text with
 * superscripts for an explanation. Coefficients run from the highest power
 * down, so [1, -3, 2] is x² − 3x + 2.
 */

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k: number) => String(k).replace(/\d/g, (d) => SUPERSCRIPTS[Number(d)]);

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
