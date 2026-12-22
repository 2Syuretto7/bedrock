"use client";

import { useState } from "react";
import { groupLines, type Grouping, groupSteps, HAVINGS, KEYS, WHERES } from "@/lib/viz/grouping";
import { Choice, CodeLines, Steps } from "./controls";
import { DataRows } from "./data-rows";

/**
 * GROUP BY a clause at a time: rows dropped by WHERE, the rest put into
 * groups, and whole groups dropped by HAVING. Built for the lesson on
 * aggregation.
 */
export function GroupSteps() {
  const [query, setQuery] = useState<Grouping>({ by: "owner", where: "none", having: "none" });
  const [step, setStep] = useState(1);
  const steps = groupSteps(query);
  const at = Math.min(step, steps.length - 1);
  const now = steps[at];
  const change = (part: Partial<Grouping>) => setQuery((q) => ({ ...q, ...part }));
  return (
    <div className="flex flex-col gap-4">
      <Choice label="GROUP BY" options={KEYS} value={query.by} onChange={(by) => change({ by })} />
      <Choice label="WHERE" options={WHERES} value={query.where} onChange={(where) => change({ where })} />
      <Choice label="HAVING" options={HAVINGS} value={query.having} onChange={(having) => change({ having })} />
      <CodeLines lines={groupLines(query)} current={now.line} label="The query" />
      <Steps step={at} count={steps.length} onStep={setStep} />
      <DataRows
        name={now.name}
        columns={now.columns}
        noteLabel={now.noteLabel}
        gaps={now.starts}
        empty="No groups"
        rows={now.rows.map(({ key, cells, note, out }) => ({ key, cells, note, state: out ? "out" : undefined }))}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now.says}
      </p>
    </div>
  );
}
