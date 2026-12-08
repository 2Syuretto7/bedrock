import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LineStop } from "@/components/viz/lazy";

/** Tracing and debugging, lesson 1: the state of a program at a line, and loop invariants. */
export default function Body() {
  return (
    <>
      <p>
        A program that gives the wrong answer has gone wrong at some moment: a name held something it should not have,
        or a loop ran once too often. Finding that moment starts with one skill: stopping the program, in your head or
        in a debugger, at a chosen line, and saying exactly what every name holds there. This lesson makes that precise,
        then gives you a way to be sure a loop is right without running it at all.
      </p>

      <h2 className="text-h4">Stopping at a line</h2>
      <Definition term="The state at a line">
        <p>
          When Python reaches a line, about to run it, the state there is the value of every name that exists at that
          moment. A line inside a loop is reached once on every pass, so the question is always which time: the third
          time Python reaches it, say. A debugger does exactly this: you mark a line as a breakpoint, and the program
          stops each time it reaches the line, before running it, and shows you the names.
        </p>
      </Definition>
      <Example name="The third time round">
        <CodeBlock>{`scores = [4, 7, 2, 9]
total = 0
for s in scores:
    total += s
print(total)`}</CodeBlock>
        <p>
          The line <Code>total += s</Code> is reached four times, once for each score. The third time, <Code>s</Code> is
          2 and <Code>total</Code> is 11, which is 4 + 7: the 2 has not been added yet, because the line about to run is
          the one that adds it.
        </p>
      </Example>
      <Principle name="Count the arrivals">
        <p>
          A line in a loop&rsquo;s body is reached once a pass. The <Code>for</Code> line is reached once more than
          that: after the last pass, Python comes back to it to find the list used up. In the same way a{" "}
          <Code>while</Code> line is reached each time its condition is checked, which is once more than the number of
          passes, since the last check finds it False.
        </p>
      </Principle>
      <Interactive name="Stop at a line">
        <p className="text-body text-ink-secondary">
          Choose a line and which time it is reached, and see what each name holds when the program stops there.
        </p>
        <LineStop />
      </Interactive>
      <Gap>
        <p>
          The state is taken before the line runs, so a line that changes a name has not changed it yet. A name the
          program first sets further down does not exist yet at all: reading it there would stop the program with a
          NameError.
        </p>
      </Gap>
      <Slot id="ps-line" />
      <Check>
        <p>
          In the scores program of The third time round, what do <Code>s</Code> and <Code>total</Code> hold when Python
          reaches <Code>print(total)</Code>?
        </p>
        <Answer>
          <p>
            <Code>s</Code> is 9, the last score, and <Code>total</Code> is 22. A loop&rsquo;s name keeps the last value
            it was given after the loop ends.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Inside a call</h2>
      <Principle name="Each call has its own names">
        <p>
          Stopped inside a function, the state is that call&rsquo;s own names: its parameters, and the names it has set
          so far. The program&rsquo;s names are still there, waiting for the call to return, and the call can read them,
          but they belong to the program&rsquo;s frame on the call stack, not to the call&rsquo;s.
        </p>
      </Principle>
      <Example name="Two calls, two sets of names">
        <CodeBlock>{`def double(n):
    result = n * 2
    return result

total = 0
for x in [3, 5]:
    total += double(x)
print(total)`}</CodeBlock>
        <p>
          The line <Code>result = n * 2</Code> is reached twice, once in each call. The second time, <Code>n</Code> is 5
          and <Code>result</Code> does not exist yet in that call; the 6 the first call made went when it returned. Out
          in the program, <Code>total</Code> is 6 at that moment, waiting for the second call to give back 10.
        </p>
      </Example>
      <Gap>
        <p>
          A call&rsquo;s names last only as long as the call. Stopped at <Code>print(total)</Code>, there is no{" "}
          <Code>n</Code> and no <Code>result</Code> to see: both belonged to calls that have returned.
        </p>
      </Gap>
      <Slot id="ps-calls" />
      <Check>
        <p>
          In the program of Two calls, two sets of names, Python stops at <Code>total += double(x)</Code> the second
          time, before running it. Is there a <Code>result</Code> to see, and what do <Code>total</Code> and{" "}
          <Code>x</Code> hold?
        </p>
        <Answer>
          <p>
            There is no <Code>result</Code>: it belonged to the first call, which has returned, and the second call has
            not begun. <Code>total</Code> is 6, from the first call, and <Code>x</Code> is 5.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">What a loop keeps true</h2>
      <Definition term="Loop invariant">
        <p>
          A statement about a loop&rsquo;s names that is true each time the loop is about to start a pass, and true
          still when it stops. It describes the state at the loop&rsquo;s first line on every arrival at once, without
          tracing a single pass.
        </p>
      </Definition>
      <Example name="The best so far">
        <CodeBlock>{`xs = [5, 12, 3, 12, 8, 1]
best = xs[0]
for i in range(1, len(xs)):
    if xs[i] > best:
        best = xs[i]`}</CodeBlock>
        <p>
          Each time a pass starts, <Code>best</Code> is the largest of <Code>xs[:i]</Code>, the items already seen.
          Before the first pass <Code>i</Code> is 1 and <Code>best</Code> is <Code>xs[0]</Code>, the largest of one
          item. A pass looks at one more item and keeps the larger, so the statement holds again with <Code>i</Code> one
          more. After the last pass every item has been seen, so <Code>best</Code> is the largest of them all.
        </p>
      </Example>
      <Principle name="Three checks">
        <p>
          To show a loop is right with an invariant, check three things. It is true before the first pass. If it is true
          at the start of a pass, it is true at the start of the next. And when the loop stops, the invariant together
          with the reason it stopped says the answer is right.
        </p>
      </Principle>
      <Example name="Euclid's algorithm">
        <CodeBlock>{`a, b = 84, 36
while b != 0:
    a, b = b, a % b
print(a)`}</CodeBlock>
        <p>
          The invariant is that the greatest common divisor of <Code>a</Code> and <Code>b</Code> is that of 84 and 36.
          It holds at the start, and each pass keeps it, as the pair <Code>b</Code> and <Code>a % b</Code> has the same
          common divisors as <Code>a</Code> and <Code>b</Code>. The loop stops when <Code>b</Code> is 0, and the gcd of{" "}
          <Code>a</Code> and 0 is <Code>a</Code>. So the program prints the gcd of 84 and 36, which is 12, and would do
          so for any pair.
        </p>
      </Example>
      <Gap>
        <p>
          An invariant has to hold at the start of every pass, not after every line: in the middle of a pass it may be
          broken for a moment, as long as the pass puts it right before the next one. And a true statement is not enough
          on its own. &ldquo;<Code>best</Code> is a number&rdquo; holds throughout and proves nothing; the invariant
          must say enough to give the answer at the end.
        </p>
      </Gap>
      <Slot id="iv-keep" />
      <TryIt id="ps-try-invariant">
        <p>
          Run it: each pass prints <Code>best</Code> beside the largest of the items seen so far, and they agree every
          time. Then change <Code>&gt;</Code> to <Code>&lt;</Code> and watch the invariant fail at the start of the pass
          after the first larger item.
        </p>
      </TryIt>
      <Check>
        <p>
          A loop starts with <Code>total = 0</Code> and <Code>k = 0</Code>, and each pass adds 1 to <Code>k</Code> and
          then <Code>2 * k - 1</Code> to <Code>total</Code>. Its invariant is that <Code>total</Code> equals{" "}
          <Code>k * k</Code>. Check that one pass keeps it.
        </p>
        <Answer>
          <p>
            If <Code>total</Code> is <Code>k * k</Code> at the start of a pass, then after it <Code>k</Code> is one
            more, and <Code>total</Code> is <Code>k * k + 2 * (k + 1) - 1</Code>, which is{" "}
            <Code>k * k + 2 * k + 1</Code>, the square of the new <Code>k</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="iv-end" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="st-write" />

      <Next>
        <p>
          <strong className="font-medium">Off by one.</strong> Next in Python, the commonest bug of all: a loop that
          stops one step too soon or too late, and the edge cases, such as the empty list, where such bugs hide.
        </p>
        <p>
          <strong className="font-medium">Sequences.</strong> Next in maths, lists of numbers made by a rule, either
          from where a term stands or from the term before it, as a loop makes them.
        </p>
        <p>
          <strong className="font-medium">A debugger on a training run.</strong> When a model&rsquo;s loss turns into
          nan, a breakpoint inside the training loop, set to stop at the step where it happens, shows the learning rate,
          the loss and every tensor at that moment. Invariants matter there too: a library checks that a batch&rsquo;s
          inputs and labels have the same length on every pass, and stops at once when they do not.
        </p>
      </Next>
    </>
  );
}
