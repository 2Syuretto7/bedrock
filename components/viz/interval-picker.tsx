"use client";

import { useState } from "react";
import {
  LAST_HOUR,
  MEETING_NAMES,
  MEETINGS,
  pickFrames,
  pickProgram,
  type Rule,
  RULES,
  ruleOrder,
} from "@/lib/viz/intervals";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

const LEFT = 28;
const HOUR = 30;
const ROW = 26;

/**
 * Six meetings that want one room, drawn as bars on a timeline, and three
 * greedy rules for keeping as many as fit. Each rule takes the meetings in
 * its own order and keeps every meeting that clashes with none kept so far.
 * Taking the earliest start or the shortest first can keep fewer than
 * could fit; taking the earliest finish first keeps the most. Built for the
 * lesson on greedy algorithms.
 */
export function IntervalPicker() {
  const [rule, setRule] = useState<Rule>("Earliest start");
  const [step, setStep] = useState(0);
  const frames = pickFrames(rule);
  const frame = frames[Math.min(step, frames.length - 1)];
  const done = step >= frames.length - 1;
  const width = LEFT + LAST_HOUR * HOUR + 12;
  const height = MEETING_NAMES.length * ROW + 24;
  const x = (hour: number) => LEFT + hour * HOUR;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Rule"
        options={RULES}
        value={rule}
        onChange={(v) => {
          setRule(v);
          setStep(0);
        }}
      />
      <Steps step={step} count={frames.length} onStep={setStep} />
      <p className="font-mono text-small text-ink-secondary">Order: {ruleOrder(rule).join(", ")}</p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Six meetings on a timeline from hour 0 to ${LAST_HOUR}: ${MEETING_NAMES.map(
          (m) => `${m} from ${MEETINGS[m][0]} to ${MEETINGS[m][1]}`,
        ).join(", ")}. Kept so far: ${frame.chosen.join(", ") || "none"}.`}
        className="w-full max-w-[460px]"
      >
        {Array.from({ length: LAST_HOUR + 1 }, (_, h) => (
          <g key={h}>
            <line x1={x(h)} y1={0} x2={x(h)} y2={height - 18} className="stroke-hairline" />
            {h % 2 === 0 && (
              <text x={x(h)} y={height - 4} textAnchor="middle" className="font-mono text-mono-label fill-ink-faint">
                {h}
              </text>
            )}
          </g>
        ))}
        {MEETING_NAMES.map((m, i) => {
          const [s, e] = MEETINGS[m];
          const kept = frame.chosen.includes(m);
          const dropped = frame.rejected.includes(m);
          const looked = frame.looked === m;
          return (
            <g key={m}>
              <text x={4} y={i * ROW + 19} className="font-mono text-mono-label fill-ink">
                {m}
              </text>
              <rect
                x={x(s)}
                y={i * ROW + 5}
                width={(e - s) * HOUR}
                height={ROW - 10}
                strokeWidth={looked ? 2 : 1}
                strokeDasharray={dropped ? "4 4" : undefined}
                className={
                  kept
                    ? "fill-active-fill stroke-active-ink"
                    : dropped
                      ? "fill-canvas stroke-ink-faint"
                      : looked
                        ? "fill-canvas stroke-ink"
                        : "fill-canvas stroke-ink-secondary"
                }
              />
            </g>
          );
        })}
      </svg>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {frame.looked === null
          ? `The rule takes the meetings in the order above, keeping each one that clashes with none kept so far.`
          : frame.kept
            ? `${frame.looked} clashes with nothing kept, so it is kept.`
            : `${frame.looked} clashes with ${frame.clashes}, already kept, so it is dropped.`}
      </p>
      <CodeLines lines={pickProgram(rule)} label={`The rule "${rule}" as a program`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Kept">{frame.chosen.length}</Reading>
        <Reading label="Prints">{done ? `${frame.chosen.join(" ")} ${frame.chosen.length}` : "not yet"}</Reading>
      </Readout>
      <p className="text-small text-ink-secondary">
        Each bar is a meeting, from its start to its end in hours. Filled bars are kept, dashed bars dropped, and the
        bar with the darker outline is the one being looked at. Four meetings is the most that fit in the room.
      </p>
    </div>
  );
}
