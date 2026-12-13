"use client";

import { useState } from "react";
import { CHANGE, COMMENTS, MISSED, PASSES, WHY, type Pass } from "@/lib/viz/review";
import { Choice, CodeLines, Printed } from "./controls";

/**
 * Reviewing a change in three passes: correctness, then design, then
 * style. Each pass marks the lines it comments on and lists its comments
 * with how much each matters; the correctness pass also runs the change on
 * cases its own test missed. Built for the lesson on code review.
 */
export function ReviewPasses() {
  const [pass, setPass] = useState<Pass>(PASSES[0]);
  const comments = COMMENTS[pass];
  const marked = new Set(comments.map((c) => c.line - 1));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Review pass" options={PASSES} value={pass} onChange={setPass} />
      <CodeLines
        lines={CHANGE.map((line) => (line === "" ? "" : `+ ${line}`))}
        current={comments[0].line - 1}
        faint={(i) => !marked.has(i)}
        label="The change: metrics.py and its test"
      />
      <Printed
        text={comments.map((c) => `line ${c.line}, ${c.weight}: ${c.text}`).join("\n")}
        label={`Comments in the ${pass} pass`}
      />
      {pass === "correctness" && (
        <Printed
          text={MISSED.map((m) => `${m.call}\n  ${m.prints}    (should be ${m.should})`).join("\n")}
          label="Run on cases the test missed"
        />
      )}
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WHY[pass]}
      </p>
    </div>
  );
}
