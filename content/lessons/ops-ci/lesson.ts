import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-ci",
  title: "Continuous integration",
  dek: "A check that relies on people remembering to run it is not a check. Learn to write the file that runs them on a clean machine for every change: which jobs, in what order, what they hand to one another, and what still runs when one of them fails.",
  minutes: 50,
  teaches: [
    {
      id: "ops.ci-pipelines",
      title:
        "Workflows: a file in the repository says which events start it and which jobs it has; each job gets a fresh machine and runs its steps in order, stopping at the first whose exit status is not 0; jobs run side by side unless one needs another, so needs makes a graph with no cycles, and a job begins when all it needs have passed; each run step is a shell of its own, so cd and variables do not carry over, though files do; a pipe hides a failure unless pipefail is on",
    },
    {
      id: "ops.ci-artefacts",
      title:
        "Passing things on: jobs share no disk, so a job uploads files as an artefact and a later one downloads them, and hands on a small text as an output, written to the file that GITHUB_OUTPUT names; build once and test and ship that same file, since a second build may differ from the one that was tested",
    },
    {
      id: "ops.ci-conditions",
      title:
        "What still runs after a failure: every step and job has the condition success() unless its if names another, so if: failure() runs only after a failure and if: always() whatever happened; a skipped job is not a failure, and those that need it are skipped too; continue-on-error lets a step fail without failing the job; one last job with always() that looks at the results of all the others is the one to require",
    },
  ],
  requires: ["ops.branch-protection", "ds.topological-sort", "py.shell-streams"],
  revisits: ["ops.merge-queues", "ops.branching", "ops.bisect", "sys.processes", "sys.environment", "test.levels"],
  links: [
    {
      type: "applies",
      from: "ds.topological-sort",
      to: "ops.ci-pipelines",
      note: "The jobs and their needs are a directed graph, and an order that puts each job after all it needs exists only if there is no cycle. A workflow with one is refused.",
    },
    {
      type: "applies",
      from: "sys.processes",
      to: "ops.ci-pipelines",
      note: "A step is a process, and all that CI knows of it is its exit status. A script that prints an error and ends with 0 has passed.",
    },
    {
      type: "applies",
      from: "ops.branch-protection",
      to: "ops.ci-conditions",
      note: "A rule asks for checks by name, and a skipped job counts as passed. One last job that always runs, and fails if any other did, is a single name that means all of them.",
    },
    {
      type: "contrasts",
      from: "py.shell-streams",
      to: "ops.ci-artefacts",
      note: "Commands on one machine pass data through a pipe or a file. Two jobs have two machines, so whatever goes between them has to be sent.",
    },
  ],
});
