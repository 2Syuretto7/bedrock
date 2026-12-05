"use client";

import { useState } from "react";
import { BOUND_ITEMS, BOUND_LOOPS, type BoundLoop, boundLines, boundRun } from "@/lib/viz/debugging";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const LOOPS = Object.keys(BOUND_LOOPS) as BoundLoop[];

/**
 * One loop over a list by index, with its range chosen from four: the
 * right one, and three a step off at one end. The cells show every index
 * the loop visits, the items it misses, and the index past the end that
 * stops it with an IndexError. Built for the lesson on off-by-one errors.
 */
export function LoopBounds() {
  const [loop, setLoop] = useState<BoundLoop>("range(len(xs))");
  const { visited, printed, error } = boundRun(loop);
  const n = BOUND_ITEMS.length;
  const missed = BOUND_ITEMS.map((_, i) => i).filter((i) => !visited.includes(i));
  const cells = Array.from({ length: n + 1 }, (_, i) => i);

  const say = () => {
    const parts = [
      `The loop visits ${visited.length === 0 ? "no index" : `${visited.length === 1 ? "index" : "indexes"} ${visited.join(", ")}`}.`,
    ];
    if (missed.length > 0) parts.push(`It never reaches ${missed.map((i) => `"${BOUND_ITEMS[i]}"`).join(" or ")}.`);
    if (error)
      parts.push(`Index ${n} is past the end of a list of ${n}, so the program stops there with an IndexError.`);
    if (missed.length === 0 && !error) parts.push(`That is every item once, and nothing past the end.`);
    return parts.join(" ");
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="The range the loop walks" options={LOOPS} value={loop} onChange={setLoop} />
      <CodeLines lines={boundLines(loop)} current={1} label="The program, with the chosen range" />
      <ol aria-label="The indexes of xs, and one past the end" className="flex flex-wrap gap-1">
        {cells.map((i) => {
          const on = visited.includes(i);
          const past = i >= n;
          const state = past ? (on ? "past the end, visited" : "past the end") : on ? "visited" : "missed";
          return (
            <li
              key={i}
              className={`flex min-w-14 flex-col items-center border px-2 py-1 font-mono text-small ${
                on ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-secondary"
              } ${past ? "border-dashed" : ""}`}
            >
              <span className="text-ink-faint">{i}</span>
              <span>{past ? "none" : `"${BOUND_ITEMS[i]}"`}</span>
              <span className="text-mono-label uppercase">{state}</span>
            </li>
          );
        })}
      </ol>
      <p className="text-small text-ink-secondary">
        Above each item is its index. Filled cells are the indexes the loop visits; the dashed cell is index {n}, one
        past the last item, where the list has nothing.
      </p>
      <Printed text={printed} />
      <Readout>
        <Reading code label="Stops with">
          {error ?? "no error"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {say()}
      </p>
    </div>
  );
}
