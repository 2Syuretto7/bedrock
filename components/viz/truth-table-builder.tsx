"use client";

import { useState } from "react";
import { describeColumn, shown, TABLE_SENTENCES, tableOf } from "@/lib/viz/logic";
import { Choice, Readout, Reading, Steps } from "./controls";

const T = (b: boolean) => (b ? "T" : "F");

/**
 * A sentence's truth table, built a column at a time: first a row for each
 * way of making its letters true or false, then a column for each part of
 * the sentence, smallest first, each worked out from columns already
 * there, until the last column is the whole sentence. Built for the lesson
 * on statements and truth tables.
 */
export function TruthTableBuilder() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const sentence = TABLE_SENTENCES[which];
  const table = tableOf(sentence);
  const n = table.names.length;
  const parts = table.columns.slice(n);
  const visible = table.columns.slice(0, n + step);
  const current = step > 0 ? parts[step - 1] : null;
  const whole = parts[parts.length - 1];
  const trues = whole.values.filter(Boolean).length;
  const done = step === parts.length;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Sentence"
        options={TABLE_SENTENCES.map((_, i) => i)}
        value={which}
        onChange={(i) => {
          setWhich(i);
          setStep(0);
        }}
        render={(i) => shown(TABLE_SENTENCES[i])}
      />
      <Steps
        step={step}
        count={parts.length + 1}
        onStep={setStep}
        next="Next column"
        where={`Column ${n + step} of ${table.columns.length}`}
      />
      <div role="region" aria-label={`Truth table for ${shown(sentence)}`} tabIndex={0} className="overflow-x-auto">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">{`Truth table for ${shown(sentence)}, ${visible.length} columns so far`}</caption>
          <thead>
            <tr>
              {visible.map((c, i) => (
                <th
                  key={c.label}
                  scope="col"
                  aria-current={c === current ? "true" : undefined}
                  className={`border-b border-hairline px-3 py-2 text-left font-normal whitespace-nowrap ${
                    i === n ? "border-l" : ""
                  } ${c === current ? "bg-active-fill text-active-ink" : i < n ? "text-ink-faint" : "text-ink"}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((_, r) => (
              <tr key={r}>
                {visible.map((c, i) => (
                  <td
                    key={c.label}
                    className={`border-b border-hairline px-3 py-1.5 ${i === n ? "border-l" : ""} ${
                      c === current ? "bg-active-fill text-active-ink" : i < n ? "text-ink-secondary" : "text-ink"
                    }`}
                  >
                    {T(c.values[r])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Letters">{`${n}, so 2${n === 2 ? "²" : "³"} = ${table.rows.length} rows`}</Reading>
        {done ? (
          <Reading label="True in">{`${trues} of ${table.rows.length} rows`}</Reading>
        ) : (
          <Reading label="Next">{parts[step].label}</Reading>
        )}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {current === null
          ? `Each row is one way of making the letters true (T) or false (F), and every way appears once. ${
              n === 2
                ? "P is true in the first two rows and false in the last two; Q alternates."
                : "P is true in the first half of the rows, Q in the first half of each half, and R alternates."
            } Press Next column to work out the first part of the sentence.`
          : `${describeColumn(current.label)} The new column is filled.${
              done
                ? trues === table.rows.length
                  ? " This last column is the whole sentence, and it is true in every row: a tautology."
                  : trues === 0
                    ? " This last column is the whole sentence, and it is false in every row: a contradiction."
                    : ` This last column is the whole sentence: true in ${trues} ${trues === 1 ? "row" : "rows"} and false in ${table.rows.length - trues}.`
                : ""
            }`}
      </p>
    </div>
  );
}
