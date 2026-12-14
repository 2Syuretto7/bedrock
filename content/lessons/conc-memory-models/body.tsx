import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { StoreBuffers } from "@/components/viz/lazy";

/** Concurrency, lesson 6: memory models, atomic operations and compare-and-swap. */
export default function Body() {
  return (
    <>
      <p>
        Every lesson in this module has pictured memory as one place: a thread writes, and every other thread sees the
        new value from then on, in the order the writes were made. That picture is what a correctly synchronised program
        gets, and nothing more. Underneath, compilers and processors reorder and delay writes freely, and the rules that
        say when they may are the memory model.
      </p>

      <h2 className="text-h4">What a thread sees</h2>
      <Definition term="Memory model">
        <p>
          The rules for which writes a read may see when threads share memory. A language&rsquo;s memory model, such as
          C++&rsquo;s, Java&rsquo;s or Python&rsquo;s, says what a program is promised; compilers and processors may do
          anything else that a single thread, on its own, could never notice.
        </p>
      </Definition>
      <Principle name="Reordering is everywhere">
        <p>
          A compiler keeps a variable in a register instead of reading memory each time, and moves writes that do not
          depend on each other. A processor puts each write in a store buffer and carries on, so a later read can reach
          memory before the earlier write does. Within one thread every answer comes out the same, which is the only
          promise either makes; another thread can see the writes late, out of order, or, if a loop never reads memory
          again, never.
        </p>
      </Principle>
      <p>
        The visual below is the classic test of this. Each thread writes its own variable and then reads the
        other&rsquo;s. Run the steps in any order, flush each thread&rsquo;s store buffer when you like, and see which
        results each machine allows.
      </p>
      <Interactive name="Two writes, two reads">
        <p className="text-body text-ink-secondary">
          A write in a store buffer is seen by its own thread at once and by the other thread only once flushed to
          memory.
        </p>
        <StoreBuffers />
      </Interactive>
      <Slot id="mm-reorder" />

      <Definition term="Data race">
        <p>
          Two threads accessing the same location at once, at least one of them writing, with nothing ordering the two.
          In C and C++ a data race is undefined behaviour: the standard promises nothing at all about such a program,
          and optimisers rely on there being none.
        </p>
      </Definition>
      <Definition term="Happens-before">
        <p>
          The order a memory model guarantees. Within a thread, each step happens before the next. Releasing a lock
          happens before the next acquire of the same lock; starting a thread happens before its first step, and its
          last step before <Code>join</Code> returns; putting an item on a queue happens before getting it; and setting
          a future&rsquo;s result happens before <Code>result()</Code> returns it. If a write happens before a read, the
          read sees that write or a later one.
        </p>
      </Definition>
      <Principle name="No data races, no surprises">
        <p>
          A program in which every pair of conflicting accesses is ordered by happens-before behaves as if its
          threads&rsquo; steps interleaved in one order that every thread agrees on: sequential consistency, the picture
          the rest of this module used. So the rule that matters is the one the module has taught all along: every
          shared access goes through a lock, a queue, a future, a semaphore or an atomic.
        </p>
      </Principle>
      <Example name="Publishing a result">
        <p>
          A thread fills a list and puts it on a queue; another gets it and reads it. The put happens before the get,
          and the filling before the put, so the reader sees the whole list, on any processor. Had the writer set a
          plain flag instead, a C program on ARM could see the flag set and the list still half written.
        </p>
      </Example>
      <Check>
        <p>
          Thread A runs <Code>x = 1</Code> then <Code>r1 = y</Code>; thread B runs <Code>y = 1</Code> then{" "}
          <Code>r2 = x</Code>, with <Code>x</Code> and <Code>y</Code> starting at 0. As C on an x86 machine, can both
          read 0? As Python threads in CPython?
        </p>
        <Answer>
          <p>
            As C on x86, yes: each write can sit in its thread&rsquo;s store buffer while the other thread reads, which
            the visual shows. In CPython, no: only one thread runs Python at a time, and the GIL&rsquo;s hand-over
            orders every write before the other thread&rsquo;s next step, so one of the reads must see a 1.
          </p>
        </Answer>
      </Check>
      <Slot id="mm-happens" />

      <Principle name="What Python promises">
        <p>
          With the GIL, one bytecode runs at a time and each hand-over of the GIL is a release and an acquire, so
          CPython threads always see memory as sequentially consistent: the lost updates of the first lesson come from
          interleaving, never from reordering. The free-threaded build keeps single operations on built-in objects, such
          as appending to a list or setting a key, safe with a lock inside each object, but a sequence of them is as
          unsafe as ever. Processes sharing <Code>multiprocessing.shared_memory</Code> have no GIL between them at all,
          so they order their accesses with a <Code>multiprocessing.Lock</Code>.
        </p>
      </Principle>
      <Definition term="False sharing">
        <p>
          Processors cache memory in lines, usually 64 bytes. Two threads that write different variables in the same
          line make it bounce between their cores&rsquo; caches, each write taking the line from the other. The results
          are right, only slow: counters for each worker packed side by side in one array can make every worker slower
          as workers are added, which breaks weak scaling. Padding each counter to a line of its own cures it.
        </p>
      </Definition>
      <Slot id="mm-python" />

      <h2 className="text-h4">Atomic operations</h2>
      <Definition term="Atomic operation">
        <p>
          One that happens all at once as far as every other thread can tell: none can see it half done. A
          processor&rsquo;s atomic add increments a location so that adds from many cores at once never lose one.
          C++&rsquo;s <Code>std::atomic</Code>, Rust&rsquo;s <Code>AtomicUsize</Code> and CUDA&rsquo;s{" "}
          <Code>atomicAdd</Code>, which GPU kernels use for histograms and sums, give them.
        </p>
      </Definition>
      <Definition term="Compare-and-swap">
        <p>
          An atomic operation on a location, an expected value and a new one: if the location still holds the expected
          value, write the new one and report success; otherwise change nothing and report failure. A thread that read a
          value, worked out its update, and lost a race to another thread sees its swap fail, reads again, and retries,
          so no update is lost and no thread ever waits for a lock.
        </p>
      </Definition>
      <TryIt id="mm-try-cas">
        <p>
          Run it: the first swap finds the value it read and succeeds; the second, still expecting the old value, fails,
          as a thread that had been overtaken would. Then make the second read <Code>count.value</Code> again first.
        </p>
      </TryIt>
      <Principle name="Lock-free and wait-free">
        <p>
          A swap fails only because another thread&rsquo;s succeeded, so in a compare-and-swap loop some thread always
          makes progress: the structure is lock-free. A thread holding a lock that the operating system pauses stops
          every thread that wants the lock, which a lock-free structure can never do. Wait-free is stronger: every
          thread finishes in a bounded number of steps, however the others behave.
        </p>
      </Principle>
      <Gap>
        <p>
          A swap compares values, not histories. In the ABA problem a thread reads A, pauses, and meanwhile others
          change the location to B and back to A, so its swap succeeds although the structure beneath has changed, as
          when the top node of a lock-free stack is popped, freed and pushed again. Keeping a version number beside the
          value, and swapping both together, catches it.
        </p>
      </Gap>
      <Slot id="at-cas" />

      <Definition term="Memory order">
        <p>
          What an atomic operation orders besides itself. In C++: <Code>relaxed</Code> is atomic and orders nothing
          else, enough for a count of events; <Code>release</Code>, on a store, keeps every earlier read and write
          before it; <Code>acquire</Code>, on a load, keeps every later one after it; and <Code>seq_cst</Code>, the
          default, puts every such operation in one order all threads agree on. A load that acquires the value a store
          released makes happens-before, which is exactly what a lock&rsquo;s release and acquire do.
        </p>
      </Definition>
      <Example name="Release and acquire">
        <CodeBlock label="publish.cpp">{`std::vector<int> results;
std::atomic<bool> ready{false};

// The writer.
results = compute();
ready.store(true, std::memory_order_release);

// The reader.
while (!ready.load(std::memory_order_acquire)) {
}
use(results);  // sees every write compute() made`}</CodeBlock>
        <p>
          The release store cannot move before the writes to <Code>results</Code>, and the acquire load cannot move
          after the reads in <Code>use</Code>, so a reader that sees <Code>true</Code> sees the results whole.
        </p>
      </Example>
      <Principle name="In Python, a lock">
        <p>
          Python&rsquo;s standard library has no atomic integers and no compare-and-swap. Threads that share a count use
          a lock, or hand work over a queue, and the memory model&rsquo;s promises come with them.
        </p>
      </Principle>
      <Slot id="at-orders" />

      <Next>
        <NextLesson id="mean-of-a-list">
          Statistics begins with data: a list of numbers described by its centre, its spread and its quantiles, the mean
          as the balance point and the median as the value one wild number cannot move far.
        </NextLesson>
        <p>
          <strong className="font-medium">Lock-free structures.</strong> Queues, stacks and hash tables built on
          compare-and-swap sit inside every runtime and allocator, and inside the libraries that feed accelerators,
          where a thread that waits for a lock is a core left idle.
        </p>
        <p>
          <strong className="font-medium">Many machines.</strong> Distributed systems ask the same question across a
          network, which writes a reader may see, and answer it with consistency models: the store buffer becomes a
          replica that has not heard the news yet.
        </p>
      </Next>
    </>
  );
}
