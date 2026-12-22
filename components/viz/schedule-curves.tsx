"use client";

import { useState } from "react";
import {
  noiseFloor,
  SCHEDULE_BATCHES,
  SCHEDULE_STEPS,
  scheduledErrors,
  scheduledRate,
  SCHEDULES,
  show,
  type Schedule,
} from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { LogPlot } from "./log-plot";

const LOW = -4;
const VERDICT: Record<Schedule, string> = {
  Constant: "At a constant rate the error drops to its floor and stays there: more steps change nothing.",
  "Step decay": "Each cut in the rate drops the error to a lower floor.",
  Cosine: "The floor sinks as the rate falls, and the error follows it down.",
  "1/k": "The rate falls just fast enough for the error to keep sinking in proportion to 1/k, with no floor.",
  "Warm-up, cosine":
    "The first 20 steps climb to the peak, which costs a little time here, where the curvature is the same everywhere. The cosine then does the rest.",
};

/**
 * The exact mean squared error of one weight under noisy descent on ½w²,
 * on a log scale over 200 steps, for five schedules, a peak rate and a
 * batch size. The dashed line is the floor the error would settle on if
 * the rate stayed where it is, so the learner sees the error chase it.
 * Built for the lesson on stochastic gradient descent.
 */
export function ScheduleCurves() {
  const [name, setName] = useState<Schedule>("Constant");
  const [peak, setPeak] = useState(0.5);
  const [batch, setBatch] = useState(1);
  const [step, setStep] = useState(100);
  const errors = scheduledErrors(name, peak, batch);
  const last = Math.min(step, SCHEDULE_STEPS - 1);
  const rate = scheduledRate(name, peak, last);
  const floors = errors.map((_, k) =>
    Math.max(noiseFloor(scheduledRate(name, peak, Math.min(k, SCHEDULE_STEPS - 1)), batch), 1.001 * 10 ** LOW),
  );

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Schedule" options={SCHEDULES} value={name} onChange={setName} />
      <Choice label="Batch size" options={SCHEDULE_BATCHES} value={batch} onChange={setBatch} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Peak rate" value={peak} min={0.05} max={1} step={0.05} onChange={setPeak} display={show(peak)} />
        <Slider label="Step" value={step} min={0} max={SCHEDULE_STEPS} onChange={setStep} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <LogPlot
          steps={SCHEDULE_STEPS}
          high={2}
          low={LOW}
          marks={[0, 50, 100, 150, 200]}
          label={`The mean squared error on a log scale over ${SCHEDULE_STEPS} steps, for the schedule ${name} with a peak rate of ${show(peak)} and a batch of ${batch}. After ${step} steps it is ${show(errors[step], 5)}.`}
        >
          {(p) => (
            <>
              <path
                d={p.line(floors)}
                fill="none"
                className="stroke-ink-faint"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <path d={p.line(errors)} fill="none" className="stroke-link" strokeWidth={2} />
              <circle cx={p.x(step)} cy={p.y(errors[step])} r={4} className="fill-link" />
            </>
          )}
        </LogPlot>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Rate">{show(rate, 4)}</Reading>
          <Reading label="Mean squared error">{show(errors[step], 5)}</Reading>
          <Reading label="Floor at this rate">{show(noiseFloor(rate, batch), 5)}</Reading>
          <Reading label="Error at the end">{show(errors[SCHEDULE_STEPS], 5)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {VERDICT[name]} The solid line is the error, the dashed one the floor at each step&apos;s rate.
      </p>
    </div>
  );
}
