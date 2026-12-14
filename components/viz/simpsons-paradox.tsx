"use client";

import { useState } from "react";
import { SIMPSON_NAMES, SIMPSON_SETS, show, simpson, type SimpsonSet } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 22;

/** A rate as a percentage to one place: 93.1%. */
const pct = (x: number) => `${show(100 * x, 1)}%`;

/**
 * Simpson's paradox: two arms compared within an easier and a harder group,
 * overall, and standardised to an even mix of the two groups. The first arm
 * does better in both groups; slide how many of its units are in the harder
 * group and its overall rate falls below the other's, while the comparison
 * within groups and the standardised one stay put. Built for the lesson on
 * experiments and A/B tests.
 */
export function SimpsonsParadox() {
  const [name, setName] = useState<SimpsonSet>(SIMPSON_NAMES[0]);
  const spec = SIMPSON_SETS[name];
  const [share, setShare] = useState<number>(spec.start);
  const at = simpson(name, share);
  const choose = (next: SimpsonSet) => {
    setName(next);
    setShare(SIMPSON_SETS[next].start);
  };
  const [first, second] = spec.arms;
  const columns = [...spec.short, "Overall", "Even mix"];
  const values = [[at.within[0][0], at.within[1][0]], [at.within[0][1], at.within[1][1]], at.overall, at.adjusted];
  const top = Math.max(...values.flat()) * 1.1;
  const slot = (WIDTH - 2 * PAD) / columns.length;
  const bar = slot / 3;
  const base = HEIGHT - PAD - 14;
  const h = (v: number) => (v / top) * (base - PAD);

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label={`${first}'s ${spec.units} in the harder group`}
        value={share}
        min={0}
        max={100}
        step={5}
        onChange={setShare}
        display={`${share}%`}
      />
      <Choice label="Data" options={SIMPSON_NAMES} value={name} onChange={choose} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Bars of the rate at which ${spec.units} ${spec.success} under ${first} and ${second}: in ${spec.groups[0].toLowerCase()} ${pct(at.within[0][0])} and ${pct(at.within[1][0])}, in ${spec.groups[1].toLowerCase()} ${pct(at.within[0][1])} and ${pct(at.within[1][1])}, overall ${pct(at.overall[0])} and ${pct(at.overall[1])}, and for an even mix of the groups ${pct(at.adjusted[0])} and ${pct(at.adjusted[1])}.`}
          className="w-full max-w-[340px]"
        >
          {values.map((pair, c) =>
            pair.map((v, arm) => {
              const x = PAD + c * slot + slot / 2 - bar + arm * bar + 1;
              return (
                <g key={`${c}-${arm}`}>
                  <rect
                    x={x}
                    y={base - h(v)}
                    width={bar - 2}
                    height={h(v)}
                    className={arm === 0 ? "fill-ink" : "fill-link"}
                    fillOpacity={arm === 0 ? 0.85 : 0.6}
                  />
                  <text
                    x={x + (bar - 2) / 2}
                    y={base - h(v) - 4}
                    textAnchor="middle"
                    className="fill-ink-faint font-mono text-mono-label"
                  >
                    {spec.arms[arm]}
                  </text>
                </g>
              );
            }),
          )}
          <line x1={PAD} y1={base} x2={WIDTH - PAD} y2={base} className="stroke-ink-faint" />
          {columns.map((label, c) => (
            <text
              key={label}
              x={PAD + c * slot + slot / 2}
              y={HEIGHT - 10}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {label}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading
            label={spec.groups[0]}
          >{`${first} ${pct(at.within[0][0])} · ${second} ${pct(at.within[1][0])}`}</Reading>
          <Reading
            label={spec.groups[1]}
          >{`${first} ${pct(at.within[0][1])} · ${second} ${pct(at.within[1][1])}`}</Reading>
          <Reading label="Overall">{`${first} ${pct(at.overall[0])} · ${second} ${pct(at.overall[1])}`}</Reading>
          <Reading label="Even mix">{`${first} ${pct(at.adjusted[0])} · ${second} ${pct(at.adjusted[1])}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${first} does better than ${second} in both groups. With ${share}% of ${first}'s ${spec.units} in the harder group against ${show(100 * at.shares[1], 0)}% of ${second}'s, ${first} ${at.reversed ? "does worse" : at.overall[0] === at.overall[1] ? "does no better" : "also does better"} overall: ${pct(at.overall[0])} against ${pct(at.overall[1])}. Standardised to an even mix of the two groups, ${first} leads, ${pct(at.adjusted[0])} against ${pct(at.adjusted[1])}, whatever the slider says.`}
      </p>
    </div>
  );
}
