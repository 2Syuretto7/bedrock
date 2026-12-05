"use client";

import { useState } from "react";
import { argText, CALLS, type CallName, callLines, callOutput } from "@/lib/viz/functions";
import { Choice, CodeLines, Printed, Readout, Reading, Slider, Toggle } from "./controls";

const NAMES = Object.keys(CALLS) as CallName[];

/**
 * A function defined, then called with arguments of your choosing: each
 * parameter takes the value of the argument in its place, and the body runs
 * with those values. Without the call, the definition alone prints nothing.
 * Built for the lesson on defining functions.
 */
export function CallMaker() {
  const [name, setName] = useState<CallName>("greet");
  const [picks, setPicks] = useState<number[]>([0, 2]);
  const [called, setCalled] = useState(true);
  const { params, values } = CALLS[name];
  const args = params.map((_, i) => values[i][Math.min(picks[i] ?? 0, values[i].length - 1)]);

  const choose = (next: CallName) => {
    setName(next);
    setPicks(CALLS[next].params.map((_, i) => Math.min(2, CALLS[next].values[i].length - 1)));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {params.map((param, i) => (
          <Slider
            key={`${name}-${param}`}
            code
            label={param}
            value={picks[i] ?? 0}
            min={0}
            max={values[i].length - 1}
            display={argText(args[i])}
            onChange={(v) => setPicks((old) => old.map((p, k) => (k === i ? v : p)))}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Choice code label="Function" options={NAMES} value={name} onChange={choose} />
        <Toggle on={called} onClick={() => setCalled(!called)}>
          {called ? "Call made" : "No call"}
        </Toggle>
      </div>
      <CodeLines label="The program" lines={callLines(name, args, called)} current={called ? null : 0} />
      <Readout className="flex flex-col gap-1">
        {called ? (
          params.map((param, i) => (
            <Reading key={param} code label={param}>
              {`= ${argText(args[i])}`}
            </Reading>
          ))
        ) : (
          <Reading label="Parameters">none yet: they get values only when the function is called</Reading>
        )}
      </Readout>
      <Printed text={callOutput(name, args, called)} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {called
          ? `The call gives ${params.map((p, i) => `${p} the value ${argText(args[i])}`).join(" and ")}, in order, and then the body runs with them.`
          : `The def line makes the function and names it ${name}, but the body has not run, so nothing is printed.`}
      </p>
    </div>
  );
}
