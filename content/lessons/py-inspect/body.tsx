import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PrintProbe } from "@/components/viz/lazy";

/** Tracing and debugging, lesson 3: probes that show what a value really is, and assert. */
export default function Body() {
  return (
    <>
      <p>
        A debugger stops a program and shows every name, but most bugs are found without one, by adding a line or two
        that report what the program holds as it runs. Done carelessly, such a print can hide the very thing you are
        looking for. Done well, it shows a value exactly as Python sees it, and a check placed beside it can stop the
        program at the first moment something goes wrong, long before the wrong answer comes out at the end.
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
      <Check>
        <p>
          A probe <Code>{'print(f"{line=}")'}</Code> inside a loop over a file shows <Code>line=&apos;42\n&apos;</Code>.
          What does it tell you, and what would a plain print of the line have shown?
        </p>
        <Answer>
          <p>
            The line is text, and it still ends with its newline. A plain print would have shown 42 and then a blank
            line, easy to miss.
          </p>
        </Answer>
      </Check>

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

      <h2 className="text-h4">Write it</h2>
      <Slot id="ip-write" />

      <Next>
        <p>
          <strong className="font-medium">Narrowing a bug down.</strong> Next in Python, what to do when the probes are
          many and the bug could be anywhere: halve the program or the input, again and again, until one line or one
          record is left.
        </p>
        <p>
          <strong className="font-medium">Sigma notation.</strong> Next in maths, a short way to write long sums, which
          a running total in a loop works out, and which an assert can check on every pass.
        </p>
        <p>
          <strong className="font-medium">Checks in training code.</strong> Model code is full of asserts on the shape
          of an array, such as that a batch has as many labels as inputs, because a mismatched shape often raises no
          error and quietly trains the wrong thing. A check that the loss is not nan, run on every step, stops a run
          that has gone wrong in its first bad step rather than hours later.
        </p>
      </Next>
    </>
  );
}
