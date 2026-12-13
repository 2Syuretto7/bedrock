"use client";

import { useState } from "react";
import { coverReport, coverSource, SHIPPING, SHIPPING_TESTS, shippingTestLines } from "@/lib/viz/coverage";
import { CodeLines, Label, Printed, Toggle } from "./controls";

const SOURCE = coverSource(SHIPPING);

function row(name: string, r: ReturnType<typeof coverReport>, branch: boolean): string {
  const cells = branch
    ? [
        name.padEnd(12),
        String(r.stmts).padStart(5),
        String(r.miss).padStart(6),
        String(r.branches).padStart(7),
        String(r.partial).padStart(7),
      ]
    : [name.padEnd(12), String(r.stmts).padStart(5), String(r.miss).padStart(6)];
  return [...cells, `${r.cover}%`.padStart(6), `   ${r.missing}`].join("").trimEnd();
}

function report(branch: boolean, r: ReturnType<typeof coverReport>): string {
  const head = branch
    ? "Name          Stmts   Miss Branch BrPart  Cover   Missing"
    : "Name          Stmts   Miss  Cover   Missing";
  return [head, row("shipping.py", r, branch)].join("\n");
}

/**
 * Line and branch coverage of one function: choose which of three tests
 * run, and the function shows the lines they never reach faint, with
 * coverage.py's report beneath, first counting lines alone and then with
 * --branch, which also counts each way an if can go. Built for the lesson
 * on coverage, mutants and fuzzing.
 */
export function CoverageTable() {
  const [chosen, setChosen] = useState<string[]>([SHIPPING_TESTS[0].name]);
  const calls = SHIPPING_TESTS.filter((t) => chosen.includes(t.name)).map((t) => t.call);
  const lines = coverReport(SHIPPING, calls, false);
  const branches = coverReport(SHIPPING, calls, true);
  const toggle = (name: string) => setChosen((c) => (c.includes(name) ? c.filter((n) => n !== name) : [...c, name]));

  const note =
    calls.length === 0
      ? "No test runs, so only the def line, run when the file is imported, counts."
      : branches.cover === 100
        ? "Every line runs, and each if goes both ways."
        : lines.cover === 100
          ? `Every line runs, so line coverage is 100%, but ${branches.missing} never happens: ${branches.missing.includes(",") ? "those ifs each went" : "that if went"} only one way.`
          : `Lines ${lines.missing} never run, shown faint.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>Tests that run</Label>
        <div className="flex flex-wrap gap-2">
          {SHIPPING_TESTS.map((t) => (
            <Toggle key={t.name} on={chosen.includes(t.name)} onClick={() => toggle(t.name)}>
              {t.name}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={shippingTestLines(chosen)} label="test_shipping.py" />
      <CodeLines
        lines={SOURCE}
        label="shipping.py, lines that never run faint"
        faint={(i) => !lines.run.includes(i + 1)}
      />
      <Printed text={report(false, lines)} label="coverage report -m" />
      <Printed text={report(true, branches)} label="coverage report -m, run with --branch" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {note}
      </p>
    </div>
  );
}
