"use client";

import { useState } from "react";
import { Choice, Readout, Reading } from "./controls";

/** How often the interest is added in a year, and the number of times that is. */
const PERIODS = {
  "Once a year": 1,
  "Every six months": 2,
  "Every quarter": 4,
  "Every month": 12,
  "Every week": 52,
  "Every day": 365,
  "Every hour": 8760,
  "Every minute": 525600,
} as const;
type Period = keyof typeof PERIODS;
const NAMES = Object.keys(PERIODS) as Period[];

/** (1 + 1/n)ⁿ: what 1 grows to in a year at 100 per cent, added n times. */
const grow = (n: number) => (1 + 1 / n) ** n;

const fixed = (x: number, places = 6) => x.toFixed(places);

/**
 * A year of interest at 100 per cent, added once, twice, monthly, daily and
 * more often still. Each choice shows what 1 grows to, (1 + 1/n)ⁿ, as a bar
 * against the line at e, which the bars come ever closer to but never pass.
 * Built for the lesson on solving with logarithms and the natural base.
 */
export function CompoundToE() {
  const [period, setPeriod] = useState<Period>("Every month");
  const n = PERIODS[period];
  const value = grow(n);
  const scale = (x: number) => `${((x - 1) / (Math.E - 1)) * 85}%`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Interest added" options={NAMES} value={period} onChange={setPeriod} />
      <ol aria-label="What 1 grows to in a year, for each choice" className="flex flex-col gap-1">
        {NAMES.map((name) => {
          const v = grow(PERIODS[name]);
          const on = name === period;
          return (
            <li
              key={name}
              className="grid grid-cols-[7.5rem_1fr] items-center gap-3 font-mono text-small sm:grid-cols-[9rem_1fr]"
            >
              <span className={on ? "text-ink" : "text-ink-faint"}>{name}</span>
              <span className="relative flex h-6 items-center border border-hairline">
                <span
                  aria-hidden="true"
                  className={`h-full ${on ? "bg-active-fill" : "bg-raised"}`}
                  style={{ width: scale(v) }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 border-l border-ink-secondary"
                  style={{ left: "85%" }}
                />
                <span className={`absolute left-2 ${on ? "text-active-ink" : "text-ink-secondary"}`}>{fixed(v)}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <Readout className="flex flex-col gap-1">
        <Reading code label="n">
          {n.toLocaleString("en-US")}
        </Reading>
        <Reading code label="(1 + 1/n)ⁿ">
          {fixed(value)}
        </Reading>
        <Reading code label="e">
          {fixed(Math.E)}
        </Reading>
        <Reading code label="Short of e by">
          {fixed(Math.E - value)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`At 100 per cent a year, added ${n === 1 ? "once" : `${n.toLocaleString("en-US")} times`}, each time at 1/${n.toLocaleString("en-US")} of the rate, 1 grows to (1 + 1/${n.toLocaleString("en-US")})^${n.toLocaleString("en-US")} = ${fixed(value)}. Each bar is longer than the one above it, but none reaches the upright line, which marks e = ${fixed(Math.E)}: adding interest more often helps less and less, and never takes 1 past e.`}
      </p>
    </div>
  );
}
