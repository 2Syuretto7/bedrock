"use client";

import { useState } from "react";
import { PLAN_NAMES, type PlanName, PLANS } from "@/lib/viz/plan-reader";
import { Choice, CodeLines, Steps } from "./controls";
import { DataRows } from "./data-rows";

const COUNT = new Intl.NumberFormat("en-US");

/**
 * Real Postgres plans read a node at a time from the inside out, each with
 * the rows it guessed beside the rows it got. Built for the lesson on query
 * plans.
 */
export function PlanReader() {
  const [name, setName] = useState<PlanName>("no index");
  const [at, setAt] = useState(0);
  const { before, sql, nodes, ms, says } = PLANS[name];
  const node = nodes[at];
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="The plan with"
        options={PLAN_NAMES}
        value={name}
        onChange={(next) => {
          setName(next);
          setAt(0);
        }}
      />
      <CodeLines
        lines={[...before.map((line) => `${line};`), "EXPLAIN ANALYZE", ...sql.split("\n")]}
        label="What was run"
      />
      <Steps
        step={at}
        count={nodes.length}
        onStep={setAt}
        next="Next node"
        where={`Node ${at + 1} of ${nodes.length}`}
      />
      <DataRows
        name="The nodes, in the order their work is done"
        columns={["node", "guessed", "rows", "loops", "ms each"]}
        noteLabel="guess"
        rows={nodes.map((n, i) => ({
          key: n.name,
          cells: [n.name, COUNT.format(n.guessed), COUNT.format(n.rows), COUNT.format(n.loops), n.ms],
          state: i === at ? "in" : undefined,
          note: n.rows > n.guessed * 10 ? "far off" : "good",
        }))}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        <strong className="font-medium text-ink">{node.name}.</strong> {node.says}
        {at === nodes.length - 1 ? ` ${says}` : ""}
      </p>
      <p className="font-mono text-small text-ink">Execution time {ms} ms</p>
    </div>
  );
}
