"use client";

import { useState } from "react";
import { DOMAIN, FORMS, PREDICATES, quantify, type Quantified } from "@/lib/viz/logic";
import { Choice, Readout, Reading } from "./controls";

const list = (xs: number[]) =>
  xs.length === 1 ? String(xs[0]) : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

/**
 * A statement about two numbers, each from 1 to 4, laid out as a grid with
 * x down the side and y across, each square T where the statement holds.
 * Quantifiers read the grid in order: ∀x ∃y asks whether every row has a
 * T somewhere, ∃y ∀x whether some column is T all the way down. Swapping
 * the order changes the question, and the readout says, for each row or
 * column, whether it passes and why. Every answer is checked against
 * Python's all and any. Built for the lesson on quantifiers and proof.
 */
export function QuantifierGrid() {
  const [which, setWhich] = useState(0);
  const [form, setForm] = useState<Quantified>(FORMS[0]);
  const predicate = PREDICATES[which];
  const result = quantify(form, predicate.holds);
  const outer = result.outerLetter;
  const inner = outer === "x" ? "y" : "x";
  const innerAll = form.split(" ")[1][0] === "∀";
  const outerAll = form[0] === "∀";
  const at = (o: number, i: number) => (outer === "x" ? predicate.holds(o, i) : predicate.holds(i, o));
  const statement = `${form} (${predicate.name})`;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        code
        label="Statement about x and y"
        options={PREDICATES.map((_, i) => i)}
        value={which}
        onChange={setWhich}
        render={(i) => PREDICATES[i].name}
      />
      <Choice label="Quantifiers" options={FORMS} value={form} onChange={setForm} />
      <p className="font-mono text-small text-ink">{statement}</p>
      <div role="region" aria-label={`Where ${predicate.name} holds`} tabIndex={0} className="overflow-x-auto">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">{`Where ${predicate.name} holds: x down the side, y across, T where it holds`}</caption>
          <thead>
            <tr>
              <th scope="col" className="p-1 font-normal text-ink-faint">
                x \ y
              </th>
              {DOMAIN.map((y) => (
                <th key={y} scope="col" className="w-10 p-1 font-normal text-ink-faint">
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DOMAIN.map((x) => (
              <tr key={x}>
                <th scope="row" className="p-1 text-right font-normal text-ink-faint">
                  {x}
                </th>
                {DOMAIN.map((y) => {
                  const holds = predicate.holds(x, y);
                  return (
                    <td
                      key={y}
                      className={`h-9 w-10 border text-center ${
                        holds ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-faint"
                      }`}
                    >
                      {holds ? "T" : "F"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        {result.each.map((e) => {
          const witnesses = DOMAIN.filter((i) => at(e.value, i));
          const misses = DOMAIN.filter((i) => !at(e.value, i));
          const why = innerAll
            ? misses.length === 0
              ? `holds for every ${inner}`
              : `fails for ${inner} = ${list(misses)}`
            : witnesses.length > 0
              ? `holds for ${inner} = ${list(witnesses)}`
              : `holds for no ${inner}`;
          return (
            <Reading key={e.value} label={`${outer} = ${e.value}`}>
              {`${e.inner ? "passes" : "fails"}: ${why}`}
            </Reading>
          );
        })}
        <Reading label="Statement">{result.truth ? "true" : "false"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${statement} reads the ${outer === "x" ? "rows" : "columns"}: for ${outerAll ? "every" : "some"} ${outer}, ${
          innerAll ? `every ${inner}` : `some ${inner}`
        } must make it hold, so ${
          outer === "x"
            ? innerAll
              ? "a row passes when it is T all the way across"
              : "a row passes when it has a T somewhere"
            : innerAll
              ? "a column passes when it is T all the way down"
              : "a column passes when it has a T somewhere"
        }. ${
          outerAll
            ? result.truth
              ? `Every ${outer === "x" ? "row" : "column"} passes, so it is true.`
              : `Some ${outer === "x" ? "row" : "column"} fails, so it is false: that ${outer} is a counterexample.`
            : result.truth
              ? `One ${outer === "x" ? "row" : "column"} passing is enough, so it is true.`
              : `No ${outer === "x" ? "row" : "column"} passes, so it is false.`
        }`}
      </p>
    </div>
  );
}
