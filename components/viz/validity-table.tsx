"use client";

import { useState } from "react";
import { argumentRows, ARGUMENTS, lettersOfArgument, shown } from "@/lib/viz/logic";
import { Choice, Readout, Reading, Toggle } from "./controls";

const T = (b: boolean) => (b ? "T" : "F");

/**
 * An argument tested by its truth table: a column for each premise and one
 * for the conclusion, with the rows where every premise is true marked,
 * and among them any counterexample, a row where the conclusion is false.
 * An argument is valid exactly when it has none. Hiding the other rows
 * shows the short way to check. Built for the lesson on valid arguments.
 */
export function ValidityTable() {
  const [which, setWhich] = useState(0);
  const [only, setOnly] = useState(false);
  const argument = ARGUMENTS[which];
  const names = lettersOfArgument(argument.premises, argument.conclusion);
  const all = argumentRows(argument.premises, argument.conclusion);
  const shownRows = all.map((r, i) => ({ ...r, number: i + 1 })).filter((r) => !only || r.allTrue);
  const counter = all.filter((r) => r.counterexample);
  const premises = argument.premises.map(shown);
  const conclusion = shown(argument.conclusion);
  const where = (v: Record<string, boolean>) => names.map((n) => `${n} is ${T(v[n])}`).join(" and ");

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Argument"
        options={ARGUMENTS.map((_, i) => i)}
        value={which}
        onChange={setWhich}
        render={(i) => ARGUMENTS[i].name}
      />
      <p className="font-mono text-small text-ink">{`${premises.join(", ")}, so ${conclusion}`}</p>
      <div className="flex flex-wrap gap-1">
        <Toggle on={only} onClick={() => setOnly(!only)}>
          Only rows with every premise true
        </Toggle>
      </div>
      <div role="region" aria-label={`Truth table for the argument`} tabIndex={0} className="overflow-x-auto">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">{`Every row of the argument's truth table${only ? " with every premise true" : ""}`}</caption>
          <thead>
            <tr>
              <th scope="col" className="border-b border-hairline px-2 py-2 text-left font-normal text-ink-faint">
                Row
              </th>
              {names.map((n) => (
                <th
                  key={n}
                  scope="col"
                  className="border-b border-hairline px-3 py-2 text-left font-normal text-ink-faint"
                >
                  {n}
                </th>
              ))}
              {premises.map((p, i) => (
                <th
                  key={i}
                  scope="col"
                  className={`border-b border-hairline px-3 py-2 text-left font-normal whitespace-nowrap text-ink ${
                    i === 0 ? "border-l" : ""
                  }`}
                >
                  {p}
                </th>
              ))}
              <th
                scope="col"
                className="border-b border-l border-hairline px-3 py-2 text-left font-normal whitespace-nowrap text-ink"
              >
                {conclusion}
              </th>
              <th
                scope="col"
                className="border-b border-l border-hairline px-3 py-2 text-left font-normal text-ink-faint"
              >
                Verdict
              </th>
            </tr>
          </thead>
          <tbody>
            {shownRows.map((r) => (
              <tr key={r.number} className={r.counterexample ? "bg-active-fill text-active-ink" : undefined}>
                <td className="border-b border-hairline px-2 py-1.5 text-ink-faint">{r.number}</td>
                {names.map((n) => (
                  <td key={n} className="border-b border-hairline px-3 py-1.5">
                    {T(r.valuation[n])}
                  </td>
                ))}
                {r.premises.map((p, i) => (
                  <td key={i} className={`border-b border-hairline px-3 py-1.5 ${i === 0 ? "border-l" : ""}`}>
                    {T(p)}
                  </td>
                ))}
                <td className="border-b border-l border-hairline px-3 py-1.5">{T(r.conclusion)}</td>
                <td className="border-b border-l border-hairline px-3 py-1.5 whitespace-nowrap">
                  {r.counterexample ? "counterexample" : r.allTrue ? "premises true" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Rows with every premise true">{`${all.filter((r) => r.allTrue).length} of ${all.length}`}</Reading>
        <Reading label="Valid">{counter.length === 0 ? "yes" : "no"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {counter.length === 0
          ? `${argument.name} is valid: in every row where the premises are all true, the conclusion is true too. No way of making the letters true or false gives true premises and a false conclusion.`
          : `${argument.name} is invalid: where ${counter.map((r) => where(r.valuation)).join(", and where ")}, every premise is true and the conclusion is false. That row is a counterexample, and one is enough.`}
      </p>
    </div>
  );
}
