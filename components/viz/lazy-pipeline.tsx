"use client";

import { useState } from "react";
import { PIPE_FILTERS, PIPE_PULLS, type PipeFilter, pipelineProgram, pipelineRun } from "@/lib/viz/depth";
import { Choice, CodeLines, Printed, Steps } from "./controls";

/**
 * A pipeline of three generators, each printing what it does: numbers
 * counting up for ever, squares of them, and a stage that keeps some.
 * Making the pipeline runs nothing; each call of next pulls values through
 * one at a time, only as far as one is passed on. Built for the lesson on
 * iterators and generators.
 */
export function LazyPipeline() {
  const [filter, setFilter] = useState<PipeFilter>("keep all");
  const [pulls, setPulls] = useState(1);
  const printed = pipelineRun(filter, pulls);
  const asked = printed.filter((line) => line.startsWith("numbers")).length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="keep passes" code options={PIPE_FILTERS} value={filter} onChange={setFilter} />
      <CodeLines lines={pipelineProgram(filter, pulls)} label="The pipeline program" />
      <Steps
        step={pulls}
        count={PIPE_PULLS + 1}
        onStep={setPulls}
        next="next(pipeline)"
        where={`${pulls} ${pulls === 1 ? "call" : "calls"} of next`}
      />
      <Printed text={printed.join("\n")} label="Output" empty="Nothing: the pipeline is made, but nothing has run" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {pulls === 0
          ? "Calling a generator function runs none of its body, so making the pipeline prints nothing."
          : `${pulls} ${pulls === 1 ? "value has" : "values have"} come out, and numbers has been asked for a value ${asked} ${asked === 1 ? "time" : "times"}. Each stage works only when the stage after it asks, so numbers, which would count for ever, never runs ahead${
              filter === "keep all" ? "." : `, and keep asks again each time it drops a square.`
            }`}
      </p>
    </div>
  );
}
