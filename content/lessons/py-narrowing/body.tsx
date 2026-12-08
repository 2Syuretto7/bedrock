import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { HalvingSearch } from "@/components/viz/lazy";

/** Tracing and debugging, lesson 4: halving to find where a run goes wrong, and the smallest failing case. */
export default function Body() {
  return (
    <>
      <p>
        Probes and asserts find a bug when you know roughly where to look. Often you do not: a program ran for a
        thousand steps, or read ten thousand lines, and somewhere in there something went wrong. Reading it all is
        hopeless. Halving is not: it finds the place in a handful of checks, whatever the size, and then a second kind
        of halving shrinks the failing input down to the few items that matter.
      </p>

      <h2 className="text-h4">Halving</h2>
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
      <Check>
        <p>
          A run of 100 steps first shows a nan at step 30, but a restart clears it, so steps 46 to 99 look good, and
          step 100 is bad again. Halving between step 1, good, and step 100, bad, which step does the search name as the
          first bad one?
        </p>
        <Answer>
          <p>
            Step 100. The first check, at step 50, looks good, so the search keeps 50 to 100 and closes in on the one
            bad step there. It never sees the fault that began at step 30: halving needs a fault that stays.
          </p>
        </Answer>
      </Check>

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
      <Slot id="nb-write" />

      <Next>
        <p>
          <strong className="font-medium">Bugs that raise no error.</strong> Next in Python, the bugs that give a wrong
          answer quietly: a default list that is shared between calls, two names for one list, and a list changed while
          a loop walks it.
        </p>
        <p>
          <strong className="font-medium">Geometric sequences.</strong> Next in maths, sequences that multiply by the
          same number each time; halving 1000 again and again is one, falling below 1 after ten halvings.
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
