"use client";

import { useState } from "react";
import { type Arrival, ARRIVALS, bucket } from "@/lib/viz/limits";
import { Choice, Readout, Reading, Slider } from "./controls";

const KINDS = Object.keys(ARRIVALS) as Arrival[];

/** The most squares one column has to hold: the largest burst. */
const TALLEST = Math.max(...KINDS.flatMap((k) => ARRIVALS[k]));

/**
 * Requests that meet a token bucket: how many tokens are left after each
 * quarter of a second, and which requests get one. Built for the lesson on
 * latency and limits.
 */
export function TokenBucket() {
  const [arrival, setArrival] = useState<Arrival>(KINDS[0]);
  const [size, setSize] = useState(5);
  const [rate, setRate] = useState(2);
  const ticks = bucket(size, rate, arrival);
  const through = ticks.reduce((sum, t) => sum + t.let, 0);
  const refused = ticks.reduce((sum, t) => sum + t.refused, 0);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Requests come" options={KINDS} value={arrival} onChange={setArrival} />
      <Slider label="Tokens it holds" value={size} min={1} max={12} onChange={setSize} />
      <Slider label="New tokens a second" value={rate} min={1} max={6} onChange={setRate} />
      <div
        role="img"
        aria-label={`Six seconds in quarters. ${through} requests are let through and ${refused} refused. The bucket is left with ${ticks
          .filter((_, i) => i % 4 === 3)
          .map((t) => t.tokens.toFixed(1))
          .join(", ")} tokens at the end of each second.`}
        className="flex flex-col gap-1"
      >
        <span className="font-mono text-mono-label text-ink-faint uppercase">Tokens left</span>
        <div className="flex h-16 items-end gap-px border-b border-hairline">
          {ticks.map((t, i) => (
            <span
              key={i}
              className="min-w-0 flex-1 border-t border-link bg-raised"
              style={{ height: `${(t.tokens / 12) * 100}%` }}
            />
          ))}
        </div>
        <span className="mt-2 font-mono text-mono-label text-ink-faint uppercase">Requests</span>
        <div className="flex gap-px" style={{ height: `${TALLEST * 0.5}rem` }}>
          {ticks.map((t, i) => (
            <span key={i} className="flex min-w-0 flex-1 flex-col gap-px">
              {Array.from({ length: t.let + t.refused }, (_, n) => (
                <span
                  key={n}
                  className={`h-[7px] w-full max-w-2.5 ${n < t.let ? "bg-link" : "border border-ink-secondary"}`}
                />
              ))}
            </span>
          ))}
        </div>
        <div className="flex border-t border-hairline pt-1 font-mono text-mono-label text-ink-faint">
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <span key={s} className="flex-1">
              {s} s
            </span>
          ))}
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small text-ink-secondary">
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-[7px] w-2.5 bg-link" />
          let through
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-[7px] w-2.5 border border-ink-secondary" />
          refused with 429
        </li>
      </ul>
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Let through">{through}</Reading>
        <Reading label="Refused">{refused}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {refused === 0
          ? "Every request found a token waiting."
          : arrival === "one after another"
            ? `Four requests come each second and only ${rate} ${rate === 1 ? "token does" : "tokens do"}, so once the first ${size === 1 ? "one is" : `${size} are`} spent, the rate is what gets through.`
            : `A burst gets as many through as there are tokens at that moment, ${size} at most, whatever the rate is.`}
      </p>
    </div>
  );
}
