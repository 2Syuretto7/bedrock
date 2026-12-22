"use client";

import { useState } from "react";
import { type Fn, frame, FUNCTIONS, JOBS, value, type Window, WINDOWS, windowSql } from "@/lib/viz/window-frames";
import { Choice, CodeLines, Steps } from "./controls";
import { DataRows } from "./data-rows";

/**
 * The frame a window function reads, row by row: change the window, step
 * through the rows, and see which rows are read and what comes of them.
 * Built for the lesson on window functions.
 */
export function WindowFrames() {
  const [window, setWindow] = useState<Window>("to this job");
  const [fn, setFn] = useState<Fn>("SUM");
  const [at, setAt] = useState(1);
  const job = JOBS[at];
  const read = frame(window, job);
  const hours = read.map((j) => j.hours);
  const made = value(fn, window, job);
  const how =
    fn === "SUM"
      ? `${hours.join(" + ")}${hours.length > 1 ? ` = ${made}` : ""}`
      : fn === "MAX"
        ? `the greatest of ${hours.join(", ")} is ${made}`
        : `${made} of them`;
  return (
    <div className="flex flex-col gap-4">
      <Choice label="Read which rows" options={WINDOWS} value={window} onChange={setWindow} />
      <Choice label="Function" options={FUNCTIONS} value={fn} onChange={setFn} code />
      <CodeLines lines={windowSql(fn, window).split("\n")} label="The query" />
      <Steps step={at} count={JOBS.length} onStep={setAt} next="Next row" where={`Job ${job.id}`} />
      <DataRows
        name="jobs, with the value"
        columns={["id", "model", "day", "hours", "value"]}
        noteLabel="for this job"
        rows={JOBS.map((j, i) => ({
          key: String(j.id),
          cells: [j.id, j.model, j.day, j.hours, value(fn, window, j)],
          state: read.includes(j) ? "in" : undefined,
          note: i === at ? "this row" : read.includes(j) ? "read" : "",
        }))}
        gaps={[4]}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        For job {job.id}, {fn} reads {read.length === 1 ? "one row" : `${read.length} rows`}: {how}.
        {window === "to this day" && read.some((j) => j !== job && j.day === job.day)
          ? " The two jobs of day 2 tie, so each is read for the other, and both get the same value."
          : ""}
      </p>
    </div>
  );
}
