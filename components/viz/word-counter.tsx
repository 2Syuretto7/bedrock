"use client";

import { useState } from "react";
import { strRepr } from "@/lib/viz/python";
import { countSteps, countsText, SENTENCES, type SentenceName } from "@/lib/viz/collections";
import { Choice, CodeLines, Printed, Readout, Reading, Steps } from "./controls";

const NAMES = Object.keys(SENTENCES) as SentenceName[];

const LINES = [
  "counts = {}",
  "for word in sentence.split():",
  "    if word in counts:",
  "        counts[word] = counts[word] + 1",
  "    else:",
  "        counts[word] = 1",
  "print(counts)",
];

/**
 * A dictionary counting the words of a sentence, one word at a time: the
 * word being counted, whether it is already a key, the line that runs, and
 * the dictionary after it, as Python prints it. At the end the program
 * prints the counts. Built for the lesson on dictionaries.
 */
export function WordCounter() {
  const [name, setName] = useState<SentenceName>("tea");
  const [step, setStep] = useState(0);
  const sentence = SENTENCES[name];
  const steps = countSteps(sentence);
  const words = sentence.split(" ");
  // Step 0 is before the loop; then one step for each word; then the print.
  const count = words.length + 2;
  const at = Math.min(step, count - 1);
  const done = at === count - 1;
  const here = at >= 1 && !done ? steps[at - 1] : null;
  const counts = at === 0 ? [] : done ? steps[steps.length - 1].counts : steps[at - 1].counts;
  const current = at === 0 ? 0 : done ? 6 : here?.added ? 5 : 3;

  const pick = (n: SentenceName) => {
    setName(n);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Sentence" options={NAMES} value={name} onChange={pick} />
      <p className="font-mono text-small break-words text-ink">{`sentence = ${strRepr(sentence)}`}</p>
      <ol aria-label="The words of the sentence" className="flex flex-wrap gap-1 font-mono text-small">
        {words.map((w, i) => {
          const now = here !== null && i === at - 1;
          const past = !done && i < at - 1;
          return (
            <li
              key={i}
              className={`border px-2 py-0.5 ${
                now
                  ? "border-active-ink bg-active-fill text-active-ink"
                  : past || done
                    ? "border-hairline text-ink-faint"
                    : "border-hairline text-ink"
              }`}
            >
              {w}
            </li>
          );
        })}
      </ol>
      <CodeLines lines={LINES} current={current} label="The program that counts the words" />
      <Steps step={at} count={count} onStep={setStep} next="Count the next word" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Word">{here ? strRepr(here.word) : "–"}</Reading>
        <Reading label="counts" code>
          {countsText(counts)}
        </Reading>
      </Readout>
      <Printed text={done ? countsText(counts) : ""} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at === 0
          ? "The dictionary starts empty. Run the loop a word at a time: the word being counted is filled, and words already counted are faint."
          : done
            ? `Every word has been counted. The dictionary has ${counts.length} keys, one for each different word, in the order each was first met.`
            : here?.added
              ? `${strRepr(here.word)} is not a key yet, so the else branch adds it with the value 1.`
              : `${strRepr(here?.word ?? "")} is already a key, so its count goes up by 1, to ${counts.find(([k]) => k === here?.word)?.[1]}.`}
      </p>
    </div>
  );
}
