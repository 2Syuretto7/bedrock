"use client";

import { useState } from "react";
import { ALL_EDGES, type Edge, edgeName, eulerReport, GRAPH_SIZE, graphReport } from "@/lib/viz/discrete";
import { Label, Readout, Reading, Toggle } from "./controls";

/** A path and a triangle: two components, one with a cycle. */
const PIECES: Edge[] = [
  [0, 1],
  [1, 2],
  [3, 4],
  [4, 5],
  [3, 5],
];

/** A house: a roof at 0 on a five-sided room, 1 to 5, whose two odd corners, 1 and 5, end every one-stroke drawing. */
const HOUSE: Edge[] = [
  [0, 1],
  [0, 5],
  [1, 5],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
];

/** A tree: connected, with no cycle, and five edges. */
const TREE: Edge[] = [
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

const list = (vs: number[]) =>
  vs.length === 1 ? String(vs[0]) : `${vs.slice(0, -1).join(", ")} and ${vs[vs.length - 1]}`;

/** What the components say: connected or not, and whether some edge could go without splitting a piece. */
function piecesWords(edges: readonly Edge[]) {
  const report = graphReport(edges);
  const pieces = report.components.length;
  const fewest = GRAPH_SIZE - report.edges;
  const joined =
    pieces === 1
      ? "It is connected: a path joins every two vertices."
      : `It is not connected: it falls into ${pieces} components, and no path joins two vertices in different ones.${fewest > 1 ? ` With ${report.edges} edges on ${GRAPH_SIZE} vertices it has at least ${GRAPH_SIZE} − ${report.edges} = ${fewest}, as each edge joins at most two components into one.` : ""}`;
  const loops =
    report.edges === 0
      ? ""
      : report.cycle
        ? " It has a cycle, so an edge of that cycle can go and every vertex still reaches the same vertices."
        : " It has no cycle, so removing any edge splits a component in two.";
  return `${joined}${loops}`;
}

/** What Euler's theorem says: a circuit, a path between the two odd vertices, or how many strokes it takes. */
function strokeWords(edges: readonly Edge[]) {
  const euler = eulerReport(edges);
  if (edges.length === 0) return "There are no edges to draw.";
  if (euler.reason === "split") return "The edges lie in more than one component, so no single stroke draws them all.";
  if (euler.kind === "circuit")
    return "Every degree is even, so it has an Euler circuit: one stroke draws every edge once and ends where it began, from any vertex.";
  if (euler.kind === "path")
    return `Exactly two vertices, ${list(euler.odd)}, have odd degree, so it has an Euler path: one stroke draws every edge once, starting at one of them and ending at the other.`;
  return `${euler.odd.length} vertices, ${list(euler.odd)}, have odd degree, so no one stroke draws it. It takes ${euler.odd.length / 2} strokes, half the odd vertices, and no fewer.`;
}

/** Whether it is a tree, and if not, which of the three ways to say tree fail. */
function treeWords(edges: readonly Edge[]) {
  const report = graphReport(edges);
  const pieces = report.components.length;
  if (report.tree)
    return `It is a tree: connected, with no cycle, and ${GRAPH_SIZE - 1} edges, one fewer than its vertices. Remove any edge and it falls in two; add any edge and it closes exactly one cycle.`;
  if (pieces > 1 && report.cycle) return "It is not a tree: it is not connected, and it has a cycle.";
  if (report.cycle)
    return `It is not a tree: it is connected, but it has a cycle, as ${report.edges} edges is more than ${GRAPH_SIZE - 1}. Remove an edge of the cycle and it stays connected.`;
  return `It is not a tree: it has no cycle, but it is not connected. It is a forest of ${pieces} trees, with ${GRAPH_SIZE} − ${pieces} = ${report.edges} edges.`;
}

const STARTS = { components: PIECES, strokes: HOUSE, tree: TREE };

/**
 * A graph on six vertices, its edges switched on and off: each vertex's
 * degree and the handshake lemma's two counts, then one of three readings.
 * The components, with whether it has a cycle; the vertices of odd degree,
 * with whether it can be drawn in one stroke; or whether it is a tree, and
 * what it lacks when it is not. Built for the lessons on graphs and trees.
 */
export function GraphBuilder({ reading = "components" }: { reading?: "components" | "strokes" | "tree" }) {
  const [edges, setEdges] = useState<Edge[]>(STARTS[reading]);
  const has = (e: Edge) => edges.some((x) => same(x, e));
  const flip = (e: Edge) => setEdges(has(e) ? edges.filter((x) => !same(x, e)) : [...edges, e]);
  const report = graphReport(edges);
  const euler = eulerReport(edges);
  const sum = report.degrees.reduce((t, d) => t + d, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>Edges</Label>
        <div className="flex flex-wrap gap-1">
          {ALL_EDGES.map((e) => (
            <Toggle key={edgeName(e)} on={has(e)} onClick={() => flip(e)} label={`Edge ${edgeName(e)}`}>
              {edgeName(e)}
            </Toggle>
          ))}
        </div>
      </div>
      <svg
        viewBox="0 0 240 220"
        role="img"
        aria-label={`A graph on vertices 0 to 5 with edges ${edges.map(edgeName).join(", ") || "none"}${reading === "strokes" && euler.odd.length > 0 ? `; vertices ${list(euler.odd)} have odd degree and are drawn filled` : ""}`}
        className="w-full max-w-[300px]"
      >
        {edges.map((e) => {
          const [a, b] = [point(e[0]), point(e[1])];
          return <line key={edgeName(e)} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-ink-secondary" />;
        })}
        {Array.from({ length: GRAPH_SIZE }, (_, v) => {
          const p = point(v);
          const odd = reading === "strokes" && report.degrees[v] % 2 === 1;
          return (
            <g key={v}>
              <circle cx={p.x} cy={p.y} r="13" className={odd ? "fill-ink stroke-ink" : "fill-canvas stroke-ink"} />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                className={`${odd ? "fill-canvas" : "fill-ink"} font-mono text-[12px]`}
              >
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
        {reading !== "strokes" ? (
          <Reading label="Components" code>
            {report.components.map((c) => `{${c.join(", ")}}`).join(", ")}
          </Reading>
        ) : (
          <Reading label="Odd degree" code>
            {euler.odd.length === 0 ? "none" : euler.odd.join(", ")}
          </Reading>
        )}
      </Readout>
      {reading === "strokes" && <p className="text-small text-ink-secondary">A filled vertex has odd degree.</p>}
      <p aria-live="polite" className="text-small text-ink-secondary">
        {reading === "components" ? piecesWords(edges) : reading === "tree" ? treeWords(edges) : strokeWords(edges)}
      </p>
    </div>
  );
}
