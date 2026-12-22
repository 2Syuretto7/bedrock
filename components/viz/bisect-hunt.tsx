"use client";

import { useState } from "react";
import { COMMITS, hunt } from "@/lib/viz/bisect-hunt";
import { Choice, Label, Readout, Reading, Slider, Steps } from "./controls";

const LIES = ["none", "first", "second", "third", "fourth"] as const;

/**
 * git bisect among sixteen commits, a test at a time: the commit checked
 * out, what the test said, and the commits it rules out; and what becomes
 * of the search when one test lies. Built for the lesson on finding commits.
 */
export function BisectHunt() {
  const [culprit, setCulprit] = useState(11);
  const [lie, setLie] = useState<(typeof LIES)[number]>("none");
  const [at, setAt] = useState(0);
  const looks = hunt(culprit, LIES.indexOf(lie));
  const now = at > 0 ? looks[at - 1] : null;
  const [from, to] = now ? [now.from, now.to] : [1, COMMITS];
  const done = at === looks.length;
  const said = (n: number) => looks.slice(0, at).find((look) => look.tested === n)?.said;
  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="The commit that brought in the bug"
        value={culprit}
        min={1}
        max={COMMITS}
        onChange={(n) => {
          setCulprit(n);
          setAt(0);
        }}
      />
      <Choice
        label="The test that tells a lie"
        options={LIES}
        value={lie}
        onChange={(next) => {
          setLie(next);
          setAt(0);
        }}
      />
      <Steps
        step={at}
        count={looks.length + 1}
        onStep={setAt}
        next="Test the next commit"
        where={at === 0 ? "No tests yet" : `Test ${at} of ${looks.length}`}
      />
      <div className="flex flex-col gap-2">
        <Label>Commits after the last good one, oldest first</Label>
        <ol className="grid grid-cols-4 gap-1 font-mono text-small sm:grid-cols-8">
          {Array.from({ length: COMMITS }, (_, i) => i + 1).map((n) => {
            const open = n >= from && n <= to;
            return (
              <li
                key={n}
                className={`flex flex-col items-center text-center border px-1 py-1.5 transition-colors duration-150 ease-standard ${
                  n === now?.tested
                    ? "border-active-ink bg-active-fill text-active-ink"
                    : open
                      ? "border-hairline text-ink"
                      : "border-hairline text-ink-faint"
                }`}
              >
                <span>{n}</span>
                <span className="text-mono-label">
                  {done && open ? "blamed" : (said(n) ?? (open ? "in question" : "ruled out"))}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Tests so far">{at}</Reading>
        <Reading label="Still in question">{to - from + 1}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now === null
          ? `Commit 0 is good and commit ${COMMITS} is bad, so the first bad one is among these ${COMMITS}.`
          : `Commit ${now.tested} was tested and said to be ${now.said}${now.lied ? ", which is a lie" : ""}. ${
              now.said === "bad"
                ? `The first bad one is ${now.tested} or older.`
                : `The first bad one is after ${now.tested}.`
            }`}{" "}
        {done
          ? to === culprit
            ? `One is left: commit ${to}, and it is the culprit. ${looks.length} tests did what might have taken ${COMMITS}.`
            : `One is left: commit ${to}. The culprit is ${culprit}, and nothing here tells you that the search went wrong.`
          : ""}
      </p>
    </div>
  );
}
