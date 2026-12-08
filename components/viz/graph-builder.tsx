"use client";

import { useState } from "react";
import { ALL_EDGES, type Edge, edgeName, GRAPH_SIZE, graphReport } from "@/lib/viz/discrete";
import { Label, Readout, Reading, Toggle } from "./controls";

const START: Edge[] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [4, 5],
];

/** Where each vertex sits: evenly round a circle, 0 at the top. */
const point = (v: number) => {
  const angle = (2 * Math.PI * v) / GRAPH_SIZE - Math.PI / 2;
  return { x: 120 + 84 * Math.cos(angle), y: 110 + 84 * Math.sin(angle) };
};

const same = (a: Edge, b: Edge) => a[0] === b[0] && a[1] === b[1];

/**
 * A graph on six vertices, its edges switched on and off: each vertex's
 * degree, the handshake lemma's two counts, the connected components, and
 * whether the graph is a tree, with what it lacks when it is not. Built for
 * the lesson on graphs and trees.
 */
export function GraphBuilder() {
  const [edges, setEdges] = useState<Edge[]>(START);
  const has = (e: Edge) => edges.some((x) => same(x, e));
  const flip = (e: Edge) => setEdges(has(e) ? edges.filter((x) => !same(x, e)) : [...edges, e]);
  const report = graphReport(edges);
  const sum = report.degrees.reduce((t, d) => t + d, 0);
  const why = report.tree
    ? `It is a tree: connected, with no cycle, and ${GRAPH_SIZE - 1} edges, one fewer than its vertices.`
    : report.components.length > 1 && report.cycle
      ? "It is not a tree: it is not connected, and it has a cycle."
      : report.cycle
        ? `It is not a tree: it is connected, but it has a cycle, as ${report.edges} edges is more than ${GRAPH_SIZE - 1}. Remove an edge of the cycle and it stays connected.`
        : `It is not a tree: it has no cycle, but it is not connected. It is a forest of ${report.components.length} trees, with ${GRAPH_SIZE} − ${report.components.length} = ${report.edges} edges.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>Edges</Label>
        <div className="flex flex-wrap gap-1">
          {ALL_EDGES.map((e) => (
            <Toggle key={edgeName(e)} on={has(e)} onClick={() => flip(e)} label={`Edge from ${e[0]} to ${e[1]}`}>
              {edgeName(e)}
            </Toggle>
          ))}
        </div>
      </div>
      <svg
        viewBox="0 0 240 220"
        role="img"
        aria-label={`A graph on vertices 0 to 5 with edges ${edges.map(edgeName).join(", ") || "none"}`}
        className="w-full max-w-[300px]"
      >
        {edges.map((e) => {
          const [a, b] = [point(e[0]), point(e[1])];
          return <line key={edgeName(e)} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-ink-secondary" />;
        })}
        {Array.from({ length: GRAPH_SIZE }, (_, v) => {
          const p = point(v);
          return (
            <g key={v}>
              <circle cx={p.x} cy={p.y} r="13" className="fill-canvas stroke-ink" />
              <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-ink font-mono text-[12px]">
                {v}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout className="flex flex-col gap-1">
        <Reading label="Degrees" code>
          {report.degrees.map((d, v) => `${v}: ${d}`).join(", ")}
        </Reading>
        <Reading label="Handshake" code>
          {`${report.degrees.join(" + ")} = ${sum} = 2 × ${report.edges} edges`}
        </Reading>
        <Reading label="Components" code>
          {report.components.map((c) => `{${c.join(", ")}}`).join(", ")}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {why}
      </p>
    </div>
  );
}
