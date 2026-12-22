"use client";

import { useState } from "react";
import { cells, MODELS, recursiveSql, rounds, WAYS, type Way } from "@/lib/viz/recursive-rounds";
import { Choice, CodeLines, Steps } from "./controls";
import { DataRows } from "./data-rows";

const NAMES = MODELS.map((m) => m.name);

/**
 * WITH RECURSIVE a round at a time: the rows of the round before go in, and
 * what they lead to comes out, until a round makes nothing. Built for the
 * lesson on subqueries and common table expressions.
 */
export function RecursiveRounds() {
  const [start, setStart] = useState("base");
  const [way, setWay] = useState<Way>("made from it");
  const [round, setRound] = useState(0);
  const all = rounds(start, way);
  const now = all[round];
  const names = (models: { name: string }[]) => models.map((m) => m.name).join(" and ");
  const says =
    round === 0
      ? `The first part runs once, and gives ${start}, at depth 0.`
      : now.length === 0
        ? `The second part reads ${names(all[round - 1])}, and finds nothing. A round that makes no rows is the last.`
        : `The second part reads only the rows of the round before, ${names(all[round - 1])}, and finds ${names(now)}.`;
  const reset = () => setRound(0);
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Start from"
        options={NAMES}
        value={start}
        onChange={(name) => {
          setStart(name);
          reset();
        }}
      />
      <Choice
        label="And find what"
        options={WAYS}
        value={way}
        onChange={(next) => {
          setWay(next);
          reset();
        }}
      />
      <CodeLines
        lines={recursiveSql(start, way).split("\n")}
        current={round === 0 ? 1 : 4}
        label="The recursive query"
      />
      <Steps
        step={round}
        count={all.length}
        onStep={setRound}
        next="Next round"
        where={round === 0 ? "First part" : `Round ${round}`}
      />
      <DataRows
        name="family, so far"
        columns={["id", "parent_id", "name", "depth"]}
        noteLabel="made in"
        rows={all.slice(0, round + 1).flatMap((models, depth) =>
          models.map((m) => ({
            key: String(m.id),
            cells: cells(m, depth),
            note: depth === 0 ? "first part" : `round ${depth}`,
            state: depth === round ? ("in" as const) : undefined,
          })),
        )}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {says}
      </p>
    </div>
  );
}
