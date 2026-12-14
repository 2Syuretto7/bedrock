import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "conc-patterns",
  title: "Concurrency patterns",
  dek: "Most concurrent programs take one of a few shapes, each with its locking done once, correctly, inside the library. Learn to hand work between threads over a queue that pushes back when it is full, to run calls on a pool of threads and collect them through futures, and to let only so many in at once with a semaphore, and how many that should be.",
  minutes: 50,
  teaches: [
    {
      id: "conc.producer-consumer",
      title:
        "Producers and consumers on a queue: queue.Queue is a first-in, first-out queue with its locking inside, so threads hand work over put and get instead of sharing state; a bounded queue, with a maxsize, makes a producer wait while it is full, which is backpressure, keeping memory bounded and the producer to the consumers' pace; consumers stop on a sentinel, one put for each consumer, or once the queue is shut down with shutdown, from Python 3.13; task_done and join let a producer wait until every item has been handled; a pipeline joins stages with a queue between each, and runs only as fast as its slowest stage, so that stage gets more consumers; and asyncio.Queue is the same for tasks",
    },
    {
      id: "conc.futures",
      title:
        "Thread pools and futures: concurrent.futures.ThreadPoolExecutor keeps a fixed set of worker threads and runs the calls submitted to it on them; submit returns a Future, a placeholder for a result not yet ready, whose result() waits for it, with an optional timeout, and raises any exception the call raised; as_completed gives futures as they finish, and map gives results in the order of its inputs; leaving a with block waits for every call; a future that has not started can be cancelled; a thread pool suits calls that wait, as a process pool, with the same interface, suits calls that compute; and the pool's size bounds both how much it does at once and the load it puts on others",
    },
    {
      id: "conc.semaphores",
      title:
        "Semaphores, letting only so many in at once: a semaphore holds a count, and acquire takes one, waiting while none is left, while release gives one back; a semaphore of 1 is a lock, and one of n lets n holders in at once, such as n connections to a database or n requests to an API in flight; asyncio.Semaphore limits tasks as threading.Semaphore limits threads, used with async with or with; a BoundedSemaphore raises ValueError if released more times than acquired; Little's law, in flight = throughput x time each, says how many must be in flight for a given throughput; and a rate limit, so many requests a second, is a different limit from how many at once",
    },
  ],
  requires: ["conc.conditions", "conc.tasks", "conc.threads"],
  revisits: ["conc.deadlock", "conc.multiprocessing", "conc.amdahl", "conc.event-loop", "conc.cancellation"],
  links: [
    {
      type: "applies",
      from: "conc.conditions",
      to: "conc.producer-consumer",
      note: "A queue.Queue is a bounded buffer built on condition variables, not full and not empty, with the waiting done once, correctly, inside it.",
    },
    {
      type: "applies",
      from: "conc.multiprocessing",
      to: "conc.futures",
      note: "ProcessPoolExecutor and ThreadPoolExecutor share one interface, so the same submit, result and as_completed serve both computing and waiting work.",
    },
    {
      type: "contrasts",
      from: "conc.locks",
      to: "conc.semaphores",
      note: "A lock lets one holder in at a time; a semaphore of n lets n, and one of 1 behaves as a lock.",
    },
    {
      type: "applies",
      from: "conc.amdahl",
      to: "conc.producer-consumer",
      note: "A pipeline's slowest stage limits it as a program's serial part does: speeding up any other stage changes nothing.",
    },
  ],
  tries: [
    {
      id: "pt-try-queue",
      fileName: "relay.py",
      code: 'import asyncio\n\n\nasync def producer(queue):\n    for item in ["a", "b", "c", "d"]:\n        await queue.put(item)\n        print("put", item, "size", queue.qsize())\n    await queue.put(None)\n\n\nasync def consumer(queue):\n    while (item := await queue.get()) is not None:\n        await asyncio.sleep(1)\n        print("handled", item)\n\n\nasync def main():\n    queue = asyncio.Queue(maxsize=2)\n    await asyncio.gather(producer(queue), consumer(queue))\n\n\nasyncio.run(main())\n',
    },
  ],
});
