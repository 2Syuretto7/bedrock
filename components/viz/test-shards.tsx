"use client";

import { useState } from "react";
import { FILES, SETUP, shards, type Split, SPLITS, TOTAL, wait } from "@/lib/viz/test-shards";
import { Choice, Readout, Reading, Slider } from "./controls";
import { TimeBars } from "./time-bars";

/**
 * A test suite cut into shards, by number or by time: each machine's setup
 * and tests against one clock, the wait, and what the machines cost. Built
 * for the lesson on fast CI.
 */
export function TestShards() {
  const [count, setCount] = useState(3);
  const [split, setSplit] = useState<Split>("by number");
  const machines = shards(count, split);
  const now = wait(machines);
  const one = SETUP + TOTAL;
  return (
    <div className="flex flex-col gap-4">
      <Slider label="Machines" value={count} min={1} max={8} onChange={setCount} />
      <Choice label="How the files are split" options={SPLITS} value={split} onChange={setSplit} />
      <TimeBars
        label="What each machine does"
        unit="min"
        end={one}
        rows={machines.map((files, i) => {
          const starts = files.map((_, k) => SETUP + files.slice(0, k).reduce((a, b) => a + b, 0));
          return {
            name: `shard ${i + 1}`,
            bars: [
              { from: 0, to: SETUP, kind: "wait" as const },
              ...files.map((minutes, k) => ({ from: starts[k], to: starts[k] + minutes, kind: "work" as const })),
            ],
          };
        })}
        legend={{ wait: "setup", work: "a test file" }}
        mark={{ at: now, says: "all done" }}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="The wait">{now} minutes</Reading>
        <Reading label="Machine minutes">{count * SETUP + TOTAL}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {count === 1
          ? `One machine: ${SETUP} minutes of setup and ${TOTAL} of tests.`
          : now === SETUP + Math.max(...FILES)
            ? `The slowest shard has the longest file, ${Math.max(...FILES)} minutes, and little can be won with more machines. To go on, cut that file in two.`
            : `Split evenly the tests would take ${Math.ceil((TOTAL / count) * 10) / 10} minutes on each. The slowest shard has ${now - SETUP}.`}
      </p>
    </div>
  );
}
