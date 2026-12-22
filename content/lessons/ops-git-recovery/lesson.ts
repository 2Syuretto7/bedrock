import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-git-recovery",
  title: "Finding and recovering commits",
  dek: "Git throws away very little, and remembers why every line is there. Learn to get back a commit that no branch reaches, to find the one commit that broke something out of a thousand, and to ask a line of code when it came and what for.",
  minutes: 50,
  teaches: [
    {
      id: "ops.git-recovery",
      title:
        "Getting commits back: the reflog lists every commit HEAD has been on, newest first, on your computer only, and HEAD@{1} is where it was one move ago; so after a reset, a rebase or a deleted branch, git branch rescue HEAD@{1} gives the lost commits a name again, and git cherry-pick copies one of them onto the branch you are on; a commit that no branch reaches is kept for weeks before Git clears it away; a change that was never committed is in no reflog",
    },
    {
      id: "ops.bisect",
      title:
        "git bisect: given a commit that is bad and an older one that is good, Git checks out the commit half way between, you say good or bad, and the half that cannot hold the culprit is dropped, so n commits take about log₂ n tests; git bisect run does it with a command, whose exit status 0 means good, 125 means this one cannot be tested, and any other up to 127 means bad; it is right only if everything before the culprit passes and everything after it fails, so a flaky test names the wrong commit",
    },
    {
      id: "ops.history-search",
      title:
        "Asking the history: git log -S text lists the commits that changed how many times the text occurs, so it finds where a name came in and where it went out; git log -- path lists the commits that changed a file; git blame names, for each line of a file, the last commit that changed it, which may only have moved it or tidied it; git show commit:path prints a file as it was",
    },
  ],
  requires: ["ops.rebase", "ops.undo", "ds.binary-search"],
  revisits: ["ops.fixups", "test.flaky", "py.git-objects", "py.shell-streams", "ds.bfs", "design.comments"],
  links: [
    {
      type: "applies",
      from: "ds.binary-search",
      to: "ops.bisect",
      note: "The history from a good commit to a bad one is sorted: good first, then bad. Bisect is a binary search for the boundary, with a test in place of a comparison.",
    },
    {
      type: "contrasts",
      from: "test.flaky",
      to: "ops.bisect",
      note: "A test that fails now and then is only a nuisance when you run it by hand. In a bisect one wrong answer sends the search into the wrong half, and it never comes back.",
    },
    {
      type: "applies",
      from: "py.git-objects",
      to: "ops.git-recovery",
      note: "A commit is an object in the store, and a branch is only a name for it. Moving or deleting the name leaves the object where it was, so it can be named again.",
    },
    {
      type: "applies",
      from: "ops.fixups",
      to: "ops.history-search",
      note: "A search through the history ends at a commit, and is worth what that commit says. One that does one thing and says why gives you the answer; one called “fix” does not.",
    },
  ],
  tries: [
    {
      id: "gr-try-tests",
      fileName: "tests_needed.py",
      code: `def tests_needed(commits, culprit):
    """Halve commits 1 to n until one is left, and count the tests."""
    low, high, tests = 1, commits, 0
    while low < high:
        half_way = (low + high) // 2
        tests += 1
        if half_way >= culprit:
            high = half_way
        else:
            low = half_way + 1
    return tests


for commits in (10, 100, 1000, 100_000):
    print(commits, max(tests_needed(commits, c) for c in (1, commits // 3, commits)))
`,
    },
  ],
});
