"use client";

import { useState } from "react";
import { type Condition, CONDITIONS, type JobId, JOBS, MAY_FAIL, runJobs } from "@/lib/viz/job-graph";
import { Choice, Label, Readout, Reading } from "./controls";
import { TimeBars } from "./time-bars";

const FAILS = ["none", ...MAY_FAIL] as const;
const WORDS = { success: "passed", failure: "failed", skipped: "skipped" } as const;

/**
 * Five jobs and what they need, with one that may fail: which still run,
 * when, and whether a rule that asks for the last job lets the change in.
 * Built for the lesson on continuous integration.
 */
export function JobGraph() {
  const [fails, setFails] = useState<(typeof FAILS)[number]>("none");
  const [condition, setCondition] = useState<Condition>("no if");
  const ended = runJobs(fails === "none" ? null : (fails as JobId), condition);
  const last = ended.ready;
  const lands = last.result !== "failure";
  const end = Math.max(...JOBS.map((j) => ended[j.id].to));
  return (
    <div className="flex flex-col gap-4">
      <Choice label="The job that fails" options={FAILS} value={fails} onChange={setFails} />
      <Choice
        label="The condition of the last job, ready"
        options={CONDITIONS}
        value={condition}
        onChange={setCondition}
      />
      <div className="flex flex-col gap-2">
        <Label>Jobs, what they need, and how they end</Label>
        <ul className="border border-hairline font-mono text-small">
          {JOBS.map((job) => {
            const { result } = ended[job.id];
            return (
              <li
                key={job.id}
                className={`flex flex-wrap justify-between gap-x-4 px-3 py-1.5 ${
                  result === "failure"
                    ? "bg-active-fill text-active-ink"
                    : result === "skipped"
                      ? "text-ink-faint"
                      : "text-ink"
                }`}
              >
                <span>
                  {job.id}
                  <span className={result === "failure" ? "" : "text-ink-faint"}>
                    {job.needs.length > 0 ? `  needs ${job.needs.join(", ")}` : ""}
                  </span>
                </span>
                <span>{WORDS[result]}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <TimeBars
        label="When each job runs"
        unit="min"
        end={16}
        rows={JOBS.map((job) => {
          const { result, from, to } = ended[job.id];
          return {
            name: job.id,
            bars: result === "skipped" ? [] : [{ from, to, kind: result === "failure" ? "fault" : "work" }],
          };
        })}
        legend={{ work: "passed", fault: "failed" }}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Over after">{end} minutes</Reading>
        <Reading label="The rule asks for ready, which">{WORDS[last.result]}</Reading>
        <Reading label="The change">{lands ? "may land" : "may not land"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {fails === "none"
          ? "The longest path is lint, build, browser, ready: 3 + 4 + 8 + 1 = 16 minutes. The tests run beside it and hold nothing up."
          : last.result === "skipped"
            ? `${fails} failed, so ready was skipped, and a skipped job counts as passed. The rule is content, and the change may land, broken.`
            : `${fails} failed. ready runs all the same, looks at the results of the others, and fails. That is what the rule sees.`}
      </p>
    </div>
  );
}
