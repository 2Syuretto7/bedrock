"use client";

import { useState } from "react";
import { INNER, nestedLines, nestedPasses, type InnerRange } from "@/lib/viz/control";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

const RANGES = Object.keys(INNER) as InnerRange[];
const CELL = 36;

/**
 * Every pass a nested loop makes, as a grid: row i is a pass of the outer
 * loop, and the cells lit in it are the inner loop's passes. The count is
 * set beside the formula that predicts it. Built for the lesson on nested
 * loops.
 */
export function PassGrid() {
  const [n, setN] = useState(5);
  const [inner, setInner] = useState<InnerRange>("range(i)");
  const passes = nestedPasses(n, inner);
  const lit = new Set(passes.map(([i, j]) => `${i},${j}`));
  const order = new Map(passes.map(([i, j], k) => [`${i},${j}`, k + 1]));
  const size = n * CELL + 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="n" value={n} min={1} max={8} onChange={setN} />
        <Choice code label="for j in" options={RANGES} value={inner} onChange={setInner} />
      </div>
      <CodeLines label="The program" lines={nestedLines(n, inner)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`-28 -22 ${size + 30} ${size + 24}`}
          role="img"
          aria-label={`A grid of ${n} rows, one for each value of i, and ${n} columns, one for each value of j. ${passes.length} cells are lit: the passes the inner body makes.`}
          className="w-full max-w-[320px] text-ink-faint"
        >
          {Array.from({ length: n }, (_, k) => (
            <g key={k}>
              <text
                x={k * CELL + CELL / 2}
                y={-8}
                textAnchor="middle"
                className="fill-current font-mono text-mono-label"
              >
                {k}
              </text>
              <text
                x={-10}
                y={k * CELL + CELL / 2 + 4}
                textAnchor="middle"
                className="fill-current font-mono text-mono-label"
              >
                {k}
              </text>
            </g>
          ))}
          {Array.from({ length: n * n }, (_, k) => {
            const [i, j] = [Math.floor(k / n), k % n];
            const on = lit.has(`${i},${j}`);
            return (
              <g key={k}>
                <rect
                  x={j * CELL + 0.5}
                  y={i * CELL + 0.5}
                  width={CELL}
                  height={CELL}
                  stroke="currentColor"
                  className={on ? "fill-current text-link" : "fill-none"}
                />
                {on ? (
                  <text
                    x={j * CELL + CELL / 2}
                    y={i * CELL + CELL / 2 + 4}
                    textAnchor="middle"
                    className="fill-canvas font-mono text-mono-label"
                  >
                    {order.get(`${i},${j}`)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Passes counted">{passes.length}</Reading>
          <Reading label="Formula">{`${INNER[inner].formula} = ${INNER[inner].count(n)}`}</Reading>
          <Reading label="Rows">
            {Array.from({ length: n }, (_, i) => passes.filter(([r]) => r === i).length).join(" + ")}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Rows are values of i, columns values of j, and each lit cell is one pass of the inner body, numbered in the
        order Python makes them.{" "}
        {inner === "range(n)"
          ? "Every row is full: n passes of the outer loop, each with n inner passes."
          : inner === "range(i)"
            ? "Row i has i cells, so the rows hold 0, 1, 2 and so on: the cells below the diagonal."
            : inner === "range(i + 1)"
              ? "Row i has i + 1 cells: the diagonal and everything below it."
              : "Row i starts at column i: the diagonal and everything above it."}
      </p>
    </div>
  );
}
