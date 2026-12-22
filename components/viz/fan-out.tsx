"use client";

import { useState } from "react";
import { fanned, SIZES, TESTS, totals } from "@/lib/viz/grouping";
import { Reading, Readout, Slider } from "./controls";
import { DataRows } from "./data-rows";

/**
 * One run joined to two lists at once, its checkpoints and its scores: every
 * checkpoint comes once for each score, and the sum of their sizes grows with
 * a number that has nothing to do with it. Built for the lesson on
 * aggregation.
 */
export function FanOut() {
  const [tests, setTests] = useState(2);
  const rows = fanned(tests);
  const { said, true: real } = totals(tests);
  return (
    <div className="flex flex-col gap-4">
      <Slider label="Scores this run has" value={tests} min={0} max={TESTS.length} onChange={setTests} />
      <DataRows
        name={`The run, joined to its ${SIZES.length} checkpoints and its scores: ${rows.length} rows`}
        columns={["checkpoint", "size_gb", "test"]}
        rows={rows.map((r, i) => ({
          key: `${r.checkpoint}-${r.test}`,
          cells: [r.checkpoint, r.size, r.test],
          state: i % tests === 0 ? "in" : undefined,
        }))}
        gaps={rows.map((_, i) => i).filter((i) => i > 0 && i % tests === 0)}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="SUM(size_gb)">{said === null ? "NULL" : said}</Reading>
        <Reading label="Really on disk">{real}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {tests === 0
          ? "With no score there is no pair, so the run and its checkpoints are gone from the result."
          : tests === 1
            ? "One score, so each checkpoint comes once and the sum is right. It works, until somebody runs a second test."
            : `Each checkpoint comes ${tests} times, once for each score. The first time is filled. The sum counts them all, and is ${tests} times too big.`}
      </p>
    </div>
  );
}
