import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-review",
  title: "Code review",
  dek: "Every change at a serious lab is read by someone other than its author before it lands. Learn to review a change in the order that finds what matters, correctness, then design, then style, with comments that say why and how much each matters, and to write your own changes so that they are quick to review well: small, about one thing, described, tested, and never merged past a flaky test.",
  minutes: 50,
  teaches: [
    {
      id: "design.reviewing",
      title:
        "Reviewing a change, correctness first, then design, then style: read the description and the tests first, then ask whether the change does what it says, on empty and boundary inputs, on errors, and whether its tests would fail without it; then whether it fits the codebase and is the simplest thing that works; and only then names and comments, while formatting is left to tools; each comment says why and how much it matters, blocking, a question or a nit, and is about the code, never the person; reviews find fewer defects per line once a change passes a few hundred lines; and a change is approved when it leaves the code better, not when it is perfect",
    },
    {
      id: "design.pull-requests",
      title:
        "Writing a change to be reviewed, small, described and tested: one change is about one thing, so a fix, a refactoring and an upgrade are three pull requests; its title says what changes; its description says why, what, how it was tested and where to look hardest; its tests come with it; its commits tell the story in steps a reader can follow and a bisect can split; the author reviews their own diff before anyone else does; every comment gets an answer; and a flaky test is never rerun until it passes, but fixed or quarantined with an issue, since each rerun teaches the team to ignore red",
    },
  ],
  requires: ["design.code-smells", "py.git-pull-requests", "py.test-functions"],
  revisits: [
    "test.flaky",
    "test.coverage",
    "py.bisect-debugging",
    "py.git-commits",
    "design.api-design",
    "design.versioning",
    "design.contracts",
    "design.error-design",
    "design.refactoring",
  ],
  links: [
    {
      type: "applies",
      from: "py.git-pull-requests",
      to: "design.pull-requests",
      note: "Git and the hosting site give a pull request its mechanics; this lesson is about what goes in one, so that it is quick to review well.",
    },
    {
      type: "applies",
      from: "test.flaky",
      to: "design.pull-requests",
      note: "A test that fails at random blocks every pull request behind it, so it is fixed or quarantined, never rerun until it passes.",
    },
    {
      type: "applies",
      from: "design.code-smells",
      to: "design.reviewing",
      note: "A reviewer can point at a smell in two words, feature envy or data clump, and the author knows the usual cure.",
    },
    {
      type: "applies",
      from: "design.refactoring",
      to: "design.pull-requests",
      note: "A refactoring and a change of behaviour go in separate pull requests, so the reviewer of the first can check that nothing changes.",
    },
  ],
  tries: [
    {
      id: "rv-try-diff",
      fileName: "diff.py",
      code: 'import difflib\n\nold = ["def mean(xs):", "    return sum(xs) / len(xs)"]\nnew = [\n    "def mean(xs):",\n    "    if not xs:",\n    \'        raise ValueError("mean of nothing")\',\n    "    return sum(xs) / len(xs)",\n]\n\nfor line in difflib.unified_diff(old, new, "before.py", "after.py", lineterm=""):\n    print(line)\n',
    },
  ],
});
