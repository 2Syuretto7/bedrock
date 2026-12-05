/**
 * Helpers for the algebra generators: an expression as a list of terms,
 * written as LaTeX for the page and as Python for the bank's checks, so
 * the two always say the same thing. A term is a coefficient and the
 * letters it multiplies, with powers written x^2, such as [3, "x^2"],
 * [-1, "xy"] or [7, ""] for a plain number.
 */
import type { Rng } from "@/engine/review/random";

export type Term = readonly [coefficient: number, letters: string];

/** A term's letters as LaTeX, and as a Python product: "x^2y" is x**2*y. */
const pythonLetters = (letters: string) =>
  [...letters.matchAll(/([a-z])(?:\^(\d+))?/g)]
    .map(([, name, power]) => (power ? `${name}**${power}` : name))
    .join("*");

/** The terms as LaTeX with 1x written x and terms that are 0 left out, such as 3x^2-x+4. */
export function tex(terms: readonly Term[]): string {
  const shown = terms.filter(([c]) => c !== 0);
  if (shown.length === 0) return "0";
  return shown
    .map(([c, letters], i) => {
      const size = Math.abs(c);
      const body = letters === "" ? String(size) : `${size === 1 ? "" : size}${letters}`;
      if (i === 0) return c < 0 ? `-${body}` : body;
      return c < 0 ? `-${body}` : `+${body}`;
    })
    .join("");
}

/** The same with spaces round + and −, for prompts: 3x^2 - x + 4. */
export const texSpaced = (terms: readonly Term[]) => tex(terms).replace(/(?<=.)([+-])/g, " $1 ");

/** The terms as a Python expression, for a bank check. */
export function python(terms: readonly Term[]): string {
  const shown = terms.filter(([c]) => c !== 0);
  if (shown.length === 0) return "0";
  return shown.map(([c, letters]) => (letters === "" ? `(${c})` : `(${c})*${pythonLetters(letters)}`)).join(" + ");
}

/** Like terms added together, kinds in the order they first appear. */
export function collect(terms: readonly Term[]): Term[] {
  const order: string[] = [];
  const sums = new Map<string, number>();
  for (const [c, letters] of terms) {
    if (!sums.has(letters)) order.push(letters);
    sums.set(letters, (sums.get(letters) ?? 0) + c);
  }
  return order.map((letters) => [sums.get(letters)!, letters] as const);
}

/**
 * LaTeX from tex() as plain text for an explanation: x^2 as x², and minus
 * signs as −, leaving the hyphen in words such as x-axis and y-coordinate.
 */
export const plain = (latex: string) =>
  latex
    .replace(/\^2/g, "²")
    .replace(/\^3/g, "³")
    .replace(/\^4/g, "⁴")
    .replace(/-/g, "−")
    .replace(/\b([xy])−(ax[ie]s|coordinates?|intercepts?)\b/g, "$1-$2");

/** A number put in for a letter, in brackets when it is negative: (−3). */
export const put = (n: number) => (n < 0 ? `(${n})` : String(n));

/** A whole number from lo to hi that is not 0. */
export function nonZero(rng: Rng, lo: number, hi: number): number {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n !== 0) return n;
  }
}

/** Distinct answers other than the right one, for a question's named mistakes. */
export const mistakes = (right: string, wrong: string[]) =>
  [...new Set(wrong)].filter((w) => w.replace(/\s/g, "") !== right.replace(/\s/g, ""));
