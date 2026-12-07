import "server-only";
import { number, program, shell, word } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A Python expression for the folder an absolute path names, with . and .. worked out. */
const normal = (path: string) => `__import__("posixpath").normpath(${JSON.stringify(path)})`;

/** The questions written for The shell and its files, each served as written. */
export const questions = [
  // The working directory and paths.
  written({
    id: "sh-up-ls",
    concept: "py.shell-paths",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sh-where",
    ...shell(lines(["mkdir -p school/maths/notes", "cd school/maths/notes", "cd ..", "ls"]), "notes", {
      explanation:
        "cd .. goes up one folder, from notes to maths. ls then lists what maths holds, which is the folder notes.",
      hints: ["Which folder is the shell in after cd ..?", "ls lists the folder you are in."],
    }),
    wrong: ["maths", "school", "maths\nnotes"],
  }),
  written({
    id: "sh-abs-from",
    concept: "py.shell-paths",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sh-relative",
    ...word(
      "You are in /home/arnav/work/maths. Which absolute path does ../python/test.py name?",
      "/home/arnav/work/python/test.py",
      {
        check: normal("/home/arnav/work/maths/../python/test.py"),
        explanation: "The .. goes up from maths to work. Then python, then test.py: /home/arnav/work/python/test.py.",
        hints: ["Where does .. take you from /home/arnav/work/maths?"],
      },
    ),
    wrong: ["/home/arnav/work/maths/python/test.py", "/home/arnav/python/test.py", "/python/test.py"],
  }),
  written({
    id: "sh-home",
    concept: "py.shell-paths",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sh-relative",
    ...word(
      "Your home folder is /home/arnav, and you are in /etc. Which absolute path does ~/work/../notes name?",
      "/home/arnav/notes",
      {
        check: normal("/home/arnav/work/../notes"),
        explanation:
          "A path that starts with ~ starts from home, wherever you are: /home/arnav, into work, back up with .., then notes.",
        hints: ["Does /etc matter to a path that starts with ~?"],
      },
    ),
    wrong: ["/etc/notes", "/home/arnav/work/notes", "/notes"],
  }),
  written({
    id: "sh-dot",
    concept: "py.shell-paths",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sh-relative",
    ...shell(lines(["mkdir -p a/b/c", "cd a/./b/..", "ls"]), "b", {
      explanation:
        "Read the path a name at a time: into a, stay put for ., into b, then up again for ..: the shell is in a, which holds b.",
      hints: ["What does . do in a path?", "Where does the .. at the end take you?"],
    }),
    wrong: ["c", "a", "a\nb"],
  }),
  written({
    id: "sh-root-up",
    concept: "py.shell-paths",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 45,
    slot: "sh-relative",
    ...word("You are in /home. What is the absolute path of the folder you are in after cd ../../..?", "/", {
      check: normal("/home/../../.."),
      explanation:
        "The first .. goes from /home up to the root, /. There is nothing above the root, so each further .. stays at /.",
      hints: ["How many folders are above /home?", "What does .. do at the root?"],
    }),
  }),
  written({
    id: "sh-project",
    concept: "py.shell-paths",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sh-where",
    ...shell(
      lines([
        "mkdir -p proj/src proj/tests",
        "cd proj/src",
        "touch main.py",
        "cd ../tests",
        "touch test_main.py",
        "cd ..",
        "ls",
        "ls tests",
      ]),
      "src\ntests\ntest_main.py",
      {
        explanation:
          "main.py is made in proj/src and test_main.py in proj/tests. cd .. then leaves the shell in proj, so ls prints src and tests, and ls tests prints test_main.py.",
        hints: ["Which folder is each file made in?", "Where is the shell when the first ls runs?"],
      },
    ),
  }),
  written({
    id: "sh-write-resolve",
    concept: "py.shell-paths",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sh-relative",
    ...program(
      'Define `resolve(cwd, path)` that returns the absolute path that `path` names when the working directory is `cwd`, an absolute path, as the shell works it out: a path that starts with `/` starts from the root, one that starts with `~` from the home folder `"/home/arnav"`, and any other from `cwd`; a `.` stays put, a `..` goes up a folder, but never above `/`. Return it with no `.`, `..` or doubled slash, and no slash at the end unless it is `"/"`.',
      {
        fileName: "paths.py",
        starterCode: `HOME = "/home/arnav"


def resolve(cwd, path):
    return cwd + "/" + path
`,
        tests: `def test_a_name_goes_in():
    expect_equal(resolve("/home/arnav/work", "notes"), "/home/arnav/work/notes")


def test_dots():
    expect_equal(resolve("/home/arnav/work/a", "../b/./c"), "/home/arnav/work/b/c")
    expect_equal(resolve("/a/b", "."), "/a/b")
    expect_equal(resolve("/a/b", "../.."), "/")


def test_absolute_and_home():
    expect_equal(resolve("/home/arnav", "/etc/hosts"), "/etc/hosts")
    expect_equal(resolve("/tmp", "~/work"), "/home/arnav/work")
    expect_equal(resolve("/tmp", "~"), "/home/arnav")


def test_never_above_the_root():
    expect_equal(resolve("/", ".."), "/")
    expect_equal(resolve("/home", "../../../etc"), "/etc")
`,
      },
      `HOME = "/home/arnav"


def resolve(cwd, path):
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
`,
      [
        "Turn every path into an absolute one first, then split it at each slash.",
        "Keep a list of names: add a name, pop one for .., and skip empty names and dots.",
      ],
    ),
  }),
  written({
    id: "sh-write-relative",
    concept: "py.shell-paths",
    mode: "reasoning",
    difficulty: 1,
    slot: "sh-relative",
    ...program(
      'Define `relative(start, target)`, for two absolute paths with no `.` or `..` in them, that returns the shortest relative path from the folder `start` to `target`: as many `..` as it takes to climb from `start` to the deepest folder the two paths share, then the names down to `target`, joined by slashes. If they are the same, return `"."`.',
      {
        fileName: "paths.py",
        starterCode: `def relative(start, target):
    return target
`,
        tests: `def test_down():
    expect_equal(relative("/home/arnav/work", "/home/arnav/work/notes/a.txt"), "notes/a.txt")


def test_up_and_down():
    expect_equal(relative("/home/arnav/work/a", "/home/arnav/work/b"), "../b")
    expect_equal(relative("/x", "/y/z"), "../y/z")


def test_up_only():
    expect_equal(relative("/a/b/c", "/a"), "../..")


def test_same_folder():
    expect_equal(relative("/a/b", "/a/b"), ".")


def test_names_that_only_start_alike():
    expect_equal(relative("/data/run", "/data/runs/one"), "../runs/one")
`,
      },
      `def relative(start, target):
    a = [n for n in start.split("/") if n]
    b = [n for n in target.split("/") if n]
    shared = 0
    while shared < len(a) and shared < len(b) and a[shared] == b[shared]:
        shared += 1
    parts = [".."] * (len(a) - shared) + b[shared:]
    return "/".join(parts) or "."
`,
      [
        "Split both paths into lists of names and count how many names they share from the front.",
        "Each name of start after the shared ones needs a .., and the rest of target follows.",
        "Compare whole names, not letters: run and runs are different folders.",
      ],
    ),
  }),

  // Files and folders.
  written({
    id: "sh-overwrite",
    concept: "py.shell-files",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sh-make",
    ...shell(lines(["echo one > f.txt", "echo two > f.txt", "echo three >> f.txt", "cat f.txt"]), "two\nthree", {
      explanation:
        "The second > replaces what the file held, leaving two. Then >> adds three at the end: the file holds two, then three.",
      hints: ["What does > do to what a file held before?", "Where does >> put its line?"],
    }),
    wrong: ["one\ntwo\nthree", "three", "two"],
  }),
  written({
    id: "sh-into-folder",
    concept: "py.shell-files",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sh-move",
    ...shell(lines(["mkdir box", "touch note.txt", "mv note.txt box", "ls"]), "box", {
      explanation:
        "box is a folder that is already there, so mv puts note.txt inside it. The working directory then holds only box.",
      hints: ["What does mv do when its second path is a folder?"],
    }),
    wrong: ["box\nnote.txt", "note.txt", "box/note.txt"],
  }),
  written({
    id: "sh-cp-keeps",
    concept: "py.shell-files",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sh-move",
    ...shell(lines(["echo hello > a.txt", "cp a.txt b.txt", "echo bye > a.txt", "cat b.txt"]), "hello", {
      explanation:
        "cp makes a new file with the text a.txt held at that moment. Changing a.txt afterwards does not touch the copy.",
      hints: ["Is b.txt a second name for a.txt, or a file of its own?"],
    }),
    wrong: ["bye", "hello\nbye", "bye\nhello"],
  }),
  written({
    id: "sh-mv-replace",
    concept: "py.shell-files",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "sh-move",
    ...shell(
      lines(["echo first > a.txt", "echo second > b.txt", "mv a.txt b.txt", "ls", "cat b.txt"]),
      "b.txt\nfirst",
      {
        explanation:
          "mv renames a.txt to b.txt, replacing the b.txt that was there without a word. One file is left, called b.txt, holding first.",
        hints: ["Is anything left at a.txt after mv?", "What happens to the old b.txt?"],
      },
    ),
    wrong: ["a.txt\nb.txt\nsecond", "b.txt\nsecond", "a.txt\nb.txt\nfirst"],
  }),
  written({
    id: "sh-echo-spaces",
    concept: "py.shell-files",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "sh-make",
    ...shell(lines(['echo "a   b"   c']), "a   b c", {
      explanation:
        "The quotes keep a, its three spaces and b together as one word, printed as it is. Spaces outside quotes only separate words, and echo prints its words with one space between them.",
      hints: ["Which spaces are inside the quotes?", "How does echo join its words?"],
    }),
    wrong: ["a b c", '"a   b" c', "a   b   c"],
  }),
  written({
    id: "sh-rm-r",
    concept: "py.shell-files",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sh-move",
    ...shell(
      lines([
        "mkdir -p data/raw data/clean",
        "touch data/raw/a.csv data/raw/b.csv data/clean/a.csv",
        "rm -r data/raw",
        "cp data/clean/a.csv data/b.csv",
        "ls data",
      ]),
      "b.csv\nclean",
      {
        explanation:
          "rm -r deletes raw and both files in it. cp then makes b.csv in data. So data holds clean and b.csv, which ls prints in order: b.csv first.",
        hints: ["What is left of raw after rm -r?", "Which folder does the copy go into?"],
      },
    ),
  }),
  written({
    id: "sh-count-lines",
    concept: "py.shell-files",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sh-make",
    ...number("How many lines does the last line of this session print?", 3, {
      code: lines([
        "echo a > log.txt",
        "echo b >> log.txt",
        "cp log.txt old.txt",
        "echo c > log.txt",
        "cat old.txt log.txt",
      ]),
      lang: "shell",
      run: "lines",
      explanation:
        "old.txt is a copy made when log.txt held a and b. Then log.txt is replaced with c alone. cat prints both files, one after the other: a, b, c, which is 3 lines.",
      hints: ["What does old.txt hold?", "What does log.txt hold at the end?"],
    }),
  }),
  written({
    id: "sh-write-backup",
    concept: "py.shell-files",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sh-make",
    ...program(
      'Define `backup(name)` that does what `cp name name.bak` does, carefully: it copies the text of the file called `name` into a new file called `name` followed by `".bak"`, and returns that new name. If a file of that name is there already, it raises `FileExistsError` and leaves that file as it is. `os.path.exists(p)` says whether anything is at the path `p`.',
      {
        fileName: "backup.py",
        starterCode: `def backup(name):
    copy = name + ".bak"
    return copy
`,
        tests: `import os


def test_copies_the_text():
    with open("notes.txt", "w") as f:
        f.write("one\\ntwo\\n")
    expect_equal(backup("notes.txt"), "notes.txt.bak")
    with open("notes.txt.bak") as f:
        expect_equal(f.read(), "one\\ntwo\\n")


def test_keeps_the_first():
    with open("log.txt", "w") as f:
        f.write("new\\n")
    with open("log.txt.bak", "w") as f:
        f.write("old\\n")
    with expect_raises(FileExistsError):
        backup("log.txt")
    with open("log.txt.bak") as f:
        expect_equal(f.read(), "old\\n")


def test_leaves_the_original():
    with open("a.txt", "w") as f:
        f.write("a\\n")
    backup("a.txt")
    expect_equal(sorted(n for n in os.listdir(".") if n.startswith("a.")), ["a.txt", "a.txt.bak"])
`,
      },
      `import os


def backup(name):
    copy = name + ".bak"
    if os.path.exists(copy):
        raise FileExistsError(copy)
    with open(name) as f:
        text = f.read()
    with open(copy, "w") as f:
        f.write(text)
    return copy
`,
      [
        "Read the whole file, then write what you read into the new one.",
        "os.path.exists(name) says whether a file is there already. Check before you open anything for writing.",
      ],
    ),
  }),
  written({
    id: "sh-write-move",
    concept: "py.shell-files",
    mode: "reasoning",
    difficulty: 1,
    slot: "sh-move",
    ...program(
      'Define `move(src, dst)` that moves the file at `src` as `mv src dst` does, and returns the path it ends up at: if `dst` is a folder that is already there, the file goes inside it and keeps its name, as `dst + "/" +` its name; otherwise it is renamed to `dst`. `os.rename(a, b)` renames a file, `os.path.isdir(p)` says whether `p` is a folder, and `os.path.basename(p)` is the last name of a path.',
      {
        fileName: "move.py",
        starterCode: `import os


def move(src, dst):
    os.rename(src, dst)
    return dst
`,
        tests: `import os


def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_renames():
    make("a.txt", "a\\n")
    expect_equal(move("a.txt", "b.txt"), "b.txt")
    expect_equal(os.path.exists("a.txt"), False)
    with open("b.txt") as f:
        expect_equal(f.read(), "a\\n")


def test_into_a_folder():
    os.mkdir("box")
    make("note.txt", "hi\\n")
    expect_equal(move("note.txt", "box"), "box/note.txt")
    expect_equal(os.listdir("box"), ["note.txt"])


def test_from_a_folder_into_another():
    os.makedirs("in/deep")
    os.mkdir("out")
    make("in/deep/r.csv", "1,2\\n")
    expect_equal(move("in/deep/r.csv", "out"), "out/r.csv")
    expect_equal(os.listdir("in/deep"), [])
`,
      },
      `import os


def move(src, dst):
    if os.path.isdir(dst):
        dst = dst + "/" + os.path.basename(src)
    os.rename(src, dst)
    return dst
`,
      [
        "Decide where the file is going before you move it.",
        "If dst is a folder, the new path is the folder, a slash, and the file's own name.",
      ],
    ),
  }),
];
