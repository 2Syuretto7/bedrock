"use client";

import { useState } from "react";
import { bstHeight, bstNodes, bstProgram, INSERT_ORDER_NAMES, INSERT_ORDERS, type InsertOrder } from "@/lib/viz/bst";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

const COLUMN = 40;
const ROW = 40;
const R = 15;

/**
 * Keys inserted one at a time into a binary search tree. Each node is drawn
 * across by its place in sorted order and down by its depth, so the tree's
 * height is how far it reaches down. Shuffled keys make a bushy tree,
 * sorted keys a path, and the middle key first a tree as short as can be.
 * Built for the lesson on trees.
 */
export function BstBuilder() {
  const [order, setOrder] = useState<InsertOrder>("Shuffled");
  const keys = INSERT_ORDERS[order];
  const [n, setN] = useState(keys.length);
  const nodes = bstNodes(keys, n);
  const height = bstHeight(nodes);
  const last = nodes[nodes.length - 1];
  const width = keys.length * COLUMN;
  const tall = (keys.length - 1) * ROW + 2 * R + 8;
  const x = (rank: number) => rank * COLUMN + COLUMN / 2;
  const y = (depth: number) => depth * ROW + R + 4;
  const byKey = new Map(nodes.map((node) => [node.key, node]));
  const sorted = [...nodes].sort((a, b) => a.rank - b.rank).map((node) => node.key);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Order of the keys"
        options={INSERT_ORDER_NAMES}
        value={order}
        onChange={(v) => {
          setOrder(v);
          setN(INSERT_ORDERS[v].length);
        }}
      />
      <Slider label="Keys inserted" value={n} min={0} max={keys.length} onChange={setN} />
      <p className="font-mono text-small text-ink-secondary">
        Inserted: {keys.slice(0, n).join(", ") || "nothing yet"}
      </p>
      <svg
        viewBox={`0 0 ${width} ${tall}`}
        role="img"
        aria-label={
          nodes.length === 0
            ? "An empty tree."
            : `A search tree of ${nodes.length} keys and height ${height}. ${nodes
                .map((node) =>
                  node.parent === null ? `${node.key} is the root` : `${node.key} is a child of ${node.parent}`,
                )
                .join(", ")}.`
        }
        className="w-full max-w-[460px]"
      >
        {nodes.map((node) => {
          if (node.parent === null) return null;
          const up = byKey.get(node.parent)!;
          return (
            <line
              key={`edge-${node.key}`}
              x1={x(up.rank)}
              y1={y(up.depth)}
              x2={x(node.rank)}
              y2={y(node.depth)}
              className="stroke-hairline"
            />
          );
        })}
        {nodes.map((node) => {
          const latest = node === last;
          return (
            <g key={node.key}>
              <circle
                cx={x(node.rank)}
                cy={y(node.depth)}
                r={R}
                className={latest ? "fill-active-fill stroke-active-ink" : "fill-canvas stroke-ink-secondary"}
              />
              <text
                x={x(node.rank)}
                y={y(node.depth) + 4}
                textAnchor="middle"
                className={`font-mono text-mono-label ${latest ? "fill-active-ink" : "fill-ink"}`}
              >
                {node.key}
              </text>
            </g>
          );
        })}
      </svg>
      <CodeLines lines={bstProgram(keys, n)} label="Building the tree as a program" />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Height">{height}</Reading>
        <Reading label="Prints">{`${height} [${sorted.join(", ")}]`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each circle is a node, placed across by its key&apos;s place in sorted order and down by its depth; the filled
        one is the key inserted last
        {last
          ? `, ${last.key}, which made ${last.comparisons} ${last.comparisons === 1 ? "comparison" : "comparisons"} on its way down to depth ${last.depth}`
          : ""}
        . The tree&apos;s height, {height}, is the most comparisons a search for a key in it can need, less one.
      </p>
    </div>
  );
}
