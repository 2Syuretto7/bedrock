import "server-only";
import { number, program, shell } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A repository with one commit holding a.txt, as most sessions here start. */
const START = ["git init -q", "echo 1 > a.txt", "git add a.txt", 'git commit -q -m "One"'];

/** A file of three lines, committed, then changed on feature and on main. */
const DIVERGE = (onFeature: string[], onMain: string[]) => [
  "git init -q",
  "printf '%s\\n' a b c > f.txt",
  "git add f.txt",
  'git commit -q -m "Base"',
  "git switch -q -c feature",
  `printf '%s\\n' ${onFeature.join(" ")} > f.txt`,
  "git add f.txt",
  'git commit -q -m "Feature"',
  "git switch -q main",
  `printf '%s\\n' ${onMain.join(" ")} > f.txt`,
  "git add f.txt",
  'git commit -q -m "Main"',
];

/** The questions written for Branches and merging, each served as written. */
export const questions = [
  // Branches.
  written({
    id: "br-list",
    concept: "py.git-branches",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "br-branches",
    ...shell(lines([...START, "git switch -q -c feature", "git branch"]), "* feature\n  main", {
      explanation:
        "git switch -c makes feature and moves HEAD to it. git branch lists both, in order of name, with a star by the current one.",
      hints: ["Which branch is HEAD on after git switch -c?"],
    }),
    wrong: ["  feature\n* main", "* main\n  feature", "feature\nmain"],
  }),
  written({
    id: "br-same-commit",
    concept: "py.git-branches",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "br-branches",
    ...number("What does this session print?", 1, {
      code: lines([...START, "git branch feature", "git rev-parse main feature | uniq | wc -l"]),
      lang: "shell",
      run: "stdout",
      explanation:
        "A new branch is made at the commit you are on, so main and feature name the same commit: one id, printed twice, and uniq leaves one line.",
      hints: ["Which commit does a new branch name?"],
    }),
    wrong: ["2", "0", "3"],
  }),
  written({
    id: "br-left-behind",
    concept: "py.git-branches",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "br-branches",
    ...shell(
      lines([
        ...START,
        "git branch fix",
        "echo 2 > b.txt",
        "git add b.txt",
        'git commit -q -m "Two"',
        "git rev-parse main fix | uniq | wc -l",
        "git log --oneline fix | wc -l",
      ]),
      "2\n1",
      {
        explanation:
          "git branch fix makes fix without moving to it, so the commit is made on main, and only main moves forward. The two branches now name different commits, and fix's history is still the first commit alone.",
        hints: ["Which branch is HEAD on when the commit is made?", "Does a branch you are not on move?"],
      },
    ),
    wrong: ["1\n2", "1\n1", "2\n2"],
  }),
  written({
    id: "br-switch-files",
    concept: "py.git-branches",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "br-switch",
    ...shell(
      lines([
        ...START,
        "git switch -q -c feature",
        "echo 2 > b.txt",
        "git add b.txt",
        'git commit -q -m "Two"',
        "git switch -q main",
        "ls",
        "git switch -q feature",
        "ls",
      ]),
      "a.txt\na.txt\nb.txt",
      {
        explanation:
          "b.txt is committed on feature only. Switching to main puts main's commit in the folder, which has only a.txt; switching back brings b.txt again.",
        hints: ["Which commit's files does the folder hold after each switch?"],
      },
    ),
    wrong: ["a.txt\nb.txt\na.txt\nb.txt", "a.txt\nb.txt\na.txt", "a.txt\na.txt"],
  }),
  written({
    id: "br-main-count",
    concept: "py.git-branches",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "br-branches",
    ...number("What does this session print?", 1, {
      code: lines([
        ...START,
        "git switch -q -c feature",
        "echo 2 >> a.txt",
        "git add a.txt",
        'git commit -q -m "Two"',
        "echo 3 >> a.txt",
        "git add a.txt",
        'git commit -q -m "Three"',
        "git switch -q main",
        "git log --oneline | wc -l",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "The two later commits moved feature forward, not main. main still names the first commit, whose history is just itself.",
      hints: ["Which branch moves when you commit?"],
    }),
    wrong: ["3", "2", "0"],
  }),
  written({
    id: "br-branch-count",
    concept: "py.git-branches",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "br-switch",
    ...number("What does this session print?", 3, {
      code: lines([...START, "git branch fix", "git switch -q -c feature", "git switch -q fix", "git branch | wc -l"]),
      lang: "shell",
      run: "stdout",
      explanation:
        "Three branches are made, main, fix and feature, and switching between them makes no more. git branch prints a line for each.",
      hints: ["Does git switch without -c make a branch?"],
    }),
    wrong: ["4", "2", "1"],
  }),
  written({
    id: "br-current",
    concept: "py.git-branches",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 55,
    slot: "br-switch",
    ...shell(
      lines([
        ...START,
        "git branch one",
        "git switch -q -c two",
        "echo 2 > b.txt",
        "git add b.txt",
        'git commit -q -m "Two"',
        "git switch -q one",
        "git branch --show-current",
        "ls",
      ]),
      "one\na.txt",
      {
        explanation:
          "one was made at the first commit, before b.txt was committed on two. Switching to one moves HEAD there and leaves only a.txt in the folder.",
        hints: ["Where was the branch one made?", "Which files does that commit hold?"],
      },
    ),
  }),
  written({
    id: "br-write-ancestors",
    concept: "py.git-branches",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "br-branches",
    ...program(
      "Define `ancestors(parents, commit)` that returns a list of every commit that `commit` can reach by following parents, itself included, each once and in order of name: its history. `parents` is a dictionary from each commit's id to the list of its parents' ids, empty for the first commit and two long for a merge commit.",
      {
        fileName: "history.py",
        starterCode: `def ancestors(parents, commit):
    return [commit] + parents[commit]
`,
        tests: `PARENTS = {
    "a": [],
    "b": ["a"],
    "c": ["b"],
    "d": ["b"],
    "e": ["c", "d"],
    "f": ["d"],
}


def test_a_line():
    expect_equal(ancestors(PARENTS, "c"), ["a", "b", "c"])


def test_through_a_merge():
    expect_equal(ancestors(PARENTS, "e"), ["a", "b", "c", "d", "e"])


def test_another_branch():
    expect_equal(ancestors(PARENTS, "f"), ["a", "b", "d", "f"])
    expect_equal(ancestors(PARENTS, "a"), ["a"])
`,
      },
      `def ancestors(parents, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(parents[at])
    return sorted(seen)
`,
      [
        "Keep a list of commits seen and a list of commits still to visit.",
        "Visiting a commit adds it to those seen and its parents to those to visit; skip any already seen.",
      ],
    ),
  }),
  written({
    id: "br-write-only-on",
    concept: "py.git-branches",
    mode: "reasoning",
    difficulty: 1,
    slot: "br-switch",
    ...program(
      "Define `only_on(parents, a, b)` that answers what `git log b..a` answers: the commits that `a` can reach and `b` cannot, as a sorted list. `parents` is a dictionary from each commit's id to the list of its parents' ids. Define a helper for the commits one commit can reach, itself included, if you like.",
      {
        fileName: "history.py",
        starterCode: `def only_on(parents, a, b):
    return [a]
`,
        tests: `PARENTS = {
    "a": [],
    "b": ["a"],
    "c": ["b"],
    "d": ["b"],
    "e": ["d"],
    "m": ["c", "e"],
}


def test_a_branch_ahead():
    expect_equal(only_on(PARENTS, "e", "c"), ["d", "e"])
    expect_equal(only_on(PARENTS, "c", "e"), ["c"])


def test_nothing_new():
    expect_equal(only_on(PARENTS, "b", "c"), [])


def test_after_a_merge():
    expect_equal(only_on(PARENTS, "m", "c"), ["d", "e", "m"])
    expect_equal(only_on(PARENTS, "c", "m"), [])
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


def only_on(parents, a, b):
    theirs = reach(parents, b)
    return sorted([c for c in reach(parents, a) if c not in theirs])
`,
      [
        "Work out everything a can reach, and everything b can reach.",
        "Keep the commits a can reach that are not among those b can reach, sorted.",
      ],
    ),
  }),

  // Merging.
  written({
    id: "br-ff",
    concept: "py.git-merge",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "br-merge",
    ...shell(
      lines([
        ...START,
        "git switch -q -c feature",
        "echo 2 > b.txt",
        "git add b.txt",
        'git commit -q -m "Two"',
        "git switch -q main",
        "git merge -q feature",
        "git rev-parse main feature | uniq | wc -l",
        "git log --oneline | wc -l",
      ]),
      "1\n2",
      {
        explanation:
          "main had nothing feature lacked, so the merge is a fast-forward: main moves to feature's commit, the same id, and no commit is made. main's history is the two commits.",
        hints: ["Did main have any commit feature lacked?", "Does a fast-forward make a commit?"],
      },
    ),
    wrong: ["2\n3", "1\n3", "2\n2"],
  }),
  written({
    id: "br-two-parents",
    concept: "py.git-merge",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "br-merge",
    ...number("What does this session print?", 2, {
      code: lines([
        ...START,
        "git switch -q -c feature",
        "echo f > f.txt",
        "git add f.txt",
        'git commit -q -m "Feature"',
        "git switch -q main",
        "echo m > m.txt",
        "git add m.txt",
        'git commit -q -m "Main"',
        'git merge -q -m "Merge" feature',
        "git cat-file -p HEAD | grep -c parent",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "Both branches have a commit the other lacks, so the merge makes a merge commit, whose parents are main's commit and feature's: 2.",
      hints: ["Could main simply move forward to feature's commit?"],
    }),
    wrong: ["1", "0", "3"],
  }),
  written({
    id: "br-merged-files",
    concept: "py.git-merge",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "br-merge",
    ...shell(
      lines([
        ...START,
        "git switch -q -c feature",
        "echo f > f.txt",
        "git add f.txt",
        'git commit -q -m "Feature"',
        "git switch -q main",
        "echo m > m.txt",
        "git add m.txt",
        'git commit -q -m "Main"',
        'git merge -q -m "Merge" feature',
        "ls",
      ]),
      "a.txt\nf.txt\nm.txt",
      {
        explanation:
          "Each side added a different file, so the merge commit holds both changes: a.txt from the start, f.txt from feature and m.txt from main.",
        hints: ["What did each branch change since they split?"],
      },
    ),
    wrong: ["a.txt\nm.txt", "a.txt\nf.txt", "f.txt\nm.txt"],
  }),
  written({
    id: "br-uu",
    concept: "py.git-merge",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "br-conflict",
    ...shell(
      lines([
        ...DIVERGE(["a", "B", "c"], ["a", "X", "c"]),
        'git merge -q -m "Merge" feature > /dev/null',
        "git status --short",
      ]),
      "UU f.txt",
      {
        explanation:
          "Both sides changed the second line, differently, so the merge stops with a conflict, and status marks the file UU.",
        hints: ["Did both branches change the same line?"],
      },
    ),
    wrong: ["MM f.txt", " M f.txt", "AA f.txt"],
  }),
  written({
    id: "br-markers",
    concept: "py.git-merge",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "br-conflict",
    ...shell(
      lines([...DIVERGE(["a", "b", "C"], ["a", "b", "Z"]), 'git merge -q -m "Merge" feature > /dev/null', "cat f.txt"]),
      "a\nb\n<<<<<<< HEAD\nZ\n=======\nC\n>>>>>>> feature",
      {
        explanation:
          "The lines both sides kept stay as they were. For the line both changed, the current branch's version, from HEAD, goes above the =======, and feature's below.",
        hints: ["Which side's version goes first?"],
      },
    ),
    wrong: [
      "a\nb\n<<<<<<< HEAD\nC\n=======\nZ\n>>>>>>> feature",
      "<<<<<<< HEAD\na\nb\nZ\n=======\na\nb\nC\n>>>>>>> feature",
      "a\nb\nZ\nC",
    ],
  }),
  written({
    id: "br-clean-lines",
    concept: "py.git-merge",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "br-conflict",
    ...shell(
      lines([...DIVERGE(["a", "b", "C"], ["A", "b", "c"]), 'git merge -q -m "Merge" feature > /dev/null', "cat f.txt"]),
      "A\nb\nC",
      {
        explanation:
          "main changed the first line and feature the third, with an unchanged line between, so there is no conflict: each changed line takes the side that changed it.",
        hints: ["Which lines did each side change?", "Are the changes next to each other?"],
      },
    ),
  }),
  written({
    id: "br-count-after",
    concept: "py.git-merge",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "br-merge",
    ...number("What does this session print?", 5, {
      code: lines([
        ...START,
        "git switch -q -c feature",
        "echo f > f.txt",
        "git add f.txt",
        'git commit -q -m "Feature"',
        "echo g > g.txt",
        "git add g.txt",
        'git commit -q -m "More"',
        "git switch -q main",
        "echo m > m.txt",
        "git add m.txt",
        'git commit -q -m "Main"',
        'git merge -q -m "Merge" feature',
        "git rev-list --count HEAD",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "git rev-list --count counts every commit HEAD can reach: the first, the two on feature, the one on main, and the merge commit itself: 5.",
      hints: ["Which commits can the merge commit reach through its two parents?"],
    }),
  }),
  written({
    id: "br-write-base",
    concept: "py.git-merge",
    mode: "reasoning",
    difficulty: 1,
    slot: "br-merge",
    ...program(
      "Define `merge_base(parents, a, b)` that returns the merge base of commits `a` and `b`: a commit both can reach, itself included, that no other such commit is newer than. Here a commit is newer than another if it can reach it. `parents` is a dictionary from each commit's id to the list of its parents' ids; assume the histories have exactly one merge base. Also define `can_fast_forward(parents, ours, theirs)`, which is True when merging `theirs` into `ours` is a fast-forward: `theirs` can reach `ours`, and they differ.",
      {
        fileName: "merge.py",
        starterCode: `def merge_base(parents, a, b):
    return a


def can_fast_forward(parents, ours, theirs):
    return False
`,
        tests: `PARENTS = {
    "a": [],
    "b": ["a"],
    "c": ["b"],
    "d": ["b"],
    "e": ["d"],
    "m": ["c", "e"],
    "n": ["m"],
}


def test_where_two_branches_split():
    expect_equal(merge_base(PARENTS, "c", "e"), "b")
    expect_equal(merge_base(PARENTS, "e", "c"), "b")


def test_one_inside_the_other():
    expect_equal(merge_base(PARENTS, "b", "e"), "b")
    expect_equal(merge_base(PARENTS, "n", "d"), "d")


def test_after_a_merge():
    expect_equal(merge_base(PARENTS, "n", "c"), "c")


def test_fast_forward():
    expect_equal(can_fast_forward(PARENTS, "b", "e"), True)
    expect_equal(can_fast_forward(PARENTS, "c", "e"), False)
    expect_equal(can_fast_forward(PARENTS, "e", "e"), False)
    expect_equal(can_fast_forward(PARENTS, "e", "b"), False)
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


def merge_base(parents, a, b):
    theirs = reach(parents, b)
    shared = [c for c in reach(parents, a) if c in theirs]
    for c in shared:
        newer = [d for d in shared if d != c and c in reach(parents, d)]
        if not newer:
            return c


def can_fast_forward(parents, ours, theirs):
    return ours != theirs and ours in reach(parents, theirs)
`,
      [
        "Start from the commits both can reach.",
        "Of those, the merge base is the one that no other shared commit can reach.",
        "A fast-forward needs theirs to reach ours.",
      ],
    ),
  }),
  written({
    id: "br-write-three-way",
    concept: "py.git-merge",
    mode: "reasoning",
    difficulty: 1,
    slot: "br-conflict",
    ...program(
      "Define `merge_lines(base, ours, theirs)`, a simpler rule than Git's, which also stops at changes that touch, for three lists of lines of the same length: a file at the merge base and on each side, where each side only changed lines, never added or removed any. It returns a pair `(merged, conflicts)`. For each line: if the two sides agree, take it; if only one side changed it from the base, take that side's; if both changed it differently, take ours and add its number, counting from 1, to the list `conflicts`.",
      {
        fileName: "merge.py",
        starterCode: `def merge_lines(base, ours, theirs):
    return list(ours), []
`,
        tests: `def test_each_side_changed_a_line():
    expect_equal(merge_lines(["a", "b", "c"], ["A", "b", "c"], ["a", "b", "C"]), (["A", "b", "C"], []))


def test_both_the_same():
    expect_equal(merge_lines(["a", "b"], ["x", "b"], ["x", "b"]), (["x", "b"], []))


def test_conflicts():
    expect_equal(merge_lines(["a", "b", "c"], ["a", "X", "Z"], ["a", "Y", "c"]), (["a", "X", "Z"], [2]))


def test_nothing_changed():
    expect_equal(merge_lines(["a"], ["a"], ["a"]), (["a"], []))
`,
      },
      `def merge_lines(base, ours, theirs):
    merged = []
    conflicts = []
    for n, (was, mine, yours) in enumerate(zip(base, ours, theirs), start=1):
        if mine == yours or yours == was:
            merged.append(mine)
        elif mine == was:
            merged.append(yours)
        else:
            merged.append(mine)
            conflicts.append(n)
    return merged, conflicts
`,
      [
        "zip(base, ours, theirs) gives the three versions of each line together.",
        "If theirs did not change a line, ours is right whether or not ours changed it.",
      ],
    ),
  }),
];
