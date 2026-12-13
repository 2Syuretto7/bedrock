"use client";

import { useState } from "react";
import { SESSIONS, transcript } from "@/lib/viz/pdb";
import { Choice, CodeLines, Printed, Steps } from "./controls";

const KINDS = ["Stepping", "After the crash"] as const;
type Kind = (typeof KINDS)[number];

/**
 * Two pdb sessions, a command at a time: stepping through a program from
 * breakpoint(), and walking up and down the frames a crash left. The
 * program marks the line pdb stands on, the terminal shows what pdb
 * printed, and a sentence says what the last command did. Built for the
 * lesson on debuggers.
 */
export function PdbSession() {
  const [kind, setKind] = useState<Kind>(KINDS[0]);
  const [step, setStep] = useState(0);
  const session = SESSIONS[kind === "Stepping" ? "stepping" : "crash"];
  const count = session.steps.length + 1;
  const line = step === 0 ? session.start.line : session.steps[step - 1].line;
  const note = step === 0 ? session.start.note : session.steps[step - 1].note;
  const choose = (k: Kind) => {
    setKind(k);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Session" options={KINDS} value={kind} onChange={choose} />
      <CodeLines lines={session.source} current={line - 1} label={`${session.file}, the line pdb stands on marked`} />
      <Steps
        step={step}
        count={count}
        onStep={setStep}
        where={step === 0 ? "Where pdb starts" : `Command ${step} of ${count - 1}: ${session.steps[step - 1].command}`}
      />
      <Printed text={transcript(session, step)} label="Terminal" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {note}
      </p>
    </div>
  );
}
