"use client";

import { useState } from "react";
import { type Method, joinSteps, METHODS, PEOPLE, realWork, RUNS, sortedRuns } from "@/lib/viz/join-steps";
import { Choice, Reading, Readout, Slider, Steps } from "./controls";
import { DataRows } from "./data-rows";

const COUNT = new Intl.NumberFormat("en-US");

/**
 * One join done as a nested loop, a nested loop with an index, a hash join
 * and a merge join, counting the work. Under it, the same counts for tables
 * of a real size. Built for the lesson on query plans.
 */
export function JoinSteps() {
  const [method, setMethod] = useState<Method>("nested loop");
  const [at, setAt] = useState(0);
  const [people, setPeople] = useState(3);
  const [runs, setRuns] = useState(6);
  const steps = joinSteps(method);
  const step = steps[at];
  const work = steps.slice(0, at + 1).reduce((sum, s) => sum + s.work, 0);
  const ownerOf = (id: number) => step.found.find(([, run]) => run === id)?.[0];
  const real = realWork(10 ** people, 10 ** runs);
  const least = Math.min(...Object.values(real));
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Join them by"
        options={METHODS}
        value={method}
        onChange={(next) => {
          setMethod(next);
          setAt(0);
        }}
      />
      <Steps step={at} count={steps.length} onStep={setAt} where={`Work so far ${work}`} />
      <DataRows
        name="people"
        columns={["id", "name"]}
        rows={PEOPLE.map((p) => ({
          key: String(p.id),
          cells: [p.id, p.name],
          state: step.people.includes(p.id) ? "in" : undefined,
        }))}
      />
      <DataRows
        name={method === "merge join" ? "runs, sorted by owner_id first" : "runs"}
        columns={["id", "owner_id"]}
        noteLabel="joined to"
        rows={(method === "merge join" ? sortedRuns : RUNS).map((r) => ({
          key: String(r.id),
          cells: [r.id, r.owner],
          state: step.runs.includes(r.id) ? "in" : undefined,
          note: PEOPLE.find((p) => p.id === ownerOf(r.id))?.name ?? "",
        }))}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {step.says}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          label="People, at a real size"
          value={people}
          min={0}
          max={6}
          onChange={setPeople}
          display={COUNT.format(10 ** people)}
        />
        <Slider label="Runs" value={runs} min={3} max={8} onChange={setRuns} display={COUNT.format(10 ** runs)} />
      </div>
      <Readout className="flex flex-col gap-1">
        {METHODS.map((m) => (
          <Reading key={m} label={m}>
            {COUNT.format(real[m])}
            {real[m] === least ? ", least" : ""}
          </Reading>
        ))}
      </Readout>
      <p className="text-small text-ink-secondary">
        A step in each is one comparison, one page of an index, or one row put into a hash table or looked up in it. The
        merge needs both tables sorted already, or that is work too.
      </p>
    </div>
  );
}
