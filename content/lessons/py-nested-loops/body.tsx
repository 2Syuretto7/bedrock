import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PassGrid } from "@/components/viz/lazy";

/** Conditions and loops, lesson 5: nested loops, and counting passes. */
export default function Body() {
  return (
    <>
      <p>
        Some work has two directions. A table has rows and columns; an image has rows of pixels; comparing every item
        with every other means a pair of positions. A loop body can hold any code at all, including another loop, and a
        loop inside a loop walks through both directions at once.
      </p>

      <h2 className="text-h4">A loop in a loop</h2>
      <Definition term="Nested loop">
        <p>
          A loop inside the body of another. For every single pass of the outer loop, the inner loop starts afresh and
          runs all the way through. Only when the inner loop has finished does the outer loop move on to its next pass.
        </p>
      </Definition>
      <Example name="Every pair">
        <CodeBlock>{`for i in range(3):
    for j in range(2):
        print(i, j)`}</CodeBlock>
        <p>
          This prints six lines: <Code>0 0</Code>, <Code>0 1</Code>, <Code>1 0</Code>, <Code>1 1</Code>,{" "}
          <Code>2 0</Code>, <Code>2 1</Code>. i changes slowly and j quickly, like the hours and minutes of a clock.
        </p>
      </Example>
      <Picture>
        <p>
          Picture the hands of a clock. The minute hand, the inner loop, goes all the way round once for every single
          step of the hour hand, the outer loop. j runs through all its values before i moves on.
        </p>
      </Picture>
      <Slot id="nl-pairs" />
      <p>
        To print a grid, let the outer loop make the rows and the inner loop fill each row. Build the row as text in an
        accumulator, then print it once the inner loop is done.
      </p>
      <TryIt id="nl-try-grid">
        <p>Run it: a small multiplication grid. Then make it 5 rows by 5 columns, counting from 1.</p>
      </TryIt>
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`for size in range(1, 4):
    print("#" * size + "." * (3 - size))`}</CodeBlock>
        <Answer>
          <p>
            <Code>#..</Code>, then <Code>##.</Code>, then <Code>###</Code>. It is one loop, not two: multiplying text
            does the inner repetition. A nested loop and string repetition can often do the same job.
          </p>
        </Answer>
      </Check>
      <Slot id="nl-rows" />
      <Gap>
        <p>
          <Code>break</Code> leaves only the loop it is in. A break in the inner loop ends that inner loop, and the
          outer loop carries straight on with its next pass. To stop both, the outer loop needs a test of its own.
        </p>
      </Gap>
      <Slot id="nl-break" />

      <h2 className="text-h4">How much work</h2>
      <p>
        Every pass of a loop body takes time, so the number of passes is a measure of how much work a program does.
        Counting them is often a matter of multiplying.
      </p>
      <Principle name="Passes multiply">
        <p>
          If the outer loop makes m passes and the inner loop makes n passes each time, the inner body runs m × n times.
          A third loop inside multiplies again.
        </p>
      </Principle>
      <p>
        When the inner range depends on the outer variable, the rows have different lengths, and you add them up
        instead. The commonest case visits each pair of different positions once.
      </p>
      <Theorem name="Each pair once">
        <p>
          The body of <Code>for i in range(n):</Code> with <Code>for j in range(i):</Code> inside it runs n(n − 1) ÷ 2
          times.
        </p>
      </Theorem>
      <Proof>
        <p>
          For each i, the inner loop runs i times, so the total is 0 + 1 + 2 + … + (n − 1). Write the same sum
          backwards, (n − 1) + … + 2 + 1 + 0, and add the two term by term: each of the n columns adds up to n − 1. So
          twice the sum is n(n − 1), and the sum is n(n − 1) ÷ 2.
        </p>
      </Proof>
      <Interactive name="Count the passes">
        <p className="text-body text-ink-secondary">
          Choose n and the inner range. Each lit cell is one pass of the inner body, numbered in the order Python makes
          them, beside the formula that predicts the count.
        </p>
        <PassGrid />
      </Interactive>
      <Slot id="nl-count" />
      <Check>
        <p>
          A program checks every pair of items in a list with two nested loops over <Code>range(n)</Code>. With 1,000
          items it takes 2 seconds. Roughly how long would 10,000 items take?
        </p>
        <Answer>
          <p>
            About 200 seconds. The work is n × n, so ten times the items is a hundred times the passes. Work that grows
            like this is called quadratic, and it is why comparing everything with everything stops being practical long
            before a dataset is large.
          </p>
        </Answer>
      </Check>
      <Slot id="nl-triangle" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="nl-write" />

      <Next>
        <p>
          That completes Conditions and loops. Your programs can now decide with if, repeat with while and for, stop
          early, search, and work through grids and pairs.
        </p>
        <NextLesson id="alg-expressions">
          The maths module on algebra starts here: letters that stand for numbers, so that a rule can be written once
          and hold for every number at the same time.
        </NextLesson>
        <p>
          <strong className="font-medium">Functions.</strong> After algebra, the next Python module lets you name a
          piece of code, such as a loop that tests for primes, and use it again wherever you need it, with inputs of
          your choosing.
        </p>
        <p>
          <strong className="font-medium">Algorithms.</strong> Counting passes is the start of measuring algorithms.
          Later you will meet faster ways to do work that nested loops do slowly, and see why it matters at scale.
        </p>
      </Next>
    </>
  );
}
