"use client";

import { useState } from "react";
import { gcd } from "@/lib/viz/python";
import { Readout, Reading, Slider } from "./controls";

const rupees = (n: number) =>
  `₹${Number.isInteger(n) ? n.toLocaleString("en-IN") : n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * Sharing an amount in a ratio a : b: the amount as a bar of a + b equal
 * parts, what one part is worth, and each share, with the simplest form,
 * the unit ratio and each share as a fraction of the whole. Built for the
 * lesson on ratios.
 */
export function RatioSplitter() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [total, setTotal] = useState(900);
  const parts = a + b;
  const one = total / parts;
  const g = gcd(a, b);
  const exact = Number.isInteger(one);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="First part" value={a} min={1} max={9} onChange={setA} />
        <Slider label="Second part" value={b} min={1} max={9} onChange={setB} />
        <Slider
          label="Amount"
          value={total}
          min={60}
          max={1800}
          step={60}
          onChange={setTotal}
          display={rupees(total)}
        />
      </div>
      <div
        role="img"
        aria-label={`${rupees(total)} as ${parts} equal parts: ${a} for the first share and ${b} for the second`}
        className="grid h-12 border-t border-l border-hairline"
        style={{ gridTemplateColumns: `repeat(${parts}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: parts }, (_, i) => (
          <span
            key={i}
            className={`border-r border-b border-hairline transition-colors duration-150 ease-standard ${
              i < a ? "bg-link/40" : "bg-hairline"
            } ${i === a - 1 ? "border-r-ink" : ""}`}
          />
        ))}
      </div>
      <p className="text-small text-ink-secondary">
        Filled, left of the dark line: the first share, {a} part{a === 1 ? "" : "s"}. Grey: the second, {b} part
        {b === 1 ? "" : "s"}.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Parts">{`${a} + ${b} = ${parts}`}</Reading>
        <Reading label="One part">
          {`${rupees(total)} ÷ ${parts} = ${rupees(one)}${exact ? "" : " to the nearest paisa"}`}
        </Reading>
        <Reading label="Shares">{`${a} × ${rupees(one)} = ${rupees(a * one)} and ${b} × ${rupees(one)} = ${rupees(b * one)}`}</Reading>
        <Reading label="Simplest form">
          {g > 1 ? `${a} : ${b} = ${a / g} : ${b / g}, dividing by ${g}` : `${a} : ${b}, already as simple as it goes`}
        </Reading>
        <Reading label="Unit ratio">{`1 : ${Number((b / a).toFixed(3))}${Number.isInteger((b / a) * 1000) ? "" : ", to three decimal places"}`}</Reading>
        <Reading label="Of the whole">{`the first share is ${a}/${parts}, not ${a}/${b}`}</Reading>
      </Readout>
    </div>
  );
}
