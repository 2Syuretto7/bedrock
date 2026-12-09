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
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { CallStack } from "@/components/viz/lazy";

/** Functions, lesson 5: recursion and the call stack. */
export default function Body() {
  return (
    <>
      <p>
        Some problems contain smaller copies of themselves. The product 5 × 4 × 3 × 2 × 1 is 5 times the product 4 × 3 ×
        2 × 1. The greatest common divisor of 1071 and 462 is, by Euclid, that of 462 and the remainder 147. A function
        can solve such a problem by calling itself on the smaller copy.
      </p>

      <h2 className="text-h4">A function that calls itself</h2>
      <Definition term="Recursive function">
        <p>
          A function that calls itself. It has a base case, a problem small enough to answer straight away without a
          further call, and a recursive case, which calls the function on a smaller problem and builds its own answer
          from what that call returns.
        </p>
      </Definition>
      <Example name="Factorial">
        <CodeBlock>{`def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)`}</CodeBlock>
        <p>
          n! (n factorial) is 1 × 2 × … × n, with 0! = 1. The base case is n = 0. For anything larger the function
          returns n times the factorial of n − 1, so <Code>factorial(3)</Code> is 3 × <Code>factorial(2)</Code>, which
          is 3 × 2 × <Code>factorial(1)</Code>, which is 3 × 2 × 1 × <Code>factorial(0)</Code>, which is 6.
        </p>
      </Example>
      <Slot id="rc-idea" />
      <Principle name="Trust the smaller call">
        <p>
          To write a recursive function, answer the base case directly. Then write the recursive case as if the call on
          the smaller problem already returns the right answer, and ask only how to build this answer from it. Make sure
          every call is on a smaller problem, so the calls must reach the base case.
        </p>
      </Principle>
      <p>Trusting the smaller call is not wishful thinking. It is a proof, the same in shape for every recursion.</p>
      <Theorem name="Factorial is right">
        <p>
          For every whole number n ≥ 0, <Code>factorial(n)</Code> returns n!.
        </p>
      </Theorem>
      <Proof>
        <p>
          For n = 0 the base case returns 1, which is 0!. Now suppose it is right for some n, so that{" "}
          <Code>factorial(n)</Code> returns n!. Then <Code>factorial(n + 1)</Code> takes the recursive case and returns
          (n + 1) × n!, which is (n + 1)!. So being right for 0 makes it right for 1, which makes it right for 2, and so
          on through every whole number: it is right for all of them.
        </p>
      </Proof>
      <Slot id="rc-trace" />
      <TryIt id="rc-try-gcd">
        <p>
          Run it: Euclid&apos;s algorithm, recursively. Add a print at the top of the function showing <Code>a</Code>{" "}
          and <Code>b</Code>, and count how many calls it takes.
        </p>
      </TryIt>
      <Slot id="rc-design" />

      <h2 className="text-h4">The call stack</h2>
      <Definition term="Call stack">
        <p>
          The frames of the calls in progress, newest on top. A recursive call adds a frame and the call that made it
          waits below. When a base case returns, frames come off one at a time, newest first, and each waiting call
          finishes its own line with the value handed back to it.
        </p>
      </Definition>
      <Interactive name="Watch the stack">
        <p className="text-body text-ink-secondary">
          Choose a recursive function and its first call, then step through the calls it makes. The stack grows with
          every call until a base case returns, then shrinks as each answer comes back.
        </p>
        <CallStack />
      </Interactive>
      <Slot id="cs-stack" />
      <Definition term="Recursion depth">
        <p>
          The most frames on the stack at once. Each frame takes memory, so Python limits the depth to about a thousand.
          A recursion that goes deeper stops with <Code>RecursionError: maximum recursion depth exceeded</Code>.
        </p>
      </Definition>
      <Gap>
        <p>
          A recursion with no base case, or one its calls can step past, never stops calling, and fills the stack:{" "}
          <Code>factorial(-1)</Code> calls <Code>factorial(-2)</Code>, and so on downwards, never meeting 0, until the
          RecursionError. Even a correct recursion fails if its problem needs a thousand calls deep, where a loop would
          not.
        </p>
      </Gap>
      <Slot id="cs-depth" />
      <Principle name="Recursion or a loop">
        <p>
          Anything recursion does, a loop can do, and a loop never runs out of stack. Recursion earns its place when a
          problem splits into smaller copies of itself, often more than one at a time: searching folders inside folders,
          sorting by halves, or reading a sum inside a bracket inside a sum.
        </p>
      </Principle>
      <Check>
        <p>
          How deep does the stack get for <Code>factorial(500)</Code>, and does it work? And for{" "}
          <Code>factorial(5000)</Code>?
        </p>
        <Answer>
          <p>
            <Code>factorial(500)</Code> makes 501 calls, one for each of 500 down to 0, all waiting at once at the
            bottom, which is within the limit of about a thousand, so it works. <Code>factorial(5000)</Code> would need
            5001 frames and stops with RecursionError. A loop that multiplies 1 × 2 × … × 5000 has no such limit.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="rc-write" />

      <Next>
        <p>
          That completes Functions. You can now name a piece of work, give it parameters and defaults, return its
          answer, build programs out of small functions, and solve a problem through smaller copies of itself.
        </p>
        <NextLesson id="fn-functions">
          The maths module on functions starts here: a rule that gives exactly one output for each input, written f(x),
          the idea Python&rsquo;s functions are named after.
        </NextLesson>
        <p>
          <strong className="font-medium">Lists, dictionaries and strings.</strong> After it, the next Python module
          gathers many values into one: a list of scores, a dictionary of prices, and functions that take and return
          whole collections.
        </p>
        <p>
          <strong className="font-medium">Divide and conquer.</strong> Later, recursion that splits a problem in two
          sorts a million items far faster than any pair of nested loops.
        </p>
      </Next>
    </>
  );
}
