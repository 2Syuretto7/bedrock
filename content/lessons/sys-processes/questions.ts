import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const fenced = (code: string) => "```c\n" + code.replace(/\n$/, "") + "\n```";

/** The questions written for Processes and Linux, each served as written. */
export const questions = [
  // Processes.
  written({
    id: "pr-fork-copy",
    concept: "sys.processes",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "proc-fork",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: lines([
        "#include <stdio.h>",
        "#include <sys/wait.h>",
        "#include <unistd.h>",
        "",
        "int main(void) {",
        "    int x = 7;",
        "    pid_t pid = fork();",
        "    if (pid == 0) {",
        "        x = x * 3;",
        '        printf("child %d\\n", x);',
        "        return 2;",
        "    }",
        "    int status;",
        "    waitpid(pid, &status, 0);",
        '    printf("parent %d %d\\n", x, WEXITSTATUS(status));',
        "    return 0;",
        "}",
      ]),
    },
    key: { kind: "output", expected: "child 21\nparent 7 2" },
    wrong: ["child 21\nparent 21 2", "child 21\nparent 7 0", "parent 7 2\nchild 21"],
    explanation:
      "fork gives the child its own copy of x, so tripling it changes only the child's: it prints child 21 and exits with status 2. The parent waits for that, so it prints second, with its own x still 7, and the child's status, 2.",
    hints: [
      "After fork, does the parent share the child's x, or have its own?",
      "WEXITSTATUS gives the number the child returned from main.",
    ],
  }),
  written({
    id: "pr-fork-count",
    concept: "sys.processes",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "proc-fork",
    prompt: `A program starts as one process and runs these lines, every process carrying on from where fork returned. How many processes are there at the end, the first one included?\n\n${fenced("fork();\nfork();\nfork();\n")}`,
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["4", "3", "6"],
    explanation:
      "Every process runs every fork after the point where it began, so each fork doubles the number: 1 becomes 2, then 4, then 8.",
    hints: [
      "The child carries on from the fork too, so it runs the forks after it.",
      "What does each fork do to the number of processes?",
    ],
    check: "2 ** 3",
  }),
  written({
    id: "pr-term-status",
    concept: "sys.processes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "proc-signals",
    prompt: "A process is killed by `SIGTERM`, signal 15. What exit status does the shell then show in `$?`?",
    question: { kind: "number" },
    key: { kind: "number", value: 143 },
    wrong: ["15", "128", "1"],
    explanation: "A shell shows a process killed by signal n as 128 + n, so signal 15 gives 143.",
    hints: ["A death by signal is shown as 128 plus the signal's number.", "SIGTERM is 15."],
    check: "128 + 15",
  }),
  written({
    id: "pr-interrupt",
    concept: "sys.processes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "proc-signals",
    prompt:
      "This session starts a shell that sends itself `SIGINT`, signal 2, as Ctrl-C would, and then shows its exit status. What does it print?",
    question: { kind: "output", lang: "shell", code: lines(["sh -c 'kill -INT $$'", "echo $?"]) },
    key: { kind: "output", expected: "130" },
    wrong: ["2", "0", "1"],
    explanation:
      "The inner shell is killed by signal 2 before it can exit by itself, and the outer shell shows that as 128 + 2 = 130.",
    hints: ["The inner shell never exits by itself: a signal stops it.", "How does a shell show a death by signal n?"],
  }),
  written({
    id: "pr-exec",
    concept: "sys.processes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "proc-fork",
    prompt: "What does this session print?",
    question: { kind: "output", lang: "shell", code: lines(["bash -c 'echo one; exec echo two; echo three'"]) },
    key: { kind: "output", expected: "one\ntwo" },
    wrong: ["one\ntwo\nthree", "two", "one\nthree"],
    explanation:
      "exec replaces the program the process runs with another, here echo, and does not come back. The inner bash prints one, becomes echo two, and when echo ends the process ends, so echo three never runs.",
    hints: ["Does exec return to the program that called it?", "What is left of the inner bash once it execs?"],
  }),
  written({
    id: "pr-sigkill",
    concept: "sys.processes",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "proc-signals",
    prompt: "Which signal can a program neither catch nor ignore, so that it always ends the process?",
    question: { kind: "word" },
    key: { kind: "word", expected: "SIGKILL", accept: ["kill", "signal 9", "9"] },
    wrong: ["SIGTERM", "SIGINT", "SIGSEGV"],
    explanation:
      "SIGKILL, signal 9, sent by kill -9, is handled by the kernel itself and never reaches the program, so the program cannot clean up. SIGTERM and SIGINT can be caught, and even SIGSEGV can be.",
    hints: ["kill -9 sends it.", "It is the signal a program gets no chance to answer."],
  }),
  written({
    id: "pr-status-wrap",
    concept: "sys.processes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "proc-signals",
    prompt: "What does this session print?",
    question: { kind: "output", lang: "shell", code: lines(["bash -c 'exit 300'", "echo $?"]) },
    key: { kind: "output", expected: "44" },
    explanation: "An exit status is a single byte, from 0 to 255, so only 300 modulo 256 is kept: 300 − 256 = 44.",
    hints: ["What is the largest exit status?", "Only the status modulo 256 is kept."],
  }),
  written({
    id: "pr-or-status",
    concept: "sys.processes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "proc-signals",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines([
        "sh -c 'exit 0' && echo first || echo \"first failed: $?\"",
        "sh -c 'exit 5' && echo second || echo \"second failed: $?\"",
      ]),
    },
    key: { kind: "output", expected: "first\nsecond failed: 5" },
    explanation:
      "The first inner shell exits with 0, success, so && runs echo first and || is skipped. The second exits with 5, so && skips echo second, and || runs its echo while the last status is still 5.",
    hints: [
      "&& runs what follows only after success, || only after failure.",
      "The status shown is that of the command just before.",
    ],
  }),
  written({
    id: "pr-write-descendants",
    concept: "sys.processes",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "proc-fork",
    prompt:
      "A table of processes maps each PID to its parent's PID. Define `descendants(parents, pid)` that returns every process below `pid` in the tree, its children, their children and so on, in breadth-first order, visiting the children of each process in increasing order of PID. Then print `descendants({2: 1, 10: 2, 11: 2, 12: 10, 13: 11, 14: 12, 20: 1}, 2)`.",
    question: {
      kind: "code",
      fileName: "descendants.py",
      starterCode: "def descendants(parents, pid):\n    return []\n",
      tests: `def test_none():
    expect_equal(descendants({2: 1}, 2), [])


def test_children():
    expect_equal(descendants({5: 1, 7: 1, 6: 1}, 1), [5, 6, 7])


def test_breadth_first():
    parents = {2: 1, 3: 1, 4: 2, 5: 3, 6: 4}
    expect_equal(descendants(parents, 1), [2, 3, 4, 5, 6])
    expect_equal(descendants(parents, 2), [4, 6])


def test_program():
    expect_equal(output(), "[10, 11, 12, 13, 14]\\n")
`,
    },
    solution: `from collections import deque


def descendants(parents, pid):
    children = {}
    for child, parent in parents.items():
        children.setdefault(parent, []).append(child)
    found = []
    queue = deque([pid])
    while queue:
        for child in sorted(children.get(queue.popleft(), [])):
            found.append(child)
            queue.append(child)
    return found


print(descendants({2: 1, 10: 2, 11: 2, 12: 10, 13: 11, 14: 12, 20: 1}, 2))
`,
    hints: [
      "First turn the table round: for each parent, the list of its children.",
      "Then search breadth first from pid with a queue, as for any graph.",
    ],
  }),
  written({
    id: "pr-write-tree",
    concept: "sys.processes",
    mode: "reasoning",
    difficulty: 1,
    slot: "proc-fork",
    prompt:
      'pstree draws the processes as a tree, each under its parent. Define `tree_lines(parents, names, pid)` that returns the lines for `pid` and everything below it, depth first: each process\'s name, indented by two spaces for each level below `pid`, then its children in increasing order of PID, each with all of its own below it before the next. `parents` maps each PID to its parent\'s and `names` each PID to its program. Then print each line for `tree_lines({2: 1, 3: 2, 4: 2, 5: 3}, {1: "init", 2: "bash", 3: "python3", 4: "vim", 5: "sleep"}, 1)`.',
    question: {
      kind: "code",
      fileName: "pstree.py",
      starterCode: "def tree_lines(parents, names, pid):\n    return [names[pid]]\n",
      tests: `def test_leaf():
    expect_equal(tree_lines({}, {7: "sh"}, 7), ["sh"])


def test_depth_first():
    parents = {2: 1, 3: 1, 4: 2}
    names = {1: "a", 2: "b", 3: "c", 4: "d"}
    expect_equal(tree_lines(parents, names, 1), ["a", "  b", "    d", "  c"])


def test_order():
    parents = {9: 1, 5: 1}
    names = {1: "a", 9: "z", 5: "m"}
    expect_equal(tree_lines(parents, names, 1), ["a", "  m", "  z"])


def test_program():
    expect_equal(output(), "init\\n  bash\\n    python3\\n      sleep\\n    vim\\n")
`,
    },
    solution: `def tree_lines(parents, names, pid, depth=0):
    lines = ["  " * depth + names[pid]]
    for child in sorted(c for c, p in parents.items() if p == pid):
        lines += tree_lines(parents, names, child, depth + 1)
    return lines


for line in tree_lines({2: 1, 3: 2, 4: 2, 5: 3}, {1: "init", 2: "bash", 3: "python3", 4: "vim", 5: "sleep"}, 1):
    print(line)
`,
    hints: [
      "Depth first is what recursion does: a process's line, then each child's whole tree.",
      "Pass the depth down, one more for each level, and indent by two spaces for each.",
    ],
  }),
  written({
    id: "pr-write-status",
    concept: "sys.processes",
    mode: "reasoning",
    difficulty: 1,
    slot: "proc-signals",
    prompt:
      'On Linux, `wait` gives a parent a raw status: if its lowest 7 bits are not 0, they are the number of the signal that killed the child; otherwise the child exited, and its exit status is the next 8 bits up, `(status >> 8) & 0xFF`. Define `describe(status)` that returns `"exited n"` or `"killed by n"`, and `shell_status(status)`, the `$?` a shell would show: the exit status, or 128 plus the signal. Then print `describe(768)`, `describe(15)` and `shell_status(15)` on one line.',
    question: {
      kind: "code",
      fileName: "status.py",
      starterCode: 'def describe(status):\n    return ""\n\n\ndef shell_status(status):\n    return 0\n',
      tests: `def test_exited():
    expect_equal(describe(0), "exited 0")
    expect_equal(describe(1 << 8), "exited 1")
    expect_equal(describe(255 << 8), "exited 255")
    expect_equal(shell_status(42 << 8), 42)


def test_killed():
    expect_equal(describe(9), "killed by 9")
    expect_equal(describe(2), "killed by 2")
    expect_equal(shell_status(9), 137)
    expect_equal(shell_status(2), 130)


def test_program():
    expect_equal(output(), "exited 3 killed by 15 143\\n")
`,
    },
    solution: `def describe(status):
    signal = status & 0x7F
    if signal:
        return f"killed by {signal}"
    return f"exited {(status >> 8) & 0xFF}"


def shell_status(status):
    signal = status & 0x7F
    if signal:
        return 128 + signal
    return (status >> 8) & 0xFF


print(describe(768), describe(15), shell_status(15))
`,
    hints: ["status & 0x7F keeps the lowest 7 bits.", "When those are 0, shift the status right by 8 and keep a byte."],
  }),

  // Files and permissions.
  written({
    id: "fs-octal",
    concept: "sys.files",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fs-perms",
    prompt: "What is the mode `rwxr-x---` in octal, as three digits?",
    question: { kind: "number" },
    key: { kind: "number", value: 750 },
    wrong: ["751", "570", "740"],
    explanation:
      "Each group of three is one digit, r worth 4, w worth 2 and x worth 1. rwx is 4 + 2 + 1 = 7, r-x is 4 + 1 = 5, and --- is 0: 750.",
    hints: ["Split the nine letters into three groups of three.", "r is 4, w is 2 and x is 1."],
    check: "int(oct(0b111101000)[2:])",
  }),
  written({
    id: "fs-letters",
    concept: "sys.files",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fs-perms",
    prompt: "How does `ls -l` show the mode 640, as nine letters and dashes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "rw-r-----" },
    wrong: ["rw-r--r--", "rwxr-----", "r--rw----"],
    explanation:
      "6 is 4 + 2, read and write, for the owner; 4 is read alone for the group; 0 is nothing for everyone else: rw- r-- ---.",
    hints: ["Each digit is one group of three letters.", "6 is 4 + 2."],
    check: '__import__("stat").filemode(0o640)[1:]',
  }),
  written({
    id: "fs-chmod",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fs-perms",
    prompt: "What does this session print?",
    question: { kind: "output", lang: "shell", code: lines(["umask 022", "touch f", "chmod 640 f", "stat -c %A f"]) },
    key: { kind: "output", expected: "-rw-r-----" },
    wrong: ["-rw-r--r--", "-rwxr-----", "-rw-------"],
    explanation:
      "chmod 640 sets all nine bits whatever they were: read and write for the owner, read for the group, nothing for others. stat -c %A shows them as ls -l does, after a - that says f is a plain file.",
    hints: ["Does chmod with three digits keep any of the old bits?", "Turn each digit into three letters."],
  }),
  written({
    id: "fs-umask",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "fs-perms",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["umask 027", "touch notes.txt", "mkdir logs", "stat -c '%a %n' notes.txt logs"]),
    },
    key: { kind: "output", expected: "640 notes.txt\n750 logs" },
    wrong: ["750 notes.txt\n750 logs", "640 notes.txt\n640 logs", "666 notes.txt\n777 logs"],
    explanation:
      "A new file starts at 666 and a new directory at 777, and umask 027 clears write for the group and everything for others. 666 & ~027 is 640, and 777 & ~027 is 750.",
    hints: [
      "What modes do new files and directories start from?",
      "umask clears its bits: 0, 2 and 7 from each digit.",
    ],
  }),
  written({
    id: "fs-next-fd",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fs-fds",
    prompt:
      "A process has only descriptors 0, 1 and 2 open. It opens a file, then a second file. What descriptor does the second file get?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "5", "1"],
    explanation:
      "Opening a file takes the lowest number free. 0, 1 and 2 are taken, so the first file gets 3 and the second 4.",
    hints: ["Which numbers are already in use?", "Each open takes the lowest number free."],
    check: "3 + 1",
  }),
  written({
    id: "fs-dir-x",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fs-perms",
    prompt: "What does the x bit allow on a directory?",
    question: {
      kind: "choice",
      options: [
        "Going into it and reaching the files it holds",
        "Running it as a program",
        "Listing the names in it",
        "Adding and removing files in it",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "On a directory, r lets you list its names, w lets you add and remove entries, and x lets you go into it with cd and reach anything inside. A directory is never run as a program.",
    hints: ["Which of r, w and x covers each of the other three?", "A directory cannot be run."],
  }),
  written({
    id: "fs-redirect-order",
    concept: "sys.files",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "fs-fds",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines([
        "echo hello > a.txt",
        "cat a.txt nope > out.txt 2>&1",
        "wc -l < out.txt",
        "cat a.txt nope 2>&1 > out2.txt | wc -l",
      ]),
    },
    key: { kind: "output", expected: "2\n1" },
    explanation:
      "cat prints hello and one line of complaint about nope. In the first, 1 goes to out.txt, then 2 is made a copy of 1, so both lines go to the file: 2. In the second, 2 is first made a copy of 1, which is still the pipe, and only then is 1 sent to out2.txt, so just the complaint goes down the pipe: 1.",
    hints: ["Redirections are done from left to right.", "2>&1 copies wherever 1 points at that moment."],
  }),
  written({
    id: "fs-symbolic",
    concept: "sys.files",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fs-perms",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["umask 022", "touch run.sh", "chmod u+x,go-r run.sh", "stat -c %a run.sh"]),
    },
    key: { kind: "output", expected: "700" },
    explanation:
      "With umask 022 the new file is 644, rw-r--r--. u+x adds execute for the owner, giving 744, and go-r takes read from the group and others, giving 700.",
    hints: ["What mode does touch give a new file with umask 022?", "u is the owner, g the group and o everyone else."],
  }),
  written({
    id: "fs-write-modes",
    concept: "sys.files",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fs-perms",
    prompt:
      'Define `mode_string(mode)` that returns the nine letters `ls -l` shows for a mode such as `0o750`, and `parse_mode(text)` that turns nine such letters back into the mode, using the bits rather than looking modes up. Then print `mode_string(0o754)` and `oct(parse_mode("rw-r-----"))` on one line.',
    question: {
      kind: "code",
      fileName: "modes.py",
      starterCode: 'def mode_string(mode):\n    return "---------"\n\n\ndef parse_mode(text):\n    return 0\n',
      tests: `def test_mode_string():
    expect_equal(mode_string(0o755), "rwxr-xr-x")
    expect_equal(mode_string(0o600), "rw-------")
    expect_equal(mode_string(0), "---------")
    expect_equal(mode_string(0o777), "rwxrwxrwx")


def test_parse_mode():
    expect_equal(parse_mode("rwxr-x---"), 0o750)
    expect_equal(parse_mode("r--r--r--"), 0o444)


def test_round_trip():
    for mode in range(0o1000):
        expect_equal(parse_mode(mode_string(mode)), mode)


def test_program():
    expect_equal(output(), "rwxr-xr-- 0o640\\n")
`,
    },
    solution: `def mode_string(mode):
    out = ""
    for k in range(8, -1, -1):
        out += "rwx"[(8 - k) % 3] if mode & (1 << k) else "-"
    return out


def parse_mode(text):
    mode = 0
    for letter in text:
        mode = (mode << 1) | (letter != "-")
    return mode


print(mode_string(0o754), oct(parse_mode("rw-r-----")))
`,
    hints: [
      "The nine letters are the nine bits of the mode, highest first: bit 8 is the owner's r, bit 0 everyone else's x.",
      "Each letter that is not a dash is a 1 bit.",
    ],
  }),
  written({
    id: "fs-write-fds",
    concept: "sys.files",
    mode: "reasoning",
    difficulty: 1,
    slot: "fs-fds",
    prompt:
      'Model a process\'s table of descriptors. Define a class `Fds` that starts with 0, 1 and 2 open on `"terminal"`, kept in a dictionary `table` from number to what it leads to, with `open(self, name)` that puts `name` at the lowest number free and returns that number, `close(self, fd)` that removes it, and `dup2(self, old, new)` that makes `new` lead where `old` leads. Then, with `p = Fds()`, run `a = p.open("log.txt")`, `p.dup2(a, 1)`, `p.close(a)` and `b = p.open("data.csv")`, and print `b` and `p.table` on one line.',
    question: {
      kind: "code",
      fileName: "fds.py",
      starterCode:
        'class Fds:\n    def __init__(self):\n        self.table = {0: "terminal", 1: "terminal", 2: "terminal"}\n\n    def open(self, name):\n        return 0\n\n    def close(self, fd):\n        pass\n\n    def dup2(self, old, new):\n        pass\n',
      tests: `def test_lowest_free():
    p = Fds()
    expect_equal(p.open("a"), 3)
    expect_equal(p.open("b"), 4)
    p.close(3)
    expect_equal(p.open("c"), 3)


def test_close_standard():
    p = Fds()
    p.close(0)
    expect_equal(p.open("input.txt"), 0)


def test_dup2():
    p = Fds()
    fd = p.open("out.txt")
    p.dup2(fd, 1)
    p.dup2(1, 2)
    expect_equal(p.table, {0: "terminal", 1: "out.txt", 2: "out.txt", 3: "out.txt"})


def test_program():
    expect_equal(output(), "3 {0: 'terminal', 1: 'log.txt', 2: 'terminal', 3: 'data.csv'}\\n")
`,
    },
    solution: `class Fds:
    def __init__(self):
        self.table = {0: "terminal", 1: "terminal", 2: "terminal"}

    def open(self, name):
        fd = 0
        while fd in self.table:
            fd += 1
        self.table[fd] = name
        return fd

    def close(self, fd):
        del self.table[fd]

    def dup2(self, old, new):
        self.table[new] = self.table[old]


p = Fds()
a = p.open("log.txt")
p.dup2(a, 1)
p.close(a)
b = p.open("data.csv")
print(b, p.table)
`,
    hints: [
      "open counts up from 0 to the first number not in the table.",
      "dup2 copies what old leads to into new; closing a removes only a.",
    ],
  }),
];
