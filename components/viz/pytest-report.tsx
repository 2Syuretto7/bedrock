"use client";

import { useState } from "react";
import {
  AVERAGE_TESTS,
  AVERAGE_VERSIONS,
  averageLines,
  averageReport,
  type AverageTest,
  type AverageVersion,
} from "@/lib/viz/testing";
import { Choice, CodeLines, Label, Printed, Readout, Reading, Toggle } from "./controls";

const VERSIONS = Object.keys(AVERAGE_VERSIONS) as AverageVersion[];

/**
 * A test file for average, written three ways, with four tests that can
 * be put in or taken out. pytest's report changes with them: a dot or an F
 * for each test in order, the E lines of each failure with the value each
 * side had, and the summary. Built for the lesson on first tests.
 */
export function PytestReport() {
  const [version, setVersion] = useState<AverageVersion>("//");
  const [tests, setTests] = useState<AverageTest[]>(AVERAGE_TESTS.map((t) => t.name));
  const report = averageReport(version, tests);

  const toggle = (name: AverageTest) => {
    if (tests.includes(name)) {
      if (tests.length > 1) setTests(tests.filter((t) => t !== name));
    } else {
      setTests(AVERAGE_TESTS.map((t) => t.name).filter((t) => t === name || tests.includes(t)));
    }
  };

  const failed = report.failures.length;
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="average returns"
        code
        options={VERSIONS}
        value={version}
        onChange={setVersion}
        render={(v) => AVERAGE_VERSIONS[v]}
      />
      <div className="flex min-w-0 flex-col gap-2">
        <Label>Tests in the file</Label>
        <div className="flex flex-wrap gap-1">
          {AVERAGE_TESTS.map((t) => (
            <Toggle key={t.name} on={tests.includes(t.name)} onClick={() => toggle(t.name)}>
              {t.name}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={averageLines(version, tests)} label="test_average.py" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Progress">{report.progress}</Reading>
        <Reading label="Summary">{report.summary}</Reading>
      </Readout>
      <Printed
        label="The E lines of each failure"
        empty="No failures, so no E lines."
        text={report.failures
          .map((f) => [`${f.name}:`, ...f.lines.map((line) => `E       ${line}`)].join("\n"))
          .join("\n\n")}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`pytest ran ${tests.length} ${tests.length === 1 ? "test" : "tests"} in the order they are written: a dot for each that passed, F for each that failed. `}
        {failed === 0
          ? "Every assert held, so there is nothing to show but the dots."
          : `For each failure it shows the assert with the value each side had, and where the left one came from: average gave ${report.failures[0].lines[0].split(" ")[1]}, not ${report.failures[0].lines[0].split(" ").at(-1)}.`}
      </p>
    </div>
  );
}
