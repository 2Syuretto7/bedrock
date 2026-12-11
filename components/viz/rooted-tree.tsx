"use client";

import { useState } from "react";
import { capacity, edgeName, GRAPH_SIZE, rootedReport, TREES } from "@/lib/viz/discrete";
import { Choice, Readout, Reading } from "./controls";

const ROOTS = Array.from({ length: GRAPH_SIZE }, (_, v) => v);

const list = (vs: number[]) =>
  vs.length === 1 ? String(vs[0]) : `${vs.slice(0, -1).join(", ")} and ${vs[vs.length - 1]}`;

/**
 * Where each node sits when the tree hangs from its root: one row for each
 * depth, the leaves spread evenly from left to right in the order a search
 * from the left meets them, and each parent centred over its children.
 */
function layout(children: number[][], root: number, height: number) {
  const x: number[] = Array.from({ length: GRAPH_SIZE }, () => 0);
  const depth: number[] = Array.from({ length: GRAPH_SIZE }, () => 0);
  let next = 0;
  const place = (v: number, d: number) => {
    depth[v] = d;
    if (children[v].length === 0) {
      x[v] = next++;
      return;
    }
    for (const c of children[v]) place(c, d + 1);
    x[v] = (x[children[v][0]] + x[children[v][children[v].length - 1]]) / 2;
  };
  place(root, 0);
  const across = Math.max(1, next - 1);
  const down = Math.max(1, height);
  return (v: number) => ({ x: 24 + (192 * x[v]) / across, y: 22 + (176 * depth[v]) / down });
}

/**
 * A tree on six vertices hung from a root of the learner's choosing: the
 * parent and children of every node, the levels, the height and the
 * leaves, and how many nodes a tree of that height could hold with no node
 * having more children than the most any node has here. Built for the
 * lesson on trees.
 */
export function RootedTree() {
  const [name, setName] = useState(TREES[2].name);
  const [root, setRoot] = useState(0);
  const tree = TREES.find((t) => t.name === name) ?? TREES[0];
  // Every preset is a tree on all six vertices, so the report is never null.
  const report = rootedReport(tree.edges, root) as NonNullable<ReturnType<typeof rootedReport>>;
  const children = ROOTS.map((v) => ROOTS.filter((w) => report.parent[w] === v));
  const most = Math.max(...children.map((c) => c.length));
  const at = layout(children, root, report.height);
  const fits = most < 2 ? report.height + 1 : capacity(most, report.height);
  const kind =
    most === 1
      ? "No node has more than one child, so it is a single path down from the root."
      : most === 2
        ? children.every((c) => c.length !== 1)
          ? "No node has more than two children, so it is a binary tree, and a full one: every node has none or two."
          : "No node has more than two children, so it is a binary tree."
        : `Some node has ${most} children, so it is not a binary tree.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Tree" options={TREES.map((t) => t.name)} value={name} onChange={setName} />
        <Choice label="Root" options={ROOTS} value={root} onChange={setRoot} />
      </div>
      <svg
        viewBox="0 0 240 220"
        role="img"
        aria-label={`The tree with edges ${tree.edges.map(edgeName).join(", ")}, hung from root ${root}: ${report.levels.map((level, d) => `depth ${d} holds ${level.join(", ")}`).join("; ")}`}
        className="w-full max-w-[300px]"
      >
        {tree.edges.map(([u, v]) => {
          const [a, b] = [at(u), at(v)];
          return <line key={`${u}-${v}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-ink-secondary" />;
        })}
        {ROOTS.map((v) => {
          const p = at(v);
          const isRoot = v === root;
          return (
            <g key={v}>
              <circle cx={p.x} cy={p.y} r="13" className={isRoot ? "fill-ink stroke-ink" : "fill-canvas stroke-ink"} />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                className={`${isRoot ? "fill-canvas" : "fill-ink"} font-mono text-[12px]`}
              >
                {v}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-small text-ink-secondary">The filled node is the root.</p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Parents" code>
          {ROOTS.filter((v) => v !== root)
            .map((v) => `${v}: ${report.parent[v]}`)
            .join(", ")}
        </Reading>
        <Reading label="Levels" code>
          {report.levels.map((level, d) => `${d}: {${level.join(", ")}}`).join(", ")}
        </Reading>
        <Reading label="Height" code>
          {String(report.height)}
        </Reading>
        <Reading label="Leaves" code>
          {report.leaves.join(", ")}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Hung from ${root}, it has height ${report.height} and ${report.leaves.length} leaves, ${list(report.leaves)}. ${kind} ${
          most < 2
            ? `A path of height ${report.height} holds exactly ${fits} nodes.`
            : `With at most ${most} children each, height ${report.height} holds at most ${report.height === 0 ? "1" : `1 + ${Array.from({ length: report.height }, (_, d) => (d === 0 ? String(most) : `${most}${superscript(d + 1)}`)).join(" + ")}`} = ${fits} nodes, and this tree has ${GRAPH_SIZE}.`
        }`}
      </p>
    </div>
  );
}

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const superscript = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUPERSCRIPTS[Number(d)])
    .join("");
