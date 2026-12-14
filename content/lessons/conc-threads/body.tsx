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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { RaceSteps } from "@/components/viz/lazy";

/** Concurrency, lesson 1: threads, the GIL, and races. */
export default function Body() {
  return (
    <>
      <p>
        Every program so far has done one thing at a time. Real ones rarely can: a server answers many clients at once,
        a training job loads the next batch while the current one trains, and an evaluation sends hundreds of requests
        to a model and waits for them all. This module is about doing several things at once, correctly. It starts with
        threads, the oldest way, and with the bug they make easiest to write.
      </p>
      <p>
        The editor beside the lesson runs Python in your browser, where a program cannot start a thread or a process.
        Programs here that start threads are for reading; what they print was worked out by CPython 3.14.
      </p>

      <h2 className="text-h4">Threads</h2>
      <Definition term="Thread">
        <p>
          A flow of control inside a process: its own place in the code and its own call stack, but the process&rsquo;s
          memory, shared with every other thread of it. A program starts with one, the main thread.{" "}
          <Code>threading.Thread(target=f, args=(x,))</Code> makes another, which will run <Code>f(x)</Code>.
        </p>
      </Definition>
      <Example name="Three downloads at once">
        <CodeBlock label="downloads.py">{`import threading
import time


def download(name, seconds):
    time.sleep(seconds)  # stands in for waiting on the network
    print(name, "done")


jobs = [("a", 0.3), ("b", 0.1), ("c", 0.2)]
threads = [threading.Thread(target=download, args=job) for job in jobs]
for t in threads:
    t.start()
for t in threads:
    t.join()
print("all done")`}</CodeBlock>
        <p>
          It prints <Code>b done</Code>, <Code>c done</Code>, <Code>a done</Code> and then <Code>all done</Code>, in
          about 0.3 seconds rather than 0.6: the three waits overlap. <Code>start</Code> sets a thread running and
          returns at once; <Code>join</Code> waits until that thread has finished.
        </p>
      </Example>
      <Principle name="Start them all, then join them all">
        <p>
          Joining a thread straight after starting it waits for it to finish before the next one starts, so the threads
          run one after another and take as long as no threads at all. Start every thread in one loop; join them in
          another.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>t.run()</Code> calls the target in the thread that called it, as an ordinary function call; only{" "}
          <Code>t.start()</Code> makes a new thread run it. A program that calls <Code>run</Code> works, and is no
          faster.
        </p>
      </Gap>
      <Check>
        <p>
          A program starts five threads that each sleep for 2 seconds, joining each one in the same loop that started
          it. About how long does it take, and what change makes it take about 2 seconds?
        </p>
        <Answer>
          <p>
            About 10 seconds: each join waits out one sleep before the next thread starts. Start all five in one loop
            and join them in a second loop, and the sleeps overlap.
          </p>
        </Answer>
      </Check>
      <Slot id="th-start" />

      <Principle name="Threads share everything">
        <p>
          The threads of one process share its address space, so a list, a dictionary or a module&rsquo;s global is the
          same object in every thread. That is what makes threads cheap to start and quick to hand results back: a
          thread can write its answer into a list the main thread reads after <Code>join</Code>. A thread&rsquo;s target
          is often a closure over the objects it should fill.
        </p>
      </Principle>
      <Principle name="The order is not yours">
        <p>
          The operating system decides when each thread runs and for how long, and its choices change from run to run.
          Two threads that each print two lines can print them in any of six orders. A program that needs an order must
          make it, with <Code>join</Code> or with the tools of the next lesson.
        </p>
      </Principle>
      <Definition term="Concurrency and parallelism">
        <p>
          Concurrency is making progress on several tasks in overlapping time; parallelism is running several at the
          same instant, on several cores. One core can run threads concurrently by switching between them; only several
          cores can run them in parallel.
        </p>
      </Definition>
      <p>
        A program ends when its last thread ends, so the main thread finishing does not stop the others: Python waits
        for them. A thread made with <Code>daemon=True</Code> is the exception. It is stopped wherever it is when the
        rest of the program ends, which suits a background helper and never a thread writing a file.
      </p>
      <Slot id="th-shared" />

      <h2 className="text-h4">The global interpreter lock</h2>
      <Definition term="Global interpreter lock (GIL)">
        <p>
          The lock in CPython&rsquo;s standard build that a thread must hold to run Python bytecode, so only one thread
          at a time runs Python. The running thread is asked to hand it over every 5 milliseconds (
          <Code>sys.getswitchinterval()</Code> is <Code>0.005</Code>), so the others get turns.
        </p>
      </Definition>
      <Principle name="What the GIL lets overlap">
        <p>
          A thread gives the GIL up while it waits: on <Code>time.sleep</Code>, a file, a socket or a subprocess. Many C
          extensions give it up while they work, NumPy&rsquo;s array operations and <Code>hashlib</Code> on more than 2
          KB of data among them. So threads speed up a program that waits, and one whose work is in such C code. They do
          not speed up pure-Python work that keeps a core busy: those threads take turns, and take as long together as
          the same work done one piece after another, or a little longer for the switching.
        </p>
      </Principle>
      <Table
        label="Do threads speed it up, under the GIL?"
        columns={["Work", "Threads help?", "Why"]}
        rows={[
          ["Downloading 100 files", "yes", "each thread gives up the GIL while it waits"],
          ["Hashing large byte strings with hashlib", "yes", "hashlib gives up the GIL as it hashes"],
          ["Multiplying large NumPy arrays", "yes", "the work is in C, without the GIL"],
          ["A sieve of primes in pure Python", "no", "every step is bytecode, one thread at a time"],
          ["Parsing many small JSON strings", "no", "json holds the GIL as it parses"],
        ]}
      />
      <Example name="Timing it">
        <CodeBlock label="cpu.py">{`import threading
import time


def spin(n):
    while n > 0:
        n -= 1


start = time.perf_counter()
spin(20_000_000)
spin(20_000_000)
print("one after another:", round(time.perf_counter() - start, 1))

start = time.perf_counter()
threads = [threading.Thread(target=spin, args=(20_000_000,)) for _ in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print("two threads:", round(time.perf_counter() - start, 1))`}</CodeBlock>
        <p>
          On a laptop both lines print about the same time, however many cores it has. Swap <Code>spin</Code> for{" "}
          <Code>time.sleep(1)</Code> and the threads take half as long as one after another. As with any benchmark, run
          it several times before believing a number.
        </p>
      </Example>
      <Slot id="gil-when" />

      <Principle name="A build without the GIL">
        <p>
          Since Python 3.13 CPython also comes in a free-threaded build, officially supported since 3.14, usually run as{" "}
          <Code>python3.14t</Code>, in which threads run Python in parallel on several cores.{" "}
          <Code>sys._is_gil_enabled()</Code> says whether the running interpreter has the GIL on. The price is a single
          thread a few per cent slower, and extension modules that must be built for it. The standard build, the one
          almost everyone runs, keeps the GIL.
        </p>
      </Principle>
      <Gap>
        <p>
          The GIL protects CPython&rsquo;s own objects, so a list is never left half-appended. It does not make your
          code safe: it can be handed over between any two bytecode instructions, and most lines of Python are several.
        </p>
      </Gap>
      <Slot id="gil-build" />

      <h2 className="text-h4">Race conditions</h2>
      <TryIt id="th-try-dis">
        <p>
          Run it to see the bytecode CPython 3.14 compiles <Code>count += 1</Code> to: load count, load 1, add, store.
          Then change it to <Code>count = count * 2 + 1</Code> and count the instructions again.
        </p>
      </TryIt>
      <Definition term="Race condition">
        <p>
          A bug where the result depends on how the steps of two threads happen to interleave. The classic one is a
          read, change and write: two threads load the same value, each adds 1, and each stores its sum, so the second
          store overwrites the first and an addition is lost. This is called a lost update.
        </p>
      </Definition>
      <p>
        The visual below runs two threads that each add 1 to <Code>count</Code>. Choose whose instruction runs next, and
        watch what each thread holds on its stack.
      </p>
      <Interactive name="Two threads, one counter">
        <p className="text-body text-ink-secondary">
          The marked line is each thread&rsquo;s next instruction; its stack holds what it has loaded and not yet
          stored.
        </p>
        <RaceSteps />
      </Interactive>
      <Principle name="Every interleaving can happen">
        <p>
          Two threads of <Tex>{"m"}</Tex> and <Tex>{"n"}</Tex> steps, each keeping its own order, can run in{" "}
          <Tex>{"\\binom{m+n}{m}"}</Tex> orders: choose which of the <Tex>{"m + n"}</Tex> places are the first
          thread&rsquo;s. Two single additions of four instructions each have <Tex>{"\\binom{8}{4} = 70"}</Tex>, and
          only the two that run one thread entirely before the other add 2. A test can pass the other 68 times in a row
          on a quiet machine and fail on a busy one, which is why races are a common cause of flaky tests, and why
          adding a print to find one, which changes the timing, often hides it.
        </p>
      </Principle>
      <Theorem name="How low the count can go">
        <p>
          Two threads each run <Code>count += 1</Code> <Tex>{"n \\ge 2"}</Tex> times, from <Tex>{"0"}</Tex>. Whatever
          the interleaving, the final count is at least <Tex>{"2"}</Tex>, and some interleaving makes it exactly{" "}
          <Tex>{"2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Every store writes a loaded value plus 1, and a loaded value is 0 or an earlier store&rsquo;s, so every store
          writes at least 1, and once anything is stored the count is never below 1. The final count is the value of the
          last store. Say it is thread A&rsquo;s; then it is A&rsquo;s last addition, its <Tex>{"n"}</Tex>th, whose load
          came after A&rsquo;s first store, so it loaded at least 1 and stores at least 2.
        </p>
        <p>
          For exactly 2: A loads 0 and pauses. B runs <Tex>{"n - 1"}</Tex> whole additions. A stores 1. B loads 1 and
          pauses. A runs its other <Tex>{"n - 1"}</Tex> additions. B stores 2, last.
        </p>
      </Proof>
      <Slot id="rc-lost" />

      <Definition term="Check-then-act">
        <p>
          A race where a thread tests a condition and then acts on it, and another thread changes the condition in
          between. <Code>if key not in cache: cache[key] = load(key)</Code> run by two threads can load the same key
          twice; <Code>if balance &gt;= amount: balance -= amount</Code> can spend the same money twice.
        </p>
      </Definition>
      <Definition term="Data race">
        <p>
          Two threads touching the same memory at the same time, with nothing to order them, at least one of them
          writing. Every lost update starts as one. In C and C++ a data race is undefined behaviour, the subject of the
          last lesson of this module; in Python it is a race condition waiting to happen.
        </p>
      </Definition>
      <Check>
        <p>
          A counter shared by eight threads, each adding 1 a thousand times, usually ends at exactly 8,000 on your
          laptop. Is the code safe?
        </p>
        <Answer>
          <p>
            No. Usually is the danger: the threads rarely switch in the middle of an addition, so the race rarely shows,
            but any run may lose updates, and a busier machine or a free-threaded Python makes it likelier. Safety means
            every interleaving is right, which the next lesson&rsquo;s locks give.
          </p>
        </Answer>
      </Check>
      <Slot id="rc-check" />

      <Next>
        <NextLesson id="conc-locks">
          Locks: making a read, change and write happen as one step that no other thread can interrupt, the deadlocks
          two locks can make between them, and condition variables, which let a thread wait until a state holds.
        </NextLesson>
        <p>
          <strong className="font-medium">Threads at a lab.</strong> A data loader runs worker threads or processes so
          the next batch is ready when the accelerator wants it; an evaluation harness keeps hundreds of requests to a
          model in flight at once; and a training script runs a thread that saves checkpoints while training goes on.
          Each is concurrency for waiting, which threads do well even with the GIL.
        </p>
      </Next>
    </>
  );
}
