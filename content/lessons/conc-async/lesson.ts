import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "conc-async",
  title: "Async and await",
  dek: "A program that talks to the network spends most of its time waiting. Learn how asyncio waits for thousands of things at once on one thread: coroutines that pause only where they await, an event loop that runs whichever is ready, tasks that overlap their waits, and the timeouts and cancellation that stop work which has taken too long.",
  minutes: 50,
  teaches: [
    {
      id: "conc.event-loop",
      title:
        "The event loop and coroutines: async def defines a coroutine function, and calling it makes a coroutine object that runs nothing until it is awaited or made a task; await pauses the coroutine until what it awaits is done and hands control to the event loop, which runs whichever task is ready and sleeps until a timer or the network wakes one; everything runs in one thread and switches only at an await, so code between two awaits is never interrupted, though a read and a write with an await between them can still race; asyncio.run makes a loop, runs one coroutine to its end and closes it; a blocking call, such as time.sleep, a synchronous request or a long computation, stops every task, so it is awaited through asyncio.to_thread or a process pool instead; and asyncio suits work that mostly waits, such as thousands of connections, which would each need a thread otherwise",
    },
    {
      id: "conc.tasks",
      title:
        "Tasks and gather: asyncio.create_task schedules a coroutine to run as soon as the current task awaits, and gives a Task to await for its result, which must be kept referenced; awaiting coroutines one after another adds up their waits, while tasks overlap them, so the time is the longest wait; asyncio.gather runs several and gives their results in the order given, raising the first exception while the others carry on, or putting exceptions in the list with return_exceptions=True; asyncio.TaskGroup waits for every task started in its async with block and, if one fails, cancels the rest and raises an ExceptionGroup, caught with except*; asyncio.as_completed gives results as they finish; and asyncio.Lock guards a section that awaits inside",
    },
    {
      id: "conc.cancellation",
      title:
        "Timeouts and cancellation: task.cancel() asks a task to stop, and the loop raises asyncio.CancelledError inside it at the await where it waits; the task may tidy up in except or finally but must let the error carry on, and since CancelledError is a BaseException, except Exception does not swallow it; a task that never awaits cannot be cancelled until it does; async with asyncio.timeout(seconds) cancels the work inside its block when time runs out and raises TimeoutError, as asyncio.wait_for does for one awaitable; a TaskGroup whose task fails cancels the others; and every wait on the network has a timeout, so one slow server cannot hang a program",
    },
  ],
  requires: ["conc.threads", "py.generators", "py.else-finally"],
  revisits: ["conc.races", "conc.locks", "conc.gil", "conc.multiprocessing", "py.context-managers"],
  links: [
    {
      type: "applies",
      from: "py.generators",
      to: "conc.event-loop",
      note: "A coroutine pauses where it awaits and resumes where it left off, as a generator does at yield; an event loop resumes coroutines as a for loop resumes a generator.",
    },
    {
      type: "contrasts",
      from: "conc.threads",
      to: "conc.event-loop",
      note: "The interpreter may switch threads between any two instructions; an event loop switches tasks only at an await, so code with no await in it needs no lock.",
    },
    {
      type: "applies",
      from: "py.else-finally",
      to: "conc.cancellation",
      note: "Cancellation raises CancelledError at the await, so a finally block tidies up after a cancelled task as it does after any exception.",
    },
    {
      type: "applies",
      from: "conc.races",
      to: "conc.tasks",
      note: "Tasks that read a shared value, await, and write it back lose updates exactly as threads do, but only across an await.",
    },
  ],
  tries: [
    {
      id: "as-try-gather",
      fileName: "gather.py",
      code: 'import asyncio\n\n\nasync def fetch(name, seconds):\n    await asyncio.sleep(seconds)\n    return f"{name} after {seconds}s"\n\n\nasync def main():\n    loop = asyncio.get_running_loop()\n    start = loop.time()\n    print(await asyncio.gather(fetch("a", 2), fetch("b", 1)))\n    print(f"took {loop.time() - start:.1f}s")\n\n\nasyncio.run(main())\n',
    },
  ],
});
