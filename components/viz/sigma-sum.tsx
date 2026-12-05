"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

/** A fraction in lowest terms, as [numerator, denominator]. */
type Frac = [number, number];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const reduce = ([p, q]: Frac): Frac => {
  const g = gcd(p, q) || 1;
  return [p / g, q / g];
};
const add = (a: Frac, b: Frac): Frac => reduce([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
const text = ([p, q]: Frac) => (q === 1 ? String(p) : `${p}/${q}`);

const TERMS = {
  k: { at: (k: number): Frac => [k, 1] },
  "2k − 1": { at: (k: number): Frac => [2 * k - 1, 1] },
  "k²": { at: (k: number): Frac => [k * k, 1] },
  "1/(k(k + 1))": { at: (k: number): Frac => [1, k * (k + 1)] },
} as const;
type Term = keyof typeof TERMS;
const NAMES = Object.keys(TERMS) as Term[];

/**
 * A sum in sigma notation, from k = a to k = b, written out term by term
 * with the running total under each. The count of terms is b − a + 1, and
 * for 1/(k(k + 1)) the totals show the telescoping pattern 1/a − 1/(b + 1).
 * Built for the lesson on sigma notation.
 */
export function SigmaSum() {
  const [term, setTerm] = useState<Term>("k²");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(5);
  const lo = Math.min(from, to);
  const t = TERMS[term];
  const ks = Array.from({ length: to - lo + 1 }, (_, i) => lo + i);
  const values = ks.map(t.at);
  const totals: Frac[] = [];
  values.forEach((v, i) => totals.push(i === 0 ? reduce(v) : add(totals[i - 1], v)));
  const total = totals.at(-1) ?? ([0, 1] as Frac);

  const moveFrom = (v: number) => {
    setFrom(v);
    if (v > to) setTo(v);
  };
  const moveTo = (v: number) => {
    setTo(v);
    if (v < from) setFrom(v);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Term" options={NAMES} value={term} onChange={setTerm} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="From k =" value={from} min={1} max={10} onChange={moveFrom} />
        <Slider code label="To k =" value={to} min={1} max={10} onChange={moveTo} />
      </div>
      <p className="flex items-center gap-2 text-body text-ink">
        <span className="sr-only">{`The sum from k = ${lo} to ${to} of ${term}`}</span>
        <span aria-hidden="true" className="inline-flex flex-col items-center font-mono text-mono-label leading-none">
          <span className="text-ink-secondary">{to}</span>
          <span className="text-h3 leading-none">Σ</span>
          <span className="text-ink-secondary">{`k = ${lo}`}</span>
        </span>
        <span aria-hidden="true" className="font-mono">
          {term === "k" || term === "k²" ? term : `(${term})`}
        </span>
      </p>
      <div tabIndex={0} className="overflow-x-auto" aria-label="Each term of the sum, and the running total after it">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">For each k, its term and the total so far</caption>
          <tbody>
            {[
              { name: "k", cells: ks.map(String) },
              { name: "Term", cells: values.map((v) => text(reduce(v))) },
              { name: "Total so far", cells: totals.map(text) },
            ].map((row, r) => (
              <tr key={row.name}>
                <th
                  scope="row"
                  className="py-2 pr-4 text-left font-mono text-mono-label font-normal whitespace-nowrap text-ink-faint uppercase"
                >
                  {row.name}
                </th>
                {row.cells.map((cell, i) => (
                  <td
                    key={i}
                    className={`min-w-12 border border-hairline px-2 py-1 text-center ${
                      r === 2 && i === row.cells.length - 1 ? "bg-active-fill text-active-ink" : "text-ink"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-small text-ink-secondary">
        The filled cell is the whole sum: the running total after the last term.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Number of terms">{`${to} − ${lo} + 1 = ${ks.length}`}</Reading>
        <Reading label="Sum">{text(total)}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {term === "1/(k(k + 1))"
          ? `Each term is 1/k − 1/(k + 1), so the middle parts cancel and the sum is 1/${lo} − 1/${to + 1} = ${text(total)}.`
          : `k runs from ${lo} to ${to}, ${ks.length} ${ks.length === 1 ? "value" : "values"} in all, and the ${ks.length} ${ks.length === 1 ? "term adds" : "terms add"} up to ${text(total)}.`}
      </p>
    </div>
  );
}
