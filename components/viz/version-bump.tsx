"use client";

import { useState } from "react";
import { CALLERS, CHANGES, callerResults, changedLibrary, fates, NEXT_VERSION, type Change } from "@/lib/viz/apis";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const FATE = { same: "same as before", different: "different answer", breaks: "breaks" } as const;

/**
 * Changing an API: version 1.4.0 of tokenize, three callers written
 * against it, and six changes. Each caller shows what it prints after the
 * change, or the error it stops with, and the readout gives the version the
 * change calls for. Built for the lesson on API design.
 */
export function VersionBump() {
  const [change, setChange] = useState<Change>(CHANGES[1]);
  const library = changedLibrary(change);
  const results = callerResults(change);
  const fate = fates(change);
  const broken = fate.filter((f) => f === "breaks").length;
  const different = fate.filter((f) => f === "different").length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The change" options={CHANGES} value={change} onChange={setChange} />
      <CodeLines lines={library.lines} current={library.touched} label="tokenize.py, after the change" />
      <Printed
        text={CALLERS.map((caller, i) => `${caller}\n  ${results[i]}    (${FATE[fate[i]]})`).join("\n")}
        label="Callers written against 1.4.0"
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Callers that break">{`${broken} of ${CALLERS.length}`}</Reading>
        <Reading label="Callers that get a different answer">{`${different} of ${CALLERS.length}`}</Reading>
        <Reading label="Next version">{NEXT_VERSION[change].version}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {NEXT_VERSION[change].why}
      </p>
    </div>
  );
}
