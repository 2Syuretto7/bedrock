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
import { LockOrder } from "@/components/viz/lazy";

/** Concurrency, lesson 2: locks, deadlock, and condition variables. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson ended with two threads losing an addition between them, because each could be switched out
        between reading the count and writing it back. The cure is to make the read, change and write one step as far as
        every other thread is concerned. That is what a lock does, and it brings two new problems of its own: threads
        that wait for each other for ever, and threads that must wait until something is true.
      </p>

      <h2 className="text-h4">Locks</h2>
      <Definition term="Lock">
        <p>
          An object that one thread at a time can hold. <Code>lock.acquire()</Code> takes it, waiting while another
          thread holds it; <Code>lock.release()</Code> lets it go, so one waiting thread can take it.{" "}
          <Code>with lock:</Code> takes it for a block and lets it go however the block ends, by an exception too, so it
          is the form to use.
        </p>
      </Definition>
      <TryIt id="lk-try-acquire">
        <p>
          Run it: a lock taken once cannot be taken again until it is released, and <Code>acquire</Code> with{" "}
          <Code>blocking=False</Code> or a <Code>timeout</Code> says so rather than waiting for ever. Then add a{" "}
          <Code>lock.release()</Code> after the first <Code>print</Code> and run it again.
        </p>
      </TryIt>
      <Definition term="Critical section">
        <p>
          Code that must not run in two threads at once, because it reads and changes shared state. Run under a lock, it
          happens as one step to every other thread that uses the same lock: none can see it half done.
        </p>
      </Definition>
      <Example name="A counter that loses nothing">
        <CodeBlock label="counter.py">{`import threading


class Counter:
    """A count that any thread may add to. Guarded by self._lock."""

    def __init__(self):
        self._lock = threading.Lock()
        self.value = 0

    def add(self, n=1):
        with self._lock:
            self.value += n`}</CodeBlock>
        <p>
          Eight threads each calling <Code>add</Code> a hundred thousand times leave it at exactly 800,000, every run.
          The docstring says which lock guards the state, which is part of the class&rsquo;s contract: anyone who
          changes <Code>value</Code> must hold it.
        </p>
      </Example>
      <Slot id="lk-critical" />

      <Principle name="Every access, the same lock">
        <p>
          A lock guards data only by agreement. If one method reads <Code>self.value</Code> without taking the lock, it
          can still see a value half-way through a change, so every read and write of the guarded state takes the same
          lock. A lock that one piece of code forgets is no lock at all.
        </p>
      </Principle>
      <Principle name="Hold it briefly">
        <p>
          Critical sections run one at a time, so a thread that waits inside one, on a file, the network or a sleep,
          makes every other thread that wants the lock wait too. Do the slow work outside, and hold the lock only to
          read or update the shared state. The GIL is the same idea at the scale of the interpreter, which is why it
          stops pure-Python threads running at once.
        </p>
      </Principle>
      <Principle name="Coarse and fine locks">
        <p>
          One lock for a whole structure is easy to get right, and makes every thread queue for it. A lock for each
          part, each account or each shard of a dictionary, lets threads that touch different parts run at once, at the
          price of taking several locks for work that spans parts, which is where deadlock comes from.
        </p>
      </Principle>
      <Gap>
        <p>
          A <Code>Lock</Code> taken twice by the same thread waits for itself for ever: a method holding the lock that
          calls another method that takes it too. An <Code>RLock</Code>, a re-entrant lock, remembers which thread holds
          it and how many times, so that thread can take it again; it is free once released as often as taken.
        </p>
      </Gap>
      <Slot id="lk-guard" />

      <h2 className="text-h4">Deadlock</h2>
      <Definition term="Deadlock">
        <p>
          A state in which each of a set of threads waits for a lock another of them holds, so none of them can ever
          move. The program does not crash or slow down; it simply stops.
        </p>
      </Definition>
      <p>
        The visual below runs two threads that each take two locks, do a transfer, and let them go. Choose the order the
        second thread takes them in, and whose step runs next.
      </p>
      <Interactive name="Two threads, two locks">
        <p className="text-body text-ink-secondary">
          The marked line is each thread&rsquo;s next step; a thread whose lock is held waits on that line until it is
          free.
        </p>
        <LockOrder />
      </Interactive>
      <Principle name="Four conditions, all needed">
        <p>
          Coffman showed that deadlock needs all four of these at once: mutual exclusion, a lock held by one thread at a
          time; hold and wait, a thread holding one lock while it waits for another; no pre-emption, nothing takes a
          lock from the thread that holds it; and circular wait, a cycle of threads each waiting for the next. Draw an
          arrow from each waiting thread to the thread holding what it wants, the wait-for graph, and a deadlock is a
          cycle in it, which a depth-first search finds.
        </p>
      </Principle>
      <Theorem name="A global lock order prevents deadlock">
        <p>
          If every thread takes the locks it needs in one agreed order, never taking a lock while holding a later one,
          no set of threads can deadlock on those locks.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose threads deadlock: each waits for a lock held by the next, round a cycle. Each thread waits for a lock
          later in the order than every lock it holds, so the lock it waits for is later than the one the thread before
          it in the cycle waits for, which it holds. Going round the cycle, each lock waited for is later than the last,
          and we arrive back at the first lock, which would have to be later than itself. No order has that, so there is
          no cycle.
        </p>
      </Proof>
      <p>
        Any fixed order works: by name, by account number, or by <Code>id</Code> of the lock. A transfer between two
        accounts takes the lower-numbered account&rsquo;s lock first, whichever way the money moves.
      </p>
      <Slot id="dl-cycle" />

      <Principle name="When the order cannot be kept">
        <p>
          <Code>lock.acquire(timeout=1.0)</Code> returns <Code>False</Code> instead of waiting for ever, so a thread can
          release what it holds, wait a random moment and try again. The random wait matters: threads that back off and
          retry in step can keep colliding for ever, each busy and none progressing, which is a livelock.
        </p>
      </Principle>
      <Example name="Finding where it stopped">
        <p>
          A deadlocked program hangs with no error. <Code>faulthandler.dump_traceback_later(60)</Code> at the start, or{" "}
          <Code>py-spy dump</Code> from outside, prints every thread&rsquo;s stack: two threads each stopped in{" "}
          <Code>acquire</Code>, holding what the other wants, is the signature of a deadlock.
        </p>
      </Example>
      <Check>
        <p>
          Three threads move money between accounts, each taking both accounts&rsquo; locks, in the order the money
          moves: from, then to. Thread 1 moves from X to Y, thread 2 from Y to Z, thread 3 from Z to X. Can they
          deadlock, and how would you rule it out?
        </p>
        <Answer>
          <p>
            Yes: if each takes its first lock, thread 1 holds X and waits for Y, thread 2 holds Y and waits for Z, and
            thread 3 holds Z and waits for X, a cycle of three. Taking the two locks in alphabetical order instead makes
            thread 3 take X before Z, which breaks the cycle.
          </p>
        </Answer>
      </Check>
      <Slot id="dl-order" />

      <h2 className="text-h4">Condition variables</h2>
      <p>
        A consumer of a shared list must sometimes wait until there is something in it. Checking in a loop,{" "}
        <Code>while not items: pass</Code>, burns a core and, under the GIL, slows the very producer it waits for. A
        condition variable lets it sleep until another thread says the state has changed.
      </p>
      <Definition term="Condition variable">
        <p>
          A lock paired with a queue of waiting threads: <Code>threading.Condition()</Code>. Holding its lock, a thread
          calls <Code>wait()</Code>, which releases the lock, sleeps until another thread calls <Code>notify()</Code> or{" "}
          <Code>notify_all()</Code>, and takes the lock again before returning. Both waiting and notifying are done
          holding the lock.
        </p>
      </Definition>
      <Example name="A bounded buffer">
        <CodeBlock label="buffer.py">{`import threading


class BoundedBuffer:
    def __init__(self, capacity):
        self.items = []
        self.capacity = capacity
        self.changed = threading.Condition()

    def put(self, item):
        with self.changed:
            while len(self.items) >= self.capacity:
                self.changed.wait()
            self.items.append(item)
            self.changed.notify_all()

    def get(self):
        with self.changed:
            while not self.items:
                self.changed.wait()
            item = self.items.pop(0)
            self.changed.notify_all()
            return item`}</CodeBlock>
        <p>
          A producer that finds it full waits until a consumer takes something; a consumer that finds it empty waits
          until a producer adds something. Each change wakes the waiters to look again. It is a queue with a size limit,
          and Concurrency patterns builds whole programs on one.
        </p>
      </Example>
      <Principle name="Wait in a while loop">
        <p>
          A woken thread retakes the lock only after the notifier lets it go, and by then another thread may have
          changed the state back; the operating system may also wake a thread with no notify at all, a spurious wake-up.
          So a thread rechecks its condition every time it wakes, in a <Code>while</Code> loop, never an <Code>if</Code>
          . <Code>cond.wait_for(lambda: len(self.items) &gt; 0)</Code> writes the loop for you, and takes a timeout.
        </p>
      </Principle>
      <Slot id="cv-wait" />

      <Principle name="notify or notify_all">
        <p>
          <Code>notify()</Code> wakes one waiting thread, and <Code>notify(n)</Code> up to <Code>n</Code>;{" "}
          <Code>notify_all()</Code> wakes every one, and each rechecks its condition. Waking one is cheaper, and safe
          only when every waiter waits for the same thing and any one of them can use the change. When producers and
          consumers share one condition, as the buffer does, <Code>notify()</Code> could wake a producer when only a
          consumer could proceed, so the buffer wakes them all.
        </p>
      </Principle>
      <Definition term="Event">
        <p>
          A one-shot flag: <Code>event.wait()</Code> sleeps until another thread calls <Code>event.set()</Code>, and
          returns at once ever after. It suits a signal that happens once, such as &ldquo;the model is loaded&rdquo; or
          &ldquo;stop now&rdquo;.
        </p>
      </Definition>
      <Check>
        <p>
          A consumer waits with <Code>if not items: cond.wait()</Code> and then pops from <Code>items</Code>. It works
          in every test, with one consumer. What goes wrong with two?
        </p>
        <Answer>
          <p>
            A producer adds one item and wakes both. The first takes the item; the second, having already passed the{" "}
            <Code>if</Code>, pops from an empty list and raises <Code>IndexError</Code>. With <Code>while</Code> it
            would have looked again and gone back to sleep.
          </p>
        </Answer>
      </Check>
      <Slot id="cv-notify" />

      <Next>
        <NextLesson id="conc-processes">
          Processes in parallel: separate interpreters that each have a GIL of their own, so pure-Python work really
          does run on several cores, what it costs to send them data, and the laws that say how much faster a program
          can get, Amdahl&rsquo;s and Gustafson&rsquo;s.
        </NextLesson>
        <p>
          <strong className="font-medium">Queues instead of locks.</strong> Most code at a lab never touches a lock
          directly: it hands work between threads on a <Code>queue.Queue</Code>, which is a bounded buffer with the
          locking done once, correctly, inside it.
        </p>
      </Next>
    </>
  );
}
