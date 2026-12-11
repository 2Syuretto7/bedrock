import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const fenced = (code: string) => "```c\n" + code.replace(/\n$/, "") + "\n```";

/** The questions written for Processes and signals, each served as written. */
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
    concept: "sys.signals",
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
    concept: "sys.signals",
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
    concept: "sys.signals",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "proc-handlers",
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
    slot: "proc-status",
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
    slot: "proc-status",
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
    concept: "sys.signals",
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

  written({
    id: "sg-default",
    concept: "sys.signals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "proc-signals",
    prompt: "Which signal does `kill 4120` send to process 4120, with no option to say which?",
    question: { kind: "word" },
    key: { kind: "word", expected: "SIGTERM", accept: ["TERM", "signal 15", "15"] },
    wrong: ["SIGKILL", "SIGINT", "SIGHUP"],
    explanation:
      "kill sends SIGTERM, signal 15, unless told otherwise: a polite request to end, which a program may catch to tidy up first. kill -9 sends SIGKILL, and Ctrl-C at a terminal sends SIGINT.",
    hints: ["It is the polite one, which a program can catch.", "Its number is 15."],
  }),
  written({
    id: "sg-trap",
    concept: "sys.signals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "proc-handlers",
    prompt:
      "In bash, `trap 'commands' SIGNAL` runs the commands when the shell receives that signal. What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["trap 'echo caught' TERM", "kill -TERM $$", "echo after"]),
    },
    key: { kind: "output", expected: "caught\nafter" },
    wrong: ["caught", "after", "Terminated"],
    explanation:
      "kill is given the shell's own PID, so it sends SIGTERM to the shell itself. The trap is its handler: it runs echo caught instead of the default, which would end the shell, and then the shell carries on to echo after.",
    hints: ["Which process does kill send the signal to?", "A handler runs in place of the signal's default action."],
  }),
  written({
    id: "sg-handler-c",
    concept: "sys.signals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "proc-handlers",
    prompt: "`raise(sig)` sends a signal to the process that calls it. What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: `#include <signal.h>
#include <stdio.h>

static volatile sig_atomic_t caught = 0;

static void on_term(int sig) {
    caught = sig;
}

int main(void) {
    signal(SIGTERM, on_term);
    raise(SIGTERM);
    printf("caught %d\\n", caught);
    signal(SIGINT, SIG_IGN);
    raise(SIGINT);
    printf("still running\\n");
    return 0;
}
`,
    },
    key: { kind: "output", expected: "caught 15\nstill running" },
    explanation:
      "signal(SIGTERM, on_term) makes on_term the handler, so raising SIGTERM runs it with the signal's number, 15, instead of ending the program. SIG_IGN tells the kernel to drop SIGINT altogether, so the second raise does nothing and the program carries on to the end.",
    hints: ["A handler is called with the number of the signal.", "SIG_IGN means ignore it."],
  }),
  written({
    id: "sg-ignore",
    concept: "sys.signals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "proc-handlers",
    prompt:
      'A trap with an empty command, `trap "" INT`, makes a shell ignore the signal. What does this session print?',
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["sh -c 'trap \"\" INT; kill -INT $$; echo still here'", "echo $?"]),
    },
    key: { kind: "output", expected: "still here\n0" },
    explanation:
      "The inner shell ignores SIGINT, so sending it to itself changes nothing: it prints still here and exits by itself with status 0. Without the trap it would have been killed, and the outer shell would have shown 130.",
    hints: ["What does an empty trap do with the signal?", "Does the inner shell reach its echo?"],
  }),
  written({
    id: "sg-pipe",
    concept: "sys.signals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "proc-signals",
    prompt:
      "In `yes | head -n 1`, yes prints y for ever, but head exits after one line. The next time yes writes to the pipe, which no process reads any more, the kernel sends it a signal that ends it. Which?",
    question: { kind: "word" },
    key: { kind: "word", expected: "SIGPIPE", accept: ["PIPE", "signal 13", "13"] },
    explanation:
      "Writing to a pipe with no reader left raises SIGPIPE, signal 13, whose default action ends the process. That is how a pipeline stops its earlier commands once a later one has had enough, without each having to check.",
    hints: ["It is named after what yes is writing to.", "Its number is 13."],
  }),
  written({
    id: "sg-pipestatus",
    concept: "sys.signals",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "proc-signals",
    prompt:
      "In bash, `${PIPESTATUS[0]}` is the exit status of the first command of the last pipeline. What does this session print?",
    question: { kind: "output", lang: "shell", code: lines(["yes | head -n 1", "echo ${PIPESTATUS[0]}"]) },
    key: { kind: "output", expected: "y\n141" },
    explanation:
      "head prints one y and exits. yes's next write finds no reader, so the kernel kills it with SIGPIPE, signal 13, and bash shows a death by signal 13 as 128 + 13 = 141.",
    hints: ["What ends yes, which never stops by itself?", "A death by signal n shows as 128 + n."],
  }),
  written({
    id: "sg-write-outcome",
    concept: "sys.signals",
    mode: "reasoning",
    difficulty: 1,
    slot: "proc-handlers",
    prompt:
      'A process has handlers for some signals: `handlers` maps a signal\'s number to `"catch"` or `"ignore"`, and a signal not in it gets its default action, which ends the process. SIGKILL, 9, and SIGSTOP, 19, can be neither caught nor ignored. Define `outcome(handlers, signals)`, which takes the signals sent, in order, and returns the `$?` a shell would show if one ends the process, 128 plus its number, or else the number of signals caught. Then print `outcome({2: "catch", 15: "catch", 1: "ignore"}, [2, 1, 15, 2, 9, 15])`.',
    question: {
      kind: "code",
      fileName: "outcome.py",
      starterCode: "def outcome(handlers, signals):\n    return 0\n",
      tests: `def test_caught():
    expect_equal(outcome({2: "catch"}, [2, 2]), 2)


def test_ignored():
    expect_equal(outcome({2: "ignore"}, [2, 2, 2]), 0)


def test_default_ends():
    expect_equal(outcome({}, [15, 2]), 143)
    expect_equal(outcome({2: "catch"}, [2, 13, 2]), 141)


def test_kill_cannot_be_caught():
    expect_equal(outcome({9: "catch"}, [9]), 137)


def test_program():
    expect_equal(output(), "137\\n")
`,
    },
    solution: `def outcome(handlers, signals):
    caught = 0
    for sig in signals:
        action = handlers.get(sig) if sig not in (9, 19) else None
        if action == "catch":
            caught += 1
        elif action != "ignore":
            return 128 + sig
    return caught


print(outcome({2: "catch", 15: "catch", 1: "ignore"}, [2, 1, 15, 2, 9, 15]))
`,
    hints: [
      "Look up each signal's handler, treating 9 and 19 as having none.",
      "The first signal with no handler ends everything: return at once.",
    ],
  }),
];
