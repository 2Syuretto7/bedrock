import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const fenced = (text: string) => "```\n" + text.replace(/\n$/, "") + "\n```";

/** The questions written for The environment and process tools, each served as written. */
export const questions = [
  // The environment.
  written({
    id: "env-path",
    concept: "sys.environment",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "env-vars",
    prompt: "Which environment variable lists the folders the shell searches for a command, separated by colons?",
    question: { kind: "word" },
    key: { kind: "word", expected: "PATH", accept: ["$PATH"] },
    wrong: ["HOME", "SHELL", "PWD"],
    explanation:
      "PATH holds folders such as /usr/local/bin:/usr/bin:/bin. For a command with no slash in its name, the shell tries each folder in turn and runs the first program of that name it can.",
    hints: ["It is a list of folders.", "Its name says it is where to look."],
  }),
  written({
    id: "env-export",
    concept: "sys.environment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "env-vars",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["X=1", "bash -c 'echo \"[$X]\"'", "export X", "bash -c 'echo \"[$X]\"'"]),
    },
    key: { kind: "output", expected: "[]\n[1]" },
    wrong: ["[1]\n[1]", "[]\n[]", "[1]\n[]"],
    explanation:
      "X=1 makes a shell variable, which only the shell itself sees, so the first child prints an empty X. export puts X in the environment, which every child gets a copy of, so the second prints 1.",
    hints: ["Does a child see a variable that was never exported?", "export puts it in the environment."],
  }),
  written({
    id: "env-one-command",
    concept: "sys.environment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "env-vars",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["MODE=fast bash -c 'echo $MODE'", 'echo "[$MODE]"']),
    },
    key: { kind: "output", expected: "fast\n[]" },
    wrong: ["fast\n[fast]", "[]", "fast"],
    explanation:
      "NAME=value before a command puts the variable in that one command's environment and nowhere else, so the child prints fast, but the shell itself never had MODE.",
    hints: ["Who gets MODE: the shell, or only the command?", "It lasts for one command."],
  }),
  written({
    id: "env-environ",
    concept: "sys.environment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "env-vars",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import os\n\nos.environ["MODE"] = "fast"\nprint(os.environ.get("MODE"), os.environ.get("NO_SUCH_SETTING", "unset"))\n',
    },
    key: { kind: "output", expected: "fast unset" },
    wrong: ["fast None", "MODE unset", "None unset"],
    explanation:
      "os.environ is the process's environment as a dictionary of strings. Setting MODE changes it for this process and any it starts later, and get with a default gives unset for a variable that is not there.",
    hints: ["os.environ works like a dictionary.", "get returns its second argument when the key is missing."],
  }),
  written({
    id: "env-127",
    concept: "sys.environment",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "env-path",
    prompt: "What exit status does bash give when no folder of PATH holds a program of the name typed?",
    question: { kind: "number" },
    key: { kind: "number", value: 127 },
    wrong: ["126", "1", "2"],
    explanation:
      "command not found is status 127. 126 is for a program found but not runnable, such as a file without its x bit.",
    hints: ["It is just below 128.", "126 is for found but not runnable."],
    check: "127",
  }),
  written({
    id: "env-shebang",
    concept: "sys.environment",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "env-path",
    prompt:
      "A script's first line, such as `#!/usr/bin/env python3`, tells the kernel which program to run it with. What is that line called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "shebang", accept: ["hashbang", "shebang line", "a shebang"] },
    wrong: ["comment", "header", "prologue"],
    explanation:
      "The shebang, # and ! followed by a path, is read by the kernel's exec: it runs that program with the script's path as an argument. /usr/bin/env python3 finds python3 on PATH, so the script works wherever Python is installed.",
    hints: ["Named after its two characters, hash and bang.", "Its first two characters are #!."],
  }),
  written({
    id: "env-child",
    concept: "sys.environment",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "env-vars",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["export N=1", "bash -c 'export N=2; echo $N'", "echo $N"]),
    },
    key: { kind: "output", expected: "2\n1" },
    explanation:
      "The child gets a copy of the environment, with N as 1, and changes its own copy to 2. Nothing a child does reaches its parent, so the shell's N is still 1. That is why a virtual environment's activate script is run with source, inside the shell, and not as a command.",
    hints: ["A child's environment is a copy.", "Can a child change its parent's variables?"],
  }),
  written({
    id: "env-first",
    concept: "sys.environment",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "env-path",
    prompt:
      "`PATH` is `/home/arnav/bin:/usr/local/bin:/usr/bin`, and runnable programs called `train` are in `/usr/bin` and `/home/arnav/bin`. Typing `train` runs which file? Give its full path.",
    question: { kind: "word" },
    key: { kind: "word", expected: "/home/arnav/bin/train", accept: ["home/arnav/bin/train"] },
    explanation:
      "The shell tries the folders of PATH from left to right and runs the first train it finds, in /home/arnav/bin. The one in /usr/bin is never reached; command -v train shows which one wins.",
    hints: ["PATH is searched from left to right.", "The first match wins."],
  }),
  written({
    id: "env-126",
    concept: "sys.environment",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "env-path",
    prompt: `In this session:\n\n${fenced("$ printf '#!/bin/sh\\necho hi\\n' > hi.sh\n$ ./hi.sh\n$ echo $?")}\n\nWhat number does \`echo $?\` print?`,
    question: { kind: "number" },
    key: { kind: "number", value: 126 },
    explanation:
      "printf makes the file with mode 644 under the usual umask, so it has no x bit. The kernel refuses to exec it, bash says Permission denied, and the status for a program found but not runnable is 126.",
    hints: ["What mode does a new file get?", "126 is for found but not runnable."],
    check: "126",
  }),
  written({
    id: "env-write-which",
    concept: "sys.environment",
    mode: "reasoning",
    difficulty: 1,
    slot: "env-path",
    prompt:
      'Define `which(path, programs, name)`, as the shell finds a command: `path` is a PATH string, `programs` maps each full path on disk to whether its x bit is set, and the result is the full path of the first program called `name` that can run, searching the folders in order, or `None`. A name containing `/` is not searched for: it is returned if it can run, or `None`. Then print `which("/home/arnav/bin:/usr/bin:/bin", {"/home/arnav/bin/ls": False, "/bin/ls": True, "/usr/bin/ls": True}, "ls")`.',
    question: {
      kind: "code",
      fileName: "which.py",
      starterCode: "def which(path, programs, name):\n    return None\n",
      tests: `PROGRAMS = {"/a/tool": True, "/b/tool": True, "/a/draft": False, "/w/run": True}


def test_first_wins():
    expect_equal(which("/a:/b", PROGRAMS, "tool"), "/a/tool")
    expect_equal(which("/b:/a", PROGRAMS, "tool"), "/b/tool")


def test_not_runnable_or_missing():
    expect_equal(which("/a:/b", PROGRAMS, "draft"), None)
    expect_equal(which("/a:/b", PROGRAMS, "nope"), None)


def test_slash():
    expect_equal(which("/a", PROGRAMS, "/w/run"), "/w/run")
    expect_equal(which("/a", PROGRAMS, "/w/nope"), None)


def test_program():
    expect_equal(output(), "/usr/bin/ls\\n")
`,
    },
    solution: `def which(path, programs, name):
    if "/" in name:
        return name if programs.get(name) else None
    for folder in path.split(":"):
        full = folder + "/" + name
        if programs.get(full):
            return full
    return None


print(which("/home/arnav/bin:/usr/bin:/bin", {"/home/arnav/bin/ls": False, "/bin/ls": True, "/usr/bin/ls": True}, "ls"))
`,
    hints: [
      "Split PATH at the colons, and join each folder to the name with a slash.",
      "programs.get(full) is True only for a program that exists and can run.",
    ],
  }),

  // Process tools.
  written({
    id: "pt-ps",
    concept: "sys.process-tools",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pt-watch",
    prompt: "Which command lists running processes, each with its PID, as a snapshot?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ps" },
    wrong: ["ls", "df", "who"],
    explanation:
      "ps prints a snapshot of the processes, and ps -ef or ps aux lists every one on the computer. top shows the same, refreshed every few seconds, busiest first.",
    hints: ["Two letters, for process status.", "ls lists files."],
  }),
  written({
    id: "pt-zombie",
    concept: "sys.process-tools",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-watch",
    prompt:
      "ps shows a process with the state `Z`: it has exited, but its parent has not yet collected its exit status. What is such a process called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "zombie", accept: ["a zombie", "defunct"] },
    wrong: ["orphan", "daemon", "sleeper"],
    explanation:
      "A zombie keeps only its entry in the process table, holding its exit status, until its parent calls wait. An orphan is the opposite: a running process whose parent has gone, adopted by init.",
    hints: ["Dead, but not yet gone.", "Its letter is Z."],
  }),
  written({
    id: "pt-sleeping",
    concept: "sys.process-tools",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-watch",
    prompt:
      "In the STAT column of ps, which letter marks a process that is sleeping, waiting for something such as input or a timer, as most processes are most of the time?",
    question: { kind: "word" },
    key: { kind: "word", expected: "S" },
    wrong: ["R", "Z", "T"],
    explanation:
      "S is sleeping, R running or ready to run, Z a zombie and T stopped, as by Ctrl-Z. On a quiet computer nearly every process is S.",
    hints: ["The letter for sleeping.", "R is for running."],
  }),
  written({
    id: "pt-proc",
    concept: "sys.process-tools",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-proc",
    prompt:
      "Which folder holds a folder for each running process, named by its PID, whose files the kernel makes up when they are read?",
    question: { kind: "word" },
    key: { kind: "word", expected: "/proc", accept: ["proc", "/proc/"] },
    wrong: ["/tmp", "/dev", "/var"],
    explanation:
      "/proc/4120/ holds status, cmdline, environ, maps and fd for process 4120, all made up by the kernel when read. ps and top get everything they show from /proc.",
    hints: ["Short for process.", "It is at the top of the file system."],
  }),
  written({
    id: "pt-pgrep",
    concept: "sys.process-tools",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-stop",
    prompt: "Which command prints the PIDs of the running processes whose name matches a pattern, such as `python`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pgrep" },
    wrong: ["grep", "find", "which"],
    explanation:
      "pgrep python prints the PID of every process whose name matches, and pkill sends them a signal instead. grep searches text, find searches files and which finds a program on PATH.",
    hints: ["grep for processes.", "pkill is its partner."],
  }),
  written({
    id: "pt-kill-wait",
    concept: "sys.process-tools",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pt-stop",
    prompt: "`$!` is the PID of the last command started in the background with `&`. What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["sleep 30 &", "pid=$!", "kill $pid", "wait $pid", "echo $?"]),
    },
    key: { kind: "output", expected: "143" },
    wrong: ["0", "15", "137"],
    explanation:
      "kill with no option sends SIGTERM, 15, and sleep does not catch it, so it dies. wait collects its status, which the shell shows as 128 + 15 = 143.",
    hints: ["Which signal does kill send by default?", "A death by signal n shows as 128 + n."],
  }),
  written({
    id: "pt-rss",
    concept: "sys.process-tools",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pt-proc",
    prompt: `Part of \`/proc/4120/status\` reads:\n\n${fenced("Name:\u0009python3\nState:\u0009S (sleeping)\nPPid:\u00094087\nVmSize:\u0009 2147483 kB\nVmRSS:\u0009  786432 kB")}\n\nVmRSS is how much of the process is in real memory. How many MiB is that?`,
    question: { kind: "number" },
    key: { kind: "number", value: 768 },
    explanation:
      "786432 kB, in units of 1024 bytes, is 786432 / 1024 = 768 MiB. VmSize, all it has mapped, is far larger, since pages are given only when touched.",
    hints: ["kB here means 1024 bytes.", "Divide by 1024 once to get MiB."],
    check: "786432 // 1024",
  }),
  written({
    id: "pt-children",
    concept: "sys.process-tools",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pt-stop",
    prompt: `\`ps -o pid,ppid,stat,comm\` prints:\n\n${fenced("    PID    PPID STAT COMMAND\n   4087    4001 Ss   bash\n   4120    4087 S    python3\n   4131    4120 R    python3\n   4132    4120 S    python3\n   4133    4120 Z    python3\n   4140    4087 R    ps")}\n\nThe job is process 4120 and the workers it started. How many of its children are still running or able to run, not zombies?`,
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "4120's children are the rows whose PPID is 4120: 4131, 4132 and 4133. 4133 is Z, a zombie that has already exited, so two are left: 4131, running, and 4132, sleeping.",
    hints: ["A child of 4120 has 4120 as its PPID.", "Z has already exited."],
    check: 'len([s for p, s in [(4120, "R"), (4120, "S"), (4120, "Z")] if p == 4120 and s != "Z"])',
  }),
  written({
    id: "pt-reap",
    concept: "sys.process-tools",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "pt-watch",
    prompt:
      "A zombie stays in the process table until its parent makes which system call, which collects its exit status?",
    question: { kind: "word" },
    key: { kind: "word", expected: "wait", accept: ["waitpid", "wait()", "waitid"] },
    explanation:
      "wait, or waitpid, hands the parent the child's exit status, and only then does the kernel remove the child's entry. A parent that never waits leaves zombies behind; if it exits first, init adopts them and waits for them.",
    hints: ["The parent waits for the child.", "It returns the exit status."],
  }),
  written({
    id: "pt-write-zombies",
    concept: "sys.process-tools",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-watch",
    prompt:
      "`ps -o pid,ppid,stat,comm` prints a header line, then a line for each process: its PID, its parent's PID, its state letters and its command. Define `zombies(text)`, which returns a sorted list of the PIDs of every process whose state starts with `Z`, and `blame(text)`, a dictionary from each parent's PID to how many zombies it has. Then print `zombies(PS)` and `blame(PS)` on one line.",
    question: {
      kind: "code",
      fileName: "zombies.py",
      starterCode:
        'PS = """    PID    PPID STAT COMMAND\n   4087    4001 Ss   bash\n   4133    4120 Z    python3\n   4120    4087 S    python3\n   4131    4120 Z    python3\n   4150    4087 Z    make\n"""\n\n\ndef zombies(text):\n    return []\n\n\ndef blame(text):\n    return {}\n',
      tests: `def test_none():
    text = "  PID  PPID STAT COMMAND\\n    1     0 Ss   init\\n"
    expect_equal(zombies(text), [])
    expect_equal(blame(text), {})


def test_some():
    text = "PID PPID STAT COMMAND\\n9 2 Z+ a\\n7 2 Z b\\n8 3 S c\\n"
    expect_equal(zombies(text), [7, 9])
    expect_equal(blame(text), {2: 2})


def test_program():
    expect_equal(output(), "[4131, 4133, 4150] {4120: 2, 4087: 1}\\n")
`,
    },
    solution: `PS = """    PID    PPID STAT COMMAND
   4087    4001 Ss   bash
   4133    4120 Z    python3
   4120    4087 S    python3
   4131    4120 Z    python3
   4150    4087 Z    make
"""


def rows(text):
    for line in text.splitlines()[1:]:
        pid, ppid, stat = line.split()[:3]
        yield int(pid), int(ppid), stat


def zombies(text):
    return sorted(pid for pid, ppid, stat in rows(text) if stat.startswith("Z"))


def blame(text):
    counts = {}
    for pid, ppid, stat in rows(text):
        if stat.startswith("Z"):
            counts[ppid] = counts.get(ppid, 0) + 1
    return counts


print(zombies(PS), blame(PS))
`,
    hints: ["Skip the header line, and split each other line into words.", "Count zombies by parent in a dictionary."],
  }),
];
