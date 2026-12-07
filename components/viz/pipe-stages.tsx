"use client";

import { useState } from "react";
import { PIPELINES, type PipelineName, pipelineFlow, pipelineLine, VISITS } from "@/lib/viz/shell";
import { Choice, Label, Printed, Readout, Reading, Toggle } from "./controls";

const NAMES = Object.keys(PIPELINES) as PipelineName[];

const count = (text: string) => (text === "" ? 0 : text.replace(/\n$/, "").split("\n").length);

/**
 * A pipeline over a small log of visits, taken apart a stage at a time.
 * Each stage after the first can be switched off; the line at the top is
 * the pipeline as it now stands, every stage shows how many lines come out
 * of it, and the last stage's output is printed in full. What each stage
 * gives is checked against real bash, for every choice of stages. Built for
 * the lesson on pipes.
 */
export function PipeStages() {
  const [name, setName] = useState<PipelineName>(NAMES[0]);
  const stages = PIPELINES[name];
  const [on, setOn] = useState<boolean[]>(() => stages.map(() => true));
  const flow = pipelineFlow(stages, on);
  const last = flow[flow.length - 1];
  const sortOn = (i: number) => stages.slice(0, i).some((s, k) => on[k] && s === "sort");
  const uniqUnsorted = stages.some((s, i) => on[i] && s.startsWith("uniq") && !sortOn(i));

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Pipeline"
        options={NAMES}
        value={name}
        onChange={(n) => {
          setName(n);
          setOn(PIPELINES[n].map(() => true));
        }}
      />
      <Printed label="visits.log" text={VISITS.replace(/\n$/, "")} />
      <div className="flex flex-col gap-2">
        <Label>Stages</Label>
        <div role="group" aria-label="Stages" className="flex flex-wrap gap-1">
          {stages.map((stage, i) =>
            i === 0 ? (
              <span
                key={stage}
                className="inline-flex min-h-8 items-center border border-hairline px-2.5 py-1 font-mono text-small text-ink-faint"
              >
                {stage}
              </span>
            ) : (
              <Toggle
                key={`${name}-${stage}`}
                on={on[i]}
                label={`${stage}: ${on[i] ? "on" : "off"}`}
                onClick={() => setOn(on.map((v, k) => (k === i ? !v : v)))}
              >
                {stage}
              </Toggle>
            ),
          )}
        </div>
      </div>
      <Printed label="The line typed" text={pipelineLine(stages, on)} />
      <Readout className="flex flex-col gap-1">
        {flow.map((f) => (
          <Reading key={f.stage} label={f.stage} code>
            {`${count(f.out)} line${count(f.out) === 1 ? "" : "s"} out`}
          </Reading>
        ))}
      </Readout>
      <Printed label={`What ${last.stage} prints`} text={last.out.replace(/\n$/, "")} empty="Nothing" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {uniqUnsorted
          ? "uniq is on with no sort before it, so it only merges equal lines that sit next to each other: the same name can be counted in several places."
          : flow.length === 1
            ? "With every other stage off, cat prints the whole file. Switch stages on to see what each one does to the lines it is given."
            : `Each stage reads the lines the stage before it printed, and prints lines for the next: ${flow
                .map((f) => count(f.out))
                .join(", then ")} lines.`}
      </p>
    </div>
  );
}
