"use client";

import { useState } from "react";
import { compare, PAIRS, shown } from "@/lib/viz/logic";
import { Choice, Readout, Reading } from "./controls";

const T = (b: boolean) => (b ? "T" : "F");

/**
 * Two sentences side by side over every row of their truth table, with
 * each row marked same or differs. They are equivalent when no row
 * differs. Some pairs are laws, such as the contrapositive and De Morgan's
 * laws, and some are the mistakes made with them, such as the converse.
 * Built for the lesson on conditionals and equivalence.
 */
export function EquivalenceChecker() {
  const [which, setWhich] = useState(0);
  const pair = PAIRS[which];
  const result = compare(pair.a, pair.b);
  const a = shown(pair.a);
  const b = shown(pair.b);
  const differing = result.rows.filter((_, i) => result.differ[i]);
  const where = (v: Record<string, boolean>) => result.names.map((n) => `${n} is ${T(v[n])}`).join(" and ");

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Pair"
        options={PAIRS.map((_, i) => i)}
        value={which}
        onChange={setWhich}
        render={(i) => PAIRS[i].name}
      />
      <div role="region" aria-label={`${a} beside ${b}`} tabIndex={0} className="overflow-x-auto">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">{`${a} and ${b}, row by row`}</caption>
          <thead>
            <tr>
              {result.names.map((n) => (
                <th
                  key={n}
                  scope="col"
                  className="border-b border-hairline px-3 py-2 text-left font-normal text-ink-faint"
                >
                  {n}
                </th>
              ))}
              {[a, b].map((s, i) => (
                <th
                  key={i}
                  scope="col"
                  className={`border-b border-hairline px-3 py-2 text-left font-normal whitespace-nowrap text-ink ${
                    i === 0 ? "border-l" : ""
                  }`}
                >
                  {s}
                </th>
              ))}
              <th
                scope="col"
                className="border-b border-l border-hairline px-3 py-2 text-left font-normal text-ink-faint"
              >
                Row
              </th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((v, r) => {
              const differs = result.differ[r];
              return (
                <tr key={r} className={differs ? "bg-active-fill text-active-ink" : undefined}>
                  {result.names.map((n) => (
                    <td key={n} className="border-b border-hairline px-3 py-1.5">
                      {T(v[n])}
                    </td>
                  ))}
                  <td className="border-b border-l border-hairline px-3 py-1.5">{T(result.left[r])}</td>
                  <td className="border-b border-hairline px-3 py-1.5">{T(result.right[r])}</td>
                  <td className="border-b border-l border-hairline px-3 py-1.5">{differs ? "differs" : "same"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Rows that differ">{`${differing.length} of ${result.rows.length}`}</Reading>
        <Reading label="Equivalent">{result.equivalent ? "yes" : "no"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {result.equivalent
          ? `${a} and ${b} agree in every row, so they are equivalent: either can replace the other anywhere, and a proof of one is a proof of the other.`
          : `${a} and ${b} are not equivalent: they differ where ${differing.map(where).join(", and where ")}. One row that differs is enough, and that row is the counterexample to treating them as the same.`}
      </p>
    </div>
  );
}
