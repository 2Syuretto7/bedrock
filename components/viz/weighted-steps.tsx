"use client";

import { useState } from "react";
import {
  type Algorithm,
  ALGORITHMS,
  type Edge,
  EDGES,
  POSITIONS,
  VERTICES,
  weightedFrames,
  weightedPrinted,
  weightedProgram,
} from "@/lib/viz/weighted";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

const R = 15;
const same = (x: Edge | null, y: Edge) => x !== null && x[0] === y[0] && x[1] === y[1];

/**
 * Three greedy algorithms on one weighted graph, a step at a time.
 * Dijkstra's algorithm settles the nearest vertex and keeps each vertex's
 * best distance; Prim's grows a tree from A by the lightest edge out of it;
 * Kruskal's takes edges from lightest to heaviest and skips any that would
 * close a cycle. Prim's and Kruskal's end with the same tree. Built for the
 * lesson on weighted graphs.
 */
export function WeightedSteps() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("Dijkstra from A");
  const [step, setStep] = useState(0);
  const frames = weightedFrames(algorithm);
  const frame = frames[Math.min(step, frames.length - 1)];
  const done = step >= frames.length - 1;
  const dijkstra = algorithm === "Dijkstra from A";
  const treeWeight = frame.tree.reduce((t, e) => t + e[2], 0);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Algorithm"
        options={ALGORITHMS}
        value={algorithm}
        onChange={(v) => {
          setAlgorithm(v);
          setStep(0);
        }}
      />
      <Steps step={step} count={frames.length} onStep={setStep} />
      <svg
        viewBox="0 0 400 200"
        role="img"
        aria-label={`A graph of six vertices, A to F, with weighted edges ${EDGES.map(([a, b, w]) => `${a}–${b} ${w}`).join(", ")}. ${
          frame.tree.length
            ? `Chosen so far: ${frame.tree.map(([a, b]) => `${a}–${b}`).join(", ")}.`
            : "Nothing chosen yet."
        }${frame.skipped.length ? ` Skipped: ${frame.skipped.map(([a, b]) => `${a}–${b}`).join(", ")}.` : ""}`}
        className="w-full max-w-[460px]"
      >
        {EDGES.map((edge) => {
          const [a, b, w] = edge;
          const [x1, y1] = POSITIONS[a];
          const [x2, y2] = POSITIONS[b];
          const chosen = frame.tree.some((t) => same(t, edge));
          const skipped = frame.skipped.some((t) => same(t, edge));
          const looked = same(frame.looked, edge);
          return (
            <g key={`${a}${b}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth={chosen ? 3 : 1}
                strokeDasharray={skipped ? "4 4" : undefined}
                className={
                  chosen
                    ? "stroke-active-ink"
                    : skipped
                      ? "stroke-ink-faint"
                      : looked
                        ? "stroke-ink"
                        : "stroke-hairline"
                }
              />
              <text
                x={(x1 + x2) / 2 + (y1 === y2 ? 0 : 8)}
                y={(y1 + y2) / 2 - 4}
                textAnchor="middle"
                className={`font-mono text-mono-label ${chosen ? "fill-active-ink" : "fill-ink-secondary"}`}
              >
                {w}
              </text>
            </g>
          );
        })}
        {VERTICES.map((v) => {
          const [x, y] = POSITIONS[v];
          const taken = frame.taken.includes(v);
          const known = frame.best[v];
          return (
            <g key={v}>
              <circle
                cx={x}
                cy={y}
                r={R}
                className={taken ? "fill-active-fill stroke-active-ink" : "fill-canvas stroke-ink-secondary"}
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                className={`font-mono text-mono-label ${taken ? "fill-active-ink" : "fill-ink"}`}
              >
                {v}
              </text>
              {known !== undefined && (
                <text
                  x={x}
                  y={y < 100 ? y - R - 6 : y + R + 14}
                  textAnchor="middle"
                  className="font-mono text-mono-label fill-ink-secondary"
                >
                  {known}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {frame.note}
      </p>
      <CodeLines lines={weightedProgram(algorithm)} label={`${algorithm} as a program`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        {dijkstra ? (
          <Reading label="Settled">{frame.taken.join(" ") || "none yet"}</Reading>
        ) : (
          <Reading label="Tree weight">{treeWeight}</Reading>
        )}
        <Reading label="Prints">{done ? weightedPrinted(algorithm).trim() : "not yet"}</Reading>
      </Readout>
      <p className="text-small text-ink-secondary">
        Each circle is a vertex and each line an edge, with its weight beside it. Thick lines are the edges chosen so
        far{dijkstra ? ", the last edge of each settled vertex's shortest path" : ""}, dashed lines the edges skipped,
        and filled circles the vertices {dijkstra ? "settled" : "in the tree"}.{" "}
        {algorithm === "Kruskal"
          ? "Kruskal keeps no numbers on the vertices: it only asks whether an edge's ends are already joined."
          : `The number by a vertex is ${dijkstra ? "the shortest distance from A found so far" : "the lightest edge joining it to the tree so far"}.`}
      </p>
    </div>
  );
}
