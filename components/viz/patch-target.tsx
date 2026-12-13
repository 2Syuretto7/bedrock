"use client";

import { useState } from "react";
import {
  API_LINES,
  IMPORT_STYLES,
  PATCH_TARGETS,
  patchRun,
  patchTestLines,
  reportLines,
  type ImportStyle,
  type PatchTarget as Target,
} from "@/lib/viz/doubles";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const OUTCOMES = { faked: "the mock is used", missed: "the real fetch runs", failed: "the patch fails" } as const;

/**
 * Where mock.patch must go: report.py imports api's fetch one of two ways,
 * the test patches one of three names, and the output shows whether report
 * called the mock, called the real fetch, or the patch found nothing to
 * swap. Built for the lesson on unit and integration tests.
 */
export function PatchTarget() {
  const [style, setStyle] = useState<ImportStyle>(IMPORT_STYLES[0]);
  const [target, setTarget] = useState<Target>(PATCH_TARGETS[0]);
  const run = patchRun(style, target);

  return (
    <div className="flex flex-col gap-4">
      <CodeLines lines={API_LINES} label="api.py" />
      <Choice label="report.py imports" options={IMPORT_STYLES} value={style} onChange={setStyle} />
      <CodeLines lines={reportLines(style)} label="report.py" />
      <Choice label="The test patches" options={PATCH_TARGETS} value={target} onChange={setTarget} />
      <CodeLines lines={patchTestLines(target)} label="test_report.py" />
      <Printed text={run.printed.join("\n")} label="Printed" />
      <Readout>
        <Reading label="Outcome">{OUTCOMES[run.outcome]}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {run.note}
      </p>
    </div>
  );
}
