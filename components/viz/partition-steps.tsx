"use client";

import { useState } from "react";
import {
  PIVOT_RULES,
  type PivotRule,
  QUICK_INPUT_NAMES,
  QUICK_INPUTS,
  type QuickInput,
  quickFrames,
} from "@/lib/viz/quicksort";
import { Choice, Readout, Reading, Steps } from "./controls";

/**
 * Quicksort one partition at a time: the part being split is outlined, its
 * pivot lands in its final place, filled, and the parts either side are
 * sorted the same way. With the last item as pivot, a sorted list splits
 * as badly as it can, every time; the middle item splits it in half.
 * Built for the lesson on quicksort and selection.
 */
export function PartitionSteps() {
  const [input, setInput] = useState<QuickInput>("Shuffled");
  const [rule, setRule] = useState<PivotRule>("Last item");
  const [step, setStep] = useState(0);
  const start = QUICK_INPUTS[input];
  const frames = quickFrames(start, rule);
  const at = step === 0 ? null : frames[step - 1];
  const xs = at ? at.xs : [...start];
  const placed = new Set(frames.slice(0, step).map((f) => f.at));
  const deepest = Math.max(0, ...frames.slice(0, step).map((f) => f.depth));
  const done = step === frames.length;

  const choose =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setStep(0);
    };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="List" options={QUICK_INPUT_NAMES} value={input} onChange={choose(setInput)} />
      <Choice label="Pivot" options={PIVOT_RULES} value={rule} onChange={choose(setRule)} />
      <Steps
        step={step}
        count={frames.length + 1}
        onStep={setStep}
        next="Next partition"
        where={step === 0 ? "Before sorting" : `Partition ${step} of ${frames.length}`}
      />
      <ol aria-label="The list" className="grid grid-cols-9 gap-1">
        {xs.map((v, i) => {
          const inPart = at !== null && i >= at.lo && i <= at.hi;
          const pivot = at !== null && i === at.at;
          return (
            <li
              key={i}
              aria-label={`Position ${i}: ${v}${pivot ? ", the pivot, now in its place" : placed.has(i) ? ", in its final place" : ""}${inPart && !pivot ? ", in the part being split" : ""}`}
              className={`flex flex-col items-center border py-1 font-mono text-small ${
                pivot
                  ? "border-active-ink bg-active-fill text-active-ink"
                  : inPart
                    ? "border-ink-secondary text-ink"
                    : placed.has(i)
                      ? "border-hairline text-ink"
                      : "border-hairline text-ink-faint"
              }`}
            >
              <span aria-hidden="true" className="text-mono-label text-ink-faint">
                {i}
              </span>
              <span aria-hidden="true">{v}</span>
            </li>
          );
        })}
      </ol>
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Comparisons">{at ? at.comparisons : 0}</Reading>
        <Reading label="Deepest call">{deepest}</Reading>
        {done ? <Reading label="Prints">{`[${xs.join(", ")}] ${at?.comparisons ?? 0}`}</Reading> : null}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at
          ? at.note
          : `Nine items, ${rule === "Last item" ? "each part's last item" : "each part's middle item, swapped to its end,"} as the pivot.`}{" "}
        The outlined places are the part being split, and the filled place is where its pivot landed for good.
        {done ? ` Sorted with ${at?.comparisons ?? 0} comparisons, against 36 for the worst split every time.` : ""}
      </p>
    </div>
  );
}
