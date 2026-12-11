"use client";

import { useState } from "react";
import { fixed, partialSums, SERIES_CASES, SERIES_COUNTS, SERIES_NAMES, type SeriesName } from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

const SHOWN = 10;
const VIEW = { xMin: 0, xMax: SHOWN, yMin: -1, yMax: 4 };

/**
 * The partial sums of a series: the first ten drawn as dots, the limit as
 * a dashed line where there is one, and the sum of as many terms as chosen
 * in the readout. Some close in on their sum, the alternating one
 * zigzags, and the harmonic series creeps past every number. Built for the
 * lesson on series.
 */
export function PartialSums() {
  const [name, setName] = useState<SeriesName>("1/n²");
  const [count, setCount] = useState<number>(10);
  const c = SERIES_CASES[name];
  const sums = partialSums(name, Math.max(count, SHOWN));
  const sum = sums[count - 1];
  const limit = c.limit;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Terms" options={SERIES_NAMES} value={name} onChange={setName} />
      <Choice
        code
        label="N"
        options={[...SERIES_COUNTS]}
        value={count as (typeof SERIES_COUNTS)[number]}
        onChange={setCount}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The first ${SHOWN} partial sums of the terms ${name}, as dots, the Nth at x = N${limit === null ? "; the series has no sum" : `, with the sum, ${c.limitText}, as a dashed line`}.`}
        >
          {(p) => (
            <>
              {limit !== null ? (
                <line
                  x1={p.x(0)}
                  x2={p.x(SHOWN)}
                  y1={p.y(limit)}
                  y2={p.y(limit)}
                  className="stroke-ink-secondary"
                  strokeDasharray="5 4"
                />
              ) : null}
              {sums.slice(0, SHOWN).map((s, k) => (
                <circle
                  key={k}
                  cx={p.x(k + 1)}
                  cy={p.y(s)}
                  r={4}
                  className={k + 1 <= count ? "fill-ink" : "fill-canvas stroke-ink-faint"}
                  strokeWidth={1.5}
                />
              ))}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label={`Sum of ${count}`}>{fixed(sum, 8)}</Reading>
          <Reading label="Sum of the series">{limit === null ? "none" : `${c.limitText} = ${fixed(limit, 8)}`}</Reading>
          <Reading label="Gap">{limit === null ? "–" : fixed(Math.abs(limit - sum), 8)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each dot is a partial sum, the first term, then the first two, and so on, with those up to N = {count} filled.
        The sum of the first {count} {count === 1 ? "term" : "terms"} is {fixed(sum, 8)}
        {limit === null
          ? ", and there is no sum to close in on."
          : `, ${fixed(Math.abs(limit - sum), 8)} from ${c.limitText}.`}{" "}
        {c.story}
      </p>
    </div>
  );
}
