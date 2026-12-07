"use client";

import { useId, useState } from "react";
import { LEAP_MUTANTS, LEAP_YEARS, leapLines, leapReport, type LeapMutant, type LeapYear } from "@/lib/viz/testing";
import { Choice, CodeLines, Label, Readout, Reading, Toggle } from "./controls";

const MUTANTS = Object.keys(LEAP_MUTANTS) as LeapMutant[];

const NAMES: Record<LeapMutant, string> = {
  "no-century": "no century rule",
  "no-400": "no 400 rule",
  "or-to-and": "or made and",
  "every-2": "every 2 years",
  "400-flipped": "== made !=",
};

/**
 * Five mutants of the leap-year rule, each a small change to the right
 * one, and a parametrized test whose years the learner chooses. The test
 * runs with the chosen mutant in place of the rule, and the readout counts
 * how many of the five mutants some year in the table catches. Built for
 * the lesson on tests first and planted bugs.
 */
export function MutantTable() {
  const [mutant, setMutant] = useState<LeapMutant>("no-century");
  const id = useId();
  const [years, setYears] = useState<LeapYear[]>([2024, 2023]);
  const report = leapReport(mutant, years);
  const killed = MUTANTS.filter((m) => leapReport(m, years).failing.length > 0);
  const survivors = MUTANTS.filter((m) => !killed.includes(m));

  const toggle = (year: LeapYear) => {
    if (years.includes(year)) {
      if (years.length > 1) setYears(years.filter((y) => y !== year));
    } else {
      setYears(LEAP_YEARS.filter((y) => y === year || years.includes(y)));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Mutant" options={MUTANTS} value={mutant} onChange={setMutant} render={(m) => NAMES[m]} />
      <div className="flex min-w-0 flex-col gap-2">
        <Label id={`${id}-years`}>Years in the table</Label>
        <div role="group" aria-labelledby={`${id}-years`} className="flex flex-wrap gap-1">
          {LEAP_YEARS.map((y) => (
            <Toggle key={y} on={years.includes(y)} onClick={() => toggle(y)}>
              {String(y)}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={leapLines(mutant, years)} label="test_leap.py" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Progress">{report.progress}</Reading>
        <Reading label="This mutant">{report.failing.length > 0 ? "caught" : "survives"}</Reading>
        <Reading label="Mutants caught">{`${killed.length} of ${MUTANTS.length}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {report.failing.length > 0
          ? `The mutant "${NAMES[mutant]}" is caught: ${report.failing.join(" and ")} ${report.failing.length === 1 ? "fails" : "fail"}. `
          : `The mutant "${NAMES[mutant]}" survives: every year in the table gets the same answer from it as from the right rule. `}
        {survivors.length === 0
          ? "The table catches all five mutants."
          : `${survivors.length} of the five ${survivors.length === 1 ? "survives" : "survive"}: ${survivors.map((m) => `"${NAMES[m]}"`).join(", ")}. Each points at a year the table is missing.`}
      </p>
    </div>
  );
}
