"use client";

import { useState } from "react";
import { GRAPH_SEARCHES, type GraphSearch, graphFrames, SEARCH_GRAPH, SEARCH_VERTICES } from "@/lib/viz/algorithms";
import { Choice, Readout, Reading, Steps } from "./controls";

/** Where each vertex sits on the drawing. */
const AT: Record<string, { x: number; y: number }> = {
  A: { x: 40, y: 105 },
  B: { x: 120, y: 45 },
  C: { x: 120, y: 165 },
  D: { x: 40, y: 185 },
  E: { x: 210, y: 45 },
  F: { x: 210, y: 165 },
  G: { x: 300, y: 45 },
  H: { x: 300, y: 165 },
};

const EDGES = SEARCH_VERTICES.flatMap((v) => SEARCH_GRAPH[v].filter((w) => v < w).map((w) => [v, w] as const));

/**
 * Breadth-first and depth-first search on one graph, a step at a time:
 * the vertex taken, the queue or the stack, the order of the visits and,
 * breadth first, each vertex's distance from the start. Visited vertices
 * are filled, waiting ones outlined twice, and the readout says the same
 * in words. Built for the lesson on searching a graph.
 */
export function GraphSearchSteps() {
  const [kind, setKind] = useState<GraphSearch>("Breadth first");
  const [start, setStart] = useState("A");
  const [step, setStep] = useState(0);
  const frames = graphFrames(kind, start);
  const frame = frames[Math.min(step, frames.length - 1)];
  const queue = kind === "Breadth first";
  const state = (v: string) =>
    frame.visited.includes(v) ? "visited" : frame.frontier.includes(v) ? "waiting" : "not yet seen";

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Search"
        options={GRAPH_SEARCHES}
        value={kind}
        onChange={(v) => {
          setKind(v);
          setStep(0);
        }}
      />
      <Choice
        code
        label="Start"
        options={SEARCH_VERTICES}
        value={start}
        onChange={(v) => {
          setStart(v);
          setStep(0);
        }}
      />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox="0 0 340 215"
          role="img"
          aria-label={`A graph on vertices A to H. ${SEARCH_VERTICES.map((v) => `${v} is ${state(v)}`).join(", ")}.`}
          className="w-full max-w-[360px]"
        >
          {EDGES.map(([v, w]) => (
            <line
              key={`${v}${w}`}
              x1={AT[v].x}
              y1={AT[v].y}
              x2={AT[w].x}
              y2={AT[w].y}
              className="stroke-ink-secondary"
            />
          ))}
          {SEARCH_VERTICES.map((v) => {
            const s = state(v);
            const here = frame.current === v;
            return (
              <g key={v}>
                {s === "waiting" && (
                  <circle cx={AT[v].x} cy={AT[v].y} r={19} className="fill-none stroke-link" strokeWidth={1.5} />
                )}
                <circle
                  cx={AT[v].x}
                  cy={AT[v].y}
                  r={14}
                  className={s === "visited" ? "fill-ink stroke-ink" : "fill-canvas stroke-ink"}
                  strokeWidth={here ? 3 : 1}
                />
                <text
                  x={AT[v].x}
                  y={AT[v].y + 4}
                  textAnchor="middle"
                  className={`font-mono text-[12px] ${s === "visited" ? "fill-canvas" : "fill-ink"}`}
                >
                  {v}
                </text>
                {queue && v in frame.dist && (
                  <text x={AT[v].x + 18} y={AT[v].y - 16} className="fill-ink-secondary font-mono text-[11px]">
                    {frame.dist[v]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label={queue ? "Queue, front first" : "Stack, top last"} code>
            {frame.frontier.length === 0 ? "empty" : frame.frontier.join(" ")}
          </Reading>
          <Reading label="Visited, in order" code>
            {frame.visited.length === 0 ? "none yet" : frame.visited.join(" ")}
          </Reading>
          {queue && (
            <Reading label="Distances" code>
              {Object.entries(frame.dist)
                .map(([v, d]) => `${v} ${d}`)
                .join(", ")}
            </Reading>
          )}
        </Readout>
      </div>
      <Steps
        step={Math.min(step, frames.length - 1)}
        count={frames.length}
        onStep={setStep}
        next="Next step"
        where={`Step ${Math.min(step, frames.length - 1)} of ${frames.length - 1}`}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {frame.note}{" "}
        {frame.frontier.length === 0 && step > 0
          ? `The ${queue ? "queue" : "stack"} is empty: every vertex joined to ${start} has been visited.`
          : `Filled vertices are visited, a vertex with a second ring is waiting in the ${queue ? "queue" : "stack"}${queue ? ", and the small number by a vertex is its distance from the start" : ""}.`}
      </p>
    </div>
  );
}
