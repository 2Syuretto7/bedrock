"use client";

import { useState } from "react";
import { type Event, EVENTS, type Layout, LAYOUTS, OUTCOMES } from "@/lib/viz/anomalies";
import { Choice, CodeLines } from "./controls";
import { DataRows } from "./data-rows";

/**
 * One wide table against two that point at each other: the same four things
 * happen to both, and one of them ends up saying what is not so. Built for
 * the lesson on schema design.
 */
export function Anomalies() {
  const [layout, setLayout] = useState<Layout>("one table");
  const [event, setEvent] = useState<Event>("nothing yet");
  const { sql, tables, refused, says, bad } = OUTCOMES[layout][event];
  return (
    <div className="flex flex-col gap-4">
      <Choice label="Keep the facts in" options={LAYOUTS} value={layout} onChange={setLayout} />
      <Choice label="Then" options={EVENTS} value={event} onChange={setEvent} />
      <CodeLines lines={sql === null ? ["-- Nothing has happened yet."] : [sql]} label="The statement" />
      {tables.map(({ name, columns, rows }) => (
        <DataRows
          key={name}
          name={name}
          columns={columns}
          noteLabel="this change"
          rows={rows.map(({ cells, note }) => ({
            key: String(cells[0]),
            cells,
            note,
            state: note ? "in" : undefined,
          }))}
        />
      ))}
      <p aria-live="polite" className="text-small text-ink-secondary">
        {bad ? (
          <strong className="font-medium text-ink">{refused ? "No room for it. " : "Something is lost. "}</strong>
        ) : null}
        {says}
      </p>
    </div>
  );
}
