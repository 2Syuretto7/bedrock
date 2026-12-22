"use client";

import { useState } from "react";
import { CONDITION_NAMES, type Condition, queryLines, querySteps } from "@/lib/viz/query-steps";
import { Choice, CodeLines, Steps } from "./controls";
import { DataRows } from "./data-rows";

/**
 * A query done a clause at a time, in the order SQL defines and not the one
 * it is written in, with what WHERE says of each row: true, false or
 * unknown. Built for the lesson on tables and queries.
 */
export function QuerySteps() {
  const [condition, setCondition] = useState<Condition>("NOT loss < 2");
  const [step, setStep] = useState(0);
  const steps = querySteps(condition);
  const now = steps[step];
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="WHERE"
        code
        options={CONDITION_NAMES}
        value={condition}
        onChange={(next) => {
          setCondition(next);
          setStep(1);
        }}
      />
      <CodeLines lines={queryLines(condition)} current={now.line} label="The query" />
      <Steps step={step} count={steps.length} onStep={setStep} />
      <DataRows
        name={step < 2 ? "runs" : "So far"}
        columns={now.columns}
        noteLabel={step === 1 ? "WHERE says" : undefined}
        rows={now.rows.map(({ key, cells, verdict }) => ({
          key,
          cells,
          note: verdict,
          state: verdict === undefined ? undefined : verdict === "true" ? "in" : "out",
        }))}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now.says}
      </p>
    </div>
  );
}
