"use client";

import { useState } from "react";
import { SKIP_RULES, SKIP_TEXTS, skipLines, skipRun, type CharFate, type SkipRule } from "@/lib/viz/control";
import { Choice, CodeLines, Label, Printed } from "./controls";

const RULES = Object.keys(SKIP_RULES) as SkipRule[];

const MARK: Record<CharFate, string> = {
  kept: "kept",
  skipped: "skipped",
  stopped: "break",
  "never reached": "not reached",
};

/** How a character is shown: a space as a visible mark, so it can be read. */
const shown = (ch: string) => (ch === " " ? "␣" : ch);

/**
 * A for loop over some text, with break or continue in it: each character
 * is kept, skipped by continue, the one that hit break, or never reached
 * at all, said in words under it. Built for the lesson on break and
 * continue.
 */
export function BreakContinue() {
  const [rule, setRule] = useState<SkipRule>("break at a digit");
  const [text, setText] = useState<(typeof SKIP_TEXTS)[number]>("code 42 now");
  const { fates, kept } = skipRun(rule, text);
  const chars = text.split("");
  const counts = (fate: CharFate) => fates.filter((f) => f === fate).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Rule" options={RULES} value={rule} onChange={setRule} />
        <Choice code label="text" options={SKIP_TEXTS} value={text} onChange={setText} />
      </div>
      <CodeLines label="The program" lines={skipLines(rule, text)} />
      <div className="flex flex-col gap-2">
        <Label>Each character, in order</Label>
        <ol aria-label="What happens to each character" className="flex flex-wrap border-t border-l border-hairline">
          {chars.map((ch, i) => {
            const fate = fates[i];
            return (
              <li
                key={i}
                className={`flex min-w-14 flex-col items-center gap-1 border-r border-b border-hairline px-2 py-2 transition-colors duration-150 ease-standard ${
                  fate === "kept"
                    ? "bg-active-fill text-active-ink"
                    : fate === "stopped"
                      ? "text-ink"
                      : "text-ink-faint"
                }`}
              >
                <span
                  className={`font-mono text-h5 ${fate === "skipped" || fate === "never reached" ? "line-through" : ""}`}
                >
                  <span aria-hidden="true">{shown(ch)}</span>
                  <span className="sr-only">{ch === " " ? "space" : ch}</span>
                </span>
                <span className="font-mono text-mono-label uppercase">{MARK[fate]}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {SKIP_RULES[rule].word === "break"
          ? counts("stopped")
            ? `break ended the loop at character ${fates.indexOf("stopped") + 1}. The ${counts("never reached")} characters after it were never looked at.`
            : "Nothing matched, so break never ran and the loop went through every character."
          : `continue skipped ${counts("skipped")} ${counts("skipped") === 1 ? "character" : "characters"}, jumping straight to the next pass, but the loop still went through to the end.`}
      </p>
      <Printed text={`${kept}\n`} />
    </div>
  );
}
