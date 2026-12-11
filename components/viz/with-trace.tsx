"use client";

import { useState } from "react";
import { type WithChoice, withProgram, withRun } from "@/lib/viz/objects";
import { CodeLines, Printed, Toggle } from "./controls";

/**
 * A with statement traced: one context manager or two, a body that runs
 * cleanly or raises, and an __exit__ that lets the error go on or swallows
 * it. The output shows the order Python enters and leaves, and where the
 * error ends up. Built for the lesson on context managers.
 */
export function WithTrace() {
  const [choice, setChoice] = useState<WithChoice>({ nested: false, raises: true, swallows: false });
  const flip = (key: keyof WithChoice) => setChoice({ ...choice, [key]: !choice[key] });
  const printed = withRun(choice);
  const { nested, raises, swallows } = choice;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <Toggle on={nested} onClick={() => flip("nested")}>
          Two managers
        </Toggle>
        <Toggle on={raises} onClick={() => flip("raises")}>
          The body raises ValueError
        </Toggle>
        <Toggle on={swallows} onClick={() => flip("swallows")}>
          __exit__ returns True
        </Toggle>
      </div>
      <CodeLines
        lines={withProgram(choice)}
        label="The program: a context manager that prints, used in a with statement"
      />
      <Printed text={printed.join("\n")} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {!raises
          ? `The body ran to its end, and every manager was left in reverse order${nested ? ", b before a" : ""}, each told there was no error.`
          : swallows
            ? `The error went to ${nested ? "b's" : "the"} __exit__, which returned True and swallowed it${nested ? ", so a's __exit__ saw no error" : ""}. The program carries on after the with.`
            : `__exit__ ran though the body failed, told the error's kind, and returned False, so the error went on${nested ? " through a's __exit__ too" : ""} to the except outside. "after with" never prints.`}
      </p>
    </div>
  );
}
