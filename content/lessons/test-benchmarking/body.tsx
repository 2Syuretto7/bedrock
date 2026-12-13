import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { TimingSpread } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 6: timing code well, then the traps of small benchmarks and fair comparisons. */
export default function Body() {
  return (
    <>
      <p>
        A profile names the slow part. You change it, and now you need to know whether the change helped, and by how
        much. A benchmark answers that by timing the code, and a careless one answers it wrongly with great confidence.
        This lesson is about timings you can trust: how to take them, and how to compare two versions without fooling
        yourself.
      </p>

      <h2 className="text-h4">Timing a run</h2>
      <Definition term="Benchmark">
        <p>
          A measurement of how long a piece of code takes, or how much it gets through, on a fixed task. Time it with{" "}
          <Code>time.perf_counter()</Code>, a monotonic clock with the finest resolution the system has, never with{" "}
          <Code>time.time()</Code>, the wall clock, which can jump when the system sets its time. Report{" "}
          <em>latency</em>, the time for one item, or <em>throughput</em>, the items a second, whichever the work is
          judged by: a server by its latency, a training run by its throughput.
        </p>
      </Definition>
      <Principle name="Warm-up and repeats">
        <p>
          The first runs are slow for reasons that have nothing to do with the code: caches are cold, modules and data
          load on first use, and a GPU sets itself up. Run a few times untimed first. Then repeat, because one timing is
          one sample of a noisy process: other programs, which <Code>top</Code> would show, the CPU changing its speed,
          and the operating system all add to it. Report the median and the spread of many runs; for a small benchmark,
          also the minimum, since noise only ever adds time.
        </p>
      </Principle>
      <Example name="timeit">
        <CodeBlock label="terminal">{`$ python -m timeit -n 1000 -r 7 -s "xs = list(range(100))" "sorted(xs)"
1000 loops, best of 7: 393 nsec per loop`}</CodeBlock>
        <p>
          <Code>-s</Code> is setup, run once and not timed; <Code>-n</Code> is how many times the statement runs in one
          timing, and <Code>-r</Code> how many timings to take. timeit prints the best, as time per loop. In a program,{" "}
          <Code>timeit.repeat(stmt, setup, number=1000, repeat=7)</Code> gives all seven totals. timeit switches the
          garbage collector off while it times, unless the setup switches it on, so code that makes a lot of garbage
          runs faster under timeit than in real use.
        </p>
      </Example>
      <TryIt id="bm-try-spread">
        <p>
          Run it a few times: the same sum, timed in nine repeats. How much do the repeats spread, and does the minimum
          or the median move more from run to run?
        </p>
      </TryIt>
      <Gap>
        <p>
          Work sent to a GPU runs asynchronously: the call returns at once, before the work is done. Read the clock only
          after synchronising, as <Code>torch.cuda.synchronize()</Code> does, or you time how fast work was queued, not
          done. It is the same wait a sampling profiler blames on the line that reads a result back.
        </p>
      </Gap>
      <Check>
        <p>
          A benchmark runs a function once, and it takes 1.8 seconds. Run again, it takes 0.4 seconds. Which number
          would you report?
        </p>
        <Answer>
          <p>
            Neither on its own. The first run was probably warming up, and one later run is one sample. Leave out the
            warm-up, run it many more times, and report the median and the spread.
          </p>
        </Answer>
      </Check>
      <Slot id="bm-timing" />

      <h2 className="text-h4">Comparing two versions</h2>
      <Principle name="A fair comparison">
        <p>
          Run both versions on the same machine and the same inputs, and check first that they give the same results: a
          faster wrong answer is no improvement. Alternate their runs, A, B, A, B, so that anything that changes while
          you measure, such as a machine slowing as it heats, falls on both alike. Then compare the difference with each
          version&rsquo;s own spread: a difference smaller than the spread may be nothing but noise. The speed-up is the
          old time divided by the new: 120 ms down to 80 ms is 1.5 times as fast.
        </p>
      </Principle>
      <Interactive name="Two versions, timed">
        <p className="text-body text-ink-secondary">
          Version B is truly 10 per cent faster than A. Time them on a machine that warms up, is sometimes disturbed,
          and slows as it heats, and see which ways of running the benchmark find that out.
        </p>
        <TimingSpread />
      </Interactive>
      <Gap>
        <p>
          A small benchmark easily times something other than the work. Python folds <Code>2 ** 20</Code> into a
          constant when it compiles, so timing it times loading a number. A C++ compiler at <Code>-O2</Code> removes a
          loop whose result is never used, so the benchmark times nothing. Setup left inside the timed part is timed
          too. And an input that is already sorted, small enough to sit in the cache, or the same every time, makes code
          look faster than it will be on real data. Time it at the sizes it will meet, too: at small sizes, fixed
          overheads hide how the time grows.
        </p>
      </Gap>
      <TryIt id="bm-try-fold">
        <p>
          Run it: what Python compiles <Code>2 ** 20</Code> to, and what it compiles <Code>x ** 20</Code> to. Which of
          the two would a benchmark of the power actually time?
        </p>
      </TryIt>
      <Example name="Benchmarks beside the tests">
        <CodeBlock label="test_speed.py">{`def test_tokenise_speed(benchmark):
    text = load_sample()          # setup, not timed
    words = benchmark(tokenise, text)
    assert words == tokenise_slowly(text)`}</CodeBlock>
        <p>
          The pytest-benchmark plugin&rsquo;s <Code>benchmark</Code> fixture calls the function many times, reports the
          minimum, median and spread, and with <Code>--benchmark-compare</Code> compares the run with one saved earlier,
          so that a change that slows the code is caught like a failing test. It measures time only; measure the peak of
          memory with tracemalloc beside it, since a faster version can need far more.
        </p>
      </Example>
      <Check>
        <p>
          Version B&rsquo;s median is 2 per cent below A&rsquo;s, but repeats of either version vary by 10 per cent. Is
          B faster?
        </p>
        <Answer>
          <p>
            You cannot tell yet. A difference much smaller than the spread could be noise. Run many more alternating
            repeats, or make the benchmark less noisy, until the difference is clearly larger than the spread or clearly
            not there.
          </p>
        </Answer>
      </Check>
      <Slot id="bm-compare" />

      <Next>
        <NextLesson id="test-logging">
          Logging and flaky tests: what a program should record as it runs, at which level and in what form, so that a
          failure can be understood from its logs; and tests that pass and fail by turns, and the timing, order, shared
          state and randomness behind them.
        </NextLesson>
        <p>
          <strong className="font-medium">Benchmarking at a lab.</strong> A new attention kernel is benchmarked against
          the old across the sequence lengths and batch sizes training will use, after a warm-up, with GPU timing taken
          after synchronising, and with its outputs checked against the old kernel&rsquo;s before any speed-up is
          believed.
        </p>
      </Next>
    </>
  );
}
