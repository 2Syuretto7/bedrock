"use client";

import { useState } from "react";
import { bindArguments, callText, FARE, FARE_CALLS, fareLines, fareValue } from "@/lib/viz/functions";
import { Choice, CodeLines, Readout, Reading } from "./controls";

const CALLS = FARE_CALLS.map((args) => callText(FARE.name, args));

const HOW = { position: "by position", keyword: "by keyword", default: "its default" } as const;

/**
 * Calls of one function, each matched to its parameters as Python matches
 * them: positions first, then keywords, then defaults for whatever is left;
 * or the error a call stops with. Built for the lesson on default and
 * keyword arguments.
 */
export function ArgumentMatcher() {
  const [call, setCall] = useState(CALLS[3]);
  const args = FARE_CALLS[CALLS.indexOf(call)];
  const bound = bindArguments(FARE.name, FARE.params, args);

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="The call" options={CALLS} value={call} onChange={setCall} />
      <CodeLines label="The function" lines={fareLines()} />
      <Readout className="flex flex-col gap-1">
        <Reading code label="call">
          {call}
        </Reading>
        {bound.ok ? (
          <>
            {bound.bindings.map((b) => (
              <Reading key={b.name} code label={b.name}>
                {`= ${b.value}, ${HOW[b.how]}`}
              </Reading>
            ))}
            <Reading label="Returns">{fareValue(bound.bindings)}</Reading>
          </>
        ) : (
          <Reading label="Stops with">{bound.error}</Reading>
        )}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {bound.ok
          ? bound.bindings.some((b) => b.how === "default")
            ? "Every parameter has a value: those the call leaves out take their defaults."
            : "The call gives every parameter a value, so no default is used."
          : bound.error.startsWith("SyntaxError")
            ? "Python refuses to run this at all: once an argument is given by keyword, every argument after it must be too."
            : "Python cannot match these arguments to the parameters, so the call never starts."}
      </p>
    </div>
  );
}
