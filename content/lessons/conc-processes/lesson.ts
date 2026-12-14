import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "conc-processes",
  title: "Processes in parallel",
  dek: "Threads cannot run Python on two cores at once, but processes can, each with an interpreter and a GIL of its own. Learn to spread work over a pool of processes, what it costs to send them data and how to share memory instead, and the two laws that say how much faster more workers can make a program: Amdahl's, for a problem that stays the same, and Gustafson's, for one that grows with them.",
  minutes: 50,
  teaches: [
    {
      id: "conc.multiprocessing",
      title:
        'Processes for parallel work: each process has its own interpreter, memory and GIL, so pure-Python work in several processes runs on several cores at once, where threads cannot; multiprocessing.Pool and concurrent.futures.ProcessPoolExecutor hand calls to a pool of worker processes, and map gives the results in the order of its inputs; a module that starts processes keeps its top-level work under if __name__ == "__main__":, since a child may import it afresh; a child starts by fork, spawn or forkserver, the default on Linux since Python 3.14, and fork copies only the thread that called it, so a lock another thread held stays held for ever in the child; chunksize sends calls in batches to spread the cost of each message; and starting and feeding processes takes time, so they pay only for work much longer than that',
    },
    {
      id: "conc.shared-memory",
      title:
        "Sharing data between processes: processes share no memory, so arguments and results travel pickled, copied in each direction, which takes time for large data; what cannot be pickled, such as a lambda, a nested function, a generator, a lock or an open file, cannot be sent, so a worker's function is defined at the top level of a module; a Queue or a Pipe carries messages between processes; multiprocessing.shared_memory gives processes one block of memory to read and write without copying, seen as an array, guarded by a lock when they change it, closed by every process and unlinked once by its owner; a change a child makes to a global is never seen by its parent; and a forked child shares its parent's pages copy-on-write until either writes",
    },
    {
      id: "conc.amdahl",
      title:
        "Amdahl's law: if a share s of a program's time on one worker is serial and the rest divides evenly among n workers, the speed-up is 1 / (s + (1 - s)/n), which approaches but never reaches 1/s however many workers are added; efficiency, the speed-up divided by the workers, falls as they are added; overheads such as starting processes and sending data count as serial time; a measured speed-up on n workers tells you s; and once workers are plentiful, the serial part is what to make faster",
    },
    {
      id: "conc.gustafson",
      title:
        "Gustafson's law, and strong and weak scaling: when the problem grows with the workers so that each has the same work, the time stays the same and the scaled speed-up, the work done compared with one worker in that time, is s + (1 - s)n, with s the serial share of the time on n workers; strong scaling keeps the problem fixed and asks how the time falls, which Amdahl's law bounds, with efficiency T1 / (n Tn); weak scaling grows the problem with the workers and asks whether the time holds, which Gustafson's law describes, with efficiency T1 / Tn; and large training runs scale weakly, growing the batch with the machines",
    },
  ],
  requires: ["conc.threads", "conc.gil", "sys.processes"],
  revisits: ["sys.virtual-memory", "test.benchmarks", "design.decision-records", "py.json", "conc.locks"],
  links: [
    {
      type: "applies",
      from: "sys.processes",
      to: "conc.multiprocessing",
      note: "A pool's workers are processes, started by fork or by a fresh interpreter, each with its own address space and a parent that waits for it.",
    },
    {
      type: "applies",
      from: "sys.virtual-memory",
      to: "conc.shared-memory",
      note: "Shared memory is one set of frames mapped into several processes' address spaces, and a forked child shares its parent's pages until either writes.",
    },
    {
      type: "contrasts",
      from: "conc.gil",
      to: "conc.multiprocessing",
      note: "Threads share one GIL, so only one runs Python at a time; processes each have their own, so they run Python at once, at the cost of sharing no memory.",
    },
    {
      type: "contrasts",
      from: "conc.amdahl",
      to: "conc.gustafson",
      note: "Amdahl's law fixes the problem and bounds how far its time can fall; Gustafson's grows the problem with the workers and asks how much more is done in the same time.",
    },
    {
      type: "applies",
      from: "test.benchmarks",
      to: "conc.amdahl",
      note: "The serial share comes from measurement: time the program on one worker and on several, with repeats, and solve Amdahl's law for s.",
    },
  ],
  tries: [
    {
      id: "pr-try-pickle",
      fileName: "pickle_it.py",
      code: 'import pickle\n\n\ndef square(x):\n    return x * x\n\n\nfor thing in [square, [1, 2.5, "three"], {"a": (1, 2)}, lambda x: x * x]:\n    try:\n        data = pickle.dumps(thing)\n        print("sent", len(data), "bytes")\n    except Exception as error:\n        print("cannot send:", type(error).__name__)\n',
    },
  ],
});
