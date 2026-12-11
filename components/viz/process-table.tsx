"use client";

import { useState } from "react";
import { SCENARIOS } from "@/lib/viz/processes";
import { Choice, Printed, Readout, Reading, Steps } from "./controls";

const TITLES = SCENARIOS.map((s) => s.title);
const STATE_WORDS = { running: "Running", waiting: "Waiting", exited: "Exited" } as const;

/**
 * A shell running a command, as the kernel sees it, a step at a time: the
 * process table with each process's ID, its parent, its program, its state
 * and where its descriptors 0, 1 and 2 lead, through fork, exec, exit and
 * wait, and the exit status the shell is left with. Built for the lesson on
 * processes and signals.
 */
export function ProcessTable() {
  const [title, setTitle] = useState(TITLES[0]);
  const [step, setStep] = useState(0);
  const scenario = SCENARIOS.find((s) => s.title === title)!;
  const now = scenario.steps[step];
  const last = step === scenario.steps.length - 1;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Command"
        options={TITLES}
        value={title}
        onChange={(t) => {
          setTitle(t);
          setStep(0);
        }}
      />
      <pre className="dark overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink">
        <code>$ {scenario.command}</code>
      </pre>
      <Steps step={step} count={scenario.steps.length} onStep={setStep} />
      <div role="region" aria-label="The process table" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">The process table at this step</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              {["PID", "Parent", "Program", "State", "Descriptors 0, 1, 2"].map((h) => (
                <th key={h} scope="col" className="py-1 pr-3 font-normal whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {now.procs.map((p) => (
              <tr key={p.pid} className="border-b border-hairline align-top text-ink">
                <th scope="row" className="py-1 pr-3 text-left font-normal">
                  {p.pid}
                </th>
                <td className="py-1 pr-3">{p.ppid}</td>
                <td className="py-1 pr-3 whitespace-nowrap">{p.program}</td>
                <td className="py-1 pr-3">
                  {STATE_WORDS[p.state]}
                  {p.exit ? `, ${p.exit}` : ""}
                </td>
                <td className="py-1 text-ink-secondary">{p.fds.join("; ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Printed
        text={scenario.printsAt !== undefined && step >= scenario.printsAt ? `${scenario.prints}\n` : ""}
        label="Terminal"
      />
      <Readout>
        <Reading label="$?" code>
          {last ? String(scenario.status) : "not yet"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now.note}
      </p>
    </div>
  );
}
