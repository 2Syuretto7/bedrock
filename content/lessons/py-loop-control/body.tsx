import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { BreakContinue } from "@/components/viz/lazy";

/** Conditions and loops, lesson 4: break, continue, and searching with a loop. */
export default function Body() {
  return (
    <>
      <p>
        A for loop goes through everything it is given. Often that is wasted work: once you have found a divisor, the
        number is not prime, and checking the rest tells you nothing new. And some passes have nothing to do: a blank
        line in a file, a value you were told to ignore. Two words give a loop that judgement.
      </p>

      <h2 className="text-h4">break</h2>
      <Definition term="break">
        <p>
          <Code>break</Code> inside a loop ends the loop at once. Python skips the rest of the body and every pass still
          to come, and carries on with the first line after the loop.
        </p>
      </Definition>
      <Example name="Up to the first digit">
        <CodeBlock>{`name = ""
for ch in "agent7b":
    if ch.isdigit():
        break
    name = name + ch
print(name)`}</CodeBlock>
        <p>
          This prints <Code>agent</Code>. At the 7 the condition holds, break ends the loop, and the b is never looked
          at.
        </p>
      </Example>
      <p>
        With break, a <Code>while True:</Code> loop makes sense: a loop whose condition never fails, ended from inside
        when the body decides it is done. It suits a loop whose test is easiest to write in the middle of the body.
      </p>
      <Slot id="lc-break" />

      <h2 className="text-h4">continue</h2>
      <Definition term="continue">
        <p>
          <Code>continue</Code> ends the current pass only. Python skips the rest of the body and goes straight on to
          the next pass; the loop itself carries on.
        </p>
      </Definition>
      <Table
        label="break and continue side by side"
        columns={["Word", "Ends", "Next, Python runs"]}
        rows={[
          [<Code key="w">break</Code>, "The whole loop", "The first line after the loop"],
          [<Code key="w">continue</Code>, "This pass only", "The next pass, if there is one"],
        ]}
      />
      <Interactive name="Break or continue">
        <p className="text-body text-ink-secondary">
          Choose a rule and a piece of text. Each character is marked as kept, skipped by continue, the one that hit
          break, or never reached.
        </p>
        <BreakContinue />
      </Interactive>
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`for n in range(1, 10):
    if n % 2 == 0:
        continue
    if n > 6:
        break
    print(n)`}</CodeBlock>
        <Answer>
          <p>
            1, 3 and 5, one to a line. Even numbers are skipped by continue. At 7, the first odd number over 6, break
            ends the loop, so 9 is never reached.
          </p>
        </Answer>
      </Check>
      <Slot id="lc-continue" />
      <Gap>
        <p>
          A line in the same block after <Code>break</Code> or <Code>continue</Code> can never run: Python has already
          left the pass. And both act on the innermost loop they are in, which matters once loops sit inside loops, in
          the next lesson.
        </p>
      </Gap>

      <h2 className="text-h4">Searching</h2>
      <p>
        A great many loops answer one of three questions about a sequence. Each has its own pattern, and each pattern
        starts with the answer for the case where nothing is found.
      </p>
      <Table
        label="Three searches"
        columns={["Question", "Before the loop", "In the loop"]}
        rows={[
          ["Is there one?", <Code key="b">found = False</Code>, "Set found to True on a match, and break"],
          ["Where is the first?", <Code key="b">where = None</Code>, "Record the match, and break"],
          ["Which is best?", <Code key="b">best = first item</Code>, "Replace best whenever something beats it"],
        ]}
      />
      <Principle name="Decide the answer for nothing found first">
        <p>
          Set the answer before the loop as if the search will fail, and change it only on a match. Never set it back
          inside the loop when an item does not match: a later miss would wipe out an earlier hit.
        </p>
      </Principle>
      <Example name="Is it prime?">
        <CodeBlock>{`n = 221
prime = n >= 2
d = 2
while d * d <= n:
    if n % d == 0:
        prime = False
        break
    d = d + 1
print(prime, d)`}</CodeBlock>
        <p>
          The primes lesson showed that a number that is not prime has a divisor other than 1 no bigger than its square
          root, so the loop stops once d × d passes n. For 221 it finds 13, since 13 × 17 = 221, and prints{" "}
          <Code>False 13</Code>. For a prime, every d fails and the answer stays True.
        </p>
      </Example>
      <Slot id="lc-any" />
      <Slot id="lc-first" />
      <p>
        <Code>None</Code> is the natural starting answer for &ldquo;where is the first?&rdquo;: if the loop ends with it
        still None, there was no match, and <Code>where is None</Code> says so. Starting with 0 would be a bug, since 0
        is a real position.
      </p>
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`smallest = "9"
for ch in "zebra":
    if ch < smallest:
        smallest = ch
print(smallest)`}</CodeBlock>
        <Answer>
          <p>
            <Code>9</Code>, a character that is not in the text at all. Digits come before every letter, so no letter
            beats the starting value. Start instead with the first item, <Code>smallest = text[0]</Code>, and the best
            so far is always something actually seen: here, a.
          </p>
        </Answer>
      </Check>
      <Slot id="lc-best" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="lc-write" />

      <Next>
        <p>
          <strong className="font-medium">Formulas and inequalities.</strong> Next in maths: rearranging a formula to
          find any of its letters, and inequalities, where one rule of the balance changes.
        </p>
        <p>
          <strong className="font-medium">Loops inside loops.</strong> Every search here went through one sequence. The
          next Python lesson puts a loop inside another, to go through every pair, every row and column, and counts how
          much work that is.
        </p>
      </Next>
    </>
  );
}
