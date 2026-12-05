"use client";

import { useState } from "react";
import { PROBES, type Probe, probeLines, probeRun } from "@/lib/viz/debugging";
import { Choice, CodeLines, Printed } from "./controls";

const NONE = "no probe";
type Option = Probe | typeof NONE;
const OPTIONS: Option[] = [NONE, ...(Object.keys(PROBES) as Probe[])];

const SAYS: Record<Option, string> = {
  [NONE]:
    "Best: 9 looks like a fair answer, yet 10 is the highest score. Nothing on the screen says why: add a probe after best is found.",
  "print(best)":
    "A plain print shows 9, exactly as the last line did: text and numbers look the same, so this probe hides the bug.",
  "print(repr(best))":
    'repr shows \'9\' in quotes, so best is text. max compared the scores as text, letter by letter, and "9" comes after "10".',
  'print(f"{best=}")':
    "An f-string with = shows the name and the repr together, best='9': the quotes say best is text, not a number.",
  "print(type(best))":
    "type shows <class 'str'>: best is text. Text compares letter by letter, so the scores need int before max.",
};

/**
 * A short program with a quiet bug: three scores read as text, so max
 * picks "9" over "10". Put a probe after the line that finds the best,
 * and see which kinds of print show what the value really is. Built for
 * the lesson on looking inside a program.
 */
export function PrintProbe() {
  const [probe, setProbe] = useState<Option>(NONE);
  const chosen = probe === NONE ? null : probe;
  const lines = probeLines(chosen);

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="Probe after line 2" options={OPTIONS} value={probe} onChange={setProbe} />
      <CodeLines
        lines={lines}
        current={chosen === null ? null : 2}
        label={chosen === null ? "The program, with no probe" : "The program, with the probe on line 3"}
      />
      <Printed text={probeRun(chosen)} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {SAYS[probe]}
      </p>
    </div>
  );
}
