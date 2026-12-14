import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "conc-memory-models",
  title: "Memory models and atomics",
  dek: "Every lesson so far assumed that a write is seen by every thread at once, in the order it was made. Real compilers and processors break both, whenever a single thread could not tell. Learn what a memory model promises, how locks and queues make one thread's writes visible to another, and the atomic operations and compare-and-swap that code without locks is built on.",
  minutes: 50,
  teaches: [
    {
      id: "conc.memory-model",
      title:
        "Memory models, what one thread sees of another's writes: compilers and processors reorder reads and writes, and keep values in registers and store buffers, whenever a single thread could not tell, so another thread may see writes late, out of order, or never; a memory model says which writes a read may see; a data race, two threads touching one location at once, at least one writing, with nothing ordering them, is undefined behaviour in C and C++; happens-before, made by releasing a lock and then acquiring it, starting and joining a thread, or putting an item on a queue and getting it, guarantees that writes before are seen after, and a program without data races behaves as if its threads' steps interleaved in one order, sequential consistency; x86 lets a read pass an earlier write still in the store buffer, and ARM reorders more; CPython's GIL makes its threads sequentially consistent, which the free-threaded build keeps for single operations on built-in objects; and false sharing, threads writing different variables on one cache line, slows them though it never changes a result",
    },
    {
      id: "conc.atomics",
      title:
        "Atomic operations and compare-and-swap: an atomic operation happens all at once to every other thread, so an atomic add never loses an update; compare-and-swap writes a new value only if the location still holds the one expected, and reports whether it did, so a lock-free update reads, computes, and retries until its swap succeeds; lock-free means some thread always makes progress, and wait-free that every thread does; the ABA problem, a value changed and changed back between the read and the swap, fools a plain compare-and-swap, and a version counter beside the value catches it; each atomic operation has a memory order, relaxed ordering nothing else, release and acquire pairing to make happens-before, and sequentially consistent, the default; and Python has no atomic integers, so its threads use a lock",
    },
  ],
  requires: ["conc.races", "conc.locks", "conc.threads"],
  revisits: [
    "conc.gil",
    "conc.shared-memory",
    "conc.gustafson",
    "conc.producer-consumer",
    "conc.futures",
    "conc.semaphores",
  ],
  links: [
    {
      type: "applies",
      from: "conc.locks",
      to: "conc.memory-model",
      note: "Releasing a lock happens before the next acquire of it, so whatever a thread wrote while holding it is seen by the next thread to take it.",
    },
    {
      type: "applies",
      from: "conc.producer-consumer",
      to: "conc.memory-model",
      note: "Putting an item on a queue happens before getting it, so the consumer sees every write the producer made to the item first.",
    },
    {
      type: "applies",
      from: "conc.races",
      to: "conc.atomics",
      note: "An atomic read-modify-write cures a lost update in hardware: the read, the change and the write happen as one, with no lock.",
    },
    {
      type: "contrasts",
      from: "conc.locks",
      to: "conc.atomics",
      note: "A thread that finds a lock held waits; a thread whose compare-and-swap fails retries at once, so no thread is ever stuck behind another that has stopped.",
    },
    {
      type: "applies",
      from: "conc.gustafson",
      to: "conc.memory-model",
      note: "False sharing breaks weak scaling: workers that write counters on one cache line each slow down as more are added, though none shares data.",
    },
  ],
  tries: [
    {
      id: "mm-try-cas",
      fileName: "cas.py",
      code: 'class Cell:\n    """A value with an atomic compare-and-swap, as a processor gives one."""\n\n    def __init__(self, value):\n        self.value = value\n\n    def compare_and_swap(self, expected, new):\n        if self.value != expected:\n            return False\n        self.value = new\n        return True\n\n\ncount = Cell(0)\nseen = count.value\nprint(count.compare_and_swap(seen, seen + 1), count.value)\nprint(count.compare_and_swap(seen, seen + 1), count.value)\n',
    },
  ],
});
