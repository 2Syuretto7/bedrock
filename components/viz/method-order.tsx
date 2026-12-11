"use client";

import { useState } from "react";
import { MRO_DEFINERS, type MroDefiner, mroProgram, mroRun } from "@/lib/viz/objects";
import { CodeLines, Printed, Readout, Reading, Toggle } from "./controls";

/**
 * A diamond of classes, D(B, C) with B and C both built on A: choose which
 * of them define hello and whether each calls super(), and see D's method
 * resolution order, which hellos run, and what Python prints. Built for the
 * lesson on inheritance.
 */
export function MethodOrder() {
  const [defines, setDefines] = useState<Record<MroDefiner, boolean>>({ B: true, C: true, D: false });
  const [chained, setChained] = useState(false);
  const choice = { defines, chained };
  const run = mroRun(choice);
  const first = run.ran[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        {MRO_DEFINERS.map((name) => (
          <Toggle key={name} on={defines[name]} onClick={() => setDefines({ ...defines, [name]: !defines[name] })}>
            {`${name} defines hello`}
          </Toggle>
        ))}
        <Toggle on={chained} onClick={() => setChained(!chained)}>
          Each calls super()
        </Toggle>
      </div>
      <CodeLines lines={mroProgram(choice)} label="The program: four classes in a diamond, then D's order and a call" />
      <Readout className="flex flex-col gap-1">
        <Reading label="D's order">{run.mro.join(", ")}</Reading>
        <Reading label="Runs">{run.ran.map((k) => `${k}.hello`).join(", then ")}</Reading>
      </Readout>
      <Printed text={run.printed} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {chained && run.ran.length > 1
          ? `Python runs ${first}'s hello, the first in D's order, and each super() goes on to the next class in D's order with a hello: ${run.ran.join(", then ")}.${defines.B && defines.C ? " So B's super() reaches C, not A, though B is built on A alone." : ""}`
          : `Python looks through D's order, D, B, C, A, and runs the first hello it finds, ${first}'s.${chained ? "" : " Nothing calls super(), so no other hello runs."}`}
      </p>
    </div>
  );
}
