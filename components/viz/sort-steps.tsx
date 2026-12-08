"use client";

import { useState } from "react";
import {
  SORT_CODE,
  SORT_INPUT_NAMES,
  SORT_INPUTS,
  SORT_NAMES,
  type SortInput,
  type SortName,
  sortFrames,
} from "@/lib/viz/algorithms";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

/**
 * Insertion sort, selection sort and merge sort on the same eight numbers,
 * one pass at a time: an item inserted, a smallest swapped forward, or two
 * sorted halves merged. The comparisons so far are counted, and a table
 * gives each sort's total on the chosen input, so the best and worst cases
 * of each show side by side. Built for the lesson on sorting.
 */
export function SortSteps() {
  const [input, setInput] = useState<SortInput>("Shuffled");
  const [name, setName] = useState<SortName>("Insertion sort");
  const [step, setStep] = useState(0);
  const frames = sortFrames(name, SORT_INPUTS[input]);
  const at = frames[Math.min(step, frames.length - 1)];
  const most = Math.max(...SORT_INPUTS[input]);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Input"
        options={SORT_INPUT_NAMES}
        value={input}
        onChange={(v) => {
          setInput(v);
          setStep(0);
        }}
      />
      <Choice
        label="Sort"
        options={SORT_NAMES}
        value={name}
        onChange={(v) => {
          setName(v);
          setStep(0);
        }}
      />
      <CodeLines lines={SORT_CODE[name]} label={`${name}, in Python`} />
      <ol aria-label="The list after this pass" className="grid grid-cols-8 items-end gap-1">
        {at.xs.map((v, i) => {
          const worked = i >= at.lo && i <= at.hi;
          return (
            <li
              key={i}
              aria-label={`Position ${i}: ${v}${worked ? ", in the part this pass worked on" : ""}`}
              className="flex flex-col items-center gap-1 font-mono text-mono-label"
            >
              <span
                aria-hidden="true"
                className={`w-full border ${worked ? "border-active-ink bg-active-fill" : "border-hairline bg-raised"}`}
                style={{ height: `${12 + (v / most) * 60}px` }}
              />
              <span aria-hidden="true" className={worked ? "text-ink" : "text-ink-faint"}>
                {v}
              </span>
            </li>
          );
        })}
      </ol>
      <Steps
        step={step}
        count={frames.length}
        onStep={setStep}
        next="Next pass"
        where={step === 0 ? "Before sorting" : `Pass ${step} of ${frames.length - 1}`}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Comparisons so far">{at.comparisons}</Reading>
        <Reading label="List">{`[${at.xs.join(", ")}]`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.note} Filled bars are the part this pass worked on.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each sort&rsquo;s comparisons in all, on the input chosen</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                Sort
              </th>
              <th scope="col" className="py-1 font-normal">
                Comparisons on this input
              </th>
            </tr>
          </thead>
          <tbody>
            {SORT_NAMES.map((s) => {
              const all = sortFrames(s, SORT_INPUTS[input]);
              return (
                <tr
                  key={s}
                  className={`border-b border-hairline last:border-b-0 ${s === name ? "bg-active-fill text-active-ink" : "text-ink"}`}
                >
                  <th scope="row" className="py-1 pr-4 text-left font-normal">
                    {s}
                    {s === name ? <span className="sr-only"> (chosen)</span> : null}
                  </th>
                  <td className="py-1">{all[all.length - 1].comparisons}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
