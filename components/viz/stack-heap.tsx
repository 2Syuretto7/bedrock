"use client";

import { useState } from "react";
import { blockAddress, MEMORY_PROGRAMS, type Value } from "@/lib/viz/memory";
import { Choice, CodeLines, Label, Printed, Steps } from "./controls";

const TITLES = MEMORY_PROGRAMS.map((p) => p.title);

/**
 * A C program run a step at a time beside its memory: the stack, a frame
 * for each call still running with its variables, the newest on top, and
 * the heap, each block from malloc with what it holds and whether it is in
 * use or freed. Built for the lesson on the stack and the heap.
 */
export function StackHeap() {
  const [title, setTitle] = useState(TITLES[0]);
  const [step, setStep] = useState(0);
  const program = MEMORY_PROGRAMS.find((p) => p.title === title)!;
  const now = program.steps[step];
  const shown = (v: Value) =>
    typeof v === "object" ? `0x${blockAddress(program, v.block).toString(16)}, block ${v.block}` : String(v);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Program"
        options={TITLES}
        value={title}
        onChange={(t) => {
          setTitle(t);
          setStep(0);
        }}
      />
      <CodeLines lines={program.lines} current={now.line} label={`${program.title}, in C`} />
      <Steps step={step} count={program.steps.length} onStep={setStep} />
      <div className="grid gap-4 sm:grid-cols-2">
        <section aria-label="The stack, newest frame first" className="flex min-w-0 flex-col gap-2">
          <Label>Stack, newest on top</Label>
          <ol className="flex flex-col border-t border-hairline">
            {[...now.stack].reverse().map((frame, i) => (
              <li
                key={`${frame.fn}-${now.stack.length - i}`}
                className={`flex flex-col gap-1 border-x border-b border-hairline px-3 py-2 font-mono text-small ${
                  i === 0 ? "bg-active-fill text-active-ink" : "text-ink"
                }`}
              >
                <span>
                  {frame.fn}
                  {i === 0 ? <span className="ml-2 text-mono-label uppercase">running</span> : null}
                </span>
                {frame.vars.map(([name, v]) => (
                  <span key={name} className="break-all">
                    {name} = {shown(v)}
                  </span>
                ))}
                {frame.returns !== undefined ? <span>returns {frame.returns}</span> : null}
              </li>
            ))}
          </ol>
        </section>
        <section aria-label="The heap" className="flex min-w-0 flex-col gap-2">
          <Label>Heap</Label>
          {now.heap.length === 0 ? (
            <p className="border border-hairline px-3 py-2 font-mono text-small text-ink-faint">Nothing allocated</p>
          ) : (
            <ul className="flex flex-col border-t border-hairline">
              {now.heap.map((b) => (
                <li
                  key={b.name}
                  className="flex flex-col gap-1 border-x border-b border-hairline px-3 py-2 font-mono text-small text-ink"
                >
                  <span>
                    Block {b.name} at 0x{blockAddress(program, b.name).toString(16)}, {b.values.length * 4} bytes
                  </span>
                  <span className={b.freed ? "text-ink-faint line-through" : ""}>[{b.values.join(", ")}]</span>
                  <span className="text-mono-label uppercase">{b.freed ? "Freed" : "In use"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <Printed text={now.printed} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now.note}
      </p>
    </div>
  );
}
