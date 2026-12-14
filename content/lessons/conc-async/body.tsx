import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { LoopTimeline } from "@/components/viz/lazy";

/** Concurrency, lesson 4: the event loop, tasks, and cancellation, with asyncio. */
export default function Body() {
  return (
    <>
      <p>
        A program that fetches a thousand web pages, or sends a thousand prompts to a model, spends nearly all its time
        waiting for replies. Threads could do the waiting side by side, but each thread has a stack of its own and can
        be switched out anywhere. Python&rsquo;s <Code>asyncio</Code> waits for all of them on one thread, switching
        only where the code says it is about to wait. The editor runs these programs, and its clock skips over the
        waits, so a program that sleeps for a minute finishes at once.
      </p>

      <h2 className="text-h4">The event loop</h2>
      <Definition term="Coroutine">
        <p>
          What an <Code>async def</Code> function makes. Calling it runs none of its body: it gives a coroutine object,
          which runs only when something awaits it or makes it a task. Inside, <Code>await x</Code> pauses the coroutine
          until <Code>x</Code> is done, and hands control back to the event loop meanwhile.
        </p>
      </Definition>
      <Definition term="Event loop">
        <p>
          A loop, in one thread, that keeps the tasks ready to run and the timers and connections they wait on. It runs
          a ready task until that task awaits, then the next, and when none is ready it sleeps until a timer is due or
          data arrives. <Code>asyncio.run(main())</Code> makes a loop, runs <Code>main</Code> to its end, and closes it.
        </p>
      </Definition>
      <TryIt id="as-try-gather">
        <p>
          Run it: the two fetches wait at the same time, so the whole takes as long as the longer. Then replace the{" "}
          <Code>gather</Code> line with two awaits, one after the other, and run it again.
        </p>
      </TryIt>
      <Principle name="It switches only at an await">
        <p>
          One thread runs every task, and the loop can take it from a task only where the task awaits. Code between two
          awaits runs without interruption, so <Code>count += 1</Code> in a coroutine cannot lose an update the way it
          can in threads. A read, an await, and a write can: at the await, every other task may run, and read the same
          old value.
        </p>
      </Principle>
      <Gap>
        <p>
          A call to a coroutine function with no <Code>await</Code> is an easy slip:{" "}
          <Code>fetch(&quot;a&quot;, 2)</Code> on its own line makes a coroutine and drops it, nothing is fetched, and
          Python warns that the coroutine was never awaited.
        </p>
      </Gap>
      <Slot id="ev-coroutines" />

      <p>
        The visual below runs three coroutines that each print, wait, and print again. Step through what they print and
        when, on the loop&rsquo;s clock, awaited one after another, gathered, and gathered but waiting with{" "}
        <Code>time.sleep</Code>.
      </p>
      <Interactive name="Three coroutines, one loop">
        <p className="text-body text-ink-secondary">
          Change how long <Code>a</Code> waits, and see whether the order of the prints changes with it.
        </p>
        <LoopTimeline />
      </Interactive>
      <Principle name="Never block the loop">
        <p>
          Anything that holds the thread without awaiting, such as <Code>time.sleep</Code>, a request from a library
          that is not async, or a long computation, stops every task until it returns. Await <Code>asyncio.sleep</Code>,
          use an async library for the network, and hand blocking calls off: <Code>await asyncio.to_thread(f, x)</Code>{" "}
          runs <Code>f</Code> in a thread, which suits a call that waits, since waiting releases the GIL; heavy Python
          work goes to a process pool, through <Code>loop.run_in_executor</Code>.
        </p>
      </Principle>
      <Principle name="When asyncio fits">
        <p>
          A task costs a few kilobytes and a switch costs a function call, so one thread can keep tens of thousands of
          connections waiting at once, where as many threads would not fit. Work that computes rather than waits gains
          nothing from it: it still runs one task at a time on one core.
        </p>
      </Principle>
      <Slot id="ev-blocking" />

      <h2 className="text-h4">Tasks</h2>
      <Definition term="Task">
        <p>
          A coroutine scheduled to run on the loop by itself: <Code>asyncio.create_task(coro)</Code> starts it as soon
          as the current task next awaits, and gives a <Code>Task</Code> to await later for its result. The loop keeps
          only a weak reference to it, so keep one yourself, or a task nothing refers to may be collected before it
          finishes.
        </p>
      </Definition>
      <Principle name="In turn, or overlapping">
        <p>
          <Code>await f()</Code> then <Code>await g()</Code> starts <Code>g</Code> only once <Code>f</Code> is done, so
          their waits add up. Started as tasks first and awaited after, they wait at the same time, and the whole takes
          as long as the longer.
        </p>
      </Principle>
      <Definition term="gather">
        <p>
          <Code>await asyncio.gather(f(), g(), h())</Code> runs each as a task and gives their results as a list, in the
          order it was given them, whatever order they finished in. If one raises, <Code>gather</Code> raises that
          exception at once while the others carry on, unseen; with <Code>return_exceptions=True</Code> the exception
          takes its place in the list instead.
        </p>
      </Definition>
      <Slot id="tk-tasks" />

      <Definition term="TaskGroup">
        <p>
          A block that owns the tasks started in it, and ends only when every one of them has. If a task fails, the
          group cancels the others and raises an <Code>ExceptionGroup</Code> holding every failure, which{" "}
          <Code>except*</Code> catches by type. No task is left running unseen, so prefer it to <Code>gather</Code> in
          new code.
        </p>
      </Definition>
      <Example name="Two downloads in a group">
        <CodeBlock label="group.py">{`async with asyncio.TaskGroup() as group:
    pages = group.create_task(fetch("pages", 2))
    images = group.create_task(fetch("images", 1))
print(pages.result(), images.result())`}</CodeBlock>
        <p>
          The block ends after 2 seconds with both results ready. <Code>asyncio.as_completed</Code> would give them as
          they finish instead: the images first.
        </p>
      </Example>
      <Check>
        <p>
          Ten tasks, gathered, each run <Code>total = await read()</Code>, then <Code>await write(total + 1)</Code>, on
          one shared count. Each task&rsquo;s own lines run in order, and only one task runs at a time. Can additions be
          lost?
        </p>
        <Answer>
          <p>
            Yes. At each await the loop may run another task, so all ten can read the same value before any writes, and
            the count goes up by one. Holding an <Code>asyncio.Lock</Code> from before the read to after the write, with{" "}
            <Code>async with lock:</Code>, makes the pair one step to the other tasks, as a lock does for threads.
          </p>
        </Answer>
      </Check>
      <Slot id="tk-gather" />

      <h2 className="text-h4">Timeouts and cancellation</h2>
      <Definition term="Cancellation">
        <p>
          <Code>task.cancel()</Code> asks a task to stop. The loop raises <Code>asyncio.CancelledError</Code> inside the
          task, at the await where it is waiting, so the task can tidy up in an <Code>except</Code> or{" "}
          <Code>finally</Code> block, and then must let the error carry on: a task that swallows it is not cancelled. It
          derives from <Code>BaseException</Code>, not <Code>Exception</Code>, so an <Code>except Exception</Code> meant
          for ordinary errors lets it through.
        </p>
      </Definition>
      <Example name="Tidying up">
        <CodeBlock label="tidy.py">{`async def stream(connection):
    try:
        while True:
            chunk = await connection.receive()
            handle(chunk)
    finally:
        await connection.close()`}</CodeBlock>
        <p>
          Cancelled while it waits in <Code>receive</Code>, the stream closes its connection before the cancellation
          carries on to whoever awaits it.
        </p>
      </Example>
      <Principle name="Only at an await">
        <p>
          The error is raised where the task awaits, so a task that computes for a minute without awaiting cannot be
          cancelled during that minute. It stops at its next await, and if it never awaits again, it finishes.
        </p>
      </Principle>
      <Slot id="cn-cancel" />

      <Definition term="Timeout">
        <p>
          Cancellation with a clock. <Code>async with asyncio.timeout(2):</Code> cancels the work inside its block if it
          runs past 2 seconds, and the block raises <Code>TimeoutError</Code> instead of the <Code>CancelledError</Code>
          ; <Code>await asyncio.wait_for(coro, 2)</Code> does the same for one awaitable. Without one, a single server
          that never replies hangs the program for ever, so every wait on the network has one.
        </p>
      </Definition>
      <Check>
        <p>
          A worker loops over requests, wrapping each in <Code>try</Code> with{" "}
          <Code>except BaseException: log.append(&quot;failed&quot;)</Code>, and carries on. Its caller runs it inside{" "}
          <Code>asyncio.timeout(5)</Code>. What goes wrong after 5 seconds?
        </p>
        <Answer>
          <p>
            The timeout cancels the worker by raising <Code>CancelledError</Code> at its await, and the{" "}
            <Code>except BaseException</Code> catches it, logs a failure and loops on, so the worker never stops and the
            timeout never ends. Catching <Code>Exception</Code> instead lets the cancellation through.
          </p>
        </Answer>
      </Check>
      <Slot id="cn-timeout" />

      <Next>
        <NextLesson id="conc-patterns">
          Concurrency patterns: producers and consumers that hand work over a queue, pools of threads that give back
          futures, and semaphores that let only so many in at once, the shapes most concurrent programs take, in threads
          and in asyncio alike.
        </NextLesson>
        <p>
          <strong className="font-medium">Thousands of requests.</strong> Evaluating a model means sending it thousands
          of prompts. With asyncio they all wait at once on one thread, a semaphore keeps them within the rate limit,
          and a timeout and a retry on each keep one slow reply from holding up the rest.
        </p>
      </Next>
    </>
  );
}
