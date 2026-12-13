import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { FailFast } from "@/components/viz/lazy";

/** Software design and code review, lesson 3: contracts and invariants, then errors raised and caught at the boundary. */
export default function Body() {
  return (
    <>
      <p>
        Readable code says what it does. It rarely says what it needs: which arguments make sense, what it promises in
        return, what an object keeps true while it lives. Those unwritten agreements are where most bugs between two
        pieces of code come from. This lesson writes them down as contracts, then turns to what a program should do when
        one is broken: where to check, when to raise, and which errors to catch.
      </p>

      <h2 className="text-h4">Contracts</h2>
      <Definition term="Precondition and postcondition">
        <p>
          A <em>precondition</em> is what a caller must make true before calling a function: <Code>sqrt(x)</Code> needs{" "}
          <Code>x &gt;= 0</Code>, <Code>bisect</Code> needs a sorted list. A <em>postcondition</em> is what the function
          promises when it returns, if the precondition held: the result squared is <Code>x</Code>, the list is still
          sorted with the item in it. Together they are the function&rsquo;s <em>contract</em>. A broken precondition is
          the caller&rsquo;s fault; a broken postcondition is the function&rsquo;s.
        </p>
      </Definition>
      <Principle name="Write the contract down, and check it">
        <p>
          The docstring states the contract, so callers know it. While developing, <Code>assert</Code> checks it, so a
          broken promise stops the program where it is broken rather than three calls later:
        </p>
        <CodeBlock>
          {
            'def top_k(scores, k):\n    """Return the k highest scores, highest first. Needs 0 <= k <= len(scores)."""\n    assert 0 <= k <= len(scores), f"k={k} with {len(scores)} scores"\n    result = sorted(scores, reverse=True)[:k]\n    assert len(result) == k\n    return result'
          }
        </CodeBlock>
      </Principle>
      <Gap>
        <p>
          <Code>python -O</Code> removes every <Code>assert</Code> before the program runs. So an assert checks the
          programmer&rsquo;s own reasoning, something that cannot be false if the code is right. It must never check a
          user&rsquo;s input, a file or a network reply, which can be wrong however right the code is: those are checked
          with <Code>if</Code> and <Code>raise</Code>, which nothing turns off.
        </p>
      </Gap>
      <Slot id="ct-contracts" />

      <Definition term="Class invariant">
        <p>
          A fact about an object that holds between any two calls of its public methods: a bank account&rsquo;s balance
          never falls below its overdraft limit, an interval&rsquo;s low end is never above its high end, a sorted
          container is always sorted. A method may break it for a moment while it works, but must restore it before it
          returns. Checking it in one private method, called at the end of every public one, catches the first method to
          break it.
        </p>
      </Definition>
      <Example name="An invariant checked">
        <CodeBlock>
          {
            'class Budget:\n    def __init__(self, limit):\n        self._limit = limit\n        self._spent = 0\n        self._check()\n\n    def spend(self, amount):\n        self._spent += amount\n        self._check()\n\n    def _check(self):\n        assert 0 <= self._spent <= self._limit, f"spent {self._spent} of {self._limit}"'
          }
        </CodeBlock>
      </Example>
      <Principle name="An override keeps the contract">
        <p>
          Code written for a class must work with any of its subclasses. So a method that overrides another may{" "}
          <em>weaken the precondition</em>, accepting more than the original, and <em>strengthen the postcondition</em>,
          promising more, but never the reverse. An override of <Code>area()</Code> that raises for shapes the parent
          handled, or a subclass of <Code>Budget</Code> that lets spending pass the limit, breaks every caller that
          trusted the parent. This is the Liskov substitution principle.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>Reader.read(n)</Code> promises to return at most <Code>n</Code> bytes for any <Code>n &gt;= 0</Code>. A
          subclass&rsquo;s <Code>read(n)</Code> also accepts <Code>n = -1</Code>, meaning everything, and otherwise
          returns at most <Code>n</Code> bytes. Another subclass refuses any <Code>n</Code> above 4096. Which of the two
          can stand in for <Code>Reader</Code> everywhere?
        </p>
        <Answer>
          <p>
            The first: it accepts everything the parent did and more, and keeps the parent&rsquo;s promise. The second
            strengthens the precondition, so a caller asking for 8192 bytes, which the parent allowed, now fails.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-invariants" />

      <h2 className="text-h4">Errors at the boundary</h2>
      <Principle name="Check where input enters, and fail fast">
        <p>
          A program has a <em>boundary</em>: the places where data comes in from outside, a file, a command line, a
          network reply, a user. Check input there, all of it, and raise at once if it is wrong, with a message that
          names the value and what was expected. Inside the boundary, trust what was checked, and do not check it again
          in every function. A bad value caught at the door gives a traceback that points at its cause; one let in fails
          later, deep inside and far from its cause, or worse, never fails at all.
        </p>
      </Principle>
      <p>
        The visual below runs the same schedule on four settings files, with and without checks at the boundary. Choose
        a bad file, then switch the checks on and watch where it is caught.
      </p>
      <Interactive name="Fail fast">
        <p className="text-body text-ink-secondary">
          The line that raises is marked. Without checks, a bad file is caught deep inside, or never; with them, at
          once, by name.
        </p>
        <FailFast />
      </Interactive>
      <Principle name="Your own errors, with their cause">
        <p>
          An exception class of your own, deriving from the closest built-in, such as{" "}
          <Code>class ConfigError(ValueError)</Code>, lets a caller catch your errors and nothing else. When you catch a
          low-level error to raise your own, write <Code>raise ConfigError(...) from err</Code>: the original is kept as{" "}
          <Code>__cause__</Code>, and the traceback shows both, the one that explains and the one that happened.
        </p>
      </Principle>
      <TryIt id="ct-try-cause">
        <p>
          Run it, then remove <Code>from err</Code> and run it again: the cause is still kept, as{" "}
          <Code>__context__</Code> rather than <Code>__cause__</Code>, and the traceback calls it an error raised during
          handling. Change the last <Code>except</Code> to catch <Code>ValueError</Code>, and it still catches.
        </p>
      </TryIt>
      <Slot id="ct-boundary" />

      <h2 className="text-h4">Which errors to catch</h2>
      <Principle name="Catch narrowly, where you can act">
        <p>
          Catch an error only where something useful can be done with it: retry, skip the one bad file, use a default,
          or report it to a person. Catch the narrowest class that covers it, around the fewest lines that can raise it.
          Anywhere else, let it rise: a traceback is the most useful thing a program can print when something has gone
          wrong that nobody planned for.
        </p>
      </Principle>
      <Gap>
        <p>
          A bare <Code>except:</Code> catches everything, even <Code>KeyboardInterrupt</Code> from Ctrl-C and{" "}
          <Code>SystemExit</Code> from <Code>sys.exit()</Code>, so the program cannot be stopped. And{" "}
          <Code>except Exception</Code> around a large block catches the bugs too: a misspelt name raises{" "}
          <Code>NameError</Code>, the handler swallows it, and the program carries on with wrong results. Where a broad
          catch is right, at the very top of a server or a training loop, log the error with its traceback, using{" "}
          <Code>logger.exception</Code>, so nothing is lost.
        </p>
      </Gap>
      <Principle name="Expected outcomes need not be exceptions">
        <p>
          A missing key in a cache is not exceptional; it happens all the time. <Code>dict.get(key, default)</Code>{" "}
          returns a default instead of raising, and <Code>str.find</Code> returns -1. Better still, define the error out
          of existence: a function that removes a key need not complain that it was already gone, if what the caller
          wanted was for it to be gone.
        </p>
      </Principle>
      <Check>
        <p>
          A loader reads a thousand files. A few are missing, which is expected; one is corrupt, which nobody expected.
          Which error should the loop catch, what should it do, and what should happen to the corrupt file?
        </p>
        <Answer>
          <p>
            Catch <Code>FileNotFoundError</Code> alone, around the open, and log and skip the file. The corrupt one
            raises something else, which should stop the run with its traceback, since nobody planned for it and its
            results would be wrong.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-catching" />

      <Next>
        <NextLesson id="design-patterns">
          Patterns that earn their place: strategies, factories and observers in Python, where many are a function or a
          dictionary; dependency injection, which hands a class what it needs; and pure functions, with the side effects
          kept at the edges.
        </NextLesson>
        <p>
          <strong className="font-medium">Contracts at a lab.</strong> A training job checks its configuration and the
          shapes of its first batch before the first step, because a mismatch found after ten hours on a cluster costs
          ten hours. Inside the model, asserts on tensor shapes state the contract of each layer, and are the first
          thing to read when a change breaks it.
        </p>
      </Next>
    </>
  );
}
