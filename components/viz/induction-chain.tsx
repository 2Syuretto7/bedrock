"use client";

import { useState } from "react";
import { CLAIMS, type ClaimName, INDUCTION_TOP, inductionRows, inductionVerdict } from "@/lib/viz/discrete";
import { Choice, Slider } from "./controls";

const NAMES = Object.keys(CLAIMS) as ClaimName[];

/**
 * Induction as a chain: a claim tested for n from 0 to 12, and for each n
 * whether the step from n to n + 1 holds. Choose where the base case is;
 * the chain reaches every n from there only if the base is true and no
 * step breaks. The algebra of the step, the part that reaches every n and
 * not only these, is given in words. Built for the lesson on induction.
 */
export function InductionChain() {
  const [claim, setClaim] = useState<ClaimName>("2ⁿ > n²");
  const [base, setBase] = useState(0);
  const rows = inductionRows(claim);
  const verdict = inductionVerdict(claim, base);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Claim" options={NAMES} value={claim} onChange={setClaim} />
      <Slider label="Base case" value={base} min={0} max={INDUCTION_TOP} onChange={setBase} display={`n = ${base}`} />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            For each n, whether the claim is true, and whether the step from n to n + 1 holds
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                n
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                Claim
              </th>
              <th scope="col" className="py-1 font-normal">
                Step to n + 1
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const reached = verdict.kind === "chain" && r.n >= base;
              const before = r.n < base;
              return (
                <tr
                  key={r.n}
                  className={`border-b border-hairline ${reached ? "bg-active-fill text-active-ink" : before ? "text-ink-faint" : "text-ink"}`}
                >
                  <th scope="row" className="py-1 pr-4 text-left font-normal">
                    {r.n}
                    {reached ? <span className="sr-only"> (reached)</span> : null}
                  </th>
                  <td className="py-1 pr-4">{r.holds ? "true" : "false"}</td>
                  <td className="py-1">{r.n === INDUCTION_TOP ? "…" : r.step ? "holds" : "breaks"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-small text-ink-secondary">{CLAIMS[claim].step}</p>
      <p aria-live="polite" className="text-small text-ink">
        {verdict.kind === "base"
          ? `The base case fails: the claim is false at n = ${base}, so the chain never starts.`
          : verdict.kind === "step"
            ? `The base case holds, but the step breaks at n = ${verdict.at}: the claim is true there and false at n = ${verdict.at + 1}. Induction from n = ${base} does not work.`
            : `From n = ${base}, the base case holds and no step breaks up to ${INDUCTION_TOP}, so every row from ${base} is reached, marked. The step's algebra carries it past ${INDUCTION_TOP} to every n.`}
      </p>
    </div>
  );
}
