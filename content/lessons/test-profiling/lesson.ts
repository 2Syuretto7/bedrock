import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-profiling",
  title: "Profiling time and memory",
  dek: "The slow part of a program is seldom where you would guess, and the memory it runs out of is seldom where you are looking. Learn to measure both: cProfile's exact counts, sampling profilers and the flame graphs they draw, tracemalloc's record of what allocated what, and the references that keep memory alive long after it is needed.",
  minutes: 50,
  teaches: [
    {
      id: "test.cprofile",
      title:
        "Deterministic profiling with cProfile: measure before changing anything, since the slow part is seldom where it is guessed to be; python -m cProfile -s cumtime to profile a script, cProfile.Profile with enable and disable, or as a context manager, and pstats to sort and print; ncalls, with a recursive function's calls as total/primitive, tottime spent in a function's own code, cumtime including everything it calls, and percall; the overhead of hooking every call, which inflates programs made of many small calls; and the limit on a speed-up, that removing a part which takes a share of the time saves at most that share",
    },
    {
      id: "test.sampling-profilers",
      title:
        "Sampling profilers: py-spy record and py-spy top, which read a running process's stacks many times a second from outside it, with so little overhead that they can watch a real job; the share of samples a function is on the stack in as an estimate of its share of the time, rougher the fewer the samples; flame graphs, each frame as wide as its share of samples and standing on its caller, with its own time where nothing stands on it, drawn from stacks folded into lines such as main;train;step 42; line_profiler's kernprof -l -v for the time each line takes; and work a GPU does asynchronously, whose time appears where the CPU waits for it",
    },
    {
      id: "test.memory-profiling",
      title:
        "Measuring memory with tracemalloc: tracemalloc.start, get_traced_memory for the bytes Python has allocated now and at its peak, reset_peak to measure the peak of one step, take_snapshot and statistics('lineno') for the lines that allocated most, and compare_to for what grew between two snapshots; sys.getsizeof as the size of one object without what it refers to; the peak, not the end, as what runs a process out of memory; and resident memory, which the operating system measures and which also counts what native code allocates, unseen by tracemalloc",
    },
    {
      id: "test.leaks",
      title:
        "Leaks in a language with a garbage collector: memory kept because something still refers to it, such as a list or cache that only grows, a closure, or a loss kept with its whole graph; reference counting, which frees an object as its last reference goes, and reference cycles, which it cannot free; the cyclic collector, and gc.collect with the number of unreachable objects it found; weakref, which refers to an object without keeping it alive, and WeakValueDictionary for caches; and finding a leak by comparing snapshots across repeats of the same step, and gc.get_referrers to ask what holds an object",
    },
  ],
  requires: ["py.call-stack", "py.recursion", "sys.heap"],
  revisits: [
    "test.hangs",
    "test.coverage",
    "test.pdb",
    "py.aliasing",
    "py.closures",
    "py.decorators",
    "py.context-managers",
    "py.generators",
    "sys.virtual-memory",
    "sys.process-tools",
  ],
  links: [
    {
      type: "contrasts",
      from: "test.cprofile",
      to: "test.sampling-profilers",
      note: "A deterministic profiler such as cProfile records every call exactly but slows the program to do it; a sampler looks now and then, so its times are estimates, and the program runs at full speed.",
    },
    {
      type: "applies",
      from: "test.hangs",
      to: "test.sampling-profilers",
      note: "Where py-spy dump reads a process's stacks once, to see where it is stuck, py-spy record reads them many times a second, to see where its time goes.",
    },
    {
      type: "applies",
      from: "sys.virtual-memory",
      to: "test.memory-profiling",
      note: "Resident memory, the pages of a process's virtual memory held in RAM, is what the operating system counts against it, including what native code allocates.",
    },
    {
      type: "applies",
      from: "py.aliasing",
      to: "test.leaks",
      note: "An object lives as long as any name or container refers to it, so one forgotten reference keeps it, and everything it refers to, alive.",
    },
  ],
  tries: [
    {
      id: "pf-try-cprofile",
      fileName: "fib_profile.py",
      code: 'import cProfile\nimport pstats\n\n\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\n\ndef table(size):\n    return [fib(k) for k in range(size)]\n\n\nwith cProfile.Profile() as profiler:\n    table(18)\n\npstats.Stats(profiler).sort_stats("tottime").print_stats(4)\n',
    },
    {
      id: "pf-try-peak",
      fileName: "peak.py",
      code: 'import tracemalloc\n\n\ndef squares_list(n):\n    return sum([k * k for k in range(n)])\n\n\ndef squares_lazy(n):\n    return sum(k * k for k in range(n))\n\n\nfor f in (squares_list, squares_lazy):\n    tracemalloc.start()\n    f(100_000)\n    current, peak = tracemalloc.get_traced_memory()\n    tracemalloc.stop()\n    print(f.__name__, "peak", peak // 1024, "KiB")\n',
    },
    {
      id: "pf-try-cycle",
      fileName: "cycle.py",
      code: 'import gc\nimport weakref\n\n\nclass Node:\n    def __init__(self, name):\n        self.name = name\n        self.partner = None\n\n\na, b = Node("a"), Node("b")\na.partner, b.partner = b, a\nwatch = weakref.ref(a)\ndel a, b\nprint("after del:", watch())\nprint("collected:", gc.collect())\nprint("after collect:", watch())\n',
    },
  ],
});
