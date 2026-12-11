"use client";

import { useState } from "react";
import { MOVE_CASES } from "@/lib/viz/moves";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const LABELS = MOVE_CASES.map((c) => c.label);

/**
 * A line of C++ on a Buffer that owns a block of ints: which special
 * member function it runs, if any, what the program prints, and the size
 * of each Buffer afterwards, so a copy, which makes a second block, can be
 * told from a move, which hands one over. Built for the lesson on copies
 * and moves.
 */
export function CopyOrMove() {
  const [label, setLabel] = useState(LABELS[0]);
  const c = MOVE_CASES.find((x) => x.label === label)!;
  const lines = ["int main() {", ...[...c.setup, c.line, c.after].map((l) => `    ${l}`), "}"];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The line" options={LABELS} value={label} onChange={setLabel} code />
      <CodeLines lines={lines} current={1 + c.setup.length} label="main, after the Buffer class, in C++" />
      <Readout>
        <Reading label="Runs">{c.runs}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {c.note}
      </p>
      <Printed text={c.prints.join("\n")} label="Printed" />
    </div>
  );
}
