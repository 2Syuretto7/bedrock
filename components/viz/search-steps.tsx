"use client";

import { useState } from "react";
import {
  SEARCH_KINDS,
  SEARCH_LIST,
  SEARCH_TARGETS,
  type SearchKind,
  searchProgram,
  searchTrace,
} from "@/lib/viz/algorithms";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

/**
 * A binary search through a sorted list of fifteen numbers, one look at a
 * time: lo, mid and hi over the list, the line of Python just run, and the
 * part of the list still in doubt. Two searches: one that finds a value or
 * answers -1, and one that finds the first item at least the target, as
 * bisect_left does. Built for the lesson on binary search.
 */
export function SearchSteps() {
  const [kind, setKind] = useState<SearchKind>("Find a value");
  const [target, setTarget] = useState<number>(27);
  const [step, setStep] = useState(0);
  const { steps, answer, looks } = searchTrace(kind, SEARCH_LIST, target);
  const at = steps[Math.min(step, steps.length - 1)];
  const halfOpen = kind === "First at least";
  const cells = halfOpen ? SEARCH_LIST.length + 1 : SEARCH_LIST.length;
  const inDoubt = (i: number) => i >= at.lo && i <= at.hi;
  const done = step >= steps.length - 1;

  const choose = (k: SearchKind, t: number) => {
    setKind(k);
    setTarget(t);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Search" options={SEARCH_KINDS} value={kind} onChange={(k) => choose(k, target)} />
      <Choice code label="target" options={[...SEARCH_TARGETS]} value={target} onChange={(t) => choose(kind, t)} />
      <ol aria-label="The list, with lo, mid and hi" className="grid grid-cols-8 gap-1 sm:grid-cols-16">
        {Array.from({ length: cells }, (_, i) => {
          const end = i === SEARCH_LIST.length;
          const marks = [i === at.lo ? "lo" : null, i === at.mid ? "mid" : null, i === at.hi ? "hi" : null].filter(
            (m): m is string => m !== null,
          );
          const doubt = inDoubt(i);
          const state = `${doubt ? "in doubt" : "ruled out"}${marks.length ? `, ${marks.join(" and ")}` : ""}`;
          return (
            <li
              key={i}
              aria-label={end ? `Position ${i}, past the end: ${state}` : `Position ${i}, ${SEARCH_LIST[i]}: ${state}`}
              className={`flex flex-col items-center border py-1 font-mono text-mono-label ${
                i === at.mid
                  ? "border-active-ink bg-active-fill text-active-ink"
                  : doubt
                    ? "border-input text-ink"
                    : "border-hairline text-ink-faint"
              } ${end ? "border-dashed" : ""}`}
            >
              <span aria-hidden="true" className="text-ink-faint">
                {i}
              </span>
              <span aria-hidden="true">{end ? "end" : SEARCH_LIST[i]}</span>
              <span aria-hidden="true" className="min-h-4">
                {marks.join(" ")}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-small text-ink-secondary">
        The small number is each item&rsquo;s position. Outlined items are still in doubt, faint ones are ruled out, and
        the filled one is the mid just looked at.
        {halfOpen
          ? " The dashed place after the last item stands for the answer len(xs): none is at least the target."
          : ""}
      </p>
      <Steps
        step={step}
        count={steps.length}
        onStep={setStep}
        next="Next look"
        where={step === 0 ? "Before the loop" : done ? `Answer, after ${looks} looks` : `Look ${step} of ${looks}`}
      />
      <CodeLines
        lines={searchProgram(kind, target)}
        current={at.line}
        label={`The program for ${kind.toLowerCase()}, with target ${target}`}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading code label="lo">
          {at.lo}
        </Reading>
        <Reading code label="hi">
          {at.hi}
        </Reading>
        <Reading code label="mid">
          {at.mid ?? "–"}
        </Reading>
        <Reading label="Prints">{done ? answer : "–"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.note}{" "}
        {halfOpen
          ? "Invariant: every item before lo is less than the target, and every item from hi on is at least it."
          : "Invariant: if the target is in the list at all, it is at a position from lo to hi."}
      </p>
    </div>
  );
}
