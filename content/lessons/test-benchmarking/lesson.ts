import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-benchmarking",
  title: "Benchmarking",
  dek: "A profile says where the time goes; a benchmark says whether a change made it go faster. Learn to time code so the number means something: the right clock, warm-up, repeats and the spread they show, and the traps of small benchmarks, from work the compiler throws away to a machine that slows while you measure.",
  minutes: 50,
  teaches: [
    {
      id: "test.benchmarks",
      title:
        "Benchmarks that mean something: time.perf_counter, a monotonic clock of the finest resolution, rather than time.time, which can jump; warm-up runs, slow while caches are cold and things load on first use, run and left out; many repeats, because one timing is one sample of a noisy process, with their median and spread reported, and their minimum for a small benchmark, since noise only ever adds time; timeit, from python -m timeit with -n, -r and -s or from timeit.repeat, which switches the garbage collector off while it times; throughput against latency; and a GPU's asynchronous work, timed only after synchronising",
    },
    {
      id: "test.microbenchmarks",
      title:
        "Microbenchmark pitfalls, and comparing two versions fairly: a benchmark that times something other than the work, such as a constant the compiler folded, a result an optimising compiler threw away as dead code, setup inside the timed part, or an input that is sorted, cached or far smaller than real data; comparing on the same machine and inputs, checking both versions give the same results first, alternating their runs so that a machine that drifts slows both alike, and calling a difference real only when it is larger than each version's own spread; and speed-up as the old time over the new",
    },
  ],
  requires: ["test.cprofile"],
  revisits: [
    "test.sampling-profilers",
    "test.memory-profiling",
    "test.properties",
    "cpp.optimisation-levels",
    "sys.process-tools",
  ],
  links: [
    {
      type: "applies",
      from: "test.cprofile",
      to: "test.benchmarks",
      note: "A profile points at the part worth changing; a benchmark of that part, before and after, says whether the change helped.",
    },
    {
      type: "applies",
      from: "test.properties",
      to: "test.microbenchmarks",
      note: "A faster version is only an improvement if it gives the same results, which a property such as new(x) == old(x) for every x checks.",
    },
    {
      type: "applies",
      from: "cpp.optimisation-levels",
      to: "test.microbenchmarks",
      note: "At -O2 a compiler removes a loop whose result is never used, so a C++ benchmark must use what it computes, or it times nothing.",
    },
  ],
  tries: [
    {
      id: "bm-try-spread",
      fileName: "spread.py",
      code: 'import statistics\nimport timeit\n\ndata = list(range(10_000))\nruns = timeit.repeat("sum(data)", globals=globals(), number=200, repeat=9)\nper_call = [t / 200 * 1e6 for t in runs]\nprint("each repeat, microseconds per call:")\nprint(" ".join(f"{t:.1f}" for t in per_call))\nprint("min", round(min(per_call), 1), "median", round(statistics.median(per_call), 1))\n',
    },
    {
      id: "bm-try-fold",
      fileName: "fold.py",
      code: 'import dis\n\nprint("2 ** 20 compiles to:")\ndis.dis(compile("2 ** 20", "<timed>", "eval"))\nprint()\nprint("x ** 20 compiles to:")\ndis.dis(compile("x ** 20", "<timed>", "eval"))\n',
    },
  ],
});
