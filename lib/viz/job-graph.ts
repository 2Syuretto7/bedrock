/**
 * A workflow of five jobs, one of which may fail, for the lesson on
 * continuous integration: what each job's result is, when it runs, and what
 * a branch's rule makes of the last one. tests/unit/viz-ops.test.ts reads
 * the workflow's text with a second model of GitHub's rules and compares.
 */

export const JOBS = [
  { id: "lint", minutes: 3, needs: [] },
  { id: "test", minutes: 9, needs: [] },
  { id: "build", minutes: 4, needs: ["lint"] },
  { id: "browser", minutes: 8, needs: ["build"] },
  { id: "ready", minutes: 1, needs: ["lint", "test", "build", "browser"] },
] as const;

export type JobId = (typeof JOBS)[number]["id"];
export const MAY_FAIL = ["lint", "test", "build", "browser"] as const;
export const CONDITIONS = ["no if", "if: always()"] as const;
export type Condition = (typeof CONDITIONS)[number];

export type Ended = { result: "success" | "failure" | "skipped"; from: number; to: number };

/** The workflow the visual runs, as its file has it. */
export const workflow = (condition: Condition) =>
  `on: pull_request\njobs:\n${JOBS.map(({ id, needs }) =>
    [
      `  ${id}:`,
      ...(needs.length > 0 ? [`    needs: [${needs.join(", ")}]`] : []),
      ...(id === "ready" && condition === "if: always()" ? ["    if: always()"] : []),
      "    runs-on: ubuntu-24.04",
      "    steps:",
      id === "ready"
        ? "      - run: exit 1\n        if: contains(needs.*.result, 'failure')"
        : `      - run: ./${id}.sh`,
    ].join("\n"),
  ).join("\n")}\n`;

/** How each job ends and when, if one of them fails, or none. */
export function runJobs(fails: JobId | null, condition: Condition): Record<JobId, Ended> {
  const ended = {} as Record<JobId, Ended>;
  for (const { id, minutes, needs } of JOBS) {
    const before = needs.map((n) => ended[n as JobId]);
    const from = Math.max(0, ...before.map((b) => b.to));
    const sound = before.every((b) => b.result === "success");
    if (!sound && !(id === "ready" && condition === "if: always()")) ended[id] = { result: "skipped", from, to: from };
    else {
      const bad = id === fails || (id === "ready" && !sound);
      ended[id] = { result: bad ? "failure" : "success", from, to: from + minutes };
    }
  }
  return ended;
}
