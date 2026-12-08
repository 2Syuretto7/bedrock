"use client";

import { useState } from "react";
import { EUCLID_TOP, extendedEuclid, inverseMod } from "@/lib/viz/discrete";
import { Slider } from "./controls";

/** A whole number as a term of a sum, with its sign spelled out: + 3 × 12, − 2 × 12. */
const term = (coefficient: number, n: number, first = false) => {
  const sign = coefficient < 0 ? "−" : "+";
  const size = `${Math.abs(coefficient)} × ${n}`;
  return first ? `${coefficient < 0 ? "−" : ""}${size}` : `${sign} ${size}`;
};

/**
 * Euclid's algorithm run with its book-keeping: each row a remainder r,
 * the quotient q that made it, and the s and t that write it as s·a + t·b.
 * The last remainder before 0 is gcd(a, b), so its row is Bézout's
 * identity; when it is 1, s and t give the inverses of a and b modulo each
 * other. Built for the lesson on Bézout and congruences.
 */
export function EuclidTable() {
  const [a, setA] = useState(35);
  const [b, setB] = useState(12);
  const { rows, gcd, s, t } = extendedEuclid(a, b);
  const last = rows.length - 2;
  const inverseOfA = b > 1 ? inverseMod(a, b) : null;
  const inverseOfB = a > 1 ? inverseMod(b, a) : null;
  const inverses = [
    inverseOfB === null ? null : `${b} × ${inverseOfB} ≡ 1 (mod ${a})`,
    inverseOfA === null ? null : `${a} × ${inverseOfA} ≡ 1 (mod ${b})`,
  ].filter((x) => x !== null);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="a" code value={a} min={1} max={EUCLID_TOP} onChange={setA} />
        <Slider label="b" code value={b} min={1} max={EUCLID_TOP} onChange={setB} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            Each remainder of Euclid&rsquo;s algorithm, the quotient that made it, and how it is made from a and b
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                r
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                q
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                s
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                t
              </th>
              <th scope="col" className="py-1 font-normal">
                r = s × a + t × b
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`border-b border-hairline ${i === last ? "bg-active-fill text-active-ink" : "text-ink"}`}
              >
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {row.r}
                  {i === last ? <span className="sr-only"> (the greatest common divisor)</span> : null}
                </th>
                <td className="py-1 pr-4">{row.q ?? "–"}</td>
                <td className="py-1 pr-4">{row.s}</td>
                <td className="py-1 pr-4">{row.t}</td>
                <td className="py-1 whitespace-nowrap">
                  {row.r} = {term(row.s, a, true)} {term(row.t, b)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`gcd(${a}, ${b}) = ${gcd} = ${term(s, a, true)} ${term(t, b)}. `}
        {gcd !== 1
          ? `Since it is ${gcd}, not 1, every combination of ${a} and ${b} is a multiple of ${gcd}, so neither has an inverse modulo the other.`
          : inverses.length > 0
            ? `Since it is 1, ${inverses.join(" and ")}: the row gives the inverses.`
            : `Since it is 1, ${a} and ${b} are coprime.`}
      </p>
    </div>
  );
}
