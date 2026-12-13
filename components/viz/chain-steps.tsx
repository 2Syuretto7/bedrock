"use client";

import { useState } from "react";
import { CHAINS, CHAIN_NAMES, chainSteps, show } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 180;
const PAD = 24;
const TRACK = 120;

/**
 * A Markov chain run from one state: bars give the law of X_n after n
 * steps, and a mark on each bar the stationary distribution π. A second
 * strip plots the total variation distance to π at every step so far.
 * The chains include one that converges quickly, a slower walk on a line,
 * and a periodic flip that never settles. Built for the lesson on Markov
 * chains.
 */
export function ChainSteps() {
  const [name, setName] = useState(CHAIN_NAMES[0]);
  const [start, setStart] = useState(0);
  const [n, setN] = useState(0);
  const at = chainSteps(name, start, n);
  const k = at.states.length;
  const slot = (WIDTH - 2 * PAD) / k;
  const y = (q: number) => HEIGHT - PAD - q * (HEIGHT - 2 * PAD - 8);
  const tx = (t: number) => PAD + (t / 30) * (WIDTH - 2 * PAD);
  const ty = (d: number) => TRACK - 16 - d * (TRACK - 32);
  const law = at.states.map((s, i) => `${s} ${show(at.dist[i], 3)}`).join(", ");
  const steady = at.states.map((s, i) => `${s} ${show(at.pi[i], 3)}`).join(", ");

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Chain"
        options={CHAIN_NAMES}
        value={name}
        onChange={(next) => {
          setName(next);
          setStart(0);
        }}
      />
      <Choice
        label="Start in"
        options={CHAINS[name].states}
        value={at.states[at.start]}
        onChange={(state) => setStart(at.states.indexOf(state))}
      />
      <Slider label="Steps n" value={n} min={0} max={30} onChange={setN} display={String(n)} />
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex w-full max-w-[340px] flex-col gap-2">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`The law of the chain after ${at.n} steps from ${at.states[at.start]}, as bars: ${law}. A line across each bar marks the stationary distribution: ${steady}.`}
            className="w-full"
          >
            {at.dist.map((q, i) => (
              <g key={at.states[i]}>
                <rect
                  x={PAD + i * slot + slot * 0.15}
                  y={y(q)}
                  width={slot * 0.7}
                  height={HEIGHT - PAD - y(q)}
                  className="fill-link stroke-ink-secondary"
                  fillOpacity={0.35}
                  strokeWidth={1}
                />
                <line
                  x1={PAD + i * slot + slot * 0.08}
                  x2={PAD + i * slot + slot * 0.92}
                  y1={y(at.pi[i])}
                  y2={y(at.pi[i])}
                  className="stroke-ink"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                />
                <text
                  x={PAD + (i + 0.5) * slot}
                  y={HEIGHT - 6}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  {at.states[i]}
                </text>
              </g>
            ))}
            <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          </svg>
          <svg
            viewBox={`0 0 ${WIDTH} ${TRACK}`}
            role="img"
            aria-label={`The distance to the stationary distribution at each step from 0 to ${at.n}, now ${show(at.distance, 4)}.`}
            className="w-full"
          >
            <line x1={PAD} y1={ty(0)} x2={WIDTH - PAD} y2={ty(0)} className="stroke-ink-faint" />
            <line x1={PAD} y1={ty(1)} x2={PAD} y2={ty(0)} className="stroke-ink-faint" />
            <text x={PAD + 4} y={ty(1) + 4} className="fill-ink-faint font-mono text-mono-label">
              1
            </text>
            <text x={WIDTH - PAD} y={TRACK - 2} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
              step 30
            </text>
            <text x={PAD} y={TRACK - 2} className="fill-ink-faint font-mono text-mono-label">
              distance to π
            </text>
            {at.distances.map((d, t) => (
              <circle key={t} cx={tx(t)} cy={ty(d)} r={2.5} className="fill-ink stroke-none" />
            ))}
          </svg>
        </div>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label={`Law after ${at.n} steps`}>{law}</Reading>
          <Reading code label="Stationary π">
            {steady}
          </Reading>
          <Reading code label="Distance to π">
            {show(at.distance, 4)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`In this chain ${at.words}. Started in ${at.states[at.start]}, after ${at.n} steps the chain is in each state with these chances: ${law}. The dashed lines mark the stationary distribution, ${steady}, and the total variation distance between the two is ${show(at.distance, 4)}.${name === "Flip" ? " The flip swaps the two states at every step, so the law alternates and never settles, though π = (0.5, 0.5) is stationary." : " The distance falls geometrically as n grows, whatever the start."}`}
      </p>
    </div>
  );
}
