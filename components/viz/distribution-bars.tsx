"use client";

import { useState } from "react";
import { FAMILIES, familyBars, show, type Family } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider, Toggle } from "./controls";

const WIDTH = 340;
const HEIGHT = 200;
const PAD = 24;

/**
 * The mass function of a binomial, geometric or Poisson variable as bars,
 * with its CDF drawn over them as a staircase on the same scale of 0 to 1.
 * Sliders set the parameters and a value k; the bar for k is filled, and
 * the readout gives P(X = k), P(X ≤ k) and the mean. For a binomial, the
 * Poisson with the same mean can be shown beside each bar, to watch the
 * two agree as n grows with np held. Built for the lesson on discrete
 * random variables.
 */
export function DistributionBars() {
  const [family, setFamily] = useState<Family>("Binomial");
  const [n, setN] = useState(10);
  const [twentieths, setTwentieths] = useState(4);
  const [halves, setHalves] = useState(6);
  const [k, setK] = useState(2);
  const [beside, setBeside] = useState(false);
  const p = twentieths / 20;
  const lambda = halves / 2;
  const at = familyBars(family, n, p, lambda);
  const index = Math.min(Math.max(at.values.indexOf(k), 0), at.values.length - 1);
  const shown = at.values[index];
  const slot = (WIDTH - 2 * PAD) / at.values.length;
  const x = (i: number) => PAD + i * slot;
  const y = (v: number) => HEIGHT - PAD - v * (HEIGHT - 2 * PAD);
  const tallest = Math.max(...at.pmf, ...(at.poissonBeside ?? []));
  // Bars are scaled so the tallest reaches half way; the CDF uses the full height.
  const bar = (v: number) => HEIGHT - PAD - (v / tallest) * (HEIGHT - 2 * PAD) * 0.5;
  const stairs = at.cdf.map((c, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(c)} L ${x(i + 1)} ${y(c)}`).join(" ");
  const name =
    family === "Binomial"
      ? `Binomial(${n}, ${show(p, 2)})`
      : family === "Geometric"
        ? `Geometric(${show(p, 2)})`
        : `Poisson(${show(lambda, 1)})`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Family" options={FAMILIES} value={family} onChange={setFamily} />
      <div className="grid gap-4 sm:grid-cols-3">
        {family === "Binomial" ? <Slider label="Trials n" value={n} min={1} max={40} onChange={setN} /> : null}
        {family !== "Poisson" ? (
          <Slider label="Chance p" value={twentieths} min={1} max={19} onChange={setTwentieths} display={show(p, 2)} />
        ) : (
          <Slider code label="Rate λ" value={halves} min={1} max={20} onChange={setHalves} display={show(lambda, 1)} />
        )}
        <Slider
          label="Value k"
          value={shown}
          min={at.values[0]}
          max={at.values[at.values.length - 1]}
          onChange={setK}
        />
      </div>
      {family === "Binomial" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Toggle on={beside} onClick={() => setBeside((b) => !b)}>
            {beside ? "Hide" : "Show"} Poisson(np) beside
          </Toggle>
        </div>
      ) : null}
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The mass function of ${name} as bars for ${at.values[0]} to ${at.values[at.values.length - 1]}, with its CDF as a staircase rising to 1. The bar for ${shown} is filled: P(X = ${shown}) is ${show(at.pmf[index], 4)} and P(X ≤ ${shown}) is ${show(at.cdf[index], 4)}.`}
          className="w-full max-w-[340px]"
        >
          <line x1={PAD} y1={y(0)} x2={WIDTH - PAD} y2={y(0)} className="stroke-ink-faint" strokeWidth={1} />
          <line
            x1={PAD}
            y1={y(1)}
            x2={WIDTH - PAD}
            y2={y(1)}
            className="stroke-ink-faint"
            strokeWidth={1}
            strokeDasharray="2 4"
          />
          <text x={PAD - 4} y={y(1) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            1
          </text>
          {at.pmf.map((v, i) => (
            <g key={i}>
              <rect
                x={x(i) + slot * (beside ? 0.1 : 0.15)}
                y={bar(v)}
                width={slot * (beside ? 0.4 : 0.7)}
                height={y(0) - bar(v)}
                className={i === index ? "fill-link stroke-link" : "fill-none stroke-ink-secondary"}
                strokeWidth={1.25}
              />
              {beside && at.poissonBeside ? (
                <rect
                  x={x(i) + slot * 0.5}
                  y={bar(at.poissonBeside[i])}
                  width={slot * 0.4}
                  height={y(0) - bar(at.poissonBeside[i])}
                  className="fill-ink-faint"
                  fillOpacity={0.5}
                />
              ) : null}
              {at.values.length <= 21 || i % 5 === 0 ? (
                <text
                  x={x(i) + slot / 2}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  {at.values[i]}
                </text>
              ) : null}
            </g>
          ))}
          <path d={stairs} className="fill-none stroke-ink" strokeWidth={1.5} />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="X ~">{name}</Reading>
          <Reading label={`P(X = ${shown})`}>{show(at.pmf[index], 4)}</Reading>
          <Reading label={`P(X ≤ ${shown})`}>{show(at.cdf[index], 4)}</Reading>
          <Reading label={`P(X > ${shown})`}>{show(1 - at.cdf[index], 4)}</Reading>
          {beside && at.poissonBeside ? (
            <Reading label={`Poisson(${show(n * p, 2)}) at ${shown}`}>{show(at.poissonBeside[index], 4)}</Reading>
          ) : null}
          <Reading label="Mean">{show(at.mean, 3)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Each bar is the chance of one value, drawn to half height for the tallest; the filled bar is ${shown}. The staircase is the CDF on the full height from 0 to 1: it steps up at each value by that value's bar, so its height above ${shown} is P(X ≤ ${shown}) = ${show(at.cdf[index], 4)}.${family === "Geometric" ? ` Values past 15 are left off; they carry the last ${show(1 - at.cdf[at.cdf.length - 1], 4)}.` : family === "Poisson" ? ` Values past 15 carry the last ${show(1 - at.cdf[at.cdf.length - 1], 4)}.` : ""}${beside && at.poissonBeside ? " The solid grey bar to the right of each outlined one is the Poisson with the same mean, np: the two agree closely when n is large and p small." : ""}`}
      </p>
    </div>
  );
}
