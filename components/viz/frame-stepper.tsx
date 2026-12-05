"use client";

import { useState } from "react";
import { FRAME_PROGRAMS, type FrameProgramName } from "@/lib/viz/functions";
import { Choice, CodeLines, Label, Printed, Steps } from "./controls";

const NAMES = Object.keys(FRAME_PROGRAMS) as FrameProgramName[];

/**
 * A program stepped through a line at a time, with the frames Python keeps:
 * the global frame, and one more for each call in progress, holding that
 * call's own names. A frame appears when its call starts and goes when it
 * returns. Built for the lesson on scope.
 */
export function FrameStepper() {
  const [name, setName] = useState<FrameProgramName>(NAMES[0]);
  const [step, setStep] = useState(0);
  const { code, steps } = FRAME_PROGRAMS[name];
  const at = steps[Math.min(step, steps.length - 1)];
  const done = at.line === null;

  const choose = (next: FrameProgramName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Steps
        step={step}
        count={steps.length}
        onStep={setStep}
        where={done ? "Finished" : at.returns ? `Line ${at.line! + 1} returns` : `About to run line ${at.line! + 1}`}
      />
      <Choice label="Program" options={NAMES} value={name} onChange={choose} />
      <CodeLines label="The program" lines={[...code]} current={at.line} />
      <div className="flex flex-col gap-2">
        <Label>Frames, the newest last</Label>
        <ol aria-live="polite" className="flex flex-col gap-2">
          {at.frames.map((frame, k) => (
            <li
              key={`${frame.name}-${k}`}
              className={`border px-3 py-2 font-mono text-small ${
                k === at.frames.length - 1 && !done ? "border-active-ink" : "border-hairline"
              }`}
            >
              <span className="text-ink-faint">{frame.name === "global" ? "global" : `${frame.name}()`}</span>
              <span className="ml-3 break-all text-ink">
                {frame.names.length === 0
                  ? "no names yet"
                  : frame.names.map(([n, v]) => `${n} = ${v === "function" ? "a function" : v}`).join(", ")}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Printed text={at.printed} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {done
          ? "Every call has returned and its frame, with all its names, is gone. Only the global names are left."
          : at.returns
            ? `This call returns ${at.returns} to the line that called it, and its frame is thrown away.`
            : at.frames.length > 1
              ? `A call is running, so Python looks names up in its own frame first, the one outlined, and then in the global frame.`
              : "Only the global frame exists: no function is running."}
      </p>
    </div>
  );
}
