import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-files",
  title: "Files and permissions",
  dek: "A process reaches every file, pipe and terminal through small numbers the kernel hands it, and every byte it reads or writes passes through a system call. See how the shell rearranges those numbers to redirect a command, what open, read, write and close do and why buffering saves most of them, and how nine permission bits decide who may do what.",
  minutes: 55,
  teaches: [
    {
      id: "sys.files",
      title:
        "File descriptors: each process's table of open files, reached by number, 0, 1 and 2 being standard input, output and error, and each open taking the lowest number free; redirection, which the shell does from left to right in the child before exec, with > emptying a file, >> appending, < reading and 2>&1 copying a descriptor as it is at that moment; and descriptors that share one open file sharing its offset",
    },
    {
      id: "sys.syscalls",
      title:
        "System calls: the way a program asks the kernel for anything, switching into kernel mode; open returning a descriptor, read returning the bytes it read and 0 at the end of the file, write and close, all listed by strace; and buffering, in which the C library and Python gather small writes into one system call, a line at a time to a terminal and a block at a time to a file or pipe",
    },
    {
      id: "sys.permissions",
      title:
        "Permissions: an owner, a group and nine bits, read, write and execute for the owner, the group and everyone else, shown by ls -l as rwxr-x--- and written in octal as 750; what r, w and x mean on a directory; chmod with digits or with u+x and go-w; and umask, whose bits are cleared from a new file's 666 or a new directory's 777",
    },
  ],
  requires: ["sys.processes", "sys.bitwise", "sys.bytes", "py.shell-streams", "py.shell-pipes", "py.shell-files"],
  revisits: [
    "sys.signals",
    "sys.c-basics",
    "py.files-write",
    "py.bases",
    "py.classes",
    "py.shell-paths",
    "sys.fixed-width",
    "ds.backtracking",
    "ds.pruning",
  ],
  links: [
    {
      type: "formalises",
      from: "py.shell-streams",
      to: "sys.files",
      note: "Standard input, output and error are file descriptors 0, 1 and 2, and each redirection opens a file or copies one descriptor onto another before the program starts.",
    },
    {
      type: "applies",
      from: "sys.bitwise",
      to: "sys.permissions",
      note: "A file's permissions are nine bits, three each for its owner, its group and everyone else, and umask clears bits from a new file's mode with & ~.",
    },
    {
      type: "applies",
      from: "sys.syscalls",
      to: "sys.files",
      note: "Each redirection is a few system calls the shell makes in the child: open, which takes the lowest descriptor free, dup2 to move it, and close.",
    },
  ],
  tries: [
    {
      id: "fs-try-modes",
      fileName: "modes.py",
      code: 'def mode_string(mode):\n    """The nine letters ls -l shows for a mode, from the owner\'s bits to everyone else\'s."""\n    out = ""\n    for shift in [6, 3, 0]:\n        bits = (mode >> shift) & 0o7\n        out += "r" if bits & 4 else "-"\n        out += "w" if bits & 2 else "-"\n        out += "x" if bits & 1 else "-"\n    return out\n\n\nfor mode in [0o755, 0o644, 0o600, 0o666 & ~0o022, 0o777 & ~0o077]:\n    print(oct(mode), mode_string(mode))\n',
    },
  ],
});
