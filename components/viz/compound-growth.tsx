"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const START = 10_000;
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * Compound growth year by year: each bar is the amount after that year,
 * when each year's change acts on the last year's result, and the dark
 * mark on each bar is where simple growth, the same change on the start
 * every year, would be. Built for the lesson on percentages.
 */
export function CompoundGrowth() {
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(10);
  const multiplier = 1 + rate / 100;
  const compound = Array.from({ length: years + 1 }, (_, n) => START * multiplier ** n);
  const simple = Array.from({ length: years + 1 }, (_, n) => Math.max(0, START + (n * rate * START) / 100));
  const top = Math.max(...compound, ...simple, START);
  const height = (v: number) => `${(Math.max(v, 0) / top) * 100}%`;
  const end = compound[years];
  const flat = simple[years];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          label="Change each year"
          value={rate}
          min={-20}
          max={30}
          onChange={setRate}
          display={`${rate > 0 ? "+" : ""}${rate}%`}
        />
        <Slider label="Years" value={years} min={1} max={20} onChange={setYears} />
      </div>
      <div
        role="img"
        aria-label={`Bars for each year from 0 to ${years}: ${rupees(START)} grows to ${rupees(end)} compounded, against ${rupees(flat)} with simple growth`}
        className="flex h-48 items-end gap-px border-b border-ink-faint"
      >
        {compound.map((value, n) => (
          <div key={n} className="relative h-full min-w-0 flex-1">
            <span
              className="absolute right-0 bottom-0 left-0 bg-link/40 transition-all duration-150 ease-standard"
              style={{ height: height(value) }}
            />
            <span
              className="absolute right-0 left-0 border-t-2 border-ink transition-all duration-150 ease-standard"
              style={{ bottom: height(simple[n]) }}
            />
          </div>
        ))}
      </div>
      <p className="text-small text-ink-secondary">
        Filled bars: compound growth, year 0 on the left. Dark marks: simple growth, {rate < 0 ? "taking" : "adding"}{" "}
        {Math.abs(rate)}% of the start each year.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Multiplier">{`1 ${rate < 0 ? "-" : "+"} ${Math.abs(rate)}/100 = ${multiplier.toFixed(2)}`}</Reading>
        <Reading label="Compound">{`${rupees(START)} × ${multiplier.toFixed(2)}^${years} = ${rupees(end)}`}</Reading>
        <Reading label="Simple">
          {`${rupees(START)} ${rate < 0 ? "-" : "+"} ${years} × ${rupees(Math.abs((rate * START) / 100))}`}
          {flat === 0 ? " reaches ₹0, and can fall no further" : ` = ${rupees(flat)}`}
        </Reading>
        <span className="font-sans text-ink-secondary">
          {rate === 0
            ? "No change: both stay where they started."
            : rate > 0
              ? `Compounding gives ${rupees(end - flat)} more, because each year's ${rate}% is of a bigger amount.`
              : `Compounding loses less: it ends ${rupees(end - flat)} higher, because each year's ${Math.abs(rate)}% is of a smaller amount.`}
        </span>
      </Readout>
    </div>
  );
}
