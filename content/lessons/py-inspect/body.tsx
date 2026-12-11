import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { HalvingSearch, PrintProbe } from "@/components/viz/lazy";

/** Tracing and debugging, lesson 3: probes, assert, halving to find where a run goes wrong, and the smallest failing case. */
export default function Body() {
  return (
    <>
      <p>
        A debugger stops a program and shows every name, but most bugs are found without one, in four ways. A probe, a
        line that reports what the program holds, shows a value exactly as Python sees it. An assert stops the program
        at the first moment a fact it relies on turns false. When the bug could be anywhere in a long run, halving finds
        the place in a handful of checks; and shrinking a failing input leaves only the few items the bug needs.
      </p>

      <h2 className="text-h4">What a value really is</h2>
      <Principle name="A plain print hides types">
        <p>
          <Code>print</Code> shows a value for a reader, so the number 9 and the text <Code>&quot;9&quot;</Code> look
          the same, and so do <Code>&quot;yes&quot;</Code> and <Code>&quot;yes &quot;</Code> with a space on the end.
          Many quiet bugs are exactly these: a number read as text, a stray space or newline, None where a value was
          expected.
        </p>
      </Principle>
      <Definition term="repr">
        <p>
          <Code>repr(x)</Code> is the text Python would write in a program to make the value: text comes in quotes, with
          a newline shown as <Code>\n</Code>, so <Code>repr(&quot;9&quot;)</Code> is <Code>&apos;9&apos;</Code> while{" "}
          <Code>repr(9)</Code> is <Code>9</Code>. Lists and dictionaries show their items this way already, which is why
          a list of text prints its quotes.
        </p>
      </Definition>
      <Example name="Three probes">
        <CodeBlock>{`count = "3"
print(repr(count))    # '3'
print(f"{count=}")    # count='3'
print(type(count))    # <class 'str'>`}</CodeBlock>
        <p>
          An f-string with <Code>=</Code> after the name prints the name, an equals sign and the repr, which labels each
          probe for free. <Code>type</Code> names the kind of value outright.
        </p>
      </Example>
      <Interactive name="Probe a quiet bug">
        <p className="text-body text-ink-secondary">
          This program picks the wrong best score and says nothing. Choose a probe to put after the line that finds the
          best, and see which ones show why.
        </p>
        <PrintProbe />
      </Interactive>
      <Gap>
        <p>
          A probe answers a question, so ask a sharp one: not &ldquo;did it get here?&rdquo; but &ldquo;what does{" "}
          <Code>best</Code> hold here, and of what type?&rdquo;. And take the probes out once the bug is fixed, or the
          output fills with lines nobody reads.
        </p>
      </Gap>
      <Slot id="pd-repr" />
      <TryIt id="ip-try-probe">
        <p>
          Run it: the three words have 3 letters each, yet the average is not 3. Put <Code>print(repr(words))</Code> on
          the line after the split, run it again, and fix what the probe shows.
        </p>
      </TryIt>
      <h2 className="text-h4">Probes in a loop</h2>
      <Principle name="Print the state on every pass">
        <p>
          A probe at the top of a loop&rsquo;s body, such as <Code>{'print(f"{i=} {total=}")'}</Code>, prints the state
          each time a pass starts: the same view a debugger gives, one line a pass. Read down the lines and look for the
          first one that is wrong. The bug is in what happened just before it.
        </p>
      </Principle>
      <Example name="The first wrong line">
        <CodeBlock>{`total = 0
for i, x in enumerate([4, 5, 6]):
    print(f"{i=} {total=}")
    total = x`}</CodeBlock>
        <p>
          The probe prints <Code>i=0 total=0</Code>, then <Code>i=1 total=4</Code>, then <Code>i=2 total=5</Code>. The
          third line should show 9, so the pass with <Code>i</Code> at 1 went wrong: <Code>total = x</Code> replaced the
          total where <Code>total += x</Code> was meant.
        </p>
      </Example>
      <Slot id="pd-probe" />

      <h2 className="text-h4">Checks that stop the program</h2>
      <Definition term="assert">
        <p>
          <Code>assert condition, message</Code> checks that the condition is true. If it is, nothing happens and the
          program goes on. If it is false, the program stops at once with an AssertionError that shows the message. The
          message is optional, but it is what you read first when the check fails, so make it say what was wrong.
        </p>
      </Definition>
      <Example name="A check on the way in">
        <CodeBlock>{`def mean(marks):
    assert len(marks) > 0, "mean of no marks"
    return sum(marks) / len(marks)`}</CodeBlock>
        <p>
          Called with an empty list, <Code>mean</Code> now stops with <Code>AssertionError: mean of no marks</Code>, a
          message about the real problem, instead of a ZeroDivisionError from the line after.
        </p>
      </Example>
      <Principle name="Fail early, close to the cause">
        <p>
          A wrong value may travel a long way before it makes anything crash, and by then the traceback points far from
          where it went wrong. An assert placed where a fact must hold, such as an invariant at the top of a loop or a
          length after a split, stops the program on the first line where the fact fails.
        </p>
      </Principle>
      <Gap>
        <p>
          Never put brackets round both parts: <Code>assert (x &gt; 0, &quot;bad&quot;)</Code> checks a tuple of two
          items, which is always true, so it never fails, and Python warns that the assertion is always true. And an
          assert is for the program&rsquo;s own logic. Python run with <Code>-O</Code> skips every assert, so input from
          a user or a file is checked with <Code>raise ValueError</Code>, which always runs.
        </p>
      </Gap>
      <Slot id="ck-assert" />
      <Check>
        <p>
          A loop keeps <Code>total</Code> equal to the sum of <Code>xs[:i]</Code> at the top of each pass. Write the
          assert that checks it there, with a message naming the pass.
        </p>
        <Answer>
          <p>
            <Code>{'assert total == sum(xs[:i]), f"wrong total on pass {i}"'}</Code>, as the first line of the
            loop&rsquo;s body.
          </p>
        </Answer>
      </Check>
      <Slot id="ck-where" />

      <h2 className="text-h4">Halving</h2>
      <p>
        Probes and asserts find a bug when you know roughly where to look. Often you do not: a program ran for a
        thousand steps, or read ten thousand lines, and somewhere in there something went wrong. Reading it all is
        hopeless; halving is not.
      </p>
      <Definition term="Bisection">
        <p>
          A search for the first bad step of a run, in which every step after the first bad one is bad too. Check the
          step in the middle of those in doubt. If it is still good, the fault begins after it; if it is bad, the fault
          begins there or before. Either way half the steps are ruled out, and the search goes on in the other half
          until one step is left.
        </p>
      </Definition>
      <Principle name="Ten checks for a thousand steps">
        <p>
          Each check halves the steps in doubt, so after k checks only one step in every 2ᵏ is still in doubt. A
          thousand steps need 10 checks, since 2 to the 10 is 1024, and a million need 20. Checking every step in turn
          could take a thousand.
        </p>
      </Principle>
      <Interactive name="Halve the run">
        <p className="text-body text-ink-secondary">
          Place the first bad step, then press Check until one step is left, and count the checks it took.
        </p>
        <HalvingSearch />
      </Interactive>
      <Gap>
        <p>
          Halving needs two things. A check that can tell good from bad at any step, such as an assert, a probe, or a
          test run on a saved state. And a fault that stays: if step 40 is bad but step 50 looks good again, a check at
          50 sends the search the wrong way.
        </p>
      </Gap>
      <Slot id="nb-halve" />

      <h2 className="text-h4">Halving in code</h2>
      <Example name="The first bad index">
        <CodeBlock>{`low, high = 0, len(run) - 1
while low < high:
    middle = (low + high) // 2
    if is_bad(run[middle]):
        high = middle
    else:
        low = middle + 1`}</CodeBlock>
        <p>
          The loop keeps an invariant: the first bad index lies from <Code>low</Code> to <Code>high</Code>. A bad middle
          may itself be the first, so <Code>high</Code> moves to <Code>middle</Code>, not past it; a good middle is not,
          so <Code>low</Code> moves past it to <Code>middle + 1</Code>. Each pass shrinks the gap, and when the two
          meet, <Code>low</Code> is the first bad index.
        </p>
      </Example>
      <Gap>
        <p>
          This is the easiest loop in the world to get off by one. Write <Code>high = middle - 1</Code> and a bad middle
          that was the first bad index is thrown away; write <Code>low = middle</Code> and, once the two are side by
          side, the loop can run for ever. Check by hand the case of two indexes left.
        </p>
      </Gap>
      <Slot id="nb-code" />
      <TryIt id="nb-try-halve">
        <p>
          Run it: the halving loop finds the first bad index of a thousand in 10 checks. Move the fault to another index
          and run it again; then change <Code>high = middle</Code> to <Code>high = middle - 1</Code> and see when it
          goes wrong.
        </p>
      </TryIt>

      <h2 className="text-h4">The smallest failing case</h2>
      <Definition term="Minimal failing case">
        <p>
          An input on which the program fails, so small that removing anything more from it makes the failure go away.
          It shows exactly what the bug needs: perhaps an empty line, a single negative number, or two equal values side
          by side.
        </p>
      </Definition>
      <Principle name="Shrink while it still fails">
        <p>
          Try half the input: if that half still fails, keep it and throw the rest away. When neither half fails on its
          own, try removing one item at a time, keeping each removal after which the program still fails. Stop when no
          single item can go.
        </p>
      </Principle>
      <Example name="From a whole file to one line">
        <p>
          A parser crashes on a file of 5000 lines. The first half parses; the second half crashes, so keep it. Twelve
          halvings later one line is left, <Code>&quot;Ravi,,34&quot;</Code>, and the bug is plain: two commas in a row
          make an empty field, and <Code>int(&quot;&quot;)</Code> raises a ValueError.
        </p>
      </Example>
      <Principle name="Keep it as a test">
        <p>
          The smallest failing case is the best test there is for the fix: short, quick, and aimed at exactly this bug.
          Add it to the tests before fixing, watch it fail, fix the code, and watch it pass. If the bug ever comes back,
          that test catches it.
        </p>
      </Principle>
      <Slot id="mc-shrink" />
      <Check>
        <p>
          Your shrunk case is one line, and you have a fix ready. In what order do you add the test, run it and change
          the code, and why in that order?
        </p>
        <Answer>
          <p>
            Add the test and run it first: it must fail, which shows that it catches this bug. Then change the code and
            run it again, and it passes. A test first run after the fix proves nothing, since it might pass with or
            without the fix.
          </p>
        </Answer>
      </Check>
      <Slot id="mc-test" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="ip-write" />
      <Slot id="nb-write" />

      <Next>
        <NextLesson id="py-silent-bugs">
          The bugs that give a wrong answer quietly: a default list that is shared between calls, two names for one
          list, and a list changed while a loop walks it.
        </NextLesson>
        <p>
          <strong className="font-medium">Checks in training code.</strong> Model code is full of asserts on the shape
          of an array, such as that a batch has as many labels as inputs, because a mismatched shape often raises no
          error and quietly trains the wrong thing. A check that the loss is not nan, run on every step, stops a run
          that has gone wrong in its first bad step rather than hours later.
        </p>
        <p>
          <strong className="font-medium">git bisect.</strong> When a change some weeks ago broke a model&rsquo;s
          evaluation, <Code>git bisect</Code> halves the history in exactly this way: it checks out the commit in the
          middle, you say good or bad, and among a thousand commits it names the one that broke it in ten steps.
        </p>
      </Next>
    </>
  );
}
