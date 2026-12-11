"use client";

import { useState } from "react";
import {
  appendProgram,
  appendSteps,
  appendTotals,
  GROWTH_RULES,
  type GrowthRule,
  MOST_APPENDS,
} from "@/lib/viz/amortised";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

const WIDTH = 320;
const HEIGHT = 120;

/**
 * Appends to an array that starts with room for one item and grows by a
 * rule when an append finds it full, copying everything it holds. Each bar
 * is one append's cost: one for the item, and one for each item copied
 * first. Doubling keeps the average under 3 however many appends there
 * are; adding a fixed amount lets it climb. Built for the lesson on running
 * time, big O and amortised cost.
 */
export function AmortisedAppends() {
  const [rule, setRule] = useState<GrowthRule>("Double");
  const [n, setN] = useState(33);
  const steps = appendSteps(rule, n);
  const totals = appendTotals(rule, n);
  const tallest = Math.max(...appendSteps(rule, MOST_APPENDS).map((s) => s.cost));
  const bar = WIDTH / MOST_APPENDS;
  const dear = steps.filter((s) => s.copies > 0).length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="When full" options={GROWTH_RULES} value={rule} onChange={setRule} />
      <Slider label="Appends" value={n} min={1} max={MOST_APPENDS} onChange={setN} />
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT + 4}`}
        role="img"
        aria-label={`The cost of each of ${n} appends: ${dear} of them copied items first, and the rest cost 1.`}
        className="w-full max-w-[420px]"
      >
        <line x1={0} y1={HEIGHT} x2={WIDTH} y2={HEIGHT} className="stroke-hairline" />
        {steps.map((s, i) => {
          const h = Math.max(2, (s.cost / tallest) * (HEIGHT - 4));
          return (
            <rect
              key={i}
              x={i * bar + 0.5}
              y={HEIGHT - h}
              width={Math.max(1, bar - 1)}
              height={h}
              className={s.copies > 0 ? "fill-active-ink" : "fill-ink-faint"}
            />
          );
        })}
      </svg>
      <CodeLines lines={appendProgram(rule, n)} label={`The appends as a program, growing by the rule ${rule}`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Prints">{`${totals.copies} ${steps[steps.length - 1].capacity}`}</Reading>
        <Reading label="Copies">{totals.copies}</Reading>
        <Reading label="Average cost">{totals.average.toFixed(2)}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each bar is one append: short bars cost 1, and the{" "}
        {dear === 1 ? "tall bar is the append" : "tall bars are the appends"} that found the array full and copied every
        item first. {n} appends cost {totals.total} in all, {totals.average.toFixed(2)} each on average.{" "}
        {rule === "Add 4"
          ? "Growing by a fixed amount, the copies come every four appends and get longer each time, so the average keeps climbing."
          : "Growing by a factor, the copies come further and further apart, so the average stays small however far you go."}
      </p>
    </div>
  );
}
