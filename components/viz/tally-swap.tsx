"use client";

import { useState } from "react";
import {
  callerLines,
  TALLY_CALLERS,
  TALLY_KINDS,
  tallyLines,
  tallyRun,
  type TallyCaller,
  type TallyKind,
} from "@/lib/viz/abstraction";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const OUTCOMES = {
  same: "works as before",
  broken: "breaks",
  changed: "gives a different answer",
} as const;

/**
 * One interface, three implementations: Tally keeps a dict, a list or a
 * Counter behind the same four methods, and a caller either keeps to them,
 * reaches inside, or leans on the order of a tie. Built for the lesson on
 * abstraction and modules.
 */
export function TallySwap() {
  const [kind, setKind] = useState<TallyKind>(TALLY_KINDS[0]);
  const [caller, setCaller] = useState<TallyCaller>(TALLY_CALLERS[0]);
  const run = tallyRun(kind, caller);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Tally keeps" options={TALLY_KINDS} value={kind} onChange={setKind} />
      <CodeLines lines={tallyLines(kind)} label="tally.py" />
      <Choice label="The caller" options={TALLY_CALLERS} value={caller} onChange={setCaller} />
      <CodeLines lines={callerLines(caller)} label="caller.py" />
      <Printed text={run.printed.join("\n")} label="Printed" />
      <Readout>
        <Reading label="The caller">{OUTCOMES[run.outcome]}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {run.note}
      </p>
    </div>
  );
}
