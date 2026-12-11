import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for The command line and Git: five programs, each
 * marked by its tests, as the module's code questions are: a word counter
 * with a proper command line, a small shell over folders kept in Python, a
 * store that names files and commits by their hashes, the merge Git runs
 * when two branches meet, and the checks a push and a pull request make.
 */
export const python9: CapstoneSpec = {
  id: "python-9",
  kind: "mini",
  title: "A shell, a store and a merge",
  module: "python-9",
  closes: [
    "py.shell-paths",
    "py.shell-files",
    "py.shell-streams",
    "py.shell-pipes",
    "py.argv",
    "py.argparse",
    "py.git-commits",
    "py.git-objects",
    "py.git-branches",
    "py.git-merge",
    "py.git-remotes",
    "py.git-pull-requests",
  ],
  minutes: 130,
  dek: "Write a word counter that reads its command line with argparse and reports a missing file the way the shell expects, a small shell that keeps track of folders and paths, a store that names files and commits by their hashes, the three-way merge Git runs when two branches meet, and the checks a push and a pull request make before a branch moves.",
  brief: [
    "This mini-capstone closes the command line and Git module. It asks you to write, unaided, five programs that use what the module taught: paths and the working directory, files and folders from the shell, standard output, standard error and the exit status, pipelines of filters, sys.argv and argparse, Git's commits and the objects it names by their hashes, branches and merging, and remotes and pull requests.",
    "There are five parts:",
    [
      "1. **A word counter.** What `sort | uniq -c | sort -rn | head` answers, as one program with an argparse command line, errors on standard error and an exit status.",
      "2. **A small shell.** pwd, cd, mkdir, touch and ls over folders kept in Python, with absolute and relative paths.",
      "3. **A store of snapshots.** Files and commits named by the SHA-1 of what they hold, and a log that follows the parents back.",
      "4. **A three-way merge.** The merge base of two commits, a fast-forward when there is one, and otherwise a merge of every file, with the conflicts named.",
      "5. **A push and a pull request.** Whether a push may move a remote's branch, and the commits and files a pull request shows.",
    ].join("\n"),
    "Set aside about two hours and ten minutes. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. Every run starts in an empty folder of its own, and each test writes the files it needs before it calls your functions. The tests call your functions directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "counter",
      title: "A word counter",
      prompt: [
        "Define `main(argv)` for a program that prints the most common words of a text file, much as `sort | uniq -c | sort -rn | head` answers that question for lines. Read `argv`, the words after the program's name, with argparse: a file name, an option `--top` that is a whole number, 3 if it is left out, and a flag `--ignore-case`.",
        "Split the file's text into words with `split()`, putting each word in lower case first if `--ignore-case` is given. Print the `--top` most common words, one a line, as the count, a space and the word: the most common first, and words with the same count in the order `sorted()` puts them, capitals first. Return `0`.",
        "If there is no such file, print `count.py: no such file: ` and the name to standard error, print nothing to standard output, and return `1`. A wrong command line must end the program as argparse does.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "count.py",
        starterCode: `import argparse
import sys


def main(argv):
    return 0
`,
        tests: `import contextlib
import io


def run(argv):
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        status = main(argv)
    return status, out.getvalue(), err.getvalue()


def write(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_top_three_by_default():
    write("a.txt", "the cat and the dog and the bird\\n")
    expect_equal(run(["a.txt"]), (0, "3 the\\n2 and\\n1 bird\\n", ""))


def test_top_option_and_ties():
    write("b.txt", "b a c b a\\nd\\n")
    expect_equal(run(["--top", "2", "b.txt"]), (0, "2 a\\n2 b\\n", ""))
    expect_equal(run(["b.txt", "--top", "10"]), (0, "2 a\\n2 b\\n1 c\\n1 d\\n", ""))


def test_ignore_case():
    write("c.txt", "Go go GO stop\\n")
    expect_equal(run(["c.txt", "--ignore-case"]), (0, "3 go\\n1 stop\\n", ""))
    expect_equal(run(["c.txt", "--top", "1"]), (0, "1 GO\\n", ""))


def test_missing_file():
    expect_equal(run(["nope.txt"]), (1, "", "count.py: no such file: nope.txt\\n"))


def test_wrong_command_line():
    with contextlib.redirect_stderr(io.StringIO()):
        with expect_raises(SystemExit):
            main([])
        with expect_raises(SystemExit):
            main(["a.txt", "--top", "many"])
`,
        concepts: ["py.argparse", "py.argv", "py.shell-streams", "py.shell-pipes"],
      },
      solution: `import argparse
import sys


def main(argv):
    parser = argparse.ArgumentParser(prog="count.py")
    parser.add_argument("file")
    parser.add_argument("--top", type=int, default=3)
    parser.add_argument("--ignore-case", action="store_true")
    args = parser.parse_args(argv)
    try:
        with open(args.file) as f:
            text = f.read()
    except FileNotFoundError:
        print(f"count.py: no such file: {args.file}", file=sys.stderr)
        return 1
    if args.ignore_case:
        text = text.lower()
    counts = {}
    for word in text.split():
        counts[word] = counts.get(word, 0) + 1
    ranked = sorted([(-n, word) for word, n in counts.items()])
    for negative, word in ranked[: args.top]:
        print(-negative, word)
    return 0
`,
    },
    {
      id: "shell",
      title: "A small shell",
      prompt: [
        'Define `run(commands)` that runs a list of command lines, as a shell would, and returns everything they print as a list of strings, a line each. It starts in `"/home/arnav"`, and the only folders at the start are `/`, `/home` and `/home/arnav`; there are no files.',
        "It understands five commands. `pwd` prints the working directory. `cd path` moves to the folder the path names: a path that starts with `/` from the root, one that starts with `~` from `/home/arnav`, and any other from the working directory, where `.` stays put and `..` goes up a folder, but never above `/`. If there is no such folder, it prints `cd: no such folder: ` and the path as typed, and stays where it is. `mkdir path` makes a folder; `touch path` makes an empty file; you may assume the folder each goes in is there. `ls` prints the names in the working directory, folders and files, in order of name, one a line; `ls path` prints those in the folder the path names.",
        "Keep the folders and the files as lists of absolute paths, and write a helper that turns a path into an absolute one.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "shell.py",
        starterCode: `HOME = "/home/arnav"


def run(commands):
    printed = []
    return printed
`,
        tests: `def test_pwd_and_cd():
    expect_equal(run(["pwd", "cd ..", "pwd", "cd /", "pwd", "cd ~", "pwd"]), ["/home/arnav", "/home", "/", "/home/arnav"])


def test_make_and_list():
    commands = ["mkdir work", "cd work", "touch b.txt", "mkdir notes", "touch a.txt", "ls", "cd notes", "ls ..", "pwd"]
    expect_equal(run(commands), ["a.txt", "b.txt", "notes", "a.txt", "b.txt", "notes", "/home/arnav/work/notes"])


def test_relative_and_absolute_paths():
    commands = ["mkdir a", "mkdir a/b", "mkdir /home/arnav/c", "cd a/./b/../b", "pwd", "touch ../../c/x.txt", "ls ~/c", "ls /home"]
    expect_equal(run(commands), ["/home/arnav/a/b", "x.txt", "arnav"])


def test_never_above_the_root():
    expect_equal(run(["cd ../../../..", "pwd"]), ["/"])


def test_no_such_folder():
    expect_equal(run(["cd nowhere", "pwd", "touch f.txt", "cd f.txt", "pwd"]), ["cd: no such folder: nowhere", "/home/arnav", "cd: no such folder: f.txt", "/home/arnav"])
`,
        concepts: ["py.shell-paths", "py.shell-files"],
      },
      solution: `HOME = "/home/arnav"


def absolute(cwd, path):
    if path == "~" or path.startswith("~/"):
        path = HOME + path[1:]
    if not path.startswith("/"):
        path = cwd + "/" + path
    names = []
    for name in path.split("/"):
        if name == "" or name == ".":
            continue
        if name == "..":
            if names:
                names.pop()
        else:
            names.append(name)
    return "/" + "/".join(names)


def inside(folder, path):
    start = folder.rstrip("/") + "/"
    return path != folder and path.startswith(start) and "/" not in path[len(start):]


def run(commands):
    folders = ["/", "/home", HOME]
    files = []
    cwd = HOME
    printed = []
    for line in commands:
        words = line.split()
        name = words[0]
        target = absolute(cwd, words[1]) if len(words) > 1 else cwd
        if name == "pwd":
            printed.append(cwd)
        elif name == "cd":
            if target in folders:
                cwd = target
            else:
                printed.append(f"cd: no such folder: {words[1]}")
        elif name == "mkdir":
            if target not in folders:
                folders.append(target)
        elif name == "touch":
            if target not in files:
                files.append(target)
        elif name == "ls":
            names = [p.rsplit("/", 1)[1] for p in folders + files if inside(target, p)]
            printed.extend(sorted(names))
    return printed
`,
    },
    {
      id: "store",
      title: "A store of snapshots",
      prompt: [
        "Write a store of snapshots that names everything by a hash of what it holds, as Git does, in a simpler form. Use `hashlib.sha1(data).hexdigest()` for every hash.",
        '`blob_id(text)` is Git\'s id for a file holding `text`: the SHA-1 of the bytes of `"blob "`, the length of the text in bytes, a zero byte `"\\0"`, and the text. `tree_id(files)`, for a dictionary from file name to text, is the SHA-1 of a text with a line for each file, in order of name, of the name, a space and its `blob_id`, each line ending in a newline.',
        '`commit(store, files, parent, message)` makes a commit of the dictionary `files` whose parent is the id `parent`, or `None` for a first commit. Its text is `"tree "` and the tree id, a newline, then, if it has a parent, `"parent "`, the parent\'s id and a newline, then an empty line, then the message and a newline; its id is the SHA-1 of that text. It stores `(parent, message, files)` under the id in the dictionary `store`, keeping a copy of `files`, and returns the id. `log(store, head)` returns the messages of `head` and every commit before it, following parents, newest first.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "store.py",
        starterCode: `import hashlib


def blob_id(text):
    pass


def tree_id(files):
    pass


def commit(store, files, parent, message):
    pass


def log(store, head):
    return []
`,
        tests: `import hashlib


def sha(text):
    return hashlib.sha1(text.encode()).hexdigest()


def test_blobs_as_git_names_them():
    expect_equal(blob_id("snapshot\\n"), "8ab67f2e70cc4bf7cc4a0c1f84e8aea1e12039c9")
    expect_equal(blob_id("naïve café\\n"), "97d20a70b85b567e4127095837ba41fc3ccdfa49")


def test_trees():
    files = {"b.txt": "2\\n", "a.txt": "1\\n"}
    one, two = blob_id("1\\n"), blob_id("2\\n")
    expect_equal(tree_id(files), sha(f"a.txt {one}\\nb.txt {two}\\n"))
    expect_equal(tree_id({"a.txt": "1\\n", "b.txt": "2\\n"}), tree_id(files))


def test_a_first_commit_and_the_next():
    store = {}
    files = {"a.txt": "1\\n"}
    first = commit(store, files, None, "One")
    expect_equal(first, sha(f"tree {tree_id(files)}\\n\\nOne\\n"))
    files["a.txt"] = "2\\n"
    second = commit(store, files, first, "Two")
    expect_equal(second, sha(f"tree {tree_id(files)}\\nparent {first}\\n\\nTwo\\n"))
    expect_equal(store[first], (None, "One", {"a.txt": "1\\n"}))
    expect_equal(log(store, second), ["Two", "One"])


def test_history_fixes_the_id():
    a, b = {}, {}
    one = commit(a, {"f": "x"}, None, "Start")
    expect_equal(commit(b, {"f": "x"}, None, "Start"), one)
    changed = commit(b, {"f": "x"}, None, "Begin")
    expect_equal(commit(a, {"f": "y"}, one, "Next") == commit(b, {"f": "y"}, changed, "Next"), False)
`,
        concepts: ["py.git-objects", "py.git-commits"],
      },
      solution: `import hashlib


def sha(data):
    return hashlib.sha1(data).hexdigest()


def blob_id(text):
    data = text.encode()
    return sha(f"blob {len(data)}\\0".encode() + data)


def tree_id(files):
    lines = [f"{name} {blob_id(files[name])}\\n" for name in sorted(files)]
    return sha("".join(lines).encode())


def commit(store, files, parent, message):
    text = f"tree {tree_id(files)}\\n"
    if parent is not None:
        text += f"parent {parent}\\n"
    text += f"\\n{message}\\n"
    key = sha(text.encode())
    store[key] = (parent, message, dict(files))
    return key


def log(store, head):
    messages = []
    at = head
    while at is not None:
        parent, message, files = store[at]
        messages.append(message)
        at = parent
    return messages
`,
    },
    {
      id: "merge",
      title: "A three-way merge",
      prompt: [
        "Define `merge(commits, ours, theirs)`, which merges the commit `theirs` into the commit `ours` by a simpler rule than `git merge`'s: file by file, never inside a file. `commits` is a dictionary from each commit's id to a pair `(parents, files)`: a list of its parents' ids, and a dictionary from file name to text. Return a pair `(files, conflicts)`.",
        "If `ours` can reach `theirs`, there is nothing to merge: return a copy of `ours`'s files and no conflicts. If `theirs` can reach `ours`, it is a fast-forward: return a copy of `theirs`'s files and no conflicts. Otherwise find the merge base, the commit both can reach that no other such commit can reach (assume there is exactly one), and merge every file named in any of the three. Take a file as absent, `None`, where a commit has no such file: if both sides hold the same, take it; if only one side differs from the base, take that side's; if both differ from the base and from each other, take ours and add the file's name to the conflicts. Return the files that are not absent, and the conflicts in order of name.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "merge.py",
        starterCode: `def merge(commits, ours, theirs):
    return dict(commits[ours][1]), []
`,
        tests: `BASE = {"a.txt": "1\\n", "b.txt": "1\\n", "c.txt": "1\\n"}

COMMITS = {
    "o": ([], BASE),
    "f1": (["o"], {**BASE, "a.txt": "feature\\n"}),
    "f2": (["f1"], {**BASE, "a.txt": "feature\\n", "new.txt": "added\\n"}),
    "m1": (["o"], {**BASE, "b.txt": "main\\n"}),
    "m2": (["m1"], {"a.txt": "1\\n", "b.txt": "main\\n"}),
    "x": (["o"], {**BASE, "b.txt": "other\\n", "a.txt": "feature\\n"}),
    "j": (["m1", "f1"], {**BASE, "a.txt": "feature\\n", "b.txt": "main\\n"}),
    "k": (["j"], {**BASE, "a.txt": "feature\\n", "b.txt": "main\\n", "c.txt": "2\\n"}),
    "f3": (["f2"], {**BASE, "new.txt": "added\\n"}),
    "y1": (["o"], {"c.txt": "y\\n", "a.txt": "y\\n", "b.txt": "1\\n"}),
    "y2": (["o"], {"c.txt": "z\\n", "a.txt": "z\\n", "b.txt": "1\\n"}),
}


def test_up_to_date_and_fast_forward():
    expect_equal(merge(COMMITS, "f2", "f1"), (COMMITS["f2"][1], []))
    expect_equal(merge(COMMITS, "o", "f2"), (COMMITS["f2"][1], []))


def test_changes_on_both_sides():
    files, conflicts = merge(COMMITS, "m1", "f2")
    expect_equal(files, {"a.txt": "feature\\n", "b.txt": "main\\n", "c.txt": "1\\n", "new.txt": "added\\n"})
    expect_equal(conflicts, [])


def test_a_file_removed_on_one_side():
    files, conflicts = merge(COMMITS, "m2", "f1")
    expect_equal(files, {"a.txt": "feature\\n", "b.txt": "main\\n"})
    expect_equal(conflicts, [])


def test_conflicts():
    files, conflicts = merge(COMMITS, "m1", "x")
    expect_equal(files, {"a.txt": "feature\\n", "b.txt": "main\\n", "c.txt": "1\\n"})
    expect_equal(conflicts, ["b.txt"])


def test_after_an_earlier_merge():
    files, conflicts = merge(COMMITS, "k", "f2")
    expect_equal(files, {"a.txt": "feature\\n", "b.txt": "main\\n", "c.txt": "2\\n", "new.txt": "added\\n"})
    expect_equal(conflicts, [])


def test_the_nearest_base():
    files, conflicts = merge(COMMITS, "k", "f3")
    expect_equal(files, {"a.txt": "1\\n", "b.txt": "main\\n", "c.txt": "2\\n", "new.txt": "added\\n"})
    expect_equal(conflicts, [])


def test_conflicts_in_order_of_name():
    files, conflicts = merge(COMMITS, "y1", "y2")
    expect_equal(files, {"a.txt": "y\\n", "b.txt": "1\\n", "c.txt": "y\\n"})
    expect_equal(conflicts, ["a.txt", "c.txt"])


def test_the_commits_are_left_as_they_were():
    merge(COMMITS, "m1", "f2")
    expect_equal(COMMITS["m1"][1], {**BASE, "b.txt": "main\\n"})
`,
        concepts: ["py.git-merge", "py.git-branches"],
      },
      solution: `def reach(commits, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(commits[at][0])
    return seen


def merge(commits, ours, theirs):
    if theirs in reach(commits, ours):
        return dict(commits[ours][1]), []
    if ours in reach(commits, theirs):
        return dict(commits[theirs][1]), []
    other = reach(commits, theirs)
    shared = [c for c in reach(commits, ours) if c in other]
    for c in shared:
        if not [d for d in shared if d != c and c in reach(commits, d)]:
            base = c
    was, mine, yours = commits[base][1], commits[ours][1], commits[theirs][1]
    names = []
    for side in (was, mine, yours):
        for name in side:
            if name not in names:
                names.append(name)
    files = {}
    conflicts = []
    for name in sorted(names):
        b, o, t = was.get(name), mine.get(name), yours.get(name)
        if o == t or t == b:
            kept = o
        elif o == b:
            kept = t
        else:
            kept = o
            conflicts.append(name)
        if kept is not None:
            files[name] = kept
    return files, conflicts
`,
    },
    {
      id: "remote",
      title: "A push and a pull request",
      prompt: [
        "Define two functions over a history kept as part 4 keeps it: `commits` is a dictionary from each commit's id to a pair `(parents, files)`, a list of its parents' ids and a dictionary from file name to text, and a commit's first parent is the branch it was made on.",
        '`push(commits, remote, branch, commit)` pushes `commit` to the branch `branch` of a remote whose branches are the dictionary `remote`, from name to commit id. If the remote has no such branch, add it and return `"new branch"`; if it already names `commit`, return `"up to date"`; if `commit` can reach the commit it names, move it to `commit` and return `"fast-forward"`; otherwise leave `remote` as it was and return `"rejected"`.',
        "`review(commits, base, head)` returns a pair: the commits a pull request to merge `head` into `base` shows, and the files it changes. The commits are found by starting at `head` and following first parents until a commit `base` can reach, and are listed oldest first. The files are those that differ between the merge base of the two, the commit both can reach that no other such commit can reach, and `head`, in order of name: a file differs if one side has it and the other does not, or both have it with different text.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "hosting.py",
        starterCode: `def push(commits, remote, branch, commit):
    remote[branch] = commit
    return "fast-forward"


def review(commits, base, head):
    return [head], sorted(commits[head][1])
`,
        tests: `COMMITS = {
    "o": ([], {"a.txt": "1"}),
    "f1": (["o"], {"a.txt": "1", "test.py": "t"}),
    "f2": (["f1"], {"a.txt": "2", "test.py": "t"}),
    "m1": (["o"], {"a.txt": "1", "b.txt": "b"}),
    "m2": (["m1"], {"b.txt": "b"}),
    "u": (["f2", "m2"], {"b.txt": "b", "test.py": "t", "a.txt": "2"}),
    "f3": (["u"], {"b.txt": "b", "test.py": "tt", "a.txt": "2"}),
    "j": (["m2", "f2"], {"b.txt": "b", "test.py": "t", "a.txt": "2"}),
}


def test_a_new_branch():
    remote = {"main": "m1"}
    expect_equal(push(COMMITS, remote, "feature", "f2"), "new branch")
    expect_equal(remote, {"main": "m1", "feature": "f2"})


def test_up_to_date_and_fast_forward():
    remote = {"main": "m2"}
    expect_equal(push(COMMITS, remote, "main", "m2"), "up to date")
    expect_equal(push(COMMITS, remote, "main", "j"), "fast-forward")
    expect_equal(remote, {"main": "j"})


def test_turned_away():
    remote = {"main": "m2", "feature": "f3"}
    expect_equal(push(COMMITS, remote, "main", "f2"), "rejected")
    expect_equal(push(COMMITS, remote, "feature", "f2"), "rejected")
    expect_equal(remote, {"main": "m2", "feature": "f3"})


def test_a_request():
    expect_equal(review(COMMITS, "o", "f2"), (["f1", "f2"], ["a.txt", "test.py"]))


def test_after_main_moved_on():
    expect_equal(review(COMMITS, "m2", "f2"), (["f1", "f2"], ["a.txt", "test.py"]))


def test_after_bringing_main_in():
    expect_equal(review(COMMITS, "m2", "u"), (["f1", "f2", "u"], ["a.txt", "test.py"]))
    expect_equal(review(COMMITS, "m2", "f3"), (["f1", "f2", "u", "f3"], ["a.txt", "test.py"]))


def test_nothing_to_merge():
    expect_equal(review(COMMITS, "j", "f2"), ([], []))
`,
        concepts: ["py.git-remotes", "py.git-pull-requests"],
      },
      solution: `def reach(commits, commit):
    seen = []
    waiting = [commit]
    while waiting:
        at = waiting.pop()
        if at not in seen:
            seen.append(at)
            waiting.extend(commits[at][0])
    return seen


def push(commits, remote, branch, commit):
    if branch not in remote:
        remote[branch] = commit
        return "new branch"
    if remote[branch] == commit:
        return "up to date"
    if remote[branch] in reach(commits, commit):
        remote[branch] = commit
        return "fast-forward"
    return "rejected"


def review(commits, base, head):
    known = reach(commits, base)
    shown = []
    at = head
    while at not in known:
        shown.append(at)
        at = commits[at][0][0]
    ahead = reach(commits, head)
    shared = [c for c in known if c in ahead]
    for c in shared:
        if not [d for d in shared if d != c and c in reach(commits, d)]:
            split = c
    was, now = commits[split][1], commits[head][1]
    names = list(was) + [name for name in now if name not in was]
    changed = sorted([name for name in names if was.get(name) != now.get(name)])
    return shown[::-1], changed
`,
    },
  ],
};
