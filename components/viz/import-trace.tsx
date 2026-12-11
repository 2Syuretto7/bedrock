"use client";

import { useState } from "react";
import { IMPORT_STEPS, PACKAGE_FILES, REPORT_RUNS, RUN_REPORT, importsAfter, type RunReport } from "@/lib/viz/imports";
import { Choice, CodeLines, Label, Printed, Readout, Reading, Steps } from "./controls";

const WHY = [
  "Nothing has been imported yet, so nothing from the package has run.",
  "import shop runs the package's __init__.py, once, and names the module shop in main.",
  "import shop.prices runs prices.py, but shop was loaded already, so its __init__.py does not run again. The only name main gains is shop.",
  "from shop.report import line runs report.py, which imports .prices; prices is loaded already, so it does not run again. main gains the name line, not report.",
  "from shop import prices as p finds prices already loaded, runs nothing, and names that same module p.",
  "Every module here is in sys.modules already, so importing shop.report again runs nothing at all.",
];

/**
 * The import system at work on a small package: main.py's import lines run
 * one at a time, showing which files each runs, what sys.modules holds, and
 * which names main gains; then report.py run as a program, by -m and by
 * its path. Built for the lesson on modules and packages.
 */
export function ImportTrace() {
  const [step, setStep] = useState(0);
  const [run, setRun] = useState<RunReport>(RUN_REPORT[0]);
  const state = importsAfter(step);

  return (
    <div className="flex flex-col gap-4">
      {PACKAGE_FILES.map((f) => (
        <div key={f.path} className="flex flex-col gap-2">
          <Label code>{f.path}</Label>
          <CodeLines lines={[...f.lines]} label={`${f.path}, in the package shop`} />
        </div>
      ))}
      <Steps step={step} count={IMPORT_STEPS.length + 1} onStep={setStep} next="Run the next line" />
      <CodeLines
        lines={[...IMPORT_STEPS]}
        current={step === 0 ? null : step - 1}
        faint={(i) => i >= step}
        label="main.py, beside the folder shop, run a line at a time"
      />
      <Printed text={state.printed.join("\n")} label="Printed so far" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Loaded in sys.modules" code>
          {state.modules.length ? state.modules.join(", ") : "none from shop"}
        </Reading>
        {state.names.map((b) => (
          <Reading key={b.name} label={`The name ${b.name} in main`} code>
            {b.names}
          </Reading>
        ))}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WHY[step]}
      </p>
      <Choice label="Run report.py as a program" code options={RUN_REPORT} value={run} onChange={setRun} />
      <Printed text={`$ ${run}\n${REPORT_RUNS[run].printed}`} label="What it prints" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {REPORT_RUNS[run].why}
      </p>
    </div>
  );
}
