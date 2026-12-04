"use client";

import { useState } from "react";
import { rangeCall, rangeValues } from "@/lib/viz/control";
import { Choice, Label, Readout, Reading, Slider } from "./controls";

const STEPS = [-3, -2, -1, 1, 2, 3, 5] as const;
const LOW = -10;
const HIGH = 20;
const WIDTH = 620;
const PAD = 16;
const x = (v: number) => PAD + ((v - LOW) / (HIGH - LOW)) * (WIDTH - 2 * PAD);

/**
 * range(start, stop, step) on a number line: the numbers it gives are
 * marked, start is where it begins, and stop is a fence it never reaches.
 * Built for the lesson on for and range.
 */
export function RangeExplorer() {
  const [start, setStart] = useState(2);
  const [stop, setStop] = useState(12);
  const [step, setStep] = useState<(typeof STEPS)[number]>(3);
  const values = rangeValues(start, stop, step);
  const call = rangeCall(start, stop, step);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider code label="start" value={start} min={LOW} max={HIGH} onChange={setStart} />
        <Slider code label="stop" value={stop} min={LOW} max={HIGH} onChange={setStop} />
        <Choice code label="step" options={STEPS} value={step} onChange={setStep} />
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} 64`}
        role="img"
        aria-label={`A number line from ${LOW} to ${HIGH}. ${values.length === 0 ? "No numbers are marked" : `Marked: ${values.join(", ")}`}. Stop, at ${stop}, is never reached.`}
        className="w-full text-ink-faint"
      >
        <line x1={PAD} x2={WIDTH - PAD} y1={32} y2={32} stroke="currentColor" />
        {Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={28} y2={36} stroke="currentColor" />
            {v % 5 === 0 ? (
              <text x={x(v)} y={56} textAnchor="middle" className="fill-current font-mono text-mono-label">
                {v}
              </text>
            ) : null}
          </g>
        ))}
        {values.map((v) => (
          <circle key={v} cx={x(v)} cy={32} r={5} className="fill-current text-link" />
        ))}
        <line
          x1={x(stop)}
          x2={x(stop)}
          y1={12}
          y2={44}
          strokeWidth={2}
          strokeDasharray="3 3"
          className="stroke-current text-ink"
        />
        <text x={x(stop)} y={9} textAnchor="middle" className="fill-current font-mono text-mono-label text-ink">
          stop
        </text>
      </svg>
      <Readout className="flex flex-col gap-2">
        <Reading code label="for i in">
          {call}
        </Reading>
        <Reading label="Gives">{values.length === 0 ? "nothing: the loop body never runs" : values.join(", ")}</Reading>
        <Reading label="Passes">{values.length}</Reading>
      </Readout>
      <div className="flex flex-col gap-1">
        <Label>Why</Label>
        <p aria-live="polite" className="text-small text-ink-secondary">
          {values.length === 0
            ? step > 0
              ? `Counting up from ${start} by ${step}, the first number is already at or past ${stop}, so there is nothing to give.`
              : `Counting down from ${start} by ${-step}, the first number is already at or below ${stop}, so there is nothing to give.`
            : `It starts at ${start} and ${step > 0 ? "adds" : "takes off"} ${Math.abs(step)} each time, stopping before it reaches ${stop}. The last number it gives is ${values.at(-1)}.`}
        </p>
      </div>
    </div>
  );
}
