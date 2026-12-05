"use client";

import { useState } from "react";
import { RECURSIVE, type RecursiveName, recursiveLines, stacks } from "@/lib/viz/functions";
import { Choice, CodeLines, Label, Slider, Steps } from "./controls";

const NAMES = Object.keys(RECURSIVE) as RecursiveName[];

/**
 * A recursive function's calls, one event at a time: each call waits on the
 * stack for the smaller call it made, until a base case returns without
 * calling, and then the answers come back down the stack. Built for the
 * lesson on recursion.
 */
export function CallStack() {
  const [name, setName] = useState<RecursiveName>("factorial");
  const [pick, setPick] = useState(3);
  const [step, setStep] = useState(0);
  const { cases } = RECURSIVE[name];
  const args = [...cases[Math.min(pick, cases.length - 1)]];
  const events = RECURSIVE[name].calls(args);
  const after = stacks(events);
  const at = Math.min(step, events.length - 1);
  const event = events[at];
  const stack = after[at];
  const call = (a: readonly number[]) => `${name}(${a.join(", ")})`;

  const choose = (next: RecursiveName) => {
    setName(next);
    setPick(Math.min(2, RECURSIVE[next].cases.length - 1));
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="First call"
        value={Math.min(pick, cases.length - 1)}
        min={0}
        max={cases.length - 1}
        display={call(args)}
        onChange={(v) => {
          setPick(v);
          setStep(0);
        }}
      />
      <Choice code label="Function" options={NAMES} value={name} onChange={choose} />
      <CodeLines label="The function" lines={recursiveLines(name)} />
      <Steps
        step={at}
        count={events.length}
        onStep={setStep}
        where={`Event ${at + 1} of ${events.length}, depth ${stack.length}`}
      />
      <div className="flex flex-col gap-2">
        <Label>The stack, the newest call last</Label>
        <ol aria-live="polite" className="flex flex-col gap-1 font-mono text-small">
          {stack.length === 0 ? (
            <li className="border border-hairline px-3 py-2 text-ink-faint">empty: every call has returned</li>
          ) : (
            stack.map((a, k) => (
              <li
                key={k}
                style={{ marginLeft: `${Math.min(k, 8) * 12}px` }}
                className={`border px-3 py-2 ${k === stack.length - 1 ? "border-active-ink text-ink" : "border-hairline text-ink-secondary"}`}
              >
                {k === stack.length - 1 ? call(a) : `${call(a)} is waiting`}
              </li>
            ))
          )}
        </ol>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {event.kind === "call"
          ? `${call(event.args)} starts. ${
              stack.length === 1
                ? "It is the first call."
                : `It was called by ${call(stack[stack.length - 2])}, which waits for it.`
            }`
          : `A call returns ${event.value}${
              stack.length === 0
                ? `: the first call is finished, and ${call(args)} is ${event.value}.`
                : ` to ${call(stack[stack.length - 1])}, which can now finish its own line.`
            }`}
      </p>
    </div>
  );
}
