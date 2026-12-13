"use client";

import { useState } from "react";
import { BODIES, BODY_START, doctestReport, EXAMPLES, passing, slugLines, WHY, type Body } from "@/lib/viz/docs";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

/**
 * Documentation that runs: slugify's docstring promises three results,
 * and the learner gives it one of four bodies. The visual shows what
 * `python -m doctest slug.py` prints for that body, nothing when every
 * example holds, so a docstring that has drifted from its code fails a
 * run. Built for the lesson on documentation.
 */
export function DoctestRun() {
  const [body, setBody] = useState<Body>(BODIES[1]);
  const lines = slugLines(body);
  const held = passing(body);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The body of slugify" options={BODIES} value={body} onChange={setBody} />
      <CodeLines lines={lines} current={BODY_START} faint={(i) => i > 0 && i < 4} label="slug.py" />
      <Printed text={doctestReport(body)} label="python -m doctest slug.py" empty="Nothing: every example holds" />
      <Readout>
        <Reading label="Examples that hold">{`${held} of ${EXAMPLES.length}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WHY[body]}
      </p>
    </div>
  );
}
