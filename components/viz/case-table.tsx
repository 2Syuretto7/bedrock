"use client";

import { useState } from "react";
import {
  GRADE_MARKS,
  GRADE_VERSIONS,
  gradeLines,
  gradeReport,
  type GradeMark,
  type GradeVersion,
} from "@/lib/viz/testing";
import { Choice, CodeLines, Label, Readout, Reading, Toggle } from "./controls";

const VERSIONS = Object.keys(GRADE_VERSIONS) as GradeVersion[];
const WRONG = VERSIONS.filter((v) => v !== "right");

const NAMES: Record<GradeVersion, string> = {
  right: "as it should be",
  "a-above": "A above 70",
  "b-above": "B above 50",
  "b-forty": "B from 40",
};

/**
 * grade gives A from 70, B from 50 and C below, and comes in the right
 * version and three wrong ones, each with one boundary out of place. The
 * learner chooses the marks in a parametrized test's table and sees which
 * cases fail on the chosen version, and how many of the wrong versions the
 * table catches. Built for the lesson on parametrize and choosing cases.
 */
export function CaseTable() {
  const [version, setVersion] = useState<GradeVersion>("right");
  const [marks, setMarks] = useState<GradeMark[]>([20, 60, 85]);
  const report = gradeReport(version, marks);
  const caught = WRONG.filter((v) => gradeReport(v, marks).failing.length > 0);
  const missed = WRONG.filter((v) => !caught.includes(v));

  const toggle = (mark: GradeMark) => {
    if (marks.includes(mark)) {
      if (marks.length > 1) setMarks(marks.filter((m) => m !== mark));
    } else {
      setMarks(GRADE_MARKS.filter((m) => m === mark || marks.includes(m)));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="grade, written"
        options={VERSIONS}
        value={version}
        onChange={setVersion}
        render={(v) => NAMES[v]}
      />
      <div className="flex min-w-0 flex-col gap-2">
        <Label>Marks in the table</Label>
        <div className="flex flex-wrap gap-1">
          {GRADE_MARKS.map((m) => (
            <Toggle key={m} on={marks.includes(m)} onClick={() => toggle(m)}>
              {String(m)}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={gradeLines(version, marks)} label="test_grade.py" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Progress">{report.progress}</Reading>
        <Reading label="Summary">{report.summary}</Reading>
        <Reading label="Failing">{report.failing.length > 0 ? report.failing.join(" ") : "none"}</Reading>
        <Reading label="Wrong versions caught">{`${caught.length} of ${WRONG.length}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The table runs as ${marks.length} ${marks.length === 1 ? "test" : "tests"}, one for each mark, each named by its mark and the grade it wants. `}
        {missed.length === 0
          ? "Every wrong version fails at least one case: the table holds a mark where each wrong version differs from the right one."
          : `It misses ${missed.map((v) => `"${NAMES[v]}"`).join(" and ")}: every case in it passes on ${missed.length === 1 ? "that version" : "those versions"} too, so add the marks where ${missed.length === 1 ? "it differs" : "they differ"} from the right one.`}
      </p>
    </div>
  );
}
