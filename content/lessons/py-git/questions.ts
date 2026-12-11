import "server-only";
import { number, program, shell, word } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Git: snapshots and history, each served as written. */
export const questions = [
  // Commits.
  written({
    id: "gt-untracked",
    concept: "py.git-commits",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gt-stages",
    ...shell(lines(["git init -q", "echo a > f.txt", "git status --short"]), "?? f.txt", {
      explanation: "The file is in the folder but has never been added, so Git does not track it yet: ??.",
      hints: ["Has f.txt been added?"],
    }),
    wrong: ["A  f.txt", " M f.txt", "M  f.txt"],
  }),
  written({
    id: "gt-added-modified",
    concept: "py.git-commits",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "gt-stages",
    ...shell(
      lines(["git init -q", "echo a > f.txt", "git add f.txt", "echo b >> f.txt", "git status --short"]),
      "AM f.txt",
      {
        explanation:
          "The staging area holds the file as it was when added, and there is no commit yet: A. The folder has changed since: M.",
        hints: ["Compare the staging area with the last commit, then the folder with the staging area."],
      },
    ),
    wrong: ["A  f.txt", "?? f.txt", " M f.txt"],
  }),
  written({
    id: "gt-staged-change",
    concept: "py.git-commits",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "gt-stages",
    ...shell(
      lines([
        "git init -q",
        "echo a > f.txt",
        "git add f.txt",
        'git commit -q -m "First"',
        "echo b > f.txt",
        "git add f.txt",
        "git status --short",
      ]),
      "M  f.txt",
      {
        explanation:
          "The staging area now differs from the last commit, M, and the folder matches the staging area, a space.",
        hints: ["Is the change staged?", "Does the folder differ from the staging area?"],
      },
    ),
    wrong: [" M f.txt", "A  f.txt", "MM f.txt"],
  }),
  written({
    id: "gt-part-staged",
    concept: "py.git-commits",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "gt-stages",
    ...shell(
      lines([
        "git init -q",
        "echo 1 > a.txt",
        "echo 1 > b.txt",
        "git add .",
        'git commit -q -m "Start"',
        "echo 2 > a.txt",
        "echo 2 > b.txt",
        "git add a.txt",
        'git commit -q -m "Change a"',
        "git status --short",
      ]),
      " M b.txt",
      {
        explanation:
          "Only a.txt was staged, so only its change went into the commit. b.txt still differs in the folder, unstaged: a space, then M.",
        hints: ["Which change did the second commit hold?"],
      },
    ),
    wrong: ["M  b.txt", " M a.txt\n M b.txt", "?? b.txt"],
  }),
  written({
    id: "gt-restore",
    concept: "py.git-commits",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "gt-history",
    ...shell(
      lines([
        "git init -q",
        "echo one > f.txt",
        "git add f.txt",
        'git commit -q -m "One"',
        "echo two > f.txt",
        "git restore f.txt",
        "cat f.txt",
      ]),
      "one",
      {
        explanation:
          "git restore puts the staged version back in the folder, throwing the edit away. The staged version is the committed one.",
        hints: ["What does git restore put back in the folder?"],
      },
    ),
    wrong: ["two", "one\ntwo", "f.txt"],
  }),
  written({
    id: "gt-snapshot-staged",
    concept: "py.git-commits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gt-history",
    ...shell(
      lines([
        "git init -q",
        "echo 1 > n.txt",
        "git add n.txt",
        "echo 2 > n.txt",
        'git commit -q -m "First"',
        "git show HEAD:n.txt",
        "cat n.txt",
      ]),
      "1\n2",
      {
        explanation:
          "A commit holds the staging area, which has n.txt as it was when added, 1. The folder holds the later edit, 2, which was never staged.",
        hints: ["What was in the staging area when the commit was made?"],
      },
    ),
  }),
  written({
    id: "gt-count-status",
    concept: "py.git-commits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gt-history",
    ...number("What does this session print?", 4, {
      code: lines([
        "git init -q",
        "echo 1 > a.txt",
        "echo 1 > b.txt",
        "git add .",
        'git commit -q -m "Start"',
        "echo 2 > a.txt",
        "echo 3 > c.txt",
        "git add a.txt",
        "echo 4 > b.txt",
        "echo 5 > d.txt",
        "git status --short | wc -l",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "Each file that differs anywhere gets one line: a.txt, changed and staged; b.txt, changed and not staged; and c.txt and d.txt, new and never added. That is 4 lines.",
      hints: [
        "List each file and whether it differs anywhere.",
        "Is a file that is staged and unchanged since still listed?",
      ],
    }),
  }),
  written({
    id: "gt-write-status",
    concept: "py.git-commits",
    mode: "reasoning",
    difficulty: 1,
    slot: "gt-stages",
    ...program(
      'Define `status_lines(head, index, work)` that works out `git status --short`. Each argument is a dictionary from file name to what the file holds: in the last commit, in the staging area, and in the folder. Assume no file is deleted. For each file in the staging area or the last commit, in order of name, give two letters, a space and the name, if either letter is not a space; then, in order of name, `"?? name"` for each file in the folder that is in neither of the others. The first letter is `A` if the file is staged but not in the last commit, `M` if it is in both but differs, and a space if it is the same; the second is `M` if the folder differs from the staging area and a space if not.',
      {
        fileName: "status.py",
        starterCode: `def status_lines(head, index, work):
    return [f"?? {name}" for name in sorted(work)]
`,
        tests: `def test_untracked_and_added():
    expect_equal(status_lines({}, {"a.py": "x"}, {"a.py": "x", "b.py": "y"}), ["A  a.py", "?? b.py"])


def test_untracked_files_come_last():
    expect_equal(status_lines({}, {"z.py": "1"}, {"a.py": "1", "z.py": "1"}), ["A  z.py", "?? a.py"])


def test_both_letters():
    expect_equal(status_lines({}, {"a.py": "1"}, {"a.py": "2"}), ["AM a.py"])
    expect_equal(status_lines({"a.py": "1"}, {"a.py": "2"}, {"a.py": "3"}), ["MM a.py"])


def test_unchanged_files_are_left_out():
    head = {"a.py": "1", "b.py": "1"}
    expect_equal(status_lines(head, {"a.py": "1", "b.py": "2"}, {"a.py": "3", "b.py": "2"}), [" M a.py", "M  b.py"])
    expect_equal(status_lines(head, dict(head), dict(head)), [])
`,
      },
      `def status_lines(head, index, work):
    out = []
    for name in sorted(list(head) + [n for n in index if n not in head]):
        if name not in head:
            first = "A"
        elif head[name] != index[name]:
            first = "M"
        else:
            first = " "
        second = "M" if work[name] != index[name] else " "
        if first != " " or second != " ":
            out.append(f"{first}{second} {name}")
    for name in sorted(work):
        if name not in index and name not in head:
            out.append(f"?? {name}")
    return out
`,
      [
        "Go through the tracked files first, those in the staging area or the last commit, then the untracked ones.",
        "Work out the two letters separately, then keep the line only if one of them is a letter.",
      ],
    ),
  }),
  written({
    id: "gt-write-log",
    concept: "py.git-commits",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "gt-history",
    ...program(
      "Define `log_lines(commits, head)` that works out `git log --oneline`. `commits` is a dictionary from a commit's id to a pair `(parent, message)`, where `parent` is the id of the commit before it, or `None` for the first commit. Starting from the id `head` and following parents back to the first commit, return a line for each commit, newest first: the first 7 characters of its id, a space, and its message.",
      {
        fileName: "log.py",
        starterCode: `def log_lines(commits, head):
    return [head[:7] + " " + commits[head][1]]
`,
        tests: `COMMITS = {
    "6edf2105c1": (None, "Add a.py"),
    "91b0c33e7d": ("6edf2105c1", "Add y"),
    "c4d2aa017e": ("91b0c33e7d", "Fix y"),
    "ffff000011": ("6edf2105c1", "Another branch"),
}


def test_newest_first():
    expect_equal(log_lines(COMMITS, "c4d2aa017e"), ["c4d2aa0 Fix y", "91b0c33 Add y", "6edf210 Add a.py"])


def test_only_the_history_of_head():
    expect_equal(log_lines(COMMITS, "ffff000011"), ["ffff000 Another branch", "6edf210 Add a.py"])


def test_first_commit_alone():
    expect_equal(log_lines(COMMITS, "6edf2105c1"), ["6edf210 Add a.py"])
`,
      },
      `def log_lines(commits, head):
    out = []
    at = head
    while at is not None:
        parent, message = commits[at]
        out.append(f"{at[:7]} {message}")
        at = parent
    return out
`,
      ["Keep the id you are at, and loop until it is None.", "Each step, add a line, then move to the parent."],
    ),
  }),

  // Objects.
  written({
    id: "gt-same-blob",
    concept: "py.git-objects",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gt-objects",
    ...number("What does this session print?", 1, {
      code: lines(["echo hi > a.txt", "echo hi > b.txt", "git hash-object a.txt b.txt | sort | uniq | wc -l"]),
      lang: "shell",
      run: "stdout",
      explanation:
        "A blob's id depends only on what the file holds. Both files hold hi, so both ids are the same, and uniq leaves one line.",
      hints: ["Does a file's name go into its blob id?"],
    }),
    wrong: ["2", "0", "4"],
  }),
  written({
    id: "gt-change-back",
    concept: "py.git-objects",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gt-objects",
    ...number("What does this session print?", 0, {
      code: lines([
        "git init -q",
        "echo same > f.txt",
        "git add f.txt",
        'git commit -q -m "Keep"',
        "echo different > f.txt",
        "echo same > f.txt",
        "git status --short | wc -l",
      ]),
      lang: "shell",
      run: "stdout",
      explanation:
        "Git compares what files hold, not what was done to them. f.txt holds exactly what it held at the commit, so nothing differs and status prints no lines.",
      hints: ["What does f.txt hold at the end, compared with the commit?"],
    }),
    wrong: ["1", "2", "3"],
  }),
  written({
    id: "gt-cat-type",
    concept: "py.git-objects",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "gt-objects",
    ...shell(
      lines(["git init -q", "echo x > f.txt", "git add f.txt", 'git commit -q -m "One"', "git cat-file -t HEAD"]),
      "commit",
      {
        explanation: "HEAD names the commit you are on, so its object is a commit.",
        hints: ["What does HEAD name?"],
      },
    ),
    wrong: ["tree", "blob", "main"],
  }),
  written({
    id: "gt-parents",
    concept: "py.git-objects",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "gt-commit-ids",
    ...shell(
      lines([
        "git init -q",
        "echo 1 > f.txt",
        "git add f.txt",
        'git commit -q -m "One"',
        "echo 2 > f.txt",
        "git add f.txt",
        'git commit -q -m "Two"',
        "git cat-file -p HEAD~1 | grep -c parent",
        "git cat-file -p HEAD | grep -c parent",
      ]),
      "0\n1",
      {
        explanation:
          "HEAD~1 is the first commit, which has no commit before it, so no parent line. HEAD, the second, has one parent: the first.",
        hints: ["Which commit is HEAD~1?", "Does the first commit have a parent?"],
      },
    ),
    wrong: ["1\n1", "1\n2", "0\n0"],
  }),
  written({
    id: "gt-rewrite",
    concept: "py.git-objects",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "gt-commit-ids",
    ...number(
      "A history has 4 commits, one after another. You change the message of the 2nd commit and make each later commit again on top of it, with the same files and messages. How many of the 4 commits end up with a different id?",
      3,
      {
        check: "4 - 1",
        explanation:
          "The 2nd commit's message changes, so its id does. The 3rd holds the 2nd's id as its parent, so its content and id change too, and the same for the 4th. Only the 1st is untouched: 3 change.",
        hints: ["What does each commit hold the id of?"],
      },
    ),
    wrong: ["1", "2", "4"],
  }),
  written({
    id: "gt-same-tree",
    concept: "py.git-objects",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gt-commit-ids",
    ...shell(
      lines([
        "git init -q",
        "echo x > f.txt",
        "git add f.txt",
        'git commit -q -m "One"',
        'git commit -q --allow-empty -m "Two"',
        "git rev-parse HEAD^{tree} HEAD~1^{tree} | uniq | wc -l",
        "git rev-parse HEAD HEAD~1 | uniq | wc -l",
      ]),
      "1\n2",
      {
        explanation:
          "git rev-parse prints the ids it is given. The two commits hold the same files, so one tree: 1 line after uniq. Their messages and parents differ, so two commit ids: 2.",
        hints: ["Did any file change between the commits?", "What else goes into a commit's id?"],
      },
    ),
  }),
  written({
    id: "gt-tree-entry",
    concept: "py.git-objects",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "gt-objects",
    ...shell(
      lines([
        "git init -q",
        "echo x > f.txt",
        "git add f.txt",
        'git commit -q -m "One"',
        "git cat-file -t HEAD^{tree}",
        "git cat-file -t HEAD:f.txt",
      ]),
      "tree\nblob",
      {
        explanation:
          "HEAD^{tree} is the tree the commit holds, the folder; HEAD:f.txt is the file in it, whose content is a blob.",
        hints: ["Which kind of object is a folder? A file's content?"],
      },
    ),
  }),
  written({
    id: "gt-write-blob",
    concept: "py.git-objects",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "gt-objects",
    ...program(
      'Define `blob_id(text)` that returns the id Git gives a file holding `text`, as `git hash-object` prints it: the SHA-1, in hexadecimal, of the bytes of `"blob "`, then the length of the text in bytes, as digits, then a zero byte, `"\\0"`, then the text itself. Use `text.encode()` for the bytes and `hashlib.sha1(data).hexdigest()` for the hash.',
      {
        fileName: "objects.py",
        starterCode: `import hashlib


def blob_id(text):
    return hashlib.sha1(text.encode()).hexdigest()
`,
        tests: `def test_known_ids():
    expect_equal(blob_id("hello\\n"), "ce013625030ba8dba906f756967f9e9ca394464a")
    expect_equal(blob_id(""), "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391")


def test_length_in_bytes():
    expect_equal(blob_id("café\\n"), "572eb43fe8e34fb87d01c69e01151ff696022924")
`,
      },
      `import hashlib


def blob_id(text):
    data = text.encode()
    header = f"blob {len(data)}\\0".encode()
    return hashlib.sha1(header + data).hexdigest()
`,
      [
        "Turn the text into bytes first, and count the bytes, not the characters.",
        "Build the header as text, then encode it.",
      ],
    ),
  }),
  written({
    id: "gt-write-store",
    concept: "py.git-objects",
    mode: "reasoning",
    difficulty: 1,
    slot: "gt-commit-ids",
    ...program(
      "Write a store that names content by its hash, as Git does. `put(store, text)` puts `text` in the dictionary `store` under its id, the SHA-1 of `text.encode()` in hexadecimal, and returns the id; putting the same text twice keeps one entry. `find(store, prefix)` returns the one full id in `store` that starts with `prefix`, as Git reads a short id; it raises `KeyError` if no id starts with it, and `ValueError` if more than one does.",
      {
        fileName: "store.py",
        starterCode: `import hashlib


def put(store, text):
    store[text] = text
    return text


def find(store, prefix):
    return prefix
`,
        tests: `import hashlib


def test_named_by_content():
    store = {}
    a = put(store, "hello")
    expect_equal(a, hashlib.sha1(b"hello").hexdigest())
    expect_equal(put(store, "hello"), a)
    expect_equal(len(store), 1)
    expect_equal(store[a], "hello")


def test_find_by_prefix():
    store = {}
    a = put(store, "one")
    b = put(store, "two")
    expect_equal(find(store, a[:7]), a)
    expect_equal(find(store, b[:4]), b)


def test_missing_and_ambiguous():
    store = {"abc123": "x", "abd456": "y"}
    with expect_raises(KeyError):
        find(store, "ff")
    with expect_raises(ValueError):
        find(store, "ab")
    expect_equal(find(store, "abd"), "abd456")
`,
      },
      `import hashlib


def put(store, text):
    key = hashlib.sha1(text.encode()).hexdigest()
    store[key] = text
    return key


def find(store, prefix):
    matches = [key for key in store if key.startswith(prefix)]
    if not matches:
        raise KeyError(prefix)
    if len(matches) > 1:
        raise ValueError(prefix)
    return matches[0]
`,
      [
        "put works out the id first, then stores the text under it.",
        "find collects every id that starts with the prefix, then decides by how many there are.",
      ],
    ),
  }),
  written({
    id: "gt-word-kind",
    concept: "py.git-objects",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "gt-objects",
    ...word("Which kind of Git object holds a folder's list of names, each with the id of what it names?", "tree", {
      explanation:
        "A tree is a folder: each name in it with the id of its blob, for a file, or of another tree, for a folder inside it.",
      hints: ["Blobs hold what a file holds. What holds the names?"],
    }),
    wrong: ["blob", "commit", "branch"],
  }),
];
