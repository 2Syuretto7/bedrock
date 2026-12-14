import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "conc-threads",
  title: "Threads and races",
  dek: "A thread is a second flow of control inside one process, sharing all its memory. Learn to start threads and wait for them, why CPython's global interpreter lock lets threads overlap their waiting but not their Python, and how two threads that read, change and write the same value lose work between them.",
  minutes: 50,
  teaches: [
    {
      id: "conc.threads",
      title:
        "Threads, several flows of control in one process: threading.Thread(target=f, args=...) makes one, start sets it running alongside the rest of the program and join waits until it has finished, so a program starts every thread before joining any; calling run instead runs f in the calling thread; every thread of a process shares its memory, so all see the same objects; the operating system chooses when each runs, so the order of their steps, and of what they print, can change from run to run; a daemon thread is stopped when the program ends, while the program waits for the others; and concurrency, making progress on several things in overlapping time, is not parallelism, running several at the same instant",
    },
    {
      id: "conc.gil",
      title:
        "The GIL, and when threads speed Python up: CPython's standard build lets one thread at a time run Python bytecode, under its global interpreter lock, and asks the running thread to hand it over every 5 ms (sys.getswitchinterval); a thread gives it up while it waits, on a sleep, a file or the network, and C code such as hashlib on large data and NumPy gives it up while it works; so threads overlap waiting and such C work, and speed up I/O-bound programs, while pure-Python CPU-bound threads take as long as running the work one after another; the free-threaded build, supported since Python 3.14, runs without it (sys._is_gil_enabled), at a small cost to a single thread; and the GIL makes no line of your Python atomic",
    },
    {
      id: "conc.races",
      title:
        "Race conditions, read, change, write: count += 1 is four bytecode instructions, load, load 1, add, store, and a thread can be switched out between any two, so two threads can both load the same value and one store undoes the other, a lost update; the answer then depends on the interleaving, any of the C(m + n, m) orders of two threads' m and n steps, so the bug comes and goes, and printing to find it changes the timing that causes it; check-then-act, testing a condition and acting on it, races the same way; and a data race is two threads touching the same memory with no synchronisation, at least one of them writing",
    },
  ],
  requires: ["sys.processes", "py.shared-state", "py.first-class", "count.combinations"],
  revisits: ["sys.address-space", "py.closures", "test.flaky", "test.benchmarks", "design.dependency-injection"],
  links: [
    {
      type: "contrasts",
      from: "sys.processes",
      to: "conc.threads",
      note: "A process has an address space of its own; the threads of one process share it, so they share every object, which is what makes them fast to start and easy to get wrong.",
    },
    {
      type: "applies",
      from: "count.combinations",
      to: "conc.races",
      note: "Two threads of m and n steps can run in C(m + n, m) orders, each thread keeping its own order: choosing which of the m + n places are the first thread's.",
    },
    {
      type: "applies",
      from: "conc.races",
      to: "test.flaky",
      note: "A race is one of the commonest causes of a flaky test: the test passes in most interleavings and fails in a few.",
    },
  ],
  tries: [
    {
      id: "th-try-dis",
      fileName: "bytecode.py",
      code: "import dis\n\ncount = 0\n\n\ndef add_one():\n    global count\n    count += 1\n\n\ndis.dis(add_one)\n",
    },
  ],
});
