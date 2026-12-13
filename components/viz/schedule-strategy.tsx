"use client";

import { useState } from "react";
import {
  FORMS,
  ruleLine,
  SCHEDULES,
  strategyLines,
  strategyPrinted,
  TRAIN_CHANGES,
  type Form,
  type Schedule,
} from "@/lib/viz/patterns";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

/**
 * The strategy pattern: one training loop and four learning-rate schedules,
 * written as an if/elif chain inside the loop or as functions passed in.
 * The line that works out the rate is marked, both forms print the same
 * rates, and the readout says what must change in train to add a fifth.
 * Built for the lesson on patterns.
 */
export function ScheduleStrategy() {
  const [schedule, setSchedule] = useState<Schedule>(SCHEDULES[2]);
  const [form, setForm] = useState<Form>(FORMS[0]);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Schedule" options={SCHEDULES} value={schedule} onChange={setSchedule} />
      <Choice label="Written as" options={FORMS} value={form} onChange={setForm} />
      <CodeLines lines={strategyLines(schedule, form)} current={ruleLine(schedule, form)} label="train.py" />
      <Printed text={strategyPrinted(schedule)} label="Printed" />
      <Readout>
        <Reading label="To add a fifth schedule, lines of train that change">{TRAIN_CHANGES[form]}</Reading>
      </Readout>
    </div>
  );
}
