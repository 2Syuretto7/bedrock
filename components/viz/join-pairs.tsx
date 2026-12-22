"use client";

import { useState } from "react";
import { type Join, joined, JOINS, joinSql, PEOPLE, RUNS } from "@/lib/viz/join-pairs";
import { Choice, CodeLines, Steps } from "./controls";
import { DataRows } from "./data-rows";

/**
 * Two tables and the rows each kind of join makes of them, a row at a time,
 * with the pair that made it. Built for the lesson on joins.
 */
export function JoinPairs() {
  const [join, setJoin] = useState<Join>("JOIN");
  const [step, setStep] = useState(0);
  const pairs = joined(join);
  const now = pairs[step];
  const used = (side: "person" | "run", at: number) => pairs.some((pair) => pair[side] === at);
  const says =
    now.person === null
      ? `Run ${RUNS[now.run!].id} has no owner. ${join} keeps it all the same, with NULL for the name.`
      : now.run === null
        ? `${PEOPLE[now.person].name} has no run. ${join} keeps the name all the same, with NULL for the model.`
        : join === "CROSS JOIN"
          ? `${PEOPLE[now.person].name} with run ${RUNS[now.run].id}. There is no condition, so everyone is paired with every run.`
          : `${PEOPLE[now.person].name} has id ${PEOPLE[now.person].id}, and run ${RUNS[now.run].id} has owner_id ${RUNS[now.run].owner_id}: a pair.`;
  const left = PEOPLE.filter((_, i) => !used("person", i)).map((p) => p.name);
  const right = RUNS.filter((_, k) => !used("run", k)).map((r) => `run ${r.id}`);
  const missing = [...left, ...right];
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Join"
        options={JOINS}
        value={join}
        onChange={(next) => {
          setJoin(next);
          setStep(0);
        }}
      />
      <CodeLines lines={joinSql(join).split("\n")} label="The query" />
      <div className="grid gap-4 sm:grid-cols-2">
        <DataRows
          name="people"
          columns={["id", "name"]}
          rows={PEOPLE.map((p, i) => ({
            key: String(p.id),
            cells: [p.id, p.name],
            state: now.person === i ? "in" : used("person", i) ? undefined : "out",
          }))}
        />
        <DataRows
          name="runs"
          columns={["id", "owner_id", "model"]}
          rows={RUNS.map((r, k) => ({
            key: String(r.id),
            cells: [r.id, r.owner_id, r.model],
            state: now.run === k ? "in" : used("run", k) ? undefined : "out",
          }))}
        />
      </div>
      <DataRows
        name={`The result: ${pairs.length} rows`}
        columns={["name", "model"]}
        rows={pairs.map((pair, i) => ({
          key: `${pair.person}-${pair.run}`,
          cells: pair.cells,
          state: i === step ? "in" : undefined,
        }))}
      />
      <Steps step={step} count={pairs.length} onStep={setStep} where={`Row ${step + 1} of ${pairs.length}`} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {says}{" "}
        {missing.length
          ? `Not in the result at all: ${missing.join(" and ")}.`
          : "Every row of both tables is in the result."}
      </p>
    </div>
  );
}
