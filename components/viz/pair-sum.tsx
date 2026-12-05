"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const sub = (k: number) =>
  String(k)
    .split("")
    .map((c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)])
    .join("");
const show = (v: number) => (v < 0 ? `−${-v}` : String(v));

/**
 * An arithmetic series written forwards, and again backwards beneath it, as
 * Gauss is said to have done. Each column adds the same number, the first
 * term plus the last, so the two rows together are n of those, and the sum
 * is half of that. Change the first term, the common difference and the
 * number of terms to see the columns stay equal. Built for the lesson on
 * arithmetic sequences.
 */
export function PairSum() {
  const [a, setA] = useState(3);
  const [d, setD] = useState(4);
  const [n, setN] = useState(6);
  const terms = Array.from({ length: n }, (_, i) => a + i * d);
  const last = terms[n - 1];
  const pair = a + last;
  const total = (n * pair) / 2;
  const rows = [
    { name: "Forwards", values: terms },
    { name: "Backwards", values: [...terms].reverse() },
    { name: "Column sums", values: terms.map(() => pair) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider code label="First term a" value={a} min={-10} max={10} onChange={setA} display={show(a)} />
        <Slider code label="Common difference d" value={d} min={-5} max={5} onChange={setD} display={show(d)} />
        <Slider code label="Number of terms n" value={n} min={2} max={12} onChange={setN} />
      </div>
      <div tabIndex={0} className="overflow-x-auto" aria-label="The series forwards, backwards and added in columns">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">
            The terms forwards in the first row, backwards in the second, and each column&rsquo;s sum in the third
          </caption>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.name} className={r === 2 ? "border-t border-ink-faint" : ""}>
                <th
                  scope="row"
                  className="py-2 pr-4 text-left font-mono text-mono-label font-normal whitespace-nowrap text-ink-faint uppercase"
                >
                  {row.name}
                </th>
                {row.values.map((v, i) => (
                  <td
                    key={i}
                    className={`min-w-12 border border-hairline px-2 py-1 text-center ${
                      r === 2 ? "bg-active-fill text-active-ink" : "text-ink"
                    }`}
                  >
                    {show(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-small text-ink-secondary">
        Filled cells are the column sums. Every column holds one term from the front and the matching one from the back,
        so each adds to the first term plus the last.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading code label={`Last term u${sub(n)}`}>{`${show(a)} + ${n - 1} × ${show(d)} = ${show(last)}`}</Reading>
        <Reading label="Both rows together">{`${n} × ${show(pair)} = ${show(n * pair)}`}</Reading>
        <Reading code label={`Sum S${sub(n)}`}>{`${n} × ${show(pair)} ÷ 2 = ${show(total)}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${n} terms from ${show(a)} in steps of ${show(d)} end at ${show(last)}. Each of the ${n} columns adds to ${show(
          pair,
        )}, so the two rows hold ${show(n * pair)} and one row, the series, adds to ${show(total)}.`}
      </p>
    </div>
  );
}
