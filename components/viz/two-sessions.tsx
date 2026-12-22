"use client";

import { useState } from "react";
import {
  gaveOf,
  type Level,
  LEVELS,
  linesOf,
  saysOf,
  setupOf,
  STORIES,
  type Story,
  waitOf,
} from "@/lib/viz/two-sessions";
import { Choice, CodeLines, Label, Steps } from "./controls";

const WAITS = "waits for A's lock";

/**
 * Two sessions on one table, a statement at a time, at each of Postgres's
 * isolation levels: what each sees, which waits and which is refused. Built
 * for the lesson on transactions.
 */
export function TwoSessions() {
  const [story, setStory] = useState<Story>("reads it twice");
  const [level, setLevel] = useState<Level>("read committed");
  const [at, setAt] = useState(0);
  const lines = linesOf(story, level);
  const gave = gaveOf(story, level);
  const wait = waitOf(story);
  const last = at === lines.length - 1;
  const answer = (i: number) => {
    if (i > at) return "";
    if (wait && i === wait.waits && at < wait.until) return WAITS;
    return gave[i] === "ok" ? "done" : gave[i].startsWith("could not") ? `refused: ${gave[i]}` : gave[i];
  };
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="A, and B beside it"
        options={STORIES}
        value={story}
        onChange={(next) => {
          setStory(next);
          setAt(0);
        }}
      />
      <Choice
        label="Isolation level of both"
        options={LEVELS}
        value={level}
        onChange={(next) => {
          setLevel(next);
          setAt(0);
        }}
      />
      <CodeLines lines={setupOf(story).split("\n")} label="Before they begin" />
      <Steps
        step={at}
        count={lines.length}
        onStep={setAt}
        next="Next statement"
        where={`${at + 1} of ${lines.length}`}
      />
      <div className="flex flex-col gap-2">
        <Label>In the order they are sent</Label>
        <ol className="border border-hairline font-mono text-small">
          {lines.map((line, i) => {
            const said = answer(i);
            return (
              <li
                key={i}
                data-state={i === at ? "in" : undefined}
                className={`flex flex-col gap-1 px-3 py-1.5 transition-colors duration-150 ease-standard ${
                  line.startsWith("B") ? "pl-8 sm:pl-16" : ""
                } ${i === at ? "bg-active-fill text-active-ink" : i < at ? "text-ink" : "text-ink-faint"}`}
              >
                <span className="break-words">{line}</span>
                {said ? (
                  <span className={i === at ? "" : "text-ink-secondary"}>
                    <span aria-hidden="true">→ </span>
                    {said}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {last
          ? saysOf(story, level)
          : `${lines[at].slice(3)} ${lines[at].startsWith("A") ? "in A" : "in B"}: ${answer(at)}.`}
      </p>
    </div>
  );
}
