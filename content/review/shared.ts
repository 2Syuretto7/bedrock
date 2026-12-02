/**
 * Small helpers for the review generators: exact arithmetic, and Python's
 * way of printing numbers, so a generated key matches what Python prints.
 * The content tests check every generator against real Python.
 */
import type { Rng } from "@/engine/review/random";

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

/** Python's floor division and remainder, which round towards minus infinity. */
export const pyDiv = (a: number, b: number) => Math.floor(a / b);
export const pyMod = (a: number, b: number) => a - b * Math.floor(a / b);

/**
 * How Python prints a float between 1e-4 and 1e16: the shortest decimal
 * that reads back as the same float, with .0 on whole numbers. Outside that
 * range Python switches to scientific notation, so generators stay inside it.
 */
export function pyFloat(x: number): string {
  const size = Math.abs(x);
  if (size !== 0 && (size < 1e-4 || size >= 1e16)) throw new RangeError(`pyFloat is only for plain floats, not ${x}`);
  const text = String(x);
  return Number.isInteger(x) ? `${text}.0` : text;
}

/** A whole number with commas between thousands, as the lessons write them. */
export const commas = (n: number) => n.toLocaleString("en-US");

/** A whole number for LaTeX, with braced commas so they add no space: 1{,}500{,}000. */
export const texNumber = (n: number) => (n < 0 ? "-" : "") + commas(Math.abs(n)).split(",").join("{,}");

/** The option for code that prints this text. */
export const prints = (text: string) => `It prints \`${text}\``;

/** The option for code that stops with this error. */
export const stops = (error: string) => `It stops with \`${error}\``;

/** A fraction in LaTeX, in simplest form, with the sign in front. */
export function texFraction(numerator: number, denominator: number): string {
  const g = gcd(numerator, denominator);
  let p = numerator / g;
  let q = denominator / g;
  if (q < 0) {
    p = -p;
    q = -q;
  }
  if (q === 1) return String(p);
  return p < 0 ? `-\\frac{${-p}}{${q}}` : `\\frac{${p}}{${q}}`;
}

/** The same fraction as plain text, such as 3/4 or −5/12. */
export function plainFraction(numerator: number, denominator: number): string {
  const g = gcd(numerator, denominator);
  let p = numerator / g;
  let q = denominator / g;
  if (q < 0) {
    p = -p;
    q = -q;
  }
  const sign = p < 0 ? "−" : "";
  return q === 1 ? `${sign}${Math.abs(p)}` : `${sign}${Math.abs(p)}/${q}`;
}

/** A minus sign for prose: −7 rather than -7. */
export const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** Short lower-case words for names and strings in generated code. */
export const WORDS = [
  "model",
  "token",
  "layer",
  "python",
  "matrix",
  "vector",
  "kernel",
  "tensor",
  "signal",
  "neuron",
  "gradient",
  "bedrock",
  "dataset",
  "sample",
  "weights",
  "attention",
  "softmax",
  "encoder",
  "decoder",
  "compute",
] as const;

/** Variable names for generated programs. */
export const NAMES = ["a", "b", "c", "x", "y", "n", "total", "count", "steps", "score"] as const;

/** Two different picks from a list. */
export function two<T>(rng: Rng, xs: readonly T[]): [T, T] {
  const [first, second] = rng.shuffle(xs);
  return [first, second];
}
