"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  bestFit,
  FIT_MIDDLES,
  FIT_SPREADS,
  fitAt,
  PEAK_NAMES,
  PEAK_POINTS,
  peakModel,
  peakTarget,
  inBits,
  show,
  type PeakTarget,
} from "@/lib/viz/information";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 180;
const PAD = 22;
/** The tallest chance drawn; the narrowest bell reaches a little under 0.2. */
const TOP = 0.2;

/**
 * One bell, q, fitted to a target p with two peaks. Slide its middle and
 * its spread and read the KL divergence each way round, or jump to the best
 * bell for either: D(p‖q) picks a wide one over both peaks, and D(q‖p) a
 * narrow one on a single peak. Built for the lesson on KL divergence.
 */
export function KlFit() {
  const [name, setName] = useState<PeakTarget>("Equal peaks");
  const [m, setM] = useState(1);
  const [s, setS] = useState(1.5);
  const p = peakTarget(name);
  const q = peakModel(m, s);
  const at = fitAt(name, m, s);
  const best = { forward: bestFit(name, "forward"), reverse: bestFit(name, "reverse") };
  const x = (v: number) => PAD + ((v + 6) / 12) * (WIDTH - 2 * PAD);
  const y = (c: number) => HEIGHT - PAD - (Math.min(c, TOP) / TOP) * (HEIGHT - 2 * PAD);
  const wide = (WIDTH - 2 * PAD) / PEAK_POINTS.length;
  const jump = (to: { m: number; s: number }) => {
    setM(to.m);
    setS(to.s);
  };
  const is = (to: { m: number; s: number }) => to.m === m && to.s === s;
  const verdict = is(best.forward)
    ? "This q has the least D(p‖q). It covers both peaks, and pays by putting chance in the gap between them, where p has almost none."
    : is(best.reverse)
      ? `This q has the least D(q‖p). It sits on ${name === "Equal peaks" ? "one peak (the other would do as well)" : "the larger peak"} and leaves the other out.`
      : at.forward > 2 * at.reverse
        ? "D(p‖q) is the larger: q gives little chance to places where p has a lot."
        : at.reverse > 2 * at.forward
          ? "D(q‖p) is the larger: q puts chance where p has almost none."
          : "Move q about, and watch the two numbers disagree about which way is better.";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Target, p" options={PEAK_NAMES} value={name} onChange={setName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Middle of q" value={m} {...FIT_MIDDLES} onChange={setM} display={show(m)} />
        <Slider label="Spread of q" value={s} {...FIT_SPREADS} onChange={setS} display={show(s)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => jump(best.forward)}>
          Best for D(p‖q)
        </Button>
        <Button variant="secondary" size="sm" onClick={() => jump(best.reverse)}>
          Best for D(q‖p)
        </Button>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The target p as bars, with a peak at −2.5 and one at 2.5${name === "Equal peaks" ? " of the same size" : ", the first the larger"}, and the model q as a curve with one peak at ${show(m)} and spread ${show(s)}.`}
          className="w-full max-w-[360px]"
        >
          {PEAK_POINTS.map((v, i) => (
            <rect
              key={v}
              x={x(v) - wide / 2}
              y={y(p[i])}
              width={wide}
              height={y(0) - y(p[i])}
              className="fill-ink-secondary"
              fillOpacity={0.45}
            />
          ))}
          <polyline
            points={PEAK_POINTS.map((v, i) => `${x(v)},${y(q[i])}`).join(" ")}
            className="fill-none stroke-link"
            strokeWidth={2}
          />
          <line x1={PAD} y1={y(0)} x2={WIDTH - PAD} y2={y(0)} className="stroke-ink-faint" />
          {[-6, -4, -2, 0, 2, 4, 6].map((v) => (
            <text
              key={v}
              x={x(v)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {show(v)}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="D(p‖q)">
            {inBits(at.forward)}
          </Reading>
          <Reading code label="D(q‖p)">
            {inBits(at.reverse)}
          </Reading>
          <Reading code label="least D(p‖q)">
            {inBits(best.forward.forward)}
          </Reading>
          <Reading code label="least D(q‖p)">
            {inBits(best.reverse.reverse)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The bars are p and the curve is q.
      </p>
    </div>
  );
}
