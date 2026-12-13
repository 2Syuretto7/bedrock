import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { FlameGraph } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 5: cProfile, sampling profilers and flame graphs, tracemalloc, then leaks. */
export default function Body() {
  return (
    <>
      <p>
        A program that is too slow, or that runs out of memory, invites a guess about why, and the guess is usually
        wrong. A profiler replaces the guess with a measurement: where the time goes, and where the memory goes. This
        lesson uses two kinds of time profiler, one that counts every call and one that looks now and then, and then
        follows memory, first how much and where, then what keeps it from being freed.
      </p>

      <h2 className="text-h4">Counting every call</h2>
      <Definition term="cProfile">
        <p>
          Python&rsquo;s deterministic profiler. It hooks into the interpreter, as pdb and coverage do through their own
          hooks, and records every call and return with the time between them.{" "}
          <Code>python -m cProfile -s cumtime train.py</Code> runs a script under it and prints a table sorted by
          cumulative time. Inside a program, <Code>with cProfile.Profile() as profiler:</Code> profiles one block, as do{" "}
          <Code>profiler.enable()</Code> and <Code>profiler.disable()</Code>, and{" "}
          <Code>pstats.Stats(profiler).sort_stats(&quot;tottime&quot;)</Code> sorts what it collected.
        </p>
      </Definition>
      <Principle name="Reading the table">
        <p>
          Each row is a function. <Code>ncalls</Code> counts its calls; for a recursive function it reads{" "}
          <Code>15/1</Code>, fifteen calls in all of which one, the <em>primitive</em> call, came from outside it.{" "}
          <Code>tottime</Code> is the time spent running the function&rsquo;s own lines, and <Code>cumtime</Code> adds
          the time of everything it called. A function with a large <Code>cumtime</Code> and a small{" "}
          <Code>tottime</Code> is only passing work on: look at what it calls. The two <Code>percall</Code> columns
          divide each by the number of calls.
        </p>
      </Principle>
      <Example name="A recursive function under cProfile">
        <CodeBlock label="terminal">{`$ python -m cProfile -s tottime fib.py
         18 function calls (4 primitive calls) in 0.000 seconds

   Ordered by: internal time

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.000    0.000    0.000    0.000 {method 'disable' of '_lsprof.Profiler' objects}
        1    0.000    0.000    0.000    0.000 {built-in method builtins.exec}
     15/1    0.000    0.000    0.000    0.000 fib.py:1(fib)
        1    0.000    0.000    0.000    0.000 fib.py:1(<module>)`}</CodeBlock>
        <p>
          <Code>fib(5)</Code> calls itself fourteen times on the way down, fifteen calls with the first. The run is too
          quick for the clock, so every time is 0.000 and the order means nothing. Built-in functions and methods are
          rows too, in braces.
        </p>
      </Example>
      <TryIt id="pf-try-cprofile">
        <p>
          Run it: the same function, called for every size up to 17. How many calls did it take, and how many came from
          outside fib?
        </p>
      </TryIt>
      <Gap>
        <p>
          Hooking every call has a cost, paid on every call. A program made of millions of tiny calls can run several
          times slower under cProfile, and the tiny functions take a larger share of the time than they do without it.
          Trust the counts exactly and the times as a guide.
        </p>
      </Gap>
      <Principle name="Measure first">
        <p>
          Profile before changing anything, and change what the profile points at. A part of the program that takes a
          share of the time can save at most that share, however fast you make it: if loading data takes 90 per cent of
          a step, a model made infinitely fast still leaves 90 per cent.
        </p>
      </Principle>
      <Check>
        <p>
          In a profile, <Code>main</Code> has a <Code>cumtime</Code> of 10 seconds and a <Code>tottime</Code> of 0.1
          seconds. Is <Code>main</Code> the function to speed up?
        </p>
        <Answer>
          <p>
            No. Its own lines take 0.1 seconds; the other 9.9 are spent in functions it calls. Sort by{" "}
            <Code>tottime</Code>, or follow <Code>cumtime</Code> down to the callees, to find where the work is done.
          </p>
        </Answer>
      </Check>
      <Slot id="pf-cprofile" />

      <h2 className="text-h4">Sampling</h2>
      <Definition term="Sampling profiler">
        <p>
          A profiler that looks at the program&rsquo;s stack many times a second instead of recording every call.{" "}
          <Code>py-spy record -o profile.svg --pid 1234</Code> reads a running process&rsquo;s Python stacks from
          outside, 100 times a second unless told otherwise, without stopping or changing it; <Code>py-spy top</Code>{" "}
          shows the busiest functions live, and <Code>--native</Code> adds C and C++ frames. Where{" "}
          <Code>py-spy dump</Code> read a stuck process&rsquo;s stacks once, <Code>record</Code> reads them over and
          over. A function on the stack in 30 per cent of the samples took about 30 per cent of the time, and the
          estimate is rougher the fewer the samples.
        </p>
      </Definition>
      <Definition term="Flame graph">
        <p>
          The picture a sampler&rsquo;s stacks make. Each stack is folded into a line of names and a count, such as{" "}
          <Code>main;train;step 42</Code>, and each function becomes a frame as wide as its share of the samples,
          standing on the frame of its caller. Width is time on the stack; the part of a frame with nothing on top of it
          is time spent running its own lines. Left to right is not the order things happened.
        </p>
      </Definition>
      <Interactive name="A flame graph">
        <p className="text-body text-ink-secondary">
          Profile one small program by looking at its stack every few lines, then write its slowest function another way
          and profile again. cProfile&rsquo;s exact count of calls sits underneath.
        </p>
        <FlameGraph />
      </Interactive>
      <Example name="Time per line">
        <p>
          When the profile has named the function, line_profiler names the line. Decorate the function with{" "}
          <Code>@profile</Code> and run <Code>kernprof -l -v prep.py</Code>:
        </p>
        <CodeBlock label="terminal">{`Line #      Hits         Time  Per Hit   % Time  Line Contents
==============================================================
     3                                           @profile
     4                                           def prep(rows):
     5         1          2.0      2.0      0.0      out = []
     6     10001       1803.0      0.2      2.1      for row in rows:
     7     10000      79215.0      7.9     91.4          cleaned = normalise(row)
     8     10000       5630.0      0.6      6.5          out.append(cleaned)
     9         1          1.0      1.0      0.0      return out`}</CodeBlock>
        <p>
          Times are in microseconds. Line 7, the call to <Code>normalise</Code>, takes 91 per cent of the time, so{" "}
          <Code>normalise</Code> is the next function to look inside. The <Code>for</Code> line runs once more than the
          loop&rsquo;s body, to find the loop finished.
        </p>
      </Example>
      <Gap>
        <p>
          A GPU runs its work asynchronously: the Python call that launches a kernel returns at once, and the time shows
          up later, wherever the CPU waits for a result, such as a synchronise or reading a value back to print it. A
          profile that blames the line that prints the loss is pointing at the wait, not the work.
        </p>
      </Gap>
      <Slot id="pf-sampling" />

      <h2 className="text-h4">Where the memory goes</h2>
      <Definition term="tracemalloc">
        <p>
          A standard-library module that records every block of memory Python allocates, with the line that asked for
          it. After <Code>tracemalloc.start()</Code>, <Code>get_traced_memory()</Code> gives the bytes allocated now and
          at the peak, and <Code>reset_peak()</Code> starts the peak again, to measure one step. A snapshot from{" "}
          <Code>take_snapshot()</Code> lists the lines that hold most with <Code>statistics(&quot;lineno&quot;)</Code>,
          and <Code>later.compare_to(earlier, &quot;lineno&quot;)</Code> lists what grew between two snapshots.
        </p>
      </Definition>
      <TryIt id="pf-try-peak">
        <p>
          Run it: the same sum, once with a list and once with a generator. Which needs the memory, and why does the
          answer still come out the same?
        </p>
      </TryIt>
      <Principle name="The peak decides">
        <p>
          A process runs out of memory at its peak, not at its end, so measure the peak of each step. Measure the right
          thing, too: <Code>sys.getsizeof</Code> gives the size of one object without what it refers to, so a list of a
          million strings reports only its pointers. tracemalloc sees only what Python allocates; the operating system
          counts the process&rsquo;s resident memory, the pages it holds in RAM, native libraries included, which{" "}
          <Code>top</Code> and <Code>ps</Code> show as RES and RSS.
        </p>
      </Principle>
      <Slot id="pf-memory" />

      <h2 className="text-h4">Leaks</h2>
      <Principle name="What keeps memory alive">
        <p>
          CPython counts the references to each object and frees it the moment the count falls to zero. Garbage
          collection cannot free what is still referred to, so a leak in Python is a reference someone forgot: a list or
          a cache that only grows, a closure holding a large object, a handler registered and never removed, or a loss
          kept from every step along with everything it was computed from. Objects that refer to each other in a cycle
          never reach zero; a second mechanism, the cyclic garbage collector, finds such groups that nothing outside
          refers to and frees them, every so often or when <Code>gc.collect()</Code> asks it to, returning how many
          unreachable objects it found.
        </p>
      </Principle>
      <TryIt id="pf-try-cycle">
        <p>
          Run it: two objects that refer to each other, after every name for them is gone. A weak reference watches
          without keeping them alive.
        </p>
      </TryIt>
      <Definition term="Weak reference">
        <p>
          A reference that does not count. <Code>weakref.ref(obj)</Code> gives a callable that returns the object while
          something else keeps it alive, and <Code>None</Code> after. <Code>weakref.WeakValueDictionary</Code> is a
          cache whose entries vanish when nothing else uses their values. Lists, dicts, ints and strings cannot be
          weakly referenced; instances of your own classes can.
        </p>
      </Definition>
      <Example name="Finding a leak">
        <CodeBlock label="find_leak.py">{`tracemalloc.start()
step()                                   # warm up: caches fill once
before = tracemalloc.take_snapshot()
for _ in range(100):
    step()
after = tracemalloc.take_snapshot()
for stat in after.compare_to(before, "lineno")[:3]:
    print(stat)`}</CodeBlock>
        <p>
          Memory that grows by the same amount on every repeat of the same step is a leak, and the top line of the
          comparison names where it is allocated. <Code>gc.get_referrers(obj)</Code> then lists what holds one of the
          leaked objects.
        </p>
      </Example>
      <Picture>
        <p>
          Memory is a cloakroom. A coat is given back when its last ticket is handed in; a leak is a ticket in a pocket
          you forgot, and a cycle is two coats each holding the other&rsquo;s ticket, which the attendant finds only on
          a round of the racks.
        </p>
      </Picture>
      <Check>
        <p>
          A server keeps a dict from each request&rsquo;s id to its result and never removes anything. Every entry is
          still reachable. Is it a leak?
        </p>
        <Answer>
          <p>
            In every way that matters, yes: memory grows with every request until the process is killed, and nothing
            will ever be read again. Bound it, with a maximum size, or remove entries when they are done with.
          </p>
        </Answer>
      </Check>
      <Slot id="pf-leaks" />

      <Next>
        <NextLesson id="test-benchmarking">
          Benchmarking: once a profile has pointed at the slow part and you have changed it, measure whether the change
          helped, with warm-up, repeats and the spread of the timings, and compare two versions fairly.
        </NextLesson>
        <p>
          <strong className="font-medium">Profiling at a lab.</strong> A training step that takes too long is profiled
          before anyone touches it, often to find the GPU waiting on data loading. A job killed for running out of
          memory is measured step by step to find its peak, and a slow climb in memory across steps is a leak to find
          before a week-long run.
        </p>
      </Next>
    </>
  );
}
