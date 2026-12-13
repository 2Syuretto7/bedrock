"use client";

import { useState } from "react";
import { callCounts, flameGraph, lineStacks, profileSource, samples, type ScoreStyle } from "@/lib/viz/profile";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const STYLES = ["A loop", "sum(map(ord, word))"] as const;
type Style = (typeof STYLES)[number];
const EVERY = [1, 4, 16] as const;

const styleOf = (s: Style): ScoreStyle => (s === "A loop" ? "loop" : "sum");
const per = (part: number, whole: number) => `${Math.round((part / whole) * 100)} per cent`;

function counts(style: ScoreStyle): string {
  const rows = callCounts(style).map((c) => `${String(c.calls).padStart(9)}  ${c.name}`);
  return ["   ncalls  function", ...rows].join("\n");
}

/**
 * A sampling profiler's flame graph of one small program, with cProfile's
 * exact count of calls beside it. Time is counted in lines run: the sampler
 * looks at the stack every 1, 4 or 16 lines, and each frame is as wide as
 * the samples it was on the stack in, its callers below it. Write score a
 * second way and profile again. Built for the lesson on profiling.
 */
export function FlameGraph() {
  const [style, setStyle] = useState<Style>(STYLES[0]);
  const [every, setEvery] = useState<(typeof EVERY)[number]>(1);
  const [chosen, setChosen] = useState("<module>;report;rank;score");
  const s = styleOf(style);
  const total = lineStacks(s).length;
  const seen = samples(s, every);
  const frames = flameGraph(seen);
  const depth = Math.max(0, ...frames.map((f) => f.depth));
  const hottest = frames.reduce((a, b) => (b.self > a.self ? b : a), frames[0]);
  const picked = frames.find((f) => f.path.join(";") === chosen) ?? null;
  const pick = (path: string) => setChosen((c) => (c === path ? "" : path));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="score written as" options={STYLES} value={style} onChange={setStyle} />
        <Choice
          label="Sample every"
          options={EVERY}
          value={every}
          onChange={setEvery}
          render={(n) => (n === 1 ? "1 line" : `${n} lines`)}
        />
      </div>
      <CodeLines lines={profileSource(s)} label="ranker.py" />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Lines run">{total}</Reading>
        <Reading label="Samples">{seen.length}</Reading>
      </Readout>
      <div className="flex flex-col gap-1" aria-label="Flame graph: choose a frame to read its samples">
        {Array.from({ length: depth + 1 }, (_, k) => depth - k).map((d) => (
          <div key={d} className="relative h-8">
            {frames
              .filter((f) => f.depth === d)
              .map((f) => {
                const path = f.path.join(";");
                const on = path === chosen;
                const hot = f === hottest;
                const wide = f.width / seen.length >= 0.1;
                return (
                  <button
                    key={path}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${f.name}: on the stack in ${f.width} of ${seen.length} samples, running its own lines in ${f.self}`}
                    onClick={() => pick(path)}
                    style={{ left: `${(f.start / seen.length) * 100}%`, width: `${(f.width / seen.length) * 100}%` }}
                    className={`absolute inset-y-0 overflow-hidden rounded-control border text-left font-mono text-mono-label text-ellipsis whitespace-nowrap transition-colors duration-150 ease-standard ${
                      on
                        ? "border-active-ink bg-active-fill text-active-ink"
                        : hot
                          ? "border-active-ink bg-raised text-ink"
                          : "border-hairline bg-raised text-ink-secondary hover:text-ink"
                    } ${wide ? "px-1.5" : "px-0"}`}
                  >
                    {wide ? f.name : ""}
                  </button>
                );
              })}
          </div>
        ))}
      </div>
      <p className="text-small text-ink-secondary">
        Each frame is as wide as the share of samples it was on the stack in, and stands on the function that called it.
        The part of a frame with nothing on top of it is time spent running its own lines; the frame with the most of it
        has a bright edge. Left to right is alphabetical, not time.
      </p>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {picked
          ? `${picked.name} is on the stack in ${picked.width} of ${seen.length} samples, ${per(picked.width, seen.length)}, and running its own lines in ${picked.self} of them.`
          : `Choose a frame to read its samples. ${hottest.name} runs its own lines in ${hottest.self} of ${seen.length} samples, the most of any.`}
      </p>
      <Printed text={counts(s)} label="cProfile's call counts, exact whatever the sampling" />
    </div>
  );
}
