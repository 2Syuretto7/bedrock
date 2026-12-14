import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "conc-locks",
  title: "Locks",
  dek: "A lock lets only one thread at a time into a stretch of code, so a read, change and write can no longer be interrupted. Learn to guard shared state with locks, why two locks taken in different orders can stop a program for ever and the one rule that prevents it, and how a thread waits, without spinning, until another has made a state true.",
  minutes: 50,
  teaches: [
    {
      id: "conc.locks",
      title:
        "Locks and critical sections: threading.Lock lets one thread at a time hold it, so acquire blocks while another holds it and release lets the next in; with lock: holds it for a block and releases it however the block ends; the code that must not interleave with itself, a critical section, runs under the lock, so a read, change and write becomes one step to every other thread; a lock protects shared state only if every access to it holds the same lock, which a docstring should say; critical sections are kept short, with no waiting inside, since they run one at a time; an RLock can be taken again by the thread that holds it; and one lock for everything is simple but makes threads queue, while finer locks let them run at once and are harder to get right",
    },
    {
      id: "conc.deadlock",
      title:
        "Deadlock, and a global lock order: threads deadlock when each holds a lock another needs and waits for one another holds, so none can ever move; it needs all four of Coffman's conditions, mutual exclusion, hold and wait, no pre-emption and circular wait, and shows as a cycle in the wait-for graph; taking locks in one global order everywhere makes a cycle impossible, which prevents it; a Lock acquired twice by one thread deadlocks with itself, which an RLock avoids; acquire(timeout=...) gives up instead of waiting for ever, at the risk of livelock, threads that keep backing off in step; and faulthandler shows where every thread of a hung program is waiting",
    },
    {
      id: "conc.conditions",
      title:
        "Condition variables, waiting until a state holds: a threading.Condition pairs a lock with a queue of waiting threads; wait releases the lock, sleeps until notified, and takes the lock again before it returns; since a woken thread may find the state changed again, or be woken for nothing, it waits in a while loop that rechecks the state, as wait_for does; a thread that changes the state calls notify to wake one waiter or notify_all to wake every one, holding the lock; waiting this way uses no processor, unlike a loop that polls; a bounded buffer waits on not full and not empty; and an Event is a simpler one-shot flag that threads wait on until it is set",
    },
  ],
  requires: ["conc.threads", "conc.races", "py.context-managers"],
  revisits: ["conc.gil", "design.docstrings", "test.hangs", "ds.dfs", "ds.stacks-queues", "design.contracts"],
  links: [
    {
      type: "applies",
      from: "py.context-managers",
      to: "conc.locks",
      note: "A lock is a context manager: with lock: acquires it on entry and releases it on exit, even when the block raises.",
    },
    {
      type: "applies",
      from: "ds.dfs",
      to: "conc.deadlock",
      note: "A deadlock is a cycle in the graph of which thread waits for which, found by a depth-first search that meets a node already on its path.",
    },
    {
      type: "applies",
      from: "test.hangs",
      to: "conc.deadlock",
      note: "A deadlocked program hangs without an error; faulthandler's dump of every thread's stack shows which lock each is waiting on.",
    },
    {
      type: "applies",
      from: "design.contracts",
      to: "conc.conditions",
      note: "The state a thread waits for is a condition on the shared data, an invariant held while the lock is held; wait_for's predicate states it in code.",
    },
  ],
  tries: [
    {
      id: "lk-try-acquire",
      fileName: "lock.py",
      code: "import threading\n\nlock = threading.Lock()\nprint(lock.acquire(blocking=False))\nprint(lock.locked())\nprint(lock.acquire(timeout=0.5))\nlock.release()\nprint(lock.locked())\n",
    },
  ],
});
