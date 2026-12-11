import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Files and permissions, each served as written. */
export const questions = [
  // Descriptors and redirection.
  written({
    id: "fd-stderr",
    concept: "sys.files",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "fs-fds",
    prompt: "Which file descriptor is a process's standard error?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0", "1", "3"],
    explanation:
      "Every process starts with three descriptors open: 0 is standard input, 1 standard output and 2 standard error, which is why 2> redirects errors.",
    hints: ["Input, output and error, numbered from 0.", "2> redirects it."],
    check: "2",
  }),
  written({
    id: "fd-pipe-end",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "fs-fds",
    prompt:
      "In `ls | wc -l`, the shell joins the two with a pipe. Which of wc's descriptors leads to the pipe's reading end?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "2", "3"],
    explanation:
      "A pipe has a writing end and a reading end. The shell puts the writing end at ls's descriptor 1 and the reading end at wc's descriptor 0, its standard input, before either program starts.",
    hints: ["wc reads what ls writes.", "Which descriptor does a program read from?"],
    check: "0",
  }),
  written({
    id: "fd-truncate",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fs-redirect",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["echo one > f.txt", "echo two > f.txt", "echo three >> f.txt", "cat f.txt"]),
    },
    key: { kind: "output", expected: "two\nthree" },
    wrong: ["one\ntwo\nthree", "three", "two"],
    explanation:
      "> opens the file with O_TRUNC, emptying it first, so two replaces one. >> opens it with O_APPEND, so three is added at the end.",
    hints: ["Which of > and >> empties the file first?", ">> always writes at the end."],
  }),
  written({
    id: "fd-devnull",
    concept: "sys.files",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fs-redirect",
    prompt: "`ls` exits with status 2 when it cannot find a name it was given. What does this session print?",
    question: { kind: "output", lang: "shell", code: lines(["ls nope 2> /dev/null", 'echo "status $?"']) },
    key: { kind: "output", expected: "status 2" },
    wrong: ["status 0", "status 1", "status 127"],
    explanation:
      "2> /dev/null sends ls's complaint to /dev/null, which throws writes away, so nothing of it is seen. Hiding the message does not change the exit status: ls still failed, with 2.",
    hints: ["Where does the error message go?", "Does a redirection change how ls ended?"],
  }),
  written({
    id: "fd-exec",
    concept: "sys.files",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-redirect",
    prompt:
      "`exec` with only redirections changes the shell's own descriptors, and `3>&-` closes descriptor 3. What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["exec 3> log.txt", "echo hi >&3", "echo there >&3", "exec 3>&-", "cat log.txt"]),
    },
    key: { kind: "output", expected: "hi\nthere" },
    explanation:
      "exec 3> log.txt opens log.txt once, at descriptor 3 of the shell itself, emptying it. Each >&3 makes an echo's descriptor 1 a copy of 3, so both lines go through the same open file, one after the other, with its offset moving on. Closing 3 leaves the file holding both.",
    hints: ["The file is opened once, not once for each echo.", "One open file keeps one offset."],
  }),
  written({
    id: "fd-two-opens",
    concept: "sys.files",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "fs-redirect",
    prompt: "What does this session print?",
    question: {
      kind: "output",
      lang: "shell",
      code: lines(["{ echo hello; echo no >&2; } > f.txt 2> f.txt", "cat f.txt"]),
    },
    key: { kind: "output", expected: "no\nlo" },
    explanation:
      "f.txt is opened twice, so descriptors 1 and 2 lead to two open files, each with its own offset from 0. hello and its newline, six bytes, are written at 0; then no and its newline, three bytes, are written at 0 too, over hel. The file holds no, a newline, then lo and its newline.",
    hints: ["Each open has its own offset.", "Where does the second write start?"],
  }),

  // System calls.
  written({
    id: "sc-open",
    concept: "sys.syscalls",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sc-calls",
    prompt: "Which system call takes a file's path and returns a new file descriptor for it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "open", accept: ["openat"] },
    wrong: ["fopen", "read", "dup2"],
    explanation:
      "open, or openat as Linux now does it, asks the kernel for the file and returns the lowest descriptor free. fopen is a function of the C library, which calls open and wraps the descriptor in a buffered FILE.",
    hints: ["fopen is a library function, not a system call.", "It opens."],
  }),
  written({
    id: "sc-read-end",
    concept: "sys.syscalls",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sc-calls",
    prompt: "What does the system call `read` return when the file has no bytes left to read?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["-1", "1", "4096"],
    explanation:
      "read returns how many bytes it read, which may be fewer than asked for, and 0 at the end of the file. -1 means an error, not the end.",
    hints: ["read returns a count of bytes.", "-1 is kept for errors."],
    check: "0",
  }),
  written({
    id: "sc-strace",
    concept: "sys.syscalls",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sc-calls",
    prompt:
      "Which Linux tool runs a program and prints every system call it makes, with its arguments and what it returned?",
    question: { kind: "word" },
    key: { kind: "word", expected: "strace" },
    wrong: ["ltrace", "gdb", "top"],
    explanation:
      "strace ./prog lists each system call as it happens, open, read, write and the rest. ltrace lists calls into libraries instead, gdb is a debugger and top watches processes.",
    hints: ["It traces system calls.", "s for system."],
  }),
  written({
    id: "sc-kernel-mode",
    concept: "sys.syscalls",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sc-calls",
    prompt:
      "A system call switches the processor from user mode, where programs run, into which mode, where the kernel may touch any memory and device?",
    question: { kind: "word" },
    key: { kind: "word", expected: "kernel mode", accept: ["kernel", "supervisor mode", "ring 0"] },
    wrong: ["user mode", "real mode", "safe mode"],
    explanation:
      "A program in user mode cannot reach devices or other processes' memory. A system call is a special instruction that jumps into the kernel in kernel mode, which does the work and switches back, at a cost of hundreds of nanoseconds each time.",
    hints: ["It is the kernel's mode.", "Programs run in user mode."],
  }),
  written({
    id: "sc-order",
    concept: "sys.syscalls",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "sc-buffers",
    prompt:
      "printf keeps what it prints in a buffer until a newline, or until the program ends; write goes straight to the kernel. What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: `#include <stdio.h>
#include <unistd.h>

int main(void) {
    printf("a");
    if (write(1, "b", 1) != 1) {
        return 1;
    }
    printf("c\\n");
    return 0;
}
`,
    },
    key: { kind: "output", expected: "bac" },
    wrong: ["abc", "acb", "cab"],
    explanation:
      'printf("a") only puts a in the C library\'s buffer. write(1, "b", 1) is a system call, so b reaches the output at once. c and the newline join a in the buffer, which is written out when the program ends: b, then ac.',
    hints: ["Which of the calls reaches the kernel at once?", "When is printf's buffer written out?"],
  }),
  written({
    id: "sc-fork-buffer",
    concept: "sys.syscalls",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sc-buffers",
    prompt:
      "When output goes to a file or a pipe, not a terminal, printf buffers it until the buffer fills or the program ends. This program's output goes to a pipe. What does it print?",
    question: {
      kind: "output",
      lang: "c",
      code: `#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    printf("hello\\n");
    pid_t pid = fork();
    if (pid == 0) {
        return 0;
    }
    waitpid(pid, NULL, 0);
    return 0;
}
`,
    },
    key: { kind: "output", expected: "hello\nhello" },
    explanation:
      "To a pipe, hello and its newline wait in printf's buffer, in the process's memory. fork copies that memory, buffer and all, so parent and child each hold the line, and each writes it out when it ends. To a terminal the newline would have flushed it before the fork, and it would print once.",
    hints: ["Is hello written to the kernel before the fork?", "What does fork copy?"],
  }),
  written({
    id: "sc-buffered-calls",
    concept: "sys.syscalls",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sc-buffers",
    prompt:
      "A program writes 10000 bytes to a file one byte at a time with fputc, which keeps them in a 4096-byte buffer and calls write each time the buffer is full, and once more at the end for what is left. How many write system calls does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Two full buffers of 4096 bytes are written as they fill, 8192 bytes, and the last 1808 bytes are written at the end: 3 system calls, where a write for every byte would have made 10000.",
    hints: ["How many full buffers fit in 10000 bytes?", "Do not forget what is left at the end."],
    check: "-(-10000 // 4096)",
  }),
  written({
    id: "sc-reads",
    concept: "sys.syscalls",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sc-calls",
    prompt:
      "A program reads a 10000-byte file with `read(fd, buf, 4096)` over and over, stopping when read returns 0. How many times does it call read?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The calls return 4096, 4096 and 1808 bytes, and a fourth returns 0, which is how the program learns it has reached the end: 4 calls.",
    hints: ["The last call is the one that returns 0.", "The third call returns fewer bytes than asked for."],
    check: "10000 // 4096 + 1 + 1",
  }),
  written({
    id: "sc-write-copy",
    concept: "sys.syscalls",
    mode: "reasoning",
    difficulty: 1,
    slot: "sc-calls",
    prompt:
      'Python\'s `os.open`, `os.read`, `os.write` and `os.close` are the system calls themselves, with no buffering. Define `copy(src, dst, size)`, which copies the file `src` to `dst` with `os.read(fd, size)` until it returns no bytes, and returns how many times it called `os.read`. Open `dst` with `os.O_WRONLY | os.O_CREAT | os.O_TRUNC` and mode `0o644`. Then write 10 bytes to `a.bin` and print `copy("a.bin", "b.bin", 4)`.',
    question: {
      kind: "code",
      fileName: "copy.py",
      starterCode:
        'import os\n\n\ndef copy(src, dst, size):\n    return 0\n\n\nwith open("a.bin", "wb") as f:\n    f.write(b"0123456789")\n',
      tests: `def make(name, data):
    with open(name, "wb") as f:
        f.write(data)


def read(name):
    with open(name, "rb") as f:
        return f.read()


def test_copies():
    make("x.bin", b"hello, world")
    copy("x.bin", "y.bin", 5)
    expect_equal(read("y.bin"), b"hello, world")


def test_counts_reads():
    make("x.bin", b"abcdefgh")
    expect_equal(copy("x.bin", "y.bin", 4), 3)
    expect_equal(copy("x.bin", "y.bin", 3), 4)


def test_empty():
    make("e.bin", b"")
    expect_equal(copy("e.bin", "f.bin", 8), 1)
    expect_equal(read("f.bin"), b"")


def test_program():
    expect_equal(output(), "4\\n")
`,
    },
    solution: `import os


def copy(src, dst, size):
    reads = 0
    fin = os.open(src, os.O_RDONLY)
    fout = os.open(dst, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)
    while True:
        chunk = os.read(fin, size)
        reads += 1
        if not chunk:
            break
        os.write(fout, chunk)
    os.close(fin)
    os.close(fout)
    return reads


with open("a.bin", "wb") as f:
    f.write(b"0123456789")
print(copy("a.bin", "b.bin", 4))
`,
    hints: [
      "Open both files first, then loop: read a chunk, stop if it is empty, write it.",
      "Count every call to os.read, the last, empty one included.",
    ],
  }),

  // Permissions.
  written({
    id: "fs-octal",
    concept: "sys.permissions",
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
    concept: "sys.permissions",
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
    concept: "sys.permissions",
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
    concept: "sys.permissions",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "fs-umask",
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
    concept: "sys.permissions",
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
    slot: "fs-redirect",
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
    concept: "sys.permissions",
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
    concept: "sys.permissions",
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
