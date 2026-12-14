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
import { SpeedupCurves } from "@/components/viz/lazy";

/** Concurrency, lesson 3: processes, sharing data between them, and the laws of speed-up. */
export default function Body() {
  return (
    <>
      <p>
        Threads take turns at the GIL, so pure-Python work in four threads takes as long as in one. The way to put four
        cores to work on Python is four processes, each an interpreter with a GIL of its own. They share no memory, so
        the price is sending them their data, and even when that is cheap, some of every program refuses to be split.
        This lesson is about both: how to spread work over processes, and how much faster that can make it.
      </p>

      <h2 className="text-h4">Processes</h2>
      <Definition term="Process pool">
        <p>
          A set of worker processes, started once, that take calls from a queue, run them and send the results back.{" "}
          <Code>multiprocessing.Pool(4)</Code> and <Code>concurrent.futures.ProcessPoolExecutor(max_workers=4)</Code>{" "}
          both make one. <Code>pool.map(f, items)</Code> calls <Code>f</Code> on each item in whichever worker is free,
          and gives the results in the order of the items, whatever order they finished in.
        </p>
      </Definition>
      <Example name="Counting primes on four cores">
        <CodeBlock label="primes.py">{`from concurrent.futures import ProcessPoolExecutor


def primes_below(n):
    return sum(all(k % d for d in range(2, int(k**0.5) + 1)) for k in range(2, n))


if __name__ == "__main__":
    limits = [100_000] * 8
    with ProcessPoolExecutor(max_workers=4) as pool:
        counts = list(pool.map(primes_below, limits))
    print(counts)`}</CodeBlock>
        <p>
          On a machine with four cores this ran about two and a half times as fast as a plain loop over the limits,
          where a pool of four threads was no faster than the loop. The rest of the four went on starting the processes
          and sending them their work, which the laws at the end of this lesson account for.
        </p>
      </Example>
      <Principle name="Each process has its own GIL">
        <p>
          A process is a running program with its own address space, so each worker has its own interpreter, its own
          objects and its own GIL. Nothing stops them running Python at the same moment on different cores, and nothing
          lets them see each other&rsquo;s variables: they share only what is sent between them.
        </p>
      </Principle>
      <Gap>
        <p>
          A child process that starts fresh imports the main module to find the function it is to run. The guard{" "}
          <Code>if __name__ == &quot;__main__&quot;:</Code> keeps the code that starts work from running again in every
          child, which imports the module under another name; without it, a child would try to start a pool of its own,
          and Python stops it with a <Code>RuntimeError</Code>.
        </p>
      </Gap>
      <Slot id="mp-pool" />

      <Definition term="Start methods">
        <p>
          How a child process begins. <Code>fork</Code> copies the parent, at once, on Unix only. <Code>spawn</Code>{" "}
          starts a fresh interpreter, which is slower, and is the default on Windows and macOS. <Code>forkserver</Code>{" "}
          forks each child from a small, clean server process started early, and is the default on Linux since Python
          3.14. <Code>multiprocessing.get_start_method()</Code> says which is in use.
        </p>
      </Definition>
      <Principle name="Fork copies one thread">
        <p>
          A forked child has only the thread that called <Code>fork</Code>. If another thread held a lock at that
          moment, such as the lock inside <Code>logging</Code>, the child has the lock held and no thread that will ever
          let it go, so the first time the child takes it, it waits for ever. Python warns when a process with threads
          forks, and Linux&rsquo;s default moved to <Code>forkserver</Code> for this reason.
        </p>
      </Principle>
      <Principle name="Batches and start-up">
        <p>
          Every call sent to a worker is a message there and a message back. When the calls are tiny, the messages cost
          more than the work, so <Code>map</Code> takes a <Code>chunksize</Code> and sends calls in batches of that
          many: <Code>Pool.map</Code> chooses a size that gives each worker about four batches, and{" "}
          <Code>ProcessPoolExecutor.map</Code> sends one at a time unless told. Starting a worker takes tens of
          milliseconds, so a pool is started once and kept, and is worth it only for work that takes far longer than
          that, which only a benchmark with repeats can tell you.
        </p>
      </Principle>
      <Example name="A decision worth recording">
        <p>
          Moving a service&rsquo;s work from threads to processes is hard to undo, so it earns a decision record: the
          context (the work is pure Python, and the GIL keeps threads to one core), the decision (a pool of processes,
          one for each core), and the consequences, good and bad (four times the throughput; four copies of the model in
          memory, and every request&rsquo;s data copied to a worker and back).
        </p>
      </Example>
      <Slot id="mp-start" />

      <h2 className="text-h4">Sharing data</h2>
      <Definition term="Pickling">
        <p>
          Turning an object into bytes that another process can turn back into an equal object, with the{" "}
          <Code>pickle</Code> module. A pool pickles every argument it sends and every result it gets back, so each
          travels as a copy. JSON holds only dicts, lists, strings and numbers; a pickle holds almost any Python object,
          but a function travels by name alone, and the child finds it by importing that name.
        </p>
      </Definition>
      <TryIt id="pr-try-pickle">
        <p>
          Run it: the function defined at the top level of the module and the plain data are sent, and the lambda is
          not, because it has no name a child could import. Then try a generator, or{" "}
          <Code>open(&quot;x.txt&quot;, &quot;w&quot;)</Code>, in the list.
        </p>
      </TryIt>
      <Principle name="What cannot be sent">
        <p>
          A lambda or a function defined inside another has no importable name. A generator, a lock and an open file
          hold state that means nothing in another process, so <Code>pickle</Code> refuses them. A worker&rsquo;s
          function is therefore defined at the top level of a module, and takes plain data.
        </p>
      </Principle>
      <Principle name="Children have their own globals">
        <p>
          A worker that changes a global changes its own copy, in its own address space. Its parent never sees the
          change, and neither do the other workers: what a worker produces comes back only as a return value or a
          message.
        </p>
      </Principle>
      <Slot id="sh-pickle" />

      <Principle name="Copies cost time">
        <p>
          A 200 MB array sent to each of eight workers is 1.6 GB copied before any work starts. Send large data once, or
          let each worker load its own part, or put it where every process can see it without a copy.{" "}
          <Code>multiprocessing.Queue</Code> carries pickled messages between processes as <Code>queue.Queue</Code> does
          between threads, and a <Code>Pipe</Code> joins exactly two.
        </p>
      </Principle>
      <Definition term="Shared memory">
        <p>
          A block of memory mapped into the address space of every process that opens it, so all of them read and write
          the same bytes, with nothing copied. <Code>shared_memory.SharedMemory(create=True, size=n)</Code> makes one,
          another process opens it by its <Code>name</Code>, and <Code>.buf</Code> is a <Code>memoryview</Code> of its
          bytes, which an array or a NumPy array can be laid over.
        </p>
      </Definition>
      <Example name="One array, every process">
        <CodeBlock label="shared.py">{`from multiprocessing import shared_memory

import numpy as np

block = shared_memory.SharedMemory(create=True, size=8 * 1_000_000)
data = np.ndarray((1_000_000,), dtype=np.float64, buffer=block.buf)
data[:] = 1.0
# A worker given block.name opens the same bytes:
#     theirs = shared_memory.SharedMemory(name=block.name)
del data
block.close()
block.unlink()`}</CodeBlock>
        <p>
          Every process calls <Code>close</Code> when it is done, after dropping the arrays laid over the block, or{" "}
          <Code>close</Code> raises <Code>BufferError</Code>. The process that made it calls <Code>unlink</Code>, once,
          or the memory outlives the program. Workers that write the same part need a lock, a{" "}
          <Code>multiprocessing.Lock</Code>, just as threads do.
        </p>
      </Example>
      <Gap>
        <p>
          A forked child shares its parent&rsquo;s pages copy-on-write, so a large table loaded before the fork costs
          nothing to give it, until something writes. CPython writes more than it seems: reading an object changes its
          reference count, which copies the page it sits on, so a child that walks a big list of Python objects slowly
          copies it all.
        </p>
      </Gap>
      <Slot id="sh-shared" />

      <h2 className="text-h4">Amdahl&rsquo;s law</h2>
      <p>
        Some of every program will not divide: reading the input, combining the answers, the part that runs before the
        workers start. That part decides how far more workers can take you.
      </p>
      <Theorem name="Amdahl's law">
        <p>
          If a share <em>s</em> of a program&rsquo;s time on one worker is serial, and the rest divides evenly among{" "}
          <em>n</em> workers, its speed-up on <em>n</em> workers is <em>S</em> = 1 / (<em>s</em> + (1 &minus; <em>s</em>
          ) / <em>n</em>), which is less than 1 / <em>s</em> for every <em>n</em> when <em>s</em> &gt; 0.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let one worker take time <em>T</em>. The serial part takes <em>sT</em> however many workers there are; the
          rest, (1 &minus; <em>s</em>)<em>T</em>, is shared among <em>n</em> and takes (1 &minus; <em>s</em>)<em>T</em>{" "}
          / <em>n</em>. The speed-up is the old time over the new: <em>T</em> / (<em>sT</em> + (1 &minus; <em>s</em>)
          <em>T</em> / <em>n</em>), and dividing through by <em>T</em> gives the formula. The parallel term is positive
          for every <em>n</em> while <em>s</em> &lt; 1, so the denominator is more than <em>s</em> and the speed-up less
          than 1 / <em>s</em>; as <em>n</em> grows the term shrinks towards 0, so the speed-up comes as close to 1 /{" "}
          <em>s</em> as we like, and never reaches it.
        </p>
      </Proof>
      <p>
        The visual below plots it. Set the serial share and the workers, and switch to Gustafson&rsquo;s law, which
        comes next, to see the same numbers read another way.
      </p>
      <Interactive name="Speed-up against workers">
        <p className="text-body text-ink-secondary">
          The solid line is the law&rsquo;s speed-up, the dashed one the ideal, a speed-up equal to the workers, and the
          dotted line Amdahl&rsquo;s ceiling.
        </p>
        <SpeedupCurves />
      </Interactive>
      <Example name="Five per cent serial">
        <p>
          With <em>s</em> = 0.05 the ceiling is 1 / 0.05 = 20. Sixteen workers give 1 / (0.05 + 0.95 / 16) = 9.14, under
          half the ideal of 16, and a thousand workers only 19.6. The efficiency, the speed-up divided by the workers,
          is 9.14 / 16 = 57 per cent at sixteen, and falls with every worker added.
        </p>
      </Example>
      <Slot id="am-law" />

      <Principle name="Overheads are serial">
        <p>
          Starting the processes, pickling the data and gathering the results do not shrink as workers are added, and
          often grow, so they belong in <em>s</em>. That is why the primes above ran two and a half times as fast on
          four cores, not four.
        </p>
      </Principle>
      <Principle name="Measure s, then attack it">
        <p>
          A speed-up <em>S</em> measured on <em>n</em> workers gives the serial share by solving the law for it:{" "}
          <em>s</em> = (1 / <em>S</em> &minus; 1 / <em>n</em>) / (1 &minus; 1 / <em>n</em>). A speed-up of 3.2 on four
          workers means <em>s</em> = (0.3125 &minus; 0.25) / 0.75, about 0.083, a ceiling of 12. Once there are workers
          to spare, making the serial part faster gains more than adding workers.
        </p>
      </Principle>
      <Check>
        <p>
          A program is 20 per cent serial and runs on 8 workers. Would you rather double the workers to 16, or make the
          serial part twice as fast and keep 8?
        </p>
        <Answer>
          <p>
            On 8 workers the time is 0.2 + 0.8 / 8 = 0.3 of one worker&rsquo;s, a speed-up of 3.33. Sixteen workers give
            0.2 + 0.05 = 0.25, a speed-up of 4. Halving the serial part gives 0.1 + 0.1 = 0.2, a speed-up of 5, so it
            wins, and costs no more machines.
          </p>
        </Answer>
      </Check>
      <Slot id="am-limit" />

      <h2 className="text-h4">Gustafson&rsquo;s law</h2>
      <p>
        Amdahl&rsquo;s law keeps the problem fixed. Given more machines, people rarely solve the same problem faster;
        they solve a bigger one in the same time: more data, a larger batch, a finer grid. Then the serial part, which
        does not grow with the problem, matters less and less.
      </p>
      <Theorem name="Gustafson's law">
        <p>
          If on <em>n</em> workers a share <em>s</em> of the time is serial and in the rest every worker is busy, one
          worker would take <em>s</em> + (1 &minus; <em>s</em>)<em>n</em> times as long to do the same work. This is the
          scaled speed-up.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take the time on <em>n</em> workers as 1. The serial part takes <em>s</em>, and in the remaining 1 &minus;{" "}
          <em>s</em> each of the <em>n</em> workers does 1 &minus; <em>s</em> of work, (1 &minus; <em>s</em>)<em>n</em>{" "}
          in all. One worker does all of it one piece after another: <em>s</em> + (1 &minus; <em>s</em>)<em>n</em>.
        </p>
      </Proof>
      <p>
        The two laws measure <em>s</em> differently: Amdahl&rsquo;s on one worker, Gustafson&rsquo;s on <em>n</em>. With{" "}
        <em>s</em> = 0.05 on 64 workers, the scaled speed-up is 0.05 + 0.95 &times; 64 = 60.85: sixty times the work in
        the same time.
      </p>
      <Slot id="gu-law" />

      <Definition term="Strong and weak scaling">
        <p>
          Strong scaling keeps the whole problem fixed and asks how the time falls as workers are added; Amdahl&rsquo;s
          law bounds it, and its efficiency is <em>T</em>
          <sub>1</sub> / (<em>n</em> <em>T</em>
          <sub>n</sub>). Weak scaling keeps each worker&rsquo;s share fixed, so the problem grows with the workers, and
          asks whether the time holds; Gustafson&rsquo;s law describes it, and its efficiency is <em>T</em>
          <sub>1</sub> / <em>T</em>
          <sub>n</sub>, 1 when the time does not grow at all.
        </p>
      </Definition>
      <Example name="A training run">
        <p>
          Training a large model scales weakly: each accelerator takes the same batch of examples, and adding
          accelerators adds examples to each step. If a step takes 1.00 second on 8 of them and 1.25 seconds on 64,
          because combining the gradients takes longer, the weak efficiency is 1.00 / 1.25 = 0.8, and the run sees eight
          times the examples in 1.25 times the time.
        </p>
      </Example>
      <Check>
        <p>
          A team says its code scales almost perfectly: on 64 workers it processes 60 times the data an hour that one
          worker does. A colleague says that cannot be, since the code is 5 per cent serial and Amdahl&rsquo;s law caps
          it at 20. Who is right?
        </p>
        <Answer>
          <p>
            Both laws hold; they answer different questions. The team grew the data with the workers, which is weak
            scaling: Gustafson&rsquo;s law gives 0.05 + 0.95 &times; 64 = 60.85. Amdahl&rsquo;s cap of 20 is on how fast
            a fixed amount of data can be done, which the team did not claim.
          </p>
        </Answer>
      </Check>
      <Slot id="gu-scaling" />

      <Next>
        <NextLesson id="conc-async">
          Async and await: one thread that waits for many things at once, by running coroutines on an event loop that
          switches between them only where they say they will wait, which suits work that is mostly waiting on the
          network.
        </NextLesson>
        <p>
          <strong className="font-medium">Many machines.</strong> A training run across thousands of accelerators is the
          same arithmetic at a larger scale: the serial share is the gradient exchange and the input pipeline, and the
          engineering is keeping it small as the cluster grows.
        </p>
      </Next>
    </>
  );
}
