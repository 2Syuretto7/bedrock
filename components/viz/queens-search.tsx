"use client";

import { useState } from "react";
import { queensPrinted, queensProgram, searchFrames, SIDE, type Size, SIZES } from "@/lib/viz/queens";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

const name = (r: number, c: number) => `row ${r + 1}, column ${c + 1}`;

/**
 * A backtracking search for queens that do not attack one another, one in
 * each row: it tries each column in turn, rejects a square a queen already
 * placed attacks, and takes a queen back when the row below it has no safe
 * square. Built for the lesson on backtracking.
 */
export function QueensSearch() {
  const [size, setSize] = useState<Size>("4 by 4");
  const [step, setStep] = useState(0);
  const frames = searchFrames(size);
  const frame = frames[Math.min(step, frames.length - 1)];
  const n = SIDE[size];
  const columns = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const backs = frames.slice(0, step + 1).filter((f) => f.action === "back").length;

  const describe = () => {
    const sq = frame.square;
    switch (frame.action) {
      case "start":
        return `The search places a queen in row 1, then row 2, and so on, trying the columns from left to right.`;
      case "place":
        return `No queen attacks ${name(sq![0], sq![1])}, so a queen goes there and the search moves to the next row.`;
      case "attacked":
        return `The queen at ${name(frame.attacker![0], frame.attacker![1])} attacks ${name(sq![0], sq![1])}, so that square is skipped without looking any further.`;
      case "back":
        return `Every square in the row below ${name(sq![0], sq![1])} is attacked, so that queen is taken back and the next column in its row is tried.`;
      case "found":
        return `Every row has a queen and none attacks another: the first solution, after ${frame.tried} squares tried.`;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Board"
        options={[...SIZES]}
        value={size}
        onChange={(v) => {
          setSize(v);
          setStep(0);
        }}
      />
      <Steps step={step} count={frames.length} onStep={setStep} />
      <div role="grid" aria-label={`A ${size} board`} className="flex w-full max-w-[320px] flex-col">
        {Array.from({ length: n }, (_, r) => (
          <div key={r} role="row" className="grid" style={columns}>
            {Array.from({ length: n }, (_, c) => {
              const queen = frame.queens[r] === c;
              const looked = frame.square !== null && frame.square[0] === r && frame.square[1] === c;
              const attacker = frame.attacker !== null && frame.attacker[0] === r && frame.attacker[1] === c;
              const crossed = looked && (frame.action === "attacked" || frame.action === "back");
              return (
                <span
                  key={c}
                  role="gridcell"
                  aria-label={`${name(r, c)}: ${queen ? "queen" : crossed ? "rejected" : "empty"}${attacker ? ", attacking" : ""}`}
                  className={`-mt-px -ml-px flex aspect-square items-center justify-center border font-mono text-small ${
                    queen && looked
                      ? "border-active-ink bg-active-fill text-active-ink"
                      : queen
                        ? attacker
                          ? "border-ink text-ink"
                          : "border-hairline text-ink"
                        : crossed
                          ? "border-ink text-ink-secondary"
                          : "border-hairline text-ink-faint"
                  }`}
                >
                  {queen ? "Q" : crossed ? "×" : ""}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {describe()}
      </p>
      <CodeLines lines={queensProgram(size)} label={`Queens on a ${size} board as a program`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Squares tried">{frame.tried}</Reading>
        <Reading label="Queens taken back">{backs}</Reading>
        <Reading label="Full boards without pruning">{(n ** n).toLocaleString("en-IN")}</Reading>
        <Reading label="Prints">{frame.action === "found" ? queensPrinted(size).trim() : "not yet"}</Reading>
      </Readout>
      <p className="text-small text-ink-secondary">
        Q marks a queen. The filled square is the queen just placed; a cross marks a square just rejected, because a
        queen attacks it or because nothing below it could be completed, and the queen with a dark outline is the one
        attacking it. Checking each square as it is placed means a bad start is abandoned at once, instead of after
        filling the whole board.
      </p>
    </div>
  );
}
