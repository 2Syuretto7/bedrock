"use client";

import { useState } from "react";
import { listText, SHARING, type ShareName } from "@/lib/viz/collections";
import { Choice, CodeLines, Printed, Steps } from "./controls";

const PROGRAMS = Object.keys(SHARING) as ShareName[];
const LABELS: Record<ShareName, string> = {
  alias: "b = a",
  copy: "a copy",
  rebind: "b = b + [4]",
  call: "a call",
};

/**
 * A short program run a line at a time, with the names on one side and the
 * lists on the other. Each name says which list it stands for, so two names
 * for one list are plain to see, and a change made through either name
 * shows through both. Built for the lesson on changing a list.
 */
export function NameSharing() {
  const [name, setName] = useState<ShareName>("alias");
  const [step, setStep] = useState(0);
  const program = SHARING[name];
  const at = program.steps[Math.min(step, program.steps.length - 1)];
  const last = step >= program.steps.length - 1;

  const choose = (next: ShareName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Program" options={PROGRAMS} value={name} onChange={choose} render={(p) => LABELS[p]} />
      <CodeLines label="The program" lines={program.lines} current={at.line} />
      <Steps step={step} count={program.steps.length} onStep={setStep} next="Run the next line" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-mono-label text-ink-faint uppercase">
            Names {at.where === "call" ? "(inside the call)" : ""}
          </span>
          <ul aria-label="Names" className="flex flex-col gap-1">
            {at.names.length === 0 ? <li className="font-mono text-small text-ink-faint">none yet</li> : null}
            {at.names.map((b) => (
              <li key={b.name} className="border border-hairline px-3 py-1 font-mono text-small text-ink">
                {b.name} → list {b.list + 1}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Lists</span>
          <ul aria-label="Lists" className="flex flex-col gap-1">
            {at.lists.length === 0 ? <li className="font-mono text-small text-ink-faint">none yet</li> : null}
            {at.lists.map((items, i) => {
              const names = at.names.filter((b) => b.list === i).map((b) => b.name);
              return (
                <li key={i} className="border border-hairline px-3 py-1 font-mono text-small text-ink">
                  list {i + 1}: {listText(items)}{" "}
                  <span className="text-ink-faint">
                    {names.length === 0 ? "(no name)" : `named ${names.join(" and ")}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <Printed text={at.printed} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {last
          ? program.note
          : `Line ${at.line + 1} has run. ${
              at.names.length === 0
                ? "The def line makes the function; there are no lists yet."
                : at.lists.length < at.names.length
                  ? `${at.names.length} names, but only ${at.lists.length} list${at.lists.length === 1 ? "" : "s"}: some names share a list.`
                  : "Each name stands for a list of its own."
            }`}
      </p>
    </div>
  );
}
