"use client";

import { useState } from "react";
import { CALLS, type Way, WAYS, waitFor, WRITTEN } from "@/lib/viz/promises";
import { Choice, CodeLines, Readout, Reading } from "./controls";
import { TimeBars } from "./time-bars";

const FAILING = ["none", ...CALLS.map((c) => c.name)] as const;
const END = CALLS.reduce((sum, c) => sum + c.ms, 0);

const WHY: Record<Way, string> = {
  "one by one": "Each await finishes before the next call is even made, so the times add up.",
  all: "All three start at once and the caller goes on with the last of them, or with the first failure.",
  allSettled: "It waits for all three whatever happens to them, and says of each how it went.",
  race: "The first to settle decides, whether it worked or failed.",
  any: "The first to work decides, and failures are passed over while another may still work.",
};

/**
 * The same three calls waited for in five ways, against one clock. Built for
 * the lesson on async TypeScript.
 */
export function PromiseWaiting() {
  const [way, setWay] = useState<Way>("one by one");
  const [failing, setFailing] = useState<(typeof FAILING)[number]>("none");
  const { calls, at, outcome } = waitFor(way, failing === "none" ? null : failing);
  const unused = calls.filter((c) => c.to > at).length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Wait" options={WAYS} value={way} onChange={setWay} />
      <Choice label="One that fails" options={FAILING} value={failing} onChange={setFailing} />
      <CodeLines lines={[WRITTEN[way]]} label="How it is written" />
      <TimeBars
        label={`Three calls, waited for ${way === "one by one" ? way : `with ${way}`}`}
        end={END}
        rows={CALLS.map(({ name }) => ({
          name,
          bars: calls
            .filter((c) => c.name === name)
            .map((c) => ({ from: c.from, to: c.to, kind: c.fails ? "fault" : "work" })),
        }))}
        legend={failing === "none" ? { work: "running" } : { work: "running", fault: "running, then fails" }}
        mark={{ at, says: "the caller goes on" }}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Goes on after">{`${at} ms`}</Reading>
        <Reading label={"got" in outcome ? "With" : "Throws the error of"}>
          {"got" in outcome ? outcome.got : outcome.threw}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WHY[way]}
        {unused === 0
          ? ""
          : ` ${unused === 1 ? "One call is" : `${unused} calls are`} still running then: a promise cannot be stopped, only ignored.`}
      </p>
    </div>
  );
}
