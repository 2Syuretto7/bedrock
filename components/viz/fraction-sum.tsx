"use client";

import { useState } from "react";
import { gcd } from "@/lib/viz/python";
import { Readout, Reading, Slider } from "./controls";
import { Bars } from "./fraction-bars";

const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const simplest = (top: number, bottom: number) => {
  const g = gcd(top, bottom) || 1;
  return `${top / g}/${bottom / g}`;
};

/**
 * Adding fractions by renaming them as pieces of one size: each fraction
 * as a bar, both cut again into the lcm of their denominators, then the
 * pieces put together. The wrong way, adding tops and bottoms, is shown
 * beside it with a size check. Built for the lesson on fraction arithmetic.
 */
export function FractionSum() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(3);
  const common = lcm(b, d);
  const first = (a * common) / b;
  const second = (c * common) / d;
  const total = first + second;
  const right = a / b + c / d;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Slider label="First top" value={a} min={0} max={b} onChange={setA} />
        <Slider
          label="First bottom"
          value={b}
          min={2}
          max={8}
          onChange={(next) => {
            setB(next);
            setA((current) => Math.min(current, next));
          }}
        />
        <Slider label="Second top" value={c} min={0} max={d} onChange={setC} />
        <Slider
          label="Second bottom"
          value={d}
          min={2}
          max={8}
          onChange={(next) => {
            setD(next);
            setC((current) => Math.min(current, next));
          }}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Bars parts={b} shaded={a} label={`${a}/${b}`} />
        <Bars parts={d} shaded={c} label={`${c}/${d}`} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Bars parts={common} shaded={first} label={`${a}/${b} as ${first}/${common}`} />
        <Bars parts={common} shaded={second} label={`${c}/${d} as ${second}/${common}`} />
      </div>
      <Bars parts={common} shaded={first} more={second} label={`Together: ${total}/${common}`} />
      <Readout className="flex flex-col gap-1">
        <Reading label="Sum">
          {`${a}/${b} + ${c}/${d} = ${first}/${common} + ${second}/${common} = ${total}/${common}`}
          {total > 0 && simplest(total, common) !== `${total}/${common}` ? ` = ${simplest(total, common)}` : ""}
        </Reading>
        <Reading label="The wrong way">
          {`(${a} + ${c})/(${b} + ${d}) = ${a + c}/${b + d}`}
          {a > 0 && c > 0
            ? `: no bigger than ${a / b >= c / d ? `${a}/${b}` : `${c}/${d}`}, one of the parts on its own, so it cannot be their sum.`
            : right > 0
              ? ": less than the true sum."
              : ""}
        </Reading>
      </Readout>
    </div>
  );
}
