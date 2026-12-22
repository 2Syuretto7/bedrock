"use client";

import { useState } from "react";
import { harmonicSums, show, SUM_MOST, SUM_WAYS, type SumWay } from "@/lib/viz/numerical";
import { Choice, Readout, Reading, Slider } from "./controls";
import { LogPlot } from "./log-plot";

const ROWS = harmonicSums();
const off = (way: SumWay, i: number) => Math.abs(ROWS[i].sums[way] - ROWS[i].truth) / ROWS[i].truth;
const ERRORS = Object.fromEntries(SUM_WAYS.map((way) => [way, ROWS.map((_, i) => off(way, i))])) as Record<
  SumWay,
  number[]
>;
const LOW = -9;

const small = (x: number) => {
  if (x === 0) return "0";
  const power = Math.floor(Math.log10(x));
  return `${show(x / 10 ** power, 1)} × 10^−${-power}`;
};

/**
 * The relative error of 1 + 1/2 + 1/3 + … + 1/n in fp32 as n doubles, for a
 * running total, for pairwise summation and for Kahan's, on a log scale.
 * Built for the lesson on long sums.
 */
export function SumErrors() {
  const [way, setWay] = useState<SumWay>("In a row");
  const [k, setK] = useState(16);
  const at = ROWS[k];
  const line = (values: readonly number[], x: (s: number) => number, y: (v: number) => number) =>
    values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const words = {
    "In a row":
      "Each addition rounds a total that is much larger than the term, so the error keeps growing with the number of terms.",
    Pairwise: "Each term takes part in only as many additions as there are doublings, so the error hardly grows.",
    Kahan:
      "What each addition rounds away is carried into the next, so the error stays at a unit or so in the last place.",
  }[way];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Way of adding" options={SUM_WAYS} value={way} onChange={setWay} />
      <Slider label="Terms" value={k} min={1} max={SUM_MOST} onChange={setK} display={at.n.toLocaleString("en-US")} />
      <div className="flex flex-wrap items-start gap-6">
        <LogPlot
          steps={SUM_MOST}
          high={-3}
          low={LOW}
          marks={[0, 5, 10, 15, 20]}
          label={`The relative error of the sum on a log scale, against the number of doublings of n. For ${at.n} terms, added ${way === "In a row" ? "in a row" : way === "Kahan" ? "Kahan's way" : "pairwise"}, it is ${small(ERRORS[way][k])}.`}
        >
          {(p) => (
            <>
              {SUM_WAYS.filter((other) => other !== way).map((other) => (
                <path
                  key={other}
                  d={line(ERRORS[other], p.x, p.y)}
                  fill="none"
                  className="stroke-ink-faint"
                  strokeWidth={1}
                />
              ))}
              <path d={line(ERRORS[way], p.x, p.y)} fill="none" className="stroke-ink" strokeWidth={2} />
              <circle cx={p.x(k)} cy={p.y(ERRORS[way][k])} r={4} className="fill-ink" />
            </>
          )}
        </LogPlot>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="This way">{show(at.sums[way], 7)}</Reading>
          <Reading label="True sum">{show(at.truth, 7)}</Reading>
          <Reading label="Relative error">{small(ERRORS[way][k])}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {words} The numbers along the bottom are doublings: 10 is 1,024 terms. An error of 0 sits on the bottom edge,
        and the faint lines are the other two ways.
      </p>
    </div>
  );
}
