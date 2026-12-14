import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { SemaphoreGantt } from "@/components/viz/lazy";

/** Concurrency, lesson 5: producers and consumers, pools and futures, and semaphores. */
export default function Body() {
  return (
    <>
      <p>
        Locks, condition variables, processes and tasks are the parts. Code at a lab rarely uses them bare: it uses a
        few patterns in which the hard part, the locking and the waiting, is written once, correctly, inside the
        library. This lesson is three of them, and each works the same in threads and in asyncio.
      </p>

      <h2 className="text-h4">Producers and consumers</h2>
      <Definition term="Producer and consumer">
        <p>
          Threads that make work, producers, put it on a queue, and threads that do it, consumers, take it off.{" "}
          <Code>queue.Queue</Code> is first in, first out, with its locking inside: <Code>put</Code> adds an item,{" "}
          <Code>get</Code> takes the oldest, waiting while there is none, and neither side touches the other&rsquo;s
          state.
        </p>
      </Definition>
      <Example name="Downloading and saving">
        <CodeBlock label="crawl.py">{`import queue
import threading

DONE = object()


def download(urls, pages):
    for url in urls:
        pages.put(fetch(url))
    pages.put(DONE)


def save(pages):
    while (page := pages.get()) is not DONE:
        write(page)


pages = queue.Queue(maxsize=100)
threading.Thread(target=download, args=(urls, pages)).start()
save(pages)`}</CodeBlock>
        <p>
          The downloader and the saver run at once, each at its own pace, and the queue between them is the only thing
          they share. <Code>DONE</Code> is a sentinel: an object no page can be, so the saver knows to stop.
        </p>
      </Example>
      <Principle name="A bounded queue pushes back">
        <p>
          With no limit, a producer faster than its consumers piles items up in memory until it runs out. Given a{" "}
          <Code>maxsize</Code>, <Code>put</Code> waits while the queue is full, so the producer can get only so far
          ahead and then runs at the consumers&rsquo; pace. That waiting is backpressure, and it is why the queue above
          holds at most a hundred pages.
        </p>
      </Principle>
      <TryIt id="pt-try-queue">
        <p>
          Run it: the same pattern with tasks and an <Code>asyncio.Queue</Code> of two. The producer gets two items
          ahead, puts <Code>c</Code> as soon as the consumer takes <Code>a</Code>, and puts <Code>d</Code> only once{" "}
          <Code>a</Code> has been handled and <Code>b</Code> taken. Then make the queue unbounded, with{" "}
          <Code>maxsize=0</Code>, and see the producer put everything at once.
        </p>
      </TryIt>
      <Slot id="pc-queue" />

      <Principle name="Telling consumers to stop">
        <p>
          Each consumer stops when it takes a sentinel, so a producer with four consumers puts four. From Python 3.13,{" "}
          <Code>pages.shutdown()</Code> stops them all: <Code>put</Code> then raises <Code>queue.ShutDown</Code>, and so
          does <Code>get</Code> once the queue is empty, which ends each consumer&rsquo;s loop. A consumer that calls{" "}
          <Code>task_done()</Code> after handling each item lets a producer&rsquo;s <Code>join()</Code> wait until every
          item put has been handled.
        </p>
      </Principle>
      <Principle name="A pipeline runs at its slowest stage">
        <p>
          Stages joined by queues, download then parse then save, each with its own threads, handle items at the rate of
          the slowest stage: the others fill or drain their queues and wait. So the slowest stage gets more consumers,
          and speeding up any other changes nothing, just as speeding up the parallel part of a program changes nothing
          once its serial part dominates.
        </p>
      </Principle>
      <Gap>
        <p>
          Bounded queues in a cycle can deadlock. A stage that puts items back on a queue that feeds it waits when that
          queue is full, while the stage that would empty it waits to put into the full queue the first one reads, each
          holding what the other needs.
        </p>
      </Gap>
      <Slot id="pc-shutdown" />

      <h2 className="text-h4">Thread pools and futures</h2>
      <Definition term="Future">
        <p>
          A placeholder for the result of a call that may not have finished. <Code>future.result()</Code> waits for the
          call and returns what it returned, or raises what it raised; <Code>result(timeout=2)</Code> raises{" "}
          <Code>TimeoutError</Code> if the call is not done in time; <Code>done()</Code> says whether it has finished,
          and <Code>cancel()</Code> stops a call that has not started.
        </p>
      </Definition>
      <Definition term="Thread pool">
        <p>
          <Code>concurrent.futures.ThreadPoolExecutor(max_workers=8)</Code> keeps eight threads.{" "}
          <Code>submit(f, x)</Code> queues the call <Code>f(x)</Code> and returns its future at once;{" "}
          <Code>map(f, items)</Code> gives the results in the order of the items; and leaving its <Code>with</Code>{" "}
          block waits for every call.
        </p>
      </Definition>
      <Example name="Eight downloads at a time">
        <CodeBlock label="fetch.py">{`from concurrent.futures import ThreadPoolExecutor, as_completed

with ThreadPoolExecutor(max_workers=8) as pool:
    futures = {pool.submit(fetch, url): url for url in urls}
    for future in as_completed(futures):
        url = futures[future]
        try:
            print(url, len(future.result()))
        except OSError as error:
            print(url, "failed:", error)`}</CodeBlock>
        <p>
          <Code>as_completed</Code> gives each future as its call finishes, so pages are reported as they arrive, and a
          failure in one is caught where its result is read, without stopping the rest.
        </p>
      </Example>
      <Gap>
        <p>
          An exception stays inside its future until something asks for it. A program that submits calls and never calls{" "}
          <Code>result()</Code> or <Code>exception()</Code> on their futures loses their errors without a word.
        </p>
      </Gap>
      <Slot id="fu-submit" />

      <Principle name="Threads for waiting, processes for computing">
        <p>
          <Code>ProcessPoolExecutor</Code> has the same interface, so moving between them is one word. A thread pool
          overlaps calls that wait on the network or the disk, which release the GIL; calls that compute in Python need
          a process pool to run at once. In asyncio, <Code>loop.run_in_executor(pool, f, x)</Code> runs a call on either
          kind and gives an awaitable of its result.
        </p>
      </Principle>
      <Principle name="Size the pool">
        <p>
          A pool&rsquo;s size is how many calls are in flight at once. Too few, and the network sits idle while calls
          queue; too many, and the server at the other end is swamped. <Code>ThreadPoolExecutor</Code> chooses{" "}
          <Code>min(32, cores + 4)</Code> unless told, which suits neither extreme; the right size follows from how long
          each call takes, as the end of this lesson shows.
        </p>
      </Principle>
      <Slot id="fu-pool" />

      <h2 className="text-h4">Semaphores</h2>
      <Definition term="Semaphore">
        <p>
          A count of places. <Code>acquire</Code> takes one, waiting while none is left, and <Code>release</Code> gives
          one back. <Code>threading.Semaphore(n)</Code> limits threads and <Code>asyncio.Semaphore(n)</Code> tasks, each
          used with <Code>with</Code> or <Code>async with</Code>. A semaphore of 1 is a lock; one of <em>n</em> lets{" "}
          <em>n</em> in at once, such as five connections to a database, or fifty requests to a model&rsquo;s API.
        </p>
      </Definition>
      <p>
        The visual below runs eight queries, each needing a database connection for a few seconds, behind a semaphore.
        Choose how many it lets in at once.
      </p>
      <Interactive name="Eight queries, so many connections">
        <p className="text-body text-ink-secondary">
          A task waiting for a place is let in when one comes free, first come, first served.
        </p>
        <SemaphoreGantt />
      </Interactive>
      <Principle name="Release exactly once">
        <p>
          A plain semaphore released more often than it was acquired, by a bug in an error path, quietly gains a place
          each time, and the limit creeps up. <Code>BoundedSemaphore</Code> raises <Code>ValueError</Code> instead, on
          the first extra release.
        </p>
      </Principle>
      <Slot id="sm-limit" />

      <Theorem name="Little's law">
        <p>
          In a system that items enter and leave, such as requests in flight, over a long stretch of time the average
          number in it, <em>L</em>, equals the rate at which they pass through, &lambda;, times the average time each
          spends in it, <em>W</em>: <em>L</em> = &lambda;<em>W</em>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Draw each item&rsquo;s time in the system as a bar, as the visual does. If <em>N</em> items pass through in a
          time <em>T</em>, spending <em>W</em> each on average, the bars&rsquo; lengths add up to <em>NW</em>. The
          number in the system at a moment is how many bars cross that moment, so its average over the stretch is the
          bars&rsquo; total length over <em>T</em>: <em>NW</em> / <em>T</em> = (<em>N</em> / <em>T</em>)<em>W</em> =
          &lambda;<em>W</em>. Items already in the system at the start, or still in it at the end, make an error that
          shrinks as the stretch grows.
        </p>
      </Proof>
      <Example name="How many in flight">
        <p>
          A model&rsquo;s API answers in 2 seconds on average, and an evaluation needs 50 answers a second.
          Little&rsquo;s law says 50 &times; 2 = 100 requests must be in flight at once, so the semaphore, or the pool,
          needs 100 places. With 20 places, the most it can manage is 20 / 2 = 10 answers a second, however fast the
          program around it.
        </p>
      </Example>
      <Principle name="A rate limit is another limit">
        <p>
          A provider&rsquo;s limit of 600 requests a minute bounds the throughput &lambda;, not the number in flight. A
          semaphore keeps the second in check; the first needs requests spaced out in time, often by a token bucket that
          refills at the allowed rate. A careful client keeps both.
        </p>
      </Principle>
      <Check>
        <p>
          A program guards its database with <Code>threading.Semaphore(5)</Code>, and a bug releases it twice whenever a
          query fails. What happens over the following hours, and what would have caught the bug at once?
        </p>
        <Answer>
          <p>
            Each failed query adds a place, so the limit creeps past 5 and the database sees more connections than it
            was promised, until it starts refusing them, far from the bug. A <Code>BoundedSemaphore</Code> would have
            raised <Code>ValueError</Code> on the first extra release.
          </p>
        </Answer>
      </Check>
      <Slot id="sm-little" />

      <Next>
        <NextLesson id="conc-memory-models">
          Memory models and atomics: what one thread is promised it will see of another&rsquo;s writes, why compilers
          and processors may reorder them, and the atomic operations and compare-and-swap that code without locks is
          built on.
        </NextLesson>
        <p>
          <strong className="font-medium">Evaluating at scale.</strong> Running a model over a benchmark of ten thousand
          prompts is this lesson in one program: a queue of prompts, a pool or a set of tasks to send them, a semaphore
          sized by Little&rsquo;s law, and futures that carry each answer, or its error, back.
        </p>
      </Next>
    </>
  );
}
