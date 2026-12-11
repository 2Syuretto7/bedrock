"use client";

import { useState } from "react";
import {
  dominant,
  growth,
  RECURRENCE_NAMES,
  RECURRENCES,
  recurrenceProgram,
  treeLevels,
  treeTotal,
} from "@/lib/viz/recurrences";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

const count = (n: number) => n.toLocaleString("en-US");

const SHAPES = {
  top: "Each level does a fixed fraction of the work of the level above it, so the root's work outweighs all the rest together.",
  even: "Every level does the same work, so the total is one level's work times the number of levels.",
  leaves:
    "Each level does a fixed multiple of the work of the level above it, so the leaves, the last level, outweigh all the rest together.",
};

/**
 * A recurrence's tree of calls, one row a level: how many calls the level
 * has, the size of each, and the work the level does in all, drawn as a bar
 * against the busiest level. The rows add up to T(n), which the program
 * beside them prints. Built for the lesson on divide and conquer.
 */
export function RecursionTree() {
  const [name, setName] = useState(RECURRENCE_NAMES[2]);
  const [k, setK] = useState(4);
  const r = RECURRENCES.find((x) => x.name === name)!;
  const levels = treeLevels(r, k);
  const total = treeTotal(r, k);
  const busiest = Math.max(...levels.map((l) => l.total));
  const n = r.b ** k;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Recurrence" options={RECURRENCE_NAMES} value={name} onChange={setName} />
      <Slider label="n" value={k} min={1} max={10} onChange={setK} display={count(n)} />
      <p className="font-mono text-small text-ink">{r.text}, T(1) = 1</p>
      <ol aria-label={`The tree of ${r.text} for n = ${count(n)}, level by level`} className="flex flex-col gap-1">
        {levels.map((l) => {
          const leaves = l.level === k;
          return (
            <li
              key={l.level}
              className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[5.5rem_14rem_1fr]"
            >
              <span className="font-mono text-mono-label text-ink-faint uppercase">
                {leaves ? "Leaves" : `Level ${l.level}`}
              </span>
              <span className="font-mono text-small text-ink-secondary">
                {count(l.calls)} × {count(l.each)} = {count(l.total)}
              </span>
              <span aria-hidden="true" className="col-span-2 h-2 sm:col-span-1">
                <span
                  className={`block h-2 ${leaves ? "bg-ink-faint" : "bg-active-ink"}`}
                  style={{ width: `${Math.max(1, (l.total / busiest) * 100)}%` }}
                />
              </span>
            </li>
          );
        })}
      </ol>
      <CodeLines lines={recurrenceProgram(r, k)} label={`${r.text} as a program, for n = ${count(n)}`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Prints">{total}</Reading>
        <Reading label="Levels">{k + 1}</Reading>
        <Reading label="Grows as">{growth(r)}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each row is one level of the tree: its calls, times the work each does, and a bar for the level&apos;s work
        against the busiest level. The leaves, inputs of size 1, cost 1 each. The {k + 1} levels add up to{" "}
        {count(total)}, which is T({count(n)}). {SHAPES[dominant(r)]}
      </p>
    </div>
  );
}
