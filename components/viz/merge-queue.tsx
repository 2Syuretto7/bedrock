"use client";

import { useState } from "react";
import { type Change, CHANGES, MINUTES, rounds } from "@/lib/viz/merge-queue";
import { Label, Readout, Reading, Steps, Toggle } from "./controls";

/**
 * Five changes in a merge queue, a round of tests at a time: what each is
 * tested with, which land and which is taken out, and the time beside that
 * of updating one branch after another. Built for the lesson on working
 * together in Git.
 */
export function MergeQueue() {
  const [broken, setBroken] = useState<ReadonlySet<Change>>(new Set<Change>(["B"]));
  const [clash, setClash] = useState(false);
  const [at, setAt] = useState(0);
  const all = rounds(broken, clash);
  const now = all[at];
  const removed = all
    .slice(0, at + 1)
    .flatMap((r) => r.groups.filter((g) => g.ends === "removed").map((g) => g.change));
  const flip = (change: Change) => {
    const next = new Set(broken);
    if (!next.delete(change)) next.add(change);
    setBroken(next);
    setAt(0);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <Label id="queue-breaks">Which changes break something</Label>
        <div role="group" aria-labelledby="queue-breaks" className="flex flex-wrap gap-1">
          {CHANGES.map((change) => (
            <Toggle key={change} on={broken.has(change)} onClick={() => flip(change)}>
              {change}
            </Toggle>
          ))}
          <Toggle
            on={clash}
            onClick={() => {
              setClash(!clash);
              setAt(0);
            }}
          >
            C, only with A
          </Toggle>
        </div>
      </div>
      <Steps step={at} count={all.length} onStep={setAt} next="Next round" where={`Round ${at + 1} of ${all.length}`} />
      <div className="flex flex-col gap-2">
        <Label>Tested at the same time</Label>
        <ol className="border border-hairline font-mono text-small">
          {now.groups.map((g) => (
            <li
              key={g.change}
              className={`flex flex-wrap justify-between gap-x-4 px-3 py-1.5 ${
                g.ends === "removed"
                  ? "bg-active-fill text-active-ink"
                  : g.ends === "lands"
                    ? "text-ink"
                    : "text-ink-faint"
              }`}
            >
              <span>{["main", ...g.ahead, g.change].join(" + ")}</span>
              <span>
                {g.ends === "lands"
                  ? `passes, ${g.change} lands`
                  : g.ends === "removed"
                    ? `fails, ${g.change} is taken out`
                    : `thrown away, ${g.change} is tested again`}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="On main now">{["what was there", ...now.landed].join(", ")}</Reading>
        <Reading label="Sent back">{removed.join(", ") || "none"}</Reading>
        <Reading label="Minutes so far">{(at + 1) * MINUTES}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at < all.length - 1
          ? `The change that failed is at fault for certain only because all those ahead of it pass. The ones behind it were tested with it in, so their results say nothing.`
          : `The queue is empty after ${all.length * MINUTES} minutes. One at a time, each updated and tested when the one before was done, the five would take ${CHANGES.length * MINUTES}.`}
      </p>
    </div>
  );
}
