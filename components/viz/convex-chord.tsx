"use client";

import { useState } from "react";
import { CHORD_FUNCTIONS, CHORD_NAMES, chordAt, show, type ChordFunction } from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -4, xMax: 4, yMin: -3, yMax: 6 };

/**
 * A function's graph with a chord across it. Move the chord's two ends, and
 * slide a point along it: the chord's height tf(a) + (1 − t)f(b) against the
 * graph's f(ta + (1 − t)b). On a convex function the chord is never below
 * the graph; on the others some chord is. Built for the lesson on convexity.
 */
export function ConvexChord() {
  const [name, setName] = useState<ChordFunction>("½x²");
  const [a, setA] = useState(-1);
  const [b, setB] = useState(2.5);
  const [t, setT] = useState(0.5);
  const at = chordAt(name, a, b, t);
  const { f } = CHORD_FUNCTIONS[name];
  const verdict =
    a === b
      ? "The two ends are the same point. Move one of them."
      : at.dips
        ? `Part of this chord is below the graph, by ${show(-at.least)} at most, so the function is not convex.`
        : at.convex
          ? "This chord is on or above the graph all the way, as every chord of this function is: it is convex."
          : "This chord is on or above the graph all the way, but one good chord proves nothing. Look for one that dips below.";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={CHORD_NAMES} value={name} onChange={setName} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider code label="a" value={a} min={-3} max={3} step={0.25} onChange={setA} display={show(a)} />
        <Slider code label="b" value={b} min={-3} max={3} step={0.25} onChange={setB} display={show(b)} />
        <Slider code label="t" value={t} min={0} max={1} step={0.05} onChange={setT} display={show(t)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The graph of ${name} with its chord from x = ${show(a)} to x = ${show(b)}. At x = ${show(at.x)} the graph is at ${show(at.graph)} and the chord at ${show(at.chord)}.`}
        >
          {(p) => (
            <>
              <path d={p.path(f)} fill="none" className="stroke-ink" strokeWidth={2} />
              <line x1={p.x(a)} y1={p.y(f(a))} x2={p.x(b)} y2={p.y(f(b))} className="stroke-link" strokeWidth={2} />
              <line
                x1={p.x(at.x)}
                y1={p.y(at.graph)}
                x2={p.x(at.x)}
                y2={p.y(at.chord)}
                className="stroke-ink-secondary"
                strokeDasharray="3 2"
              />
              <circle cx={p.x(a)} cy={p.y(f(a))} r={4} className="fill-ink" />
              <circle cx={p.x(b)} cy={p.y(f(b))} r={4} className="fill-ink" />
              <circle cx={p.x(at.x)} cy={p.y(at.chord)} r={4} className="fill-link" />
              <circle cx={p.x(at.x)} cy={p.y(at.graph)} r={4} className="fill-canvas stroke-ink" strokeWidth={1.5} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="ta + (1 − t)b">
            {show(at.x)}
          </Reading>
          <Reading label="Chord">{show(at.chord)}</Reading>
          <Reading label="Graph">{show(at.graph)}</Reading>
          <Reading label="Chord less graph">{show(at.gap)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The filled dot between the ends is on the chord, the hollow one on the graph.
      </p>
    </div>
  );
}
