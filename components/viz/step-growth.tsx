"use client";

import { useState } from "react";
import {
  GROWTH_SIZES,
  growthRows,
  LOOP_NAMES,
  LOOP_SHAPES,
  type LoopName,
  loopProgram,
  ratioText,
} from "@/lib/viz/algorithms";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

/**
 * How many times a loop's body runs as its input doubles, for five shapes
 * of loop: one loop, two nested, a triangle, halving, and halving with a
 * loop inside. The table gives the count at every size from 8 to 1024 and
 * how many times the count before it is, which is the growth the shape
 * has. Built for the lesson on running time and big O.
 */
export function StepGrowth() {
  const [name, setName] = useState<LoopName>("Two nested loops");
  const [at, setAt] = useState(3);
  const n = GROWTH_SIZES[at];
  const shape = LOOP_SHAPES[name];
  const rows = growthRows(name);
  const row = rows[at];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Loop" options={LOOP_NAMES} value={name} onChange={setName} />
      <Slider code label="n" value={at} min={0} max={GROWTH_SIZES.length - 1} onChange={setAt} display={n} />
      <CodeLines lines={loopProgram(name, n)} label={`The program for ${name.toLowerCase()}, with n = ${n}`} />
      <Readout className="flex flex-col gap-2">
        <Reading label="Prints">{row.steps}</Reading>
        <Reading label="Growth">
          {row.ratio === null
            ? "8 is the smallest size here"
            : `${ratioText(row.ratio)} times the count at n = ${GROWTH_SIZES[at - 1]}`}
        </Reading>
      </Readout>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            The count at each size, and how many times the count at half the size it is
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                n
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                Count
              </th>
              <th scope="col" className="py-1 font-normal">
                Times the one before
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.n}
                className={`border-b border-hairline ${i === at ? "bg-active-fill text-active-ink" : "text-ink"}`}
              >
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {r.n}
                  {i === at ? <span className="sr-only"> (chosen)</span> : null}
                </th>
                <td className="py-1 pr-4">{r.steps}</td>
                <td className="py-1">{r.ratio === null ? "–" : ratioText(r.ratio)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {shape.why(n)} Its growth is {shape.growth}.
      </p>
    </div>
  );
}
