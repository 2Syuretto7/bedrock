import "server-only";
import { number, program, shell } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A shared repository, standing for one on a hosting service, and a project pushed to it from me. */
const SHARED = [
  "git init -q --bare hub.git",
  "git init -q me",
  "cd me",
  "echo 1 > a.txt",
  "git add a.txt",
  'git commit -q -m "One"',
  "git remote add origin ../hub.git",
  "git push -q -u origin main",
];

/** A second person's clone, made after me's first push. */
const CLONE = ["cd ..", "git clone -q hub.git you", "cd you"];

/** A commit that adds one file, as three lines. */
const adding = (file: string, message: string) => [
  `echo x > ${file}`,
  `git add ${file}`,
  `git commit -q -m "${message}"`,
];

/** you pushes a commit of its own, then the session goes back to me. */
const THEY_PUSH = [...CLONE, ...adding("b.txt", "Two"), "git push -q", "cd ../me"];

/** A repository of one commit with feature split off it: two commits there, then one more on main. */
const SPLIT = [
  "git init -q",
  "echo 1 > a.txt",
  "git add a.txt",
  'git commit -q -m "One"',
  "git switch -q -c feature",
  ...adding("test.py", "Add a test"),
  ...adding("notes.md", "Add notes"),
  "git switch -q main",
  ...adding("b.txt", "Two"),
];

/** The questions written for Remotes and pull requests, each served as written. */
export const questions = [
  // Remotes.
  written({
    id: "rm-ahead",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "rm-clone",
    ...shell(
      lines([
        ...SHARED,
        "echo 2 >> a.txt",
        'git commit -q -am "Two"',
        "echo 3 >> a.txt",
        'git commit -q -am "Three"',
        "git status -sb",
      ]),
      "## main...origin/main [ahead 2]",
      {
        explanation:
          "push -u made origin/main main's upstream, at the first commit. The two commits after it are on main only, since nothing pushed them: main is two ahead, and origin/main has nothing main lacks.",
        hints: ["Where is origin/main after the push?", "Which commits does main have that origin/main lacks?"],
      },
    ),
    wrong: ["## main...origin/main [behind 2]", "## main...origin/main", "## main...origin/main [ahead 3]"],
  }),
  written({
    id: "rm-clone-branch",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "rm-clone",
    ...shell(
      lines([...SHARED, "git switch -q -c docs", "git push -q -u origin docs", ...CLONE, "git branch"]),
      "* main",
      {
        explanation:
          "The clone copies every commit and keeps origin/docs and origin/main as remote-tracking branches, but makes only one branch of its own: main, the branch hub.git's HEAD is on. git branch lists your own branches only.",
        hints: ["Which branches does a clone make of its own?", "Does git branch list remote-tracking branches?"],
      },
    ),
    wrong: ["* docs\n  main", "  docs\n* main", "* main\n  origin/docs"],
  }),
  written({
    id: "rm-stale",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "rm-sync",
    ...shell(lines([...SHARED, ...THEY_PUSH, "git status -sb"]), "## main...origin/main", {
      explanation:
        "you pushed a commit, but me has not heard from hub.git since its own push: its origin/main still names the first commit, the same as main. git status compares with origin/main as recorded, so it reports nothing either way.",
      hints: ["When did me last hear from hub.git?", "Does a push from another clone move me's origin/main?"],
    }),
    wrong: [
      "## main...origin/main [behind 1]",
      "## main...origin/main [ahead 1]",
      "## main...origin/main [ahead 1, behind 1]",
    ],
  }),
  written({
    id: "rm-fetched",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "rm-sync",
    ...shell(lines([...SHARED, ...THEY_PUSH, "git fetch -q", "git status -sb"]), "## main...origin/main [behind 1]", {
      explanation:
        "The fetch moves origin/main to the commit you pushed, but not main. origin/main now has one commit main lacks, and main has nothing it lacks: behind 1.",
      hints: ["What does a fetch move, and what does it leave alone?"],
    }),
    wrong: ["## main...origin/main", "## main...origin/main [ahead 1]", "## main...origin/main [ahead 1, behind 1]"],
  }),
  written({
    id: "rm-fetch-then-pull",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "rm-sync",
    ...shell(lines([...SHARED, ...THEY_PUSH, "git fetch -q", "ls", "git pull -q", "ls"]), "a.txt\na.txt\nb.txt", {
      explanation:
        "The fetch downloads the commit that adds b.txt but leaves main and the folder alone, so the first ls shows a.txt only. The pull merges origin/main into main, a fast-forward, and b.txt arrives.",
      hints: ["Does a fetch change your files?", "What does a pull do after its fetch?"],
    }),
    wrong: ["a.txt\nb.txt\na.txt\nb.txt", "a.txt\na.txt", "a.txt\nb.txt"],
  }),
  written({
    id: "rm-turned-away",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 70,
    slot: "rm-sync",
    ...number("What does this session print?", 2, {
      code: lines([
        ...SHARED,
        ...THEY_PUSH,
        ...adding("c.txt", "Three"),
        "git push -q 2> /dev/null",
        "cd ../hub.git",
        "git rev-list --count main",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "hub.git's main has you's commit Two, which me lacks, so moving it to me's Three would lose Two: the push is turned away and hub.git keeps One and Two.",
      hints: ["Can hub.git's main move forward to me's commit without losing one?"],
    }),
    wrong: ["3", "1", "4"],
  }),
  written({
    id: "rm-pull-merge",
    concept: "py.git-remotes",
    mode: "fluency",
    difficulty: 1,
    seconds: 70,
    slot: "rm-sync",
    ...number("What does this session print?", 4, {
      code: lines([
        ...SHARED,
        ...THEY_PUSH,
        ...adding("c.txt", "Three"),
        "git pull -q --no-rebase",
        "git rev-list --count HEAD",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "Both sides have a commit the other lacks, so the pull's merge makes a merge commit: One, you's Two, me's Three and the merge, 4.",
      hints: ["After the fetch, does each side have a commit the other lacks?", "Count the merge commit too."],
    }),
    wrong: ["3", "5", "2"],
  }),
  written({
    id: "rm-never-pushed",
    concept: "py.git-remotes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "rm-sync",
    ...number("What does this session print?", 2, {
      code: lines([
        ...SHARED,
        ...CLONE,
        ...adding("b.txt", "Two"),
        "git push -q",
        ...adding("c.txt", "Three"),
        "cd ../me",
        "git pull -q",
        "git rev-list --count HEAD",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "you pushed Two, then committed Three without pushing it, so hub.git has One and Two. me's pull brings Two, a fast-forward: 2.",
      hints: ["Which of you's commits reached hub.git?"],
    }),
  }),
  written({
    id: "rm-ahead-after-merge",
    concept: "py.git-remotes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "rm-sync",
    ...number("What does this session print?", 3, {
      code: lines([
        ...SHARED,
        ...THEY_PUSH,
        ...adding("c.txt", "Three"),
        ...adding("d.txt", "Four"),
        "git pull -q --no-rebase",
        "git rev-list --count origin/main..main",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "The pull's fetch moves origin/main to you's Two, and its merge makes a merge commit on main. main can now reach everything origin/main can, and three commits it cannot: Three, Four and the merge.",
      hints: ["After the pull, what can origin/main reach?", "Is the merge commit one origin/main can reach?"],
    }),
  }),
  written({
    id: "rm-write-status",
    concept: "py.git-remotes",
    mode: "reasoning",
    difficulty: 1,
    slot: "rm-clone",
    ...program(
      "Define `status_line(parents, tips, branch, upstream)` that returns the first line `git status -sb` prints: `## ` and the branch, then `...` and its upstream, then, in brackets, `ahead` and the number of commits the branch can reach and the upstream cannot, and `behind` and the number the other way round, each left out when it is 0, joined by a comma and a space, and the brackets left out when both are. With `upstream` None, it is `## ` and the branch alone. `parents` is a dictionary from each commit's id to the list of its parents' ids, and `tips` from each branch's name, such as `main` or `origin/main`, to the commit it names.",
      {
        fileName: "status.py",
        starterCode: `def status_line(parents, tips, branch, upstream):
    return "## " + branch
`,
        tests: `PARENTS = {
    "a": [],
    "b": ["a"],
    "c": ["b"],
    "d": ["b"],
    "e": ["d"],
    "m": ["c", "e"],
}


def test_level_and_no_upstream():
    tips = {"main": "c", "origin/main": "c"}
    expect_equal(status_line(PARENTS, tips, "main", "origin/main"), "## main...origin/main")
    expect_equal(status_line(PARENTS, tips, "main", None), "## main")


def test_ahead_or_behind():
    expect_equal(
        status_line(PARENTS, {"main": "c", "origin/main": "a"}, "main", "origin/main"),
        "## main...origin/main [ahead 2]",
    )
    expect_equal(
        status_line(PARENTS, {"fix": "b", "origin/fix": "e"}, "fix", "origin/fix"),
        "## fix...origin/fix [behind 2]",
    )


def test_both():
    expect_equal(
        status_line(PARENTS, {"main": "c", "origin/main": "e"}, "main", "origin/main"),
        "## main...origin/main [ahead 1, behind 2]",
    )


def test_after_a_merge():
    expect_equal(
        status_line(PARENTS, {"main": "m", "origin/main": "e"}, "main", "origin/main"),
        "## main...origin/main [ahead 2]",
    )
`,
      },
      `def reach(parents, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(parents[at])
    return seen


def status_line(parents, tips, branch, upstream):
    if upstream is None:
        return f"## {branch}"
    ours = reach(parents, tips[branch])
    theirs = reach(parents, tips[upstream])
    ahead = len([c for c in ours if c not in theirs])
    behind = len([c for c in theirs if c not in ours])
    counts = []
    if ahead:
        counts.append(f"ahead {ahead}")
    if behind:
        counts.append(f"behind {behind}")
    line = f"## {branch}...{upstream}"
    if counts:
        line += " [" + ", ".join(counts) + "]"
    return line
`,
      [
        "Work out the commits each of the two can reach, following parents, keeping a list of those seen.",
        "Ahead counts the branch's commits that the upstream cannot reach, and behind the other way round.",
      ],
    ),
  }),
  written({
    id: "rm-write-push",
    concept: "py.git-remotes",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "rm-sync",
    ...program(
      'Define `push(parents, remote, branch, commit)`, which pushes `commit` to the branch `branch` of a remote whose branches are the dictionary `remote`, from name to commit id. If the remote has no such branch, add it and return `"new branch"`. If it already names `commit`, return `"up to date"`. If `commit` can reach the commit it names, move it to `commit` and return `"fast-forward"`. Otherwise leave `remote` as it was and return `"rejected"`. `parents` is a dictionary from each commit\'s id to the list of its parents\' ids.',
      {
        fileName: "push.py",
        starterCode: `def push(parents, remote, branch, commit):
    remote[branch] = commit
    return "fast-forward"
`,
        tests: `PARENTS = {
    "a": [],
    "b": ["a"],
    "c": ["b"],
    "d": ["b"],
    "m": ["c", "d"],
}


def test_a_new_branch():
    remote = {"main": "b"}
    expect_equal(push(PARENTS, remote, "feature", "d"), "new branch")
    expect_equal(remote, {"main": "b", "feature": "d"})


def test_up_to_date():
    remote = {"main": "c"}
    expect_equal(push(PARENTS, remote, "main", "c"), "up to date")
    expect_equal(remote, {"main": "c"})


def test_fast_forward():
    remote = {"main": "a"}
    expect_equal(push(PARENTS, remote, "main", "c"), "fast-forward")
    expect_equal(remote, {"main": "c"})


def test_through_a_merge():
    remote = {"main": "d"}
    expect_equal(push(PARENTS, remote, "main", "m"), "fast-forward")
    expect_equal(remote, {"main": "m"})


def test_rejected():
    remote = {"main": "d"}
    expect_equal(push(PARENTS, remote, "main", "c"), "rejected")
    expect_equal(remote, {"main": "d"})
    remote = {"main": "c"}
    expect_equal(push(PARENTS, remote, "main", "b"), "rejected")
    expect_equal(remote, {"main": "c"})
`,
      },
      `def reach(parents, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(parents[at])
    return seen


def push(parents, remote, branch, commit):
    if branch not in remote:
        remote[branch] = commit
        return "new branch"
    if remote[branch] == commit:
        return "up to date"
    if remote[branch] in reach(parents, commit):
        remote[branch] = commit
        return "fast-forward"
    return "rejected"
`,
      [
        "Check the cases in the order the question gives them.",
        "A fast-forward needs the remote's commit among those yours can reach by following parents.",
      ],
    ),
  }),

  // Pull requests.
  written({
    id: "pr-commits",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "pr-open",
    ...number("What does this session print?", 2, {
      code: lines([
        ...SHARED,
        "git switch -q -c feature",
        ...adding("test.py", "Add a test"),
        "echo y >> test.py",
        'git commit -q -am "Test more"',
        "git push -q -u origin feature",
        "git log --oneline main..feature | wc -l",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "main..feature lists the commits feature can reach and main cannot: the two made on feature, which are what its pull request shows.",
      hints: ["Which commits can feature reach that main cannot?"],
    }),
    wrong: ["3", "1", "0"],
  }),
  written({
    id: "pr-three-dots",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "pr-open",
    ...shell(lines([...SPLIT, "git diff --name-only main...feature"]), "notes.md\ntest.py", {
      explanation:
        "Three dots compare feature with the merge base, the first commit, so the files are the ones feature changed: notes.md and test.py. main's b.txt is not among them, as it would be with two dots.",
      hints: ["What does main...feature compare feature with?", "Did feature change b.txt?"],
    }),
    wrong: ["b.txt\nnotes.md\ntest.py", "b.txt", "a.txt\nnotes.md\ntest.py"],
  }),
  written({
    id: "pr-merge-button",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pr-open",
    ...shell(
      lines([
        "git init -q",
        "echo 1 > a.txt",
        "git add a.txt",
        'git commit -q -m "One"',
        "git switch -q -c feature",
        ...adding("test.py", "Add a test"),
        "git switch -q main",
        'git merge -q --no-ff -m "Merge pull request" feature',
        "git cat-file -p HEAD | grep -c parent",
      ]),
      "2",
      {
        explanation:
          "main has nothing feature lacks, so a plain merge would be a fast-forward. --no-ff, as a pull request's merge button does, makes a merge commit anyway, with main's commit and feature's as its two parents.",
        hints: ["What does --no-ff change about a merge that could be a fast-forward?"],
      },
    ),
    wrong: ["1", "0", "3"],
  }),
  written({
    id: "pr-more-commits",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "pr-open",
    ...number("What does this session print?", 3, {
      code: lines([
        ...SHARED,
        "git switch -q -c feature",
        ...adding("t1.py", "First"),
        "git push -q -u origin feature",
        ...adding("t2.py", "Second"),
        ...adding("t3.py", "Third"),
        "git push -q",
        ...adding("t4.py", "Fourth"),
        "git rev-list --count origin/main..origin/feature",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "The second push adds Second and Third to the branch on hub.git, so the pull request now shows three commits. Fourth is not pushed, so neither origin/feature nor the request has it.",
      hints: ["Which commits reached hub.git's feature?"],
    }),
    wrong: ["4", "1", "2"],
  }),
  written({
    id: "pr-squash",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "pr-open",
    ...number("What does this session print?", 2, {
      code: lines([
        "git init -q",
        "echo 1 > a.txt",
        "git add a.txt",
        'git commit -q -m "One"',
        "git switch -q -c feature",
        "echo 2 >> a.txt",
        'git commit -q -am "Two"',
        "echo 3 >> a.txt",
        'git commit -q -am "Three"',
        "git switch -q main",
        "git merge -q --squash feature > /dev/null",
        'git commit -q -m "Two and three, squashed"',
        "git rev-list --count main",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "A squash makes one new commit, whose only parent is main's commit, holding both of feature's changes. main's history is One and the squashed commit: Two and Three are not in it.",
      hints: ["How many parents has the squashed commit?", "Can main reach feature's own commits?"],
    }),
    wrong: ["4", "3", "1"],
  }),
  written({
    id: "pr-behind",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 70,
    slot: "pr-update",
    ...number("What does this session print?", 2, {
      code: lines([
        ...SHARED,
        "git switch -q -c feature",
        ...adding("test.py", "Add a test"),
        "git push -q -u origin feature",
        ...CLONE,
        ...adding("b.txt", "Two"),
        ...adding("c.txt", "Three"),
        "git push -q",
        "cd ../me",
        "git fetch -q",
        "git rev-list --count feature..origin/main",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "feature..origin/main lists the commits origin/main can reach and feature cannot: the two you pushed to main after feature split off, which the fetch brought.",
      hints: ["Which commits has main gained since feature split off?", "Did the fetch bring them?"],
    }),
    wrong: ["0", "1", "3"],
  }),
  written({
    id: "pr-files-after-update",
    concept: "py.git-pull-requests",
    mode: "fluency",
    difficulty: 1,
    seconds: 60,
    slot: "pr-update",
    ...shell(
      lines([
        ...SPLIT,
        "git switch -q feature",
        'git merge -q -m "Update from main" main',
        "git diff --name-only main...feature",
      ]),
      "notes.md\ntest.py",
      {
        explanation:
          "Merging main into feature moves the merge base to main's newest commit, so three dots compare feature with that, and the only changes are feature's own: b.txt came from main.",
        hints: ["After the merge, where do main and feature split?"],
      },
    ),
    wrong: ["b.txt\nnotes.md\ntest.py", "b.txt", "notes.md"],
  }),
  written({
    id: "pr-after-update",
    concept: "py.git-pull-requests",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pr-update",
    ...number("What does this session print?", 3, {
      code: lines([
        ...SPLIT,
        "git switch -q feature",
        'git merge -q -m "Update from main" main',
        "git rev-list --count main..feature",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "main..feature lists what feature can reach and main cannot: its own two commits and the new merge commit. main's Two is on main, so it is not among them.",
      hints: ["Is the merge commit on main?", "Is main's Two among the commits main cannot reach?"],
    }),
  }),
  written({
    id: "pr-squashed-left",
    concept: "py.git-pull-requests",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 75,
    slot: "pr-open",
    ...number("What does this session print?", 3, {
      code: lines([
        "git init -q",
        "echo 1 > a.txt",
        "git add a.txt",
        'git commit -q -m "One"',
        "git switch -q -c feature",
        ...adding("t1.py", "First"),
        ...adding("t2.py", "Second"),
        ...adding("t3.py", "Third"),
        "git switch -q main",
        "git merge -q --squash feature > /dev/null",
        'git commit -q -m "Tests, squashed"',
        "git rev-list --count main..feature",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "The squashed commit holds feature's changes but has main's commit as its only parent, so main still cannot reach any of feature's three commits. That is why Git does not count feature as merged.",
      hints: ["Which commits can main reach after a squash?"],
    }),
  }),
  written({
    id: "pr-write-files",
    concept: "py.git-pull-requests",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "pr-open",
    ...program(
      "Define `changed_files(commits, base, head)` that answers what `git diff --name-only base...head` answers: the names of the files that differ between the merge base of `base` and `head` and `head` itself, in order of name. A file differs if one side has it and the other does not, or both have it with different text. `commits` is a dictionary from each commit's id to a pair `(parents, files)`: a list of its parents' ids and a dictionary from file name to text. Take the merge base to be the commit both can reach that no other such commit can reach.",
      {
        fileName: "changes.py",
        starterCode: `def changed_files(commits, base, head):
    return sorted(commits[head][1])
`,
        tests: `COMMITS = {
    "o": ([], {"a.txt": "1"}),
    "f1": (["o"], {"a.txt": "1", "test.py": "t"}),
    "f2": (["f1"], {"a.txt": "2", "test.py": "t"}),
    "m1": (["o"], {"a.txt": "1", "b.txt": "b"}),
    "m2": (["m1"], {"b.txt": "b"}),
    "u": (["f2", "m2"], {"b.txt": "b", "test.py": "t", "a.txt": "2"}),
}


def test_on_a_line():
    expect_equal(changed_files(COMMITS, "o", "f2"), ["a.txt", "test.py"])
    expect_equal(changed_files(COMMITS, "f1", "f2"), ["a.txt"])


def test_main_moved_on():
    expect_equal(changed_files(COMMITS, "m2", "f2"), ["a.txt", "test.py"])
    expect_equal(changed_files(COMMITS, "f2", "m2"), ["a.txt", "b.txt"])


def test_nothing_new():
    expect_equal(changed_files(COMMITS, "f2", "f1"), [])


def test_after_bringing_main_in():
    expect_equal(changed_files(COMMITS, "m2", "u"), ["a.txt", "test.py"])
`,
      },
      `def reach(commits, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(commits[at][0])
    return seen


def merge_base(commits, a, b):
    theirs = reach(commits, b)
    shared = [c for c in reach(commits, a) if c in theirs]
    for c in shared:
        newer = [d for d in shared if d != c and c in reach(commits, d)]
        if not newer:
            return c


def changed_files(commits, base, head):
    split = merge_base(commits, base, head)
    was, now = commits[split][1], commits[head][1]
    names = list(was) + [name for name in now if name not in was]
    return sorted([name for name in names if was.get(name) != now.get(name)])
`,
      [
        "The merge base is the commit both can reach that no other commit both can reach can reach.",
        "Compare the merge base's files with head's, name by name, using get so that a missing file counts as different.",
      ],
    ),
  }),
  written({
    id: "pr-write-commits",
    concept: "py.git-pull-requests",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "pr-update",
    ...program(
      "A pull request lists its commits oldest first. Define `request_commits(parents, base, head)` that returns them as a list: start at `head` and follow each commit's first parent, stopping at the first commit `base` can reach, then put what you passed oldest first. A merge commit's first parent is the branch it was made on, so bringing `main` into the branch adds the merge commit, and none of main's own. `parents` is a dictionary from each commit's id to the list of its parents' ids.",
      {
        fileName: "request.py",
        starterCode: `def request_commits(parents, base, head):
    return [head]
`,
        tests: `PARENTS = {
    "o": [],
    "f1": ["o"],
    "f2": ["f1"],
    "m1": ["o"],
    "m2": ["m1"],
    "u": ["f2", "m2"],
    "f3": ["u"],
}


def test_a_branch():
    expect_equal(request_commits(PARENTS, "o", "f2"), ["f1", "f2"])
    expect_equal(request_commits(PARENTS, "m2", "f2"), ["f1", "f2"])


def test_after_bringing_main_in():
    expect_equal(request_commits(PARENTS, "m2", "u"), ["f1", "f2", "u"])
    expect_equal(request_commits(PARENTS, "m2", "f3"), ["f1", "f2", "u", "f3"])


def test_nothing_to_merge():
    expect_equal(request_commits(PARENTS, "f2", "f1"), [])
    expect_equal(request_commits(PARENTS, "u", "u"), [])
`,
      },
      `def reach(parents, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(parents[at])
    return seen


def request_commits(parents, base, head):
    known = reach(parents, base)
    passed = []
    at = head
    while at not in known:
        passed.append(at)
        at = parents[at][0]
    return passed[::-1]
`,
      [
        "Work out everything base can reach first.",
        "Walk back by parents[at][0] while the commit is not one base can reach, collecting as you go, then reverse.",
      ],
    ),
  }),
];
