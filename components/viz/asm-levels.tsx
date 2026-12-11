"use client";

import { useState } from "react";
import { ASM, FUNCTIONS, instructions, LEVELS, NOTES, packed, SOURCE, type Fn, type Level } from "@/lib/viz/asm";
import { Choice, CodeLines, Readout, Reading } from "./controls";

/**
 * A small function and the assembly g++ makes of it at each optimisation
 * level, from -O0 to -O3 with fast-math: how many instructions it takes,
 * and whether any of them work on several values at once. Built for the
 * lesson on the optimiser.
 */
export function AsmLevels() {
  const [fn, setFn] = useState<Fn>("sum");
  const [level, setLevel] = useState<Level>("-O0");
  const listing = ASM[fn][level];
  const simd = packed(listing);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="Function" options={FUNCTIONS} value={fn} onChange={setFn} code />
        <Choice label="Flags" options={LEVELS} value={level} onChange={setLevel} code />
      </div>
      <CodeLines lines={SOURCE[fn].split("\n")} label="The function, in C++" />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Instructions">{instructions(listing).length}</Reading>
        <Reading label="Packed arithmetic">
          {simd.length === 0
            ? "none"
            : [...new Set(simd)].map((op) => `${op} ×${simd.filter((x) => x === op).length}`).join(", ")}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {NOTES[fn][level]}
      </p>
      <CodeLines lines={listing} label={`g++ ${level}, x86-64 assembly`} />
    </div>
  );
}
