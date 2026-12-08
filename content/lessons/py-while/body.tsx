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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LoopTrace } from "@/components/viz/lazy";

/** Conditions and loops, lesson 2: while loops, ending them, and accumulators. */
export default function Body() {
  return (
    <>
      <p>
        An <Code>if</Code> runs its block once or not at all. Much of computing is doing the same thing many times:
        another training step while the loss is still falling, another digit while the number is not used up, another
        guess while the answer is wrong. A loop runs a block again and again, and the simplest loop in Python is an{" "}
        <Code>if</Code> that keeps asking.
      </p>

      <h2 className="text-h4">while</h2>
      <Definition term="while">
        <p>
          <Code>while condition:</Code> followed by an indented block checks the condition, and if it counts as true,
          runs the block and goes back to check it again. When the condition counts as false, Python skips the block and
          carries on after it. Each run of the block is called a <em>pass</em>, or an iteration.
        </p>
      </Definition>
      <TryIt id="wh-try-countdown">
        <p>Run it. Then change the first line so the countdown starts at 10, and change the condition to n &gt; 5.</p>
      </TryIt>
      <Picture>
        <p>
          A while loop is an <Code>if</Code> with an arrow at the bottom of its block pointing back up to the question.
          Python goes round and round that arrow until the answer is False, then leaves through the bottom.
        </p>
      </Picture>
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`n = 1
while n < 20:
    n = n * 3
print(n)`}</CodeBlock>
        <Answer>
          <p>
            <Code>27</Code>. n goes 1, 3, 9, 27. Each time Python checks the condition: 1, 3 and 9 are below 20, so the
            body runs; 27 is not, so the loop ends and the print runs once, after it.
          </p>
        </Answer>
      </Check>
      <Slot id="wh-loop" />

      <h2 className="text-h4">Making it stop</h2>
      <Principle name="Something must change">
        <p>
          The body of a while loop must change something the condition depends on, and move it towards False. If nothing
          in the body changes the condition&apos;s answer, the loop never ends: an <em>infinite loop</em>. In Bedrock
          the Stop button ends a program stuck in one.
        </p>
      </Principle>
      <Gap>
        <p>
          The other classic slip is a loop that runs once too often or once too few, an <em>off-by-one</em> error. Ask
          what happens at the edge: with <Code>while n &lt; 5</Code>, the last pass is the one that starts with n = 4;
          with <Code>while n &lt;= 5</Code>, it is the one that starts with n = 5.
        </p>
      </Gap>
      <Slot id="wh-stop" />
      <Theorem name="A shrinking whole number">
        <p>
          If each pass of a loop makes some whole number smaller, and that number can never be negative, the loop ends.
        </p>
      </Theorem>
      <Proof>
        <p>
          Say the number starts at N. Each pass takes at least 1 off it, so after k passes it is at most N − k. It can
          never be negative, so N − k is at least 0 and k is at most N. So the loop makes at most N passes, and stops.
        </p>
      </Proof>
      <p>
        This is why the loops below must end. <Code>n // 10</Code> makes a positive whole number smaller each time, and
        in Euclid&apos;s algorithm from the primes lesson, each remainder is smaller than the number divided by.
      </p>
      <Example name="Digits from the right">
        <CodeBlock>{`n = 4072
while n > 0:
    print(n % 10)
    n = n // 10`}</CodeBlock>
        <p>
          By the division algorithm, <Code>n % 10</Code> is the last digit and <Code>n // 10</Code> is everything before
          it. So this prints 2, 7, 0 and 4, one to a line, and stops when no digits are left.
        </p>
      </Example>
      <Interactive name="Trace a loop">
        <p className="text-body text-ink-secondary">
          Pick a loop and a starting number, then press Check again to move pass by pass. The table is the trace you
          would write by hand: the values after each pass, and the condition Python checks before the next.
        </p>
        <LoopTrace />
      </Interactive>
      <Slot id="wh-digits" />

      <h2 className="text-h4">Counting and totalling</h2>
      <p>
        Loops often build an answer up a piece at a time: a total, a count, a product, a piece of text. They all follow
        one pattern.
      </p>
      <Definition term="Accumulator">
        <p>
          An accumulator is a variable that collects an answer as a loop runs. Give it a starting value before the loop,
          update it once on each pass, and use it after the loop. Start a sum or a count at 0, a product at 1, and text
          at the empty string <Code>&quot;&quot;</Code>: each is the value that changes nothing.
        </p>
      </Definition>
      <Example name="A sum">
        <CodeBlock>{`total = 0
i = 1
while i <= 100:
    total = total + i
    i = i + 1
print(total)`}</CodeBlock>
        <p>This adds 1 + 2 + &hellip; + 100 and prints 5050.</p>
      </Example>
      <Slot id="wh-total" />
      <Gap>
        <p>
          Put the starting value before the loop, not inside it. A total set to 0 inside the body is wiped on every
          pass, so at the end it holds only the last thing added.
        </p>
      </Gap>
      <Slot id="wh-reset" />
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`product = 1
k = 1
while k <= 4:
    product = product * 2
    k = k + 1
print(product)`}</CodeBlock>
        <Answer>
          <p>
            <Code>16</Code>. The body runs for k = 1, 2, 3 and 4, doubling product each time: 2, 4, 8, 16. Starting the
            product at 0 instead would leave it 0 for ever.
          </p>
        </Answer>
      </Check>
      <p>
        A while loop is the natural choice when you cannot say in advance how many passes there will be: you only know
        when to stop. How many years until money doubles at a given rate? Keep growing it, and count the years.
      </p>
      <Slot id="wh-until" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="wh-write" />

      <Next>
        <p>
          <strong className="font-medium">Brackets.</strong> Next in maths: multiplying out brackets and taking common
          factors out of them, the distributive law put to work on letters.
        </p>
        <p>
          <strong className="font-medium">Counting loops.</strong> Many loops here kept a counter by hand: start it,
          test it, add 1. The next Python lesson hands that job to Python, with <Code>for</Code> and <Code>range</Code>.
        </p>
      </Next>
    </>
  );
}
