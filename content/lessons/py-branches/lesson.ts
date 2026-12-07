import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-branches",
  title: "Branches and merging",
  dek: "Work on two things at once with branches, names for commits that move forward as you commit; then bring the work back together with git merge, as a fast-forward or a merge commit with two parents, and settle a conflict when both sides changed the same lines.",
  minutes: 55,
  teaches: [
    {
      id: "py.git-branches",
      title:
        "Branches: a branch is a name for a commit that moves forward with each commit made on it; HEAD says which branch you are on; git branch and git switch make branches and move between them, bringing each one's files into the folder",
    },
    {
      id: "py.git-merge",
      title:
        "Merging: git merge brings another branch's commits into the current one, by moving the name forward when nothing has diverged, or by a merge commit with two parents; changes to the same lines on both sides conflict and are settled by hand",
    },
  ],
  requires: ["py.git-commits", "py.git-objects"],
  revisits: ["py.shell-pipes", "py.argv", "py.argparse", "py.shell-streams", "py.dicts", "py.recursion", "py.mutants"],
  links: [
    {
      type: "applies",
      from: "py.git-objects",
      to: "py.git-branches",
      note: "A branch is only a name for a commit's id, written in a small file, so making one is instant and costs nothing, however large the project.",
    },
    {
      type: "applies",
      from: "py.recursion",
      to: "py.git-merge",
      note: "Finding where two branches split means walking back through parents, each commit leading to the ones before it, until a commit both histories reach.",
    },
    {
      type: "contrasts",
      from: "py.git-commits",
      to: "py.git-merge",
      note: "Most commits have one parent and record one change; a merge commit has two and, in a clean merge, adds nothing the two sides had not made: it records that two lines of work were joined.",
    },
  ],
  tries: [
    {
      id: "br-try-ancestors",
      fileName: "history.py",
      code: 'parents = {\n    "a": [],\n    "b": ["a"],\n    "c": ["b"],\n    "d": ["b"],\n    "e": ["c", "d"],\n}\n\n\ndef walk(commit):\n    print(commit)\n    for p in parents[commit]:\n        walk(p)\n\n\nwalk("e")\n',
    },
  ],
});
