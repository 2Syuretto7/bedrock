import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-collaboration",
  title: "Working together in Git",
  dek: "One person can keep main working by being careful. Forty cannot, and need rules that a machine keeps. Learn how long a branch should live, what must be true before a change may land, who has to say yes to it, and how changes that pass alone are tested together.",
  minutes: 55,
  teaches: [
    {
      id: "ops.branching",
      title:
        "Branching strategies: in trunk-based development everyone merges small branches into main, each within a day or two, and main is always fit to release; work that is not finished lies behind a feature flag, off until it is ready; a branch that lives for weeks drifts from main, and its conflicts grow with it; a release branch, where there is one, is cut from main, and a fix goes to main first and is cherry-picked back; a pull request lands with a merge commit, squashed into one new commit, or rebased, and after a squash Git does not see that the branch was merged",
    },
    {
      id: "ops.branch-protection",
      title:
        "Protected branches: rules the server keeps for main, so that nobody pushes to it directly or forces it, a pull request needs so many approvals, and named checks have passed on its newest commit; a new commit makes the old checks count for nothing, and old approvals too where the rules say so; a check that never reports leaves the pull request waiting for ever",
    },
    {
      id: "ops.code-owners",
      title:
        "Code owners: a file called CODEOWNERS gives each path pattern its owners, one line each, and the last line that matches a path decides alone, so general lines come first and special ones after; when a rule asks for it, every file a pull request changes needs an approval from one of its owners",
    },
    {
      id: "ops.merge-queues",
      title:
        "Merge queues: two changes can each pass and still break main together, since each was tested without the other; a queue tests every change on main with all the changes ahead of it, and lands it only if that passes; one that fails is taken out, and those behind it are tested again without it; so main stays green and nobody has to update a branch by hand",
    },
  ],
  requires: ["ops.rebase", "ops.undo", "py.git-pull-requests", "design.pull-requests"],
  revisits: [
    "ops.history-search",
    "ops.git-recovery",
    "ops.bisect",
    "design.reviewing",
    "conc.races",
    "sql.isolation",
    "py.git-merge",
  ],
  links: [
    {
      type: "applies",
      from: "conc.races",
      to: "ops.merge-queues",
      note: "Two pull requests that each pass against the same main and then both land are a race: check, then act on a state that has changed. The queue gives them an order.",
    },
    {
      type: "contrasts",
      from: "sql.isolation",
      to: "ops.merge-queues",
      note: "A serialisable database runs transactions at once and has a loser try again, so the result is as if they ran in turn. A queue does the same with changes to a branch.",
    },
    {
      type: "applies",
      from: "design.reviewing",
      to: "ops.code-owners",
      note: "A review is worth what the reviewer knows of the code. CODEOWNERS writes down who knows each part, and asks them without anyone having to remember.",
    },
    {
      type: "contrasts",
      from: "ops.rebase",
      to: "ops.branching",
      note: "Rebasing keeps a branch near main a little longer. Merging it today makes the question go away.",
    },
  ],
});
