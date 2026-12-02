"use client";

import { useState } from "react";
import { gcd, longDivision } from "@/lib/viz/python";
import { Readout, Reading, Slider } from "./controls";

/** The prime factors of n, smallest first, with repeats. */
function factors(n: number): number[] {
  const out: number[] = [];
  for (let p = 2; p * p <= n; p += 1) {
    while (n % p === 0) {
      out.push(p);
      n /= p;
    }
  }
  if (n > 1) out.push(n);
  return out;
}

/**
 * Long division of one whole number by another, a digit at a time, with
 * the remainder before each digit: when a remainder comes back, the digits
 * repeat from there. Beside it, the simplest form and the denominator's
 * primes, which decide whether the decimal stops. Built for the lesson on
 * decimals.
 */
export function LongDivision() {
  const [n, setN] = useState(1);
  const [d, setD] = useState(7);
  const { whole, fixed, repeating, steps } = longDivision(n, d);
  const g = gcd(n, d);
  const primes = factors(d / g);
  const others = [...new Set(primes.filter((p) => p !== 2 && p !== 5))];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Numerator" value={n} min={1} max={30} onChange={setN} />
        <Slider label="Denominator" value={d} min={2} max={24} onChange={setD} />
      </div>
      <ol
        aria-label={`The digits of ${n}/${d} after the point, each with the remainder it came from`}
        className="flex flex-wrap gap-y-2"
      >
        {steps.map((step, i) => {
          const repeats = repeating !== "" && i >= fixed.length;
          const first = repeating !== "" && i === fixed.length;
          return (
            <li
              key={i}
              aria-label={`Remainder ${step.remainder}, times ten is ${step.remainder * 10}, divided by ${d} gives the digit ${step.digit}${first ? ", and the repeat starts here" : ""}`}
              className={`flex w-12 flex-col items-center gap-1 border-y border-r border-hairline py-2 first:border-l ${
                first ? "border-l border-l-ink" : ""
              } ${repeats ? "bg-active-fill text-active-ink" : "text-ink"}`}
            >
              <span className={`font-mono text-h5 ${repeats ? "overline" : ""}`}>{step.digit}</span>
              <span className="font-mono text-mono-label">r {step.remainder}</span>
            </li>
          );
        })}
      </ol>
      <Readout className="flex flex-col gap-1">
        <Reading label="Decimal">
          <span>
            {whole}.{fixed}
            {repeating ? <span className="overline">{repeating}</span> : null}
            {!fixed && !repeating ? "0" : ""}
          </span>
        </Reading>
        <span className="font-sans text-ink-secondary">
          {steps.length === 0
            ? `${d} goes into ${n} exactly, with no remainder.`
            : repeating
              ? `The remainder ${steps[fixed.length].remainder} came back after ${steps.length} steps, so the block of ${repeating.length} digit${repeating.length === 1 ? "" : "s"} under the line repeats for ever.`
              : `A remainder of 0 came up, so the decimal stops after ${steps.length} digit${steps.length === 1 ? "" : "s"}.`}
        </span>
        <Reading label="Simplest form">
          {g > 1 ? `${n / g}/${d / g}, dividing by ${g}` : `${n}/${d}`}
          {d / g === 1 ? "" : `; the denominator is ${primes.join(" × ")}`}
        </Reading>
        <span className="font-sans text-ink-secondary">
          {d / g === 1
            ? "A whole number: nothing after the point."
            : others.length
              ? `It has the prime ${others.join(" and ")}, not just 2s and 5s, so the decimal recurs.`
              : "Only 2s and 5s, so the decimal stops."}
        </span>
      </Readout>
    </div>
  );
}
