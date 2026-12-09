import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { DefaultList } from "@/components/viz/lazy";

/** Tracing and debugging, lesson 5: bugs that give a wrong answer quietly, and shared state. */
export default function Body() {
  return (
    <>
      <p>
        A crash is a gift: it stops the program, names the error and points to a line. The worst bugs give no such help.
        The program runs to the end and prints an answer that looks reasonable and is wrong. This lesson is a field
        guide to the commonest of them, and to the habit that catches them all: knowing what the answer should be on a
        case small enough to work out by hand.
      </p>

      <h2 className="text-h4">Wrong answers, no error</h2>
      <Principle name="The usual quiet bugs">
        <p>
          Most silent bugs are one of a handful. A number kept as text, which compares character by character and joins
          instead of adding. A <Code>print</Code> where <Code>return</Code> was meant, so the function hands back None.
          A <Code>return</Code> indented inside a loop, so the function stops on the first pass. And <Code>=</Code>{" "}
          where <Code>+=</Code> was meant, so a running total is replaced instead of added to.
        </p>
        <p>
          Two more look like work and keep nothing. A line such as <Code>total - discount</Code>, or{" "}
          <Code>name.upper()</Code>, works a value out and stores it nowhere, so <Code>total</Code> and{" "}
          <Code>name</Code> are as they were. And <Code>==</Code> between floats can be False when the sums are equal on
          paper: <Code>0.1 + 0.2 == 0.3</Code> is False, as neither side is stored exactly.
        </p>
      </Principle>
      <Example name="Text that looks like a number">
        <CodeBlock>{`a = "12"
b = "9"
print(a + b, a < b)`}</CodeBlock>
        <p>
          This prints <Code>129 True</Code>. Joined, the two texts make 129; compared, the first characters decide, and
          &ldquo;1&rdquo; comes before &ldquo;9&rdquo;. Both values came from text, from <Code>input</Code>,{" "}
          <Code>split</Code> or a file, and were never passed through <Code>int</Code>.
        </p>
      </Example>
      <Example name="A return in the wrong place">
        <CodeBlock>{`def has_negative(xs):
    for x in xs:
        if x < 0:
            return True
        return False`}</CodeBlock>
        <p>
          The <Code>return False</Code> is inside the loop, so the function decides on the first item alone:{" "}
          <Code>has_negative([3, -1])</Code> is False. Moved out one level, it runs only once every item has been looked
          at.
        </p>
      </Example>
      <Gap>
        <p>
          A silent bug is caught by checking an answer you already know. Try the function on a case small enough to work
          out by hand, and on an edge case, and compare; put a repr probe on any value that came from text; and add an
          assert where a fact must hold.
        </p>
      </Gap>
      <Slot id="sb-spot" />
      <Check>
        <p>
          A function meant to return the total of a list has <Code>total = x</Code> in its loop where{" "}
          <Code>total += x</Code> was meant. What does it return for <Code>[4, 7, 2]</Code>, and which small test would
          have shown the bug?
        </p>
        <Answer>
          <p>
            It returns 2, the last item. A list whose items before the last do not add up to 0 shows it: for{" "}
            <Code>[1, 2]</Code> it gives 2, not 3.
          </p>
        </Answer>
      </Check>
      <Slot id="sb-fix" />

      <h2 className="text-h4">Shared state</h2>
      <Definition term="A default is made once">
        <p>
          A default value is worked out once, when Python runs the <Code>def</Code> line, not at each call. For a number
          or a text that makes no difference. For a list it means every call that leaves the argument out is handed the
          same list, and whatever one call appends is still there for the next.
        </p>
      </Definition>
      <Interactive name="One default list">
        <p className="text-body text-ink-secondary">
          Step through four calls and watch the default list fill up; then make the default None and step through them
          again.
        </p>
        <DefaultList />
      </Interactive>
      <Principle name="Default to None">
        <p>
          Use <Code>None</Code> as the default and make the list inside the function, where a fresh one is made at every
          call: <Code>if names is None:</Code> then <Code>names = []</Code>. The same goes for a dictionary or a set as
          a default.
        </p>
      </Principle>
      <Example name="Two names, one list">
        <CodeBlock>{`saved = [3, 1, 2]
ordered = saved
ordered.sort()
print(saved)`}</CodeBlock>
        <p>
          This prints <Code>[1, 2, 3]</Code>: <Code>ordered = saved</Code> gives the one list a second name, so sorting
          it through either name changes it for both. A copy, <Code>saved[:]</Code> or <Code>list(saved)</Code>, or{" "}
          <Code>sorted(saved)</Code>, which makes a new list, keeps the original as it was.
        </p>
      </Example>
      <Principle name="Never change a list while looping over it">
        <p>
          A <Code>for</Code> loop walks a list by position. Removing an item moves every later item one place left, so
          the loop steps over the item that slid into the gap. Loop over a copy, or better, build a new list of the
          items to keep.
        </p>
      </Principle>
      <Slot id="ss-default" />
      <TryIt id="sl-try-remove">
        <p>
          Run it: the loop should remove every mark under 40, yet one survives. Add a probe to print each <Code>m</Code>{" "}
          the loop sees, then fix it so that every mark under 40 goes.
        </p>
      </TryIt>
      <Check>
        <p>
          After <Code>a = [1, 2]</Code>, <Code>b = a</Code> and <Code>b = b + [3]</Code>, what is <Code>a</Code>?
        </p>
        <Answer>
          <p>
            Still <Code>[1, 2]</Code>. <Code>b + [3]</Code> makes a new list and then gives <Code>b</Code> that new
            list; nothing changes the list that <Code>a</Code> names.
          </p>
        </Answer>
      </Check>
      <Slot id="ss-alias" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="sl-write" />

      <Next>
        <NextLesson id="seq-sequences">
          The maths module on sequences starts here: lists of numbers made by a rule, from where a term stands or from
          the term before it, as a loop makes them.
        </NextLesson>
        <p>
          <strong className="font-medium">Testing with pytest.</strong> After it, the next Python module turns the habit
          this module ends on, checking answers you already know, into tests that run every time the code changes, so a
          quiet bug is caught the moment it appears.
        </p>
        <p>
          <strong className="font-medium">Silent bugs in machine learning.</strong> A model trained on labels shuffled
          out of step with their inputs, or with a test set that leaked into training, raises no error: the loss falls,
          and the score looks fine, until the model meets real data. Checking the answer on a small case you can work
          out by hand is the defence there too.
        </p>
      </Next>
    </>
  );
}
