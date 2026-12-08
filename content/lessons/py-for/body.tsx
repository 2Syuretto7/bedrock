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
import { Slot } from "@/components/lesson/slot";
import { RangeExplorer } from "@/components/viz/lazy";

/** Conditions and loops, lesson 3: for over a string, and range. */
export default function Body() {
  return (
    <>
      <p>
        Most of the while loops in the last lesson kept a counter by hand: set it before the loop, test it in the
        condition, add 1 at the bottom of the body. Forget any of the three and the loop goes wrong. A <Code>for</Code>{" "}
        loop hands that bookkeeping to Python. You say what to go through, and Python goes through it, one item per
        pass, and stops when it runs out.
      </p>

      <h2 className="text-h4">for over a string</h2>
      <Definition term="for">
        <p>
          <Code>for name in sequence:</Code> followed by an indented block runs the block once for each item of the
          sequence, in order. Before each pass, the name is set to the next item. A string is a sequence of characters,
          so <Code>for letter in name:</Code> makes one pass per character of <Code>name</Code>.
        </p>
      </Definition>
      <Example name="Letter by letter">
        <CodeBlock>{`for ch in "GPU":
    print(ch, "is a letter")`}</CodeBlock>
        <p>
          This prints three lines: <Code>G is a letter</Code>, then the same for P and U. The name <Code>ch</Code> is an
          ordinary variable, set by the loop; any name will do. When the loop ends, <Code>ch</Code> keeps the last value
          it was given, here <Code>{`"U"`}</Code>.
        </p>
      </Example>
      <Slot id="for-chars" />
      <p>
        The accumulator pattern works just as it did with while, and reads better. Here is a vowel count written with
        for, with nothing to go wrong in the counting:
      </p>
      <CodeBlock>{`count = 0
for letter in "education":
    if letter in "aeiou":
        count = count + 1
print(count)`}</CodeBlock>
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`shout = ""
for ch in "hey":
    shout = shout + ch.upper() + "!"
print(shout)`}</CodeBlock>
        <Answer>
          <p>
            <Code>H!E!Y!</Code>. shout starts empty, and each pass adds a capital letter and an exclamation mark to the
            end of it.
          </p>
        </Answer>
      </Check>
      <Slot id="for-count" />

      <h2 className="text-h4">range</h2>
      <p>
        To count, loop over a <Code>range</Code>. It gives whole numbers in order, without storing them all at once.
      </p>
      <Table
        label="The three ways to write range"
        columns={["Call", "Gives", "Count"]}
        rows={[
          [<Code key="c">range(5)</Code>, "0, 1, 2, 3, 4", "5"],
          [<Code key="c">range(2, 6)</Code>, "2, 3, 4, 5", "4"],
          [<Code key="c">range(1, 10, 3)</Code>, "1, 4, 7", "3"],
          [<Code key="c">range(5, 0, -1)</Code>, "5, 4, 3, 2, 1", "5"],
        ]}
      />
      <Definition term="range(start, stop, step)">
        <p>
          Starts at <Code>start</Code> and adds <Code>step</Code> each time, giving every number before it reaches{" "}
          <Code>stop</Code>. Stop itself is never given. Leave out start and it is 0; leave out step and it is 1. A
          negative step counts down, stopping before it gets to stop from above.
        </p>
      </Definition>
      <TryIt id="for-try-range">
        <p>Run it. Then make the first loop count down from 10 to 2, and the second loop spell out your own name.</p>
      </TryIt>
      <Principle name="Stop is a fence">
        <p>
          Read <Code>range(a, b)</Code> as the numbers from a up to b, with b fenced off. The fence makes counting easy:{" "}
          <Code>range(n)</Code> gives exactly n numbers, the indexes of a string of length n, and{" "}
          <Code>range(a, b)</Code> followed by <Code>range(b, c)</Code> covers a to c with no number missed or repeated.
        </p>
      </Principle>
      <Theorem name="How many numbers a range gives">
        <p>
          For whole numbers a ≤ b, <Code>range(a, b)</Code> gives exactly b − a numbers.
        </p>
      </Theorem>
      <Proof>
        <p>
          It gives a, a + 1, and so on up to b − 1. Take a away from each and they become 0, 1, and so on up to b − 1 −
          a: the whole numbers from 0 that stop just short of b − a. There are b − a of those, one for each of 0 to b −
          a − 1.
        </p>
      </Proof>
      <Interactive name="Explore range">
        <p className="text-body text-ink-secondary">
          Set start, stop and step. The marked points are the numbers the loop sees, in order; the dashed fence is stop,
          which is never reached.
        </p>
        <RangeExplorer />
      </Interactive>
      <Slot id="for-range" />
      <Check>
        <p>
          How many times does the body of <Code>for k in range(3, 30, 3):</Code> run, and what is the last value of k?
        </p>
        <Answer>
          <p>Nine times, for k = 3, 6, 9 and so on up to 27. 30 would be next, but stop is never given.</p>
        </Answer>
      </Check>
      <Slot id="for-down" />

      <h2 className="text-h4">Indexes, and the loop variable</h2>
      <p>
        When you need to know where you are in a string, not only what is there, loop over its indexes:{" "}
        <Code>for i in range(len(text)):</Code> sets i to 0, 1, 2 and so on up to the last index, and{" "}
        <Code>text[i]</Code> is the character at each.
      </p>
      <Slot id="for-index" />
      <Gap>
        <p>
          In a for loop, Python sets the loop variable afresh at the start of every pass. Changing it inside the body
          changes it for the rest of that pass only; it does not skip ahead or go back. A while loop is different:
          there, the counter is yours, and changing it changes the loop. After a for loop ends, its variable keeps the
          last value it was given.
        </p>
      </Gap>
      <Slot id="for-loopvar" />
      <p>
        Choose <Code>for</Code> when you know what to go through: the characters of a string, or the numbers from 1 to
        100. Choose <Code>while</Code> when you only know when to stop: until the loss is small enough, until the money
        has doubled.
      </p>

      <h2 className="text-h4">Write it</h2>
      <Slot id="for-write" />

      <Next>
        <p>
          <strong className="font-medium">Equations.</strong> Next in maths: equations, and solving them by doing the
          same to both sides.
        </p>
        <p>
          <strong className="font-medium">Stopping early.</strong> A for loop goes through everything. The next Python
          lesson lets it stop the moment it has found what it was looking for, or skip a pass with nothing to do, with{" "}
          <Code>break</Code> and <Code>continue</Code>.
        </p>
      </Next>
    </>
  );
}
