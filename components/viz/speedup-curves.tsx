"use client";

import { useState } from "react";
import { ceiling, efficiency, fixed, LAWS, type Law, speedup, speedupWords, timings, WORKERS } from "@/lib/viz/speedup";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 320;
const HEIGHT = 180;
const PAD = 24;
const TOP = 64;

/** Where a worker count and a speed-up sit on the plot: workers doubling across, speed-up up to 64. */
const x = (n: number) => PAD + (Math.log2(n) / Math.log2(TOP)) * (WIDTH - 2 * PAD);
const y = (s: number) => HEIGHT - PAD - (Math.min(s, TOP) / TOP) * (HEIGHT - 2 * PAD);

/**
 * The speed-up a program gets from more workers, by Amdahl's law for a
 * problem that stays the same and by Gustafson's for one that grows with
 * them. The learner sets the share of the time that is serial and the
 * workers; the plot shows the speed-up at every count from 1 to 64 beside
 * the ideal, and the bars split one worker's time and the workers' time
 * into serial and parallel parts. Built for the lesson on processes.
 */
export function SpeedupCurves() {
  const [law, setLaw] = useState<Law>(LAWS[0]);
  const [percent, setPercent] = useState(5);
  const [index, setIndex] = useState(4);
  const serial = percent / 100;
  const n = WORKERS[index];
  const s = speedup(law, serial, n);
  const top = ceiling(law, serial);
  const bars = timings(law, serial, n);
  const longest = Math.max(...bars.map((b) => b.serial + b.parallel));
  const points = WORKERS.map((w) => `${x(w)},${y(speedup(law, serial, w))}`).join(" ");

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Law" options={LAWS} value={law} onChange={setLaw} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          label="Serial share of the time"
          value={percent}
          min={0}
          max={50}
          onChange={setPercent}
          display={`${percent}%`}
        />
        <Slider label="Workers" value={index} min={0} max={WORKERS.length - 1} onChange={setIndex} display={n} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Speed-up against workers from 1 to 64, doubling. The solid line is the speed-up by ${law.split(":")[0]}'s law with ${percent} per cent serial; the dashed line is the ideal, equal to the workers. At ${n} the speed-up is ${fixed(s)}.`}
          className="w-full max-w-[360px]"
        >
          <line
            x1={PAD}
            y1={HEIGHT - PAD}
            x2={WIDTH - PAD}
            y2={HEIGHT - PAD}
            className="stroke-ink-faint"
            strokeWidth={1}
          />
          <line x1={PAD} y1={PAD} x2={PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" strokeWidth={1} />
          {WORKERS.map((w) => (
            <text
              key={w}
              x={x(w)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {w}
            </text>
          ))}
          {[16, 32, 64].map((v) => (
            <text
              key={v}
              x={PAD - 4}
              y={y(v) + 4}
              textAnchor="end"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {v}
            </text>
          ))}
          <polyline
            points={WORKERS.map((w) => `${x(w)},${y(w)}`).join(" ")}
            className="fill-none stroke-ink-faint"
            strokeWidth={1}
            strokeDasharray="5 4"
          />
          {top !== null && top <= TOP ? (
            <line
              x1={PAD}
              y1={y(top)}
              x2={WIDTH - PAD}
              y2={y(top)}
              className="stroke-ink-secondary"
              strokeWidth={1}
              strokeDasharray="2 3"
            />
          ) : null}
          <polyline points={points} className="fill-none stroke-link" strokeWidth={1.5} />
          {WORKERS.map((w) => (
            <circle
              key={w}
              cx={x(w)}
              cy={y(speedup(law, serial, w))}
              r={w === n ? 5 : 2.5}
              className={w === n ? "fill-link" : "fill-canvas stroke-link"}
              strokeWidth={1.5}
            />
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Speed-up">{fixed(s)}</Reading>
          <Reading label="Efficiency">{`${Math.round(efficiency(law, serial, n) * 100)}%`}</Reading>
          <Reading label="Ceiling">
            {top === null ? (law === LAWS[0] ? "none, with nothing serial" : "none: the work grows") : fixed(top)}
          </Reading>
        </Readout>
      </div>
      <div className="flex flex-col gap-2" aria-hidden="true">
        {bars.map((b, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-24 shrink-0 font-mono text-mono-label text-ink-faint uppercase">{b.label}</span>
            <div className="flex h-4 min-w-0 flex-1">
              <div className="h-full bg-ink-faint" style={{ width: `${(b.serial / longest) * 100}%` }} />
              <div className="h-full bg-link" style={{ width: `${(b.parallel / longest) * 100}%` }} />
            </div>
          </div>
        ))}
        <p className="text-small text-ink-faint">
          Each bar is a time: its grey part the serial work, its cyan part the work split between the workers.
        </p>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {speedupWords(law, serial, n)}
      </p>
    </div>
  );
}
