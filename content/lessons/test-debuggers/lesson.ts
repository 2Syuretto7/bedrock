import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-debuggers",
  title: "Debuggers",
  dek: "A print statement answers one question per run. Learn to stop a program at a line with pdb and ask it anything, step through it a line or a call at a time, read the frames a crash leaves behind, from a Python traceback or a core dump in gdb, and get a stack out of a process that hangs without ever raising.",
  minutes: 50,
  teaches: [
    {
      id: "test.pdb",
      title:
        "pdb, Python's debugger: breakpoint() in the code, python -m pdb to start from the first line, pytest --pdb at a failing test and pytest --trace at the start of each, and PYTHONBREAKPOINT=0 to switch every breakpoint() off; the line after -> not yet run; n to run a line and stop at the next in the same function, s to step into a call, r to run on to the return, c to continue to the next breakpoint, b with a line, a file and line, or a function, and a condition after a comma; p and pp to print any expression in the current frame, l and ll to list the code, and w, u and d to see the stack and move between frames",
    },
    {
      id: "test.post-mortem",
      title:
        "Post-mortem debugging: the frames a crash leaves in its traceback, each with all its variables, opened with pdb.pm() after python -i, by python -m pdb on an uncaught exception, or by pytest --pdb, and walked with w, u, d and p, with nothing left to run; for native code, a core dump written when ulimit -c allows, opened with gdb program core, and read with bt, frame and info locals; -g for the names and lines a backtrace needs, kept in a fast build by CMake's RelWithDebInfo; and python -X faulthandler, which prints the Python stack when a native extension crashes the interpreter",
    },
    {
      id: "test.hangs",
      title:
        "A hung process, which raises nothing and so prints no traceback, asked for its stacks while it waits: faulthandler.dump_traceback_later as a watchdog that prints every thread's stack if a step runs too long, faulthandler.register with a signal and kill -USR1 to print them now; py-spy dump --pid, which reads a running process's Python stacks from outside without stopping it; gdb -p to attach and thread apply all bt for the native frames, and python -m pdb -p, new in Python 3.14; reading a dump, most recent call first; and finding the one process of many that differs, the straggler every other one waits for",
    },
  ],
  requires: ["test.levels", "py.tracebacks", "py.debugging"],
  revisits: [
    "test.fuzzing",
    "test.coverage",
    "test.doubles",
    "py.print-debugging",
    "py.program-state",
    "sys.processes",
    "sys.signals",
    "sys.memory-bugs",
    "cpp.build-flags",
    "cpp.cmake",
  ],
  links: [
    {
      type: "formalises",
      from: "py.print-debugging",
      to: "test.pdb",
      note: "A breakpoint is a print you can question: it stops at the line and prints any expression in any frame, without editing the program and running it again.",
    },
    {
      type: "applies",
      from: "test.fuzzing",
      to: "test.post-mortem",
      note: "A crash a fuzzer finds is run again with the saved input, and its frames are read post-mortem, in pdb or in gdb.",
    },
    {
      type: "applies",
      from: "sys.signals",
      to: "test.hangs",
      note: "Registering faulthandler for SIGUSR1 makes a Python process print every thread's stack when sent kill -USR1, and carry on.",
    },
    {
      type: "applies",
      from: "cpp.build-flags",
      to: "test.post-mortem",
      note: "A core dump names functions and lines only if the program was built with -g; RelWithDebInfo keeps -O2 and adds -g, so a fast build can still be read.",
    },
  ],
  tries: [
    {
      id: "db-try-frames",
      fileName: "frames.py",
      code: 'import traceback\n\n\ndef parse(text):\n    return int(text)\n\n\ndef load(rows):\n    values = []\n    for row in rows:\n        values.append(parse(row))\n    return values\n\n\ntry:\n    load(["4", "8", "15", "sixteen", "23"])\nexcept ValueError as error:\n    for frame, line in traceback.walk_tb(error.__traceback__):\n        names = {k: v for k, v in frame.f_locals.items() if not k.startswith("__")}\n        if frame.f_code.co_name == "<module>":\n            names = {}\n        print(frame.f_code.co_name, "line", line, names)\n',
    },
    {
      id: "db-try-dump",
      fileName: "dump.py",
      code: 'import faulthandler\n\n\ndef wait_for_batch(queue):\n    # A real hang would wait here for ever; a watchdog would dump the stack.\n    with open("stack.txt", "w+") as f:\n        faulthandler.dump_traceback(file=f, all_threads=False)\n        f.seek(0)\n        print(f.read())\n\n\ndef train_step(step):\n    wait_for_batch([])\n\n\ndef train():\n    for step in range(3):\n        train_step(step)\n        break\n\n\ntrain()\n',
    },
  ],
});
