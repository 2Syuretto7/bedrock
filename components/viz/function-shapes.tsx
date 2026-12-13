"use client";

import { useState } from "react";
import { BATCH_CALLS, BATCH_RESULTS, COMPLEXITY, DEPTH, SHAPES, shapeLines, type Shape } from "@/lib/viz/readability";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

/**
 * One function, three shapes: nested ifs, guard clauses, and split into two
 * functions. The readout gives each function's cyclomatic complexity and
 * how deep the deepest line sits, and the five calls give the same results
 * in every shape. Built for the lesson on readable code.
 */
export function FunctionShapes() {
  const [shape, setShape] = useState<Shape>(SHAPES[0]);
  const results = BATCH_CALLS.map((call, i) => `${call}  ->  ${BATCH_RESULTS[i]}`).join("\n");

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Written as" options={SHAPES} value={shape} onChange={setShape} />
      <CodeLines lines={shapeLines(shape)} label="batch.py" />
      <Readout className="flex flex-col gap-1">
        {COMPLEXITY[shape].map(({ name, complexity }) => (
          <Reading key={name} label="Complexity">
            {`${name}: ${complexity}`}
          </Reading>
        ))}
        <Reading label="Deepest line">{`${DEPTH[shape]} levels below the def`}</Reading>
      </Readout>
      <Printed text={results} label="The same five calls" />
    </div>
  );
}
