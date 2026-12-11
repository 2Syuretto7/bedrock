"use client";

import { useState } from "react";
import { commandOf, FD_SCENARIOS, leadsTo } from "@/lib/viz/descriptors";
import { Choice, CodeLines, Printed, Steps } from "./controls";

const TITLES = FD_SCENARIOS.map((s) => s.title);
const NAMES = ["standard input", "standard output", "standard error"];

/**
 * A command's redirections done by the shell one at a time, in the child
 * between fork and exec: the system calls for each, the table of
 * descriptors 0, 1 and 2 after it, with which open file each leads to, and
 * at the end where the program's output and its errors went. Built for the
 * lesson on files and permissions.
 */
export function DescriptorTable() {
  const [title, setTitle] = useState(TITLES[0]);
  const [step, setStep] = useState(0);
  const s = FD_SCENARIOS.find((x) => x.title === title)!;
  const now = s.steps[step];
  const last = step === s.steps.length - 1;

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
      <p className="font-mono text-small text-ink">$ {commandOf(s)}</p>
      <Steps step={step} count={s.steps.length} onStep={setStep} where={now.label} />
      {now.calls.length > 0 && <CodeLines lines={now.calls} label="System calls for this step" />}
      <div role="region" aria-label="Descriptors" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Where each of the descriptors 0, 1 and 2 leads after this step</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              {["Descriptor", "Leads to", "Open file"].map((h) => (
                <th key={h} scope="col" className="py-1 pr-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[0, 1, 2].map((fd) => {
              const f = now.table[fd];
              const changed = step > 0 && s.steps[step - 1].table[fd] !== f;
              return (
                <tr
                  key={fd}
                  className={`border-b border-hairline transition-colors duration-150 ease-standard ${
                    changed ? "bg-active-fill text-active-ink" : "text-ink"
                  }`}
                >
                  <th scope="row" className="py-1 pr-3 text-left font-normal">
                    {fd}, {NAMES[fd]}
                  </th>
                  <td className="py-1 pr-3 font-sans">{leadsTo(f)}</td>
                  <td className="py-1">#{f.id}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {last && (
        <>
          <Printed text={s.terminal.out + s.terminal.err} label="At the terminal" empty="Nothing" />
          {Object.entries(s.files).map(([name, text]) => (
            <Printed key={name} text={text} label={name} empty="Empty" />
          ))}
        </>
      )}
      <p aria-live="polite" className="text-small text-ink-secondary">
        {step === 0
          ? "After fork the child has the shell's descriptors: 0, 1 and 2 all lead to the terminal. A changed row is filled."
          : last
            ? "The program writes out to descriptor 1 and err to descriptor 2, wherever they now lead. Two descriptors with the same open file share one offset; two opens of one file each have their own."
            : now.calls.length === 1
              ? `dup2 makes the second descriptor lead to the same open file as the first, as it is at this moment.`
              : `open takes the lowest number free, 3; dup2 puts that open file at the descriptor the redirection names, and close frees 3 again.`}
      </p>
    </div>
  );
}
