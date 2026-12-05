"use client";

import { useState } from "react";
import { listText } from "@/lib/viz/collections";
import { DEFAULT_CALLS, defaultLines, defaultRun } from "@/lib/viz/debugging";
import { CodeLines, Printed, Readout, Reading, Steps, Toggle } from "./controls";

/**
 * A function whose default is a list, called four times. Step through the
 * calls: each one without its own list appends to the same default list,
 * made once when def ran, so names pile up from call to call. Switch the
 * default to None, with a fresh list made inside, and each call starts
 * empty. Built for the lesson on bugs that raise no error.
 */
export function DefaultList() {
  const [fixed, setFixed] = useState(false);
  const [step, setStep] = useState(0);
  const lines = defaultLines(fixed);
  const { printed, shared } = defaultRun(fixed);
  const callLine = lines.length - DEFAULT_CALLS.length + step;
  const own = DEFAULT_CALLS[step].includes("[]");

  const toggle = () => {
    setFixed(!fixed);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Toggle on={fixed} onClick={toggle}>
        {fixed ? "Default is None" : "Default is []"}
      </Toggle>
      <CodeLines lines={lines} current={callLine} label="The program, at the chosen call" />
      <Steps step={step} count={DEFAULT_CALLS.length} onStep={setStep} next="Next call" />
      <Printed text={printed.slice(0, step + 1).join("\n") + "\n"} />
      <Readout>
        <Reading code label="The default list after this call">
          {fixed ? "none kept: each call makes its own" : listText(shared[step])}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The marked line is the call being made. `}
        {own
          ? `${DEFAULT_CALLS[step]} passes its own list, so this call does not touch the default and prints a list of one.`
          : fixed
            ? `${DEFAULT_CALLS[step]} gets names = None, so it makes a fresh empty list and prints a list of one.`
            : `${DEFAULT_CALLS[step]} uses the default list, made once when def ran and kept since, so it now holds ${shared[step].length} ${shared[step].length === 1 ? "name" : "names"}.`}
      </p>
    </div>
  );
}
