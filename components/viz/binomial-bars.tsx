"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const WIDTH = 320;
const HEIGHT = 180;
const PAD = 22;

/** n choose k, exactly for the small n used here. */
function choose(n: number, k: number) {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

/** A probability to 3 decimal places, with any trailing zeros dropped. */
const three = (x: number) => String(Math.round(x * 1000) / 1000);
const two = (x: number) => String(Math.round(x * 100) / 100);
/** A power as superscript digits. */
const sup = (n: number) => [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");

/**
 * The chances of 0, 1, …, n successes in n independent trials with chance p
 * each, as bars. Sliders set n, p and a count k; the bar for k is filled and
 * its chance worked out as C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ, beside the chance of at
 * least k, the total of all the bars, 1, and the expected number, np, marked
 * under the bars. Built for the lesson on repeated trials and expected value.
 */
export function BinomialBars() {
  const [n, setN] = useState(6);
  const [twentieths, setTwentieths] = useState(6);
  const [k, setK] = useState(2);
  const p = twentieths / 20;
  const shown = Math.min(k, n);
  const chances = Array.from({ length: n + 1 }, (_, j) => choose(n, j) * p ** j * (1 - p) ** (n - j));
  const top = Math.max(...chances);
  const atLeast = chances.slice(shown).reduce((a, b) => a + b, 0);
  const total = chances.reduce((a, b) => a + b, 0);
  const slot = (WIDTH - 2 * PAD) / (n + 1);
  const x = (j: number) => PAD + j * slot;
  const y = (v: number) => HEIGHT - PAD - (v / top) * (HEIGHT - 2 * PAD - 8);
  const mean = n * p;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider
          label="Trials n"
          value={n}
          min={1}
          max={12}
          onChange={(v) => {
            setN(v);
            setK((old) => Math.min(old, v));
          }}
        />
        <Slider label="Chance p" value={twentieths} min={1} max={19} onChange={setTwentieths} display={two(p)} />
        <Slider label="Successes k" value={shown} min={0} max={n} onChange={setK} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Bars for 0 to ${n} successes in ${n} trials with chance ${two(p)} each. The bar for ${shown} successes, filled, has height ${three(chances[shown])}. The expected number of successes is ${two(mean)}.`}
          className="w-full max-w-[320px]"
        >
          <line
            x1={PAD}
            y1={HEIGHT - PAD}
            x2={WIDTH - PAD}
            y2={HEIGHT - PAD}
            className="stroke-ink-faint"
            strokeWidth={1}
          />
          {chances.map((c, j) => (
            <g key={j}>
              <rect
                x={x(j) + slot * 0.15}
                y={y(c)}
                width={slot * 0.7}
                height={HEIGHT - PAD - y(c)}
                className={j === shown ? "fill-link stroke-link" : "fill-none stroke-ink-secondary"}
                strokeWidth={1.5}
              />
              <text
                x={x(j) + slot / 2}
                y={HEIGHT - 6}
                textAnchor="middle"
                className="fill-ink-faint font-mono text-mono-label"
              >
                {j}
              </text>
            </g>
          ))}
          <line
            x1={x(mean) + slot / 2}
            y1={PAD - 6}
            x2={x(mean) + slot / 2}
            y2={HEIGHT - PAD}
            className="stroke-ink"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label={`Exactly ${shown}`}>
            {`C(${n}, ${shown}) × ${two(p)}${sup(shown)} × ${two(1 - p)}${sup(n - shown)} = ${three(chances[shown])}`}
          </Reading>
          <Reading label={`At least ${shown}`}>{three(atLeast)}</Reading>
          <Reading label="All the bars">{`add up to ${three(total)}`}</Reading>
          <Reading label="Expected">{`np = ${n} × ${two(p)} = ${two(mean)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Each bar is the chance of that many successes in ${n} trials; the filled one is ${shown}, with chance ${three(chances[shown])}. The dashed line marks the expected number, ${two(mean)}, the average over many repeats of all ${n} trials${Number.isInteger(mean) ? "" : ", which need not be a whole number"}.`}
      </p>
    </div>
  );
}
