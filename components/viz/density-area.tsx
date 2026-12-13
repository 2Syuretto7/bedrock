"use client";

import { useState } from "react";
import { DENSITY_LAWS, DENSITY_NAMES, densityArea, show } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const PAD = 24;
const TOP = 170;
const CDF_TOP = 196;
const HEIGHT = 310;

/** The starting ends of the interval: a standard deviation either side of the mean, on the sliders' steps, inside the range. */
function startingEnds(name: string): [number, number] {
  const law = DENSITY_LAWS[name];
  const snap = (v: number) => Math.min(law.hi, Math.max(law.lo, Math.round(v / law.step) * law.step));
  const sd = Math.sqrt(law.variance);
  return [snap(law.mean - sd), snap(law.mean + sd)];
}

/**
 * A density above and its CDF below, on the same axis. Choose a law and
 * drag the ends a and b: the area under the density between them is
 * shaded, and it equals the rise of the CDF from a to b, F(b) − F(a).
 * Built for the lesson on continuous random variables.
 */
export function DensityArea() {
  const [name, setName] = useState(DENSITY_NAMES[0]);
  const [[a, b], setEnds] = useState<[number, number]>(startingEnds(DENSITY_NAMES[0]));
  const at = densityArea(name, a, b);
  const { law } = at;
  const x = (v: number) => PAD + ((v - law.lo) / (law.hi - law.lo)) * (WIDTH - 2 * PAD);
  const yTop = (v: number) => TOP - (v / at.top) * (TOP - PAD - 10);
  const yCdf = (v: number) => HEIGHT - PAD - v * (HEIGHT - PAD - CDF_TOP);
  const curve = at.points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.x)} ${yTop(p.y)}`).join(" ");
  const area = `M ${x(at.from)} ${TOP} ${at.shaded.map((p) => `L ${x(p.x)} ${yTop(p.y)}`).join(" ")} L ${x(at.to)} ${TOP} Z`;
  const cdf = at.cdf.map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.x)} ${yCdf(p.y)}`).join(" ");
  const ticks = Array.from({ length: 9 }, (_, k) => law.lo + ((law.hi - law.lo) * k) / 8);
  const choose = (next: string) => {
    setName(next);
    setEnds(startingEnds(next));
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Law of X" options={DENSITY_NAMES} value={name} onChange={choose} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          label="a"
          code
          value={a}
          min={law.lo}
          max={law.hi}
          step={law.step}
          onChange={(v) => setEnds([v, b])}
          display={show(a, 2)}
        />
        <Slider
          label="b"
          code
          value={b}
          min={law.lo}
          max={law.hi}
          step={law.step}
          onChange={(v) => setEnds([a, v])}
          display={show(b, 2)}
        />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Above, the density of X, ${name}, from ${show(law.lo, 2)} to ${show(law.hi, 2)}, with the area between ${show(at.from, 2)} and ${show(at.to, 2)} shaded: ${show(at.area)}. Below, its CDF, rising from 0 to 1, with F(${show(at.from, 2)}) = ${show(at.Fa)} and F(${show(at.to, 2)}) = ${show(at.Fb)} marked.`}
          className="w-full max-w-[340px]"
        >
          <path d={area} className="fill-link" fillOpacity={0.25} />
          <path d={curve} className="fill-none stroke-ink" strokeWidth={1.5} />
          <line x1={PAD} y1={TOP} x2={WIDTH - PAD} y2={TOP} className="stroke-ink-faint" />
          <text x={PAD} y={PAD - 8} className="fill-ink-faint font-mono text-mono-label">
            Density f(x)
          </text>
          <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          <line
            x1={PAD}
            y1={yCdf(1)}
            x2={WIDTH - PAD}
            y2={yCdf(1)}
            className="stroke-ink-faint"
            strokeDasharray="2 4"
          />
          <text x={PAD} y={CDF_TOP - 10} className="fill-ink-faint font-mono text-mono-label">
            CDF F(x)
          </text>
          {[at.Fa, at.Fb].map((v, i) => (
            <line
              key={i}
              x1={PAD}
              y1={yCdf(v)}
              x2={x(i === 0 ? at.from : at.to)}
              y2={yCdf(v)}
              className="stroke-link"
              strokeDasharray="4 3"
            />
          ))}
          <line x1={PAD + 4} y1={yCdf(at.Fa)} x2={PAD + 4} y2={yCdf(at.Fb)} className="stroke-link" strokeWidth={3} />
          <path d={cdf} className="fill-none stroke-ink" strokeWidth={1.5} />
          {[at.from, at.to].map((v, i) => (
            <line
              key={i}
              x1={x(v)}
              y1={PAD}
              x2={x(v)}
              y2={HEIGHT - PAD}
              className="stroke-ink-secondary"
              strokeDasharray="2 3"
            />
          ))}
          {ticks.map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {show(t, 2)}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Interval">{`${show(at.from, 2)} ≤ X ≤ ${show(at.to, 2)}`}</Reading>
          <Reading label="Shaded area">{show(at.area)}</Reading>
          <Reading code label="F(b) − F(a)">{`${show(at.Fb)} − ${show(at.Fa)} = ${show(at.area)}`}</Reading>
          <Reading label="f at the ends">{`${show(at.fa)}, ${show(at.fb)}`}</Reading>
          <Reading code label="P(X = a)">
            0
          </Reading>
          <Reading label="Mean, SD">{`${show(law.mean)}, ${show(at.sd)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The shaded region under the density, from ${show(at.from, 2)} to ${show(at.to, 2)}, has area ${show(at.area)}: that is the probability that X lands there. Below, the CDF climbs by exactly that much between the same two points, shown by the thick bar on the left, from ${show(at.Fa)} to ${show(at.Fb)}.${at.swapped ? " As a is past b, the interval runs from b to a." : ""} The height of the density is not a probability: it can be more than 1, and a single point has probability 0.`}
      </p>
    </div>
  );
}
