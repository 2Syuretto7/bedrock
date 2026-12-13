"use client";

import { useState } from "react";
import {
  CHECKING,
  scheduleLines,
  scheduleRun,
  SETTINGS,
  SETTINGS_TEXT,
  type Checking,
  type Settings,
} from "@/lib/viz/contracts";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const CAUGHT = {
  fine: "nothing to catch",
  boundary: "at the boundary, as the settings come in",
  deep: "deep inside, far from the cause",
  never: "never: a wrong answer is printed",
} as const;

/**
 * Fail fast: a learning-rate schedule read from a settings file, with or
 * without checks where the file comes in. The line that raises is marked,
 * and the readout says where each bad file is caught, if it is caught at
 * all. Built for the lesson on errors and contracts.
 */
export function FailFast() {
  const [settings, setSettings] = useState<Settings>(SETTINGS[1]);
  const [checking, setChecking] = useState<Checking>(CHECKING[0]);
  const run = scheduleRun(settings, checking);
  const lines = scheduleLines(settings, checking);
  const innermost = run.frames.at(-1);
  const raised = innermost ? Number(/line (\d+)/.exec(innermost)![1]) - 1 : null;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Settings file" options={SETTINGS} value={settings} onChange={setSettings} />
      <Printed text={SETTINGS_TEXT[settings].join("\n")} label="settings.txt" />
      <Choice label="The program has" options={CHECKING} value={checking} onChange={setChecking} />
      <CodeLines lines={lines} current={raised} label="schedule.py" />
      <Printed text={[...run.frames.map((f) => `  ${f}`), ...run.printed].join("\n")} label="Printed" />
      <Readout>
        <Reading label="Caught">{CAUGHT[run.caught]}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {run.note}
      </p>
    </div>
  );
}
