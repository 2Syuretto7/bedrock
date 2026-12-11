import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-remotes",
  title: "Remotes and pull requests",
  dek: "Share a repository: push it to a copy everyone can reach, clone it, and keep in step with fetch and pull, reading how far your branch is ahead of the remote's and behind it; then ship a change as a pull request, a branch pushed, reviewed and merged, kept up to date with main while it waits.",
  minutes: 55,
  teaches: [
    {
      id: "py.git-remotes",
      title:
        "Remotes: git clone copies a repository and names it origin; remote-tracking branches such as origin/main record where its branches were when last heard from; git fetch downloads, git pull fetches and merges, and git push sends commits and is turned away unless the remote's branch can move forward",
    },
    {
      id: "py.git-pull-requests",
      title:
        "Pull requests: a branch pushed and offered for review, showing the commits main lacks and the changes since the two split; merged by a merge commit or squashed into one, and kept up to date by merging main into the branch",
    },
  ],
  requires: ["py.git-branches", "py.git-merge"],
  revisits: [
    "py.git-commits",
    "py.git-objects",
    "py.shell-paths",
    "py.shell-streams",
    "py.shell-pipes",
    "py.dicts",
    "py.comprehensions",
  ],
  links: [
    {
      type: "applies",
      from: "py.git-merge",
      to: "py.git-remotes",
      note: "Pulling is a fetch and then a merge of the remote-tracking branch, so it fast-forwards or makes a merge commit by exactly the rules of git merge.",
    },
    {
      type: "applies",
      from: "py.git-objects",
      to: "py.git-remotes",
      note: "Every object is named by the hash of what it holds, so two repositories can tell which commits the other lacks by their ids alone, and send only those.",
    },
    {
      type: "applies",
      from: "py.git-branches",
      to: "py.git-pull-requests",
      note: "A pull request is a branch offered for merging: its commits are those the branch can reach and main cannot, as git log main..feature lists them.",
    },
    {
      type: "contrasts",
      from: "py.git-merge",
      to: "py.git-pull-requests",
      note: "A squash merge records the branch's changes as one new commit with one parent, so main's history no longer shows the branch was merged, where a merge commit keeps both parents.",
    },
  ],
  tries: [
    {
      id: "rm-try-fetch",
      fileName: "fetch.py",
      code: 'origin = {"main": "c3", "feature": "f2"}\ntracking = {"origin/main": "c1"}\n\nfor branch, commit in origin.items():\n    name = "origin/" + branch\n    tracking[name] = commit\n\nprint(tracking)\n',
    },
  ],
});
