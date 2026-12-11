"use client";

import { useState } from "react";
import { build, TEMPLATE_CALLS, TEMPLATE_LINES } from "@/lib/viz/templates";
import { CodeLines, Label, Printed, Readout, Reading, Toggle } from "./controls";

/**
 * The calls in main of a function template, each switched on or off: which
 * copies of the template the compiler writes for them, one for each type T
 * is deduced as, or the error when a call's arguments disagree on T. Built
 * for the lesson on templates and the standard library.
 */
export function TemplateInstances() {
  const [on, setOn] = useState<number[]>([0, 2]);
  const result = build(on);
  const [pressed, setPressed] = useState<number | null>(null);
  const flip = (i: number) => {
    setPressed(i);
    setOn((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i].sort((a, b) => a - b)));
  };
  const note =
    pressed !== null && on.includes(pressed)
      ? TEMPLATE_CALLS[pressed].note
      : on.length === 0
        ? "Switch a call on to see which copy of biggest it uses."
        : "Each type T is deduced as gets one copy of biggest, however many calls use it.";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <Label>Calls in main</Label>
        <div role="group" aria-label="Calls in main" className="flex flex-wrap gap-1">
          {TEMPLATE_CALLS.map((c, i) => (
            <Toggle key={c.call} on={on.includes(i)} onClick={() => flip(i)}>
              {c.call}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={[...TEMPLATE_LINES, ...result.lines]} label="The program, in C++" />
      <Readout>
        <Reading label="Copies written">
          {result.error ? "none: the build stops" : result.instances.length === 0 ? "none" : result.instances.length}
        </Reading>
      </Readout>
      {result.error ? null : (
        <ul
          aria-label="Copies of the template the compiler writes"
          className="flex flex-col gap-1 font-mono text-small text-ink"
        >
          {result.instances.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      )}
      <p aria-live="polite" className="text-small text-ink-secondary">
        {note}
      </p>
      {result.error ? (
        <Printed text={result.error.join("\n")} label="g++ says" />
      ) : (
        <Printed text={result.printed.join("\n")} label="Printed" />
      )}
    </div>
  );
}
