"use client";

import { useState } from "react";
import { CODEC_LINES, longestRun, outcome, SHRINK_STARTS, shrinkRounds, type ShrinkStart } from "@/lib/viz/shrink";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

/**
 * Shrinking a failing input: a run-length codec whose round trip fails on
 * any run of ten or more of a letter, a failing text to start from, and
 * the shrinker's rounds, each keeping the first smaller or simpler text that
 * still fails, until none does. Built for the lesson on property-based
 * testing.
 */
export function ShrinkSteps() {
  const [start, setStart] = useState<ShrinkStart>(SHRINK_STARTS[0]);
  const [step, setStep] = useState(0);
  const rounds = shrinkRounds(start);
  const round = rounds[Math.min(step, rounds.length - 1)];
  const now = round.from;

  return (
    <div className="flex flex-col gap-4">
      <CodeLines lines={CODEC_LINES} label="codec.py" />
      <Choice
        label="Failing text found"
        options={SHRINK_STARTS}
        value={start}
        onChange={(s) => {
          setStart(s);
          setStep(0);
        }}
      />
      <Steps step={step} count={rounds.length} onStep={setStep} where={`Round ${step + 1} of ${rounds.length}`} />
      <Readout className="flex flex-col gap-1">
        <Reading label="Text">{JSON.stringify(now)}</Reading>
        <Reading label="Length">{String(now.length)}</Reading>
        <Reading label="Longest run">{String(longestRun(now))}</Reading>
        <Reading label="holds(text)">{outcome(now) === "holds" ? "True" : "raises ValueError"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {round.kept
          ? `${round.thrown === 0 ? "The first change tried" : `${round.thrown} ${round.thrown === 1 ? "change made" : "changes made"} the property hold and ${round.thrown === 1 ? "was" : "were"} thrown away; the next`}, ${round.kept.how}, still fails, so it is kept: ${JSON.stringify(round.kept.tried)}.`
          : `Every one of the ${round.thrown} changes tried now makes the property hold, so the shrinker stops. ${JSON.stringify(now)} is the example reported: ten of one letter, the shortest run that writes a two-digit count.`}
      </p>
    </div>
  );
}
