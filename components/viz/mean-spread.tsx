"use client";

import { useState } from "react";
import { meanSpread, SCALES, show, SPREAD_NAMES } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 24;

/**
 * A mass function drawn as bars on a number line, balanced on its mean,
 * with a band one standard deviation either side. Choose the law, then
 * scale and shift it to aX + b: the mean moves to aμ + b and the spread
 * scales by |a|, whatever b is. Built for the lesson on expectation and
 * variance.
 */
export function MeanSpread() {
  const [name, setName] = useState("Fair die");
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState(0);
  const at = meanSpread(name, a, b);
  const xs = at.points.map((p) => p.x);
  const lo = Math.floor(Math.min(...xs, at.mean - at.sd) - 1);
  const hi = Math.ceil(Math.max(...xs, at.mean + at.sd) + 1);
  const x = (v: number) => PAD + ((v - lo) / (hi - lo)) * (WIDTH - 2 * PAD);
  const top = Math.max(...at.points.map((p) => p.p));
  const y = (p: number) => HEIGHT - PAD - (p / top) * (HEIGHT - 2 * PAD - 20);
  const ticks = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).filter(
    (_, k, all) => all.length <= 16 || k % Math.ceil(all.length / 12) === 0,
  );
  const width = Math.max(2, Math.min(14, ((WIDTH - 2 * PAD) / (hi - lo)) * 0.6));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Law of X" options={SPREAD_NAMES} value={name} onChange={setName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Scale a" options={SCALES} value={a as (typeof SCALES)[number]} onChange={setA} />
        <Slider label="Shift b" value={b} min={-5} max={5} onChange={setB} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The mass function of ${show(a, 1)}X + ${show(b, 0)} for X, ${name}, as bars on a number line from ${lo} to ${hi}. The mean, ${show(at.mean)}, is marked by a solid line, and the band from one standard deviation below it to one above, ${show(at.mean - at.sd)} to ${show(at.mean + at.sd)}, is shaded.`}
          className="w-full max-w-[340px]"
        >
          <rect
            x={x(at.mean - at.sd)}
            y={PAD}
            width={x(at.mean + at.sd) - x(at.mean - at.sd)}
            height={HEIGHT - 2 * PAD}
            className="fill-link"
            fillOpacity={0.12}
          />
          <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          {ticks.map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {String(t).replace("-", "−")}
            </text>
          ))}
          {at.points.map((p, i) => (
            <rect
              key={i}
              x={x(p.x) - width / 2}
              y={y(p.p)}
              width={width}
              height={HEIGHT - PAD - y(p.p)}
              className="fill-none stroke-ink-secondary"
              strokeWidth={1.5}
            />
          ))}
          <line x1={x(at.mean)} y1={PAD - 6} x2={x(at.mean)} y2={HEIGHT - PAD} className="stroke-ink" strokeWidth={2} />
          <path d={`M ${x(at.mean)} ${HEIGHT - PAD} l -6 10 l 12 0 Z`} className="fill-ink" aria-hidden="true" />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="E[X], Var X">{`${show(at.base.mean)}, ${show(at.base.variance)}`}</Reading>
          <Reading code label="Y = aX + b">{`${show(a, 1)}X ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}</Reading>
          <Reading label="E[Y]">{`${show(a, 1)} × ${show(at.base.mean)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${show(at.mean)}`}</Reading>
          <Reading label="E[Y²]">{show(at.second)}</Reading>
          <Reading label="Var Y">{`E[Y²] − E[Y]² = ${show(at.variance)}`}</Reading>
          <Reading label="a² Var X">{show(a * a * at.base.variance)}</Reading>
          <Reading label="SD of Y">{show(at.sd)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The bars are the chances of the values of Y; the solid line with the pointer under it is the mean, ${show(at.mean)}, where the bars would balance, and the shaded band runs one standard deviation, ${show(at.sd)}, either side of it. Shifting by b moves everything and leaves the spread alone; scaling by a stretches the distances from the mean by |a|, so the variance grows by a² = ${show(a * a, 2)}.`}
      </p>
    </div>
  );
}
