import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ReturnTracer } from "@/components/viz/lazy";

/** Functions, lesson 2: return values, early returns and None. */
export default function Body() {
  return (
    <>
      <p>
        The functions you wrote last time print. That is fine for showing a result, but nothing else in the program can
        use what they print. <Code>len</Code> is different: <Code>len(word) + 1</Code> works because <Code>len</Code>{" "}
        hands a number back to the line that called it. Your own functions can do the same.
      </p>

      <h2 className="text-h4">Handing a value back</h2>
      <Definition term="return">
        <p>
          The statement <Code>return expression</Code> works out the expression and ends the call. The call, wherever it
          stands in the program, is then replaced by that value, exactly as if you had written the value there.
        </p>
      </Definition>
      <Example name="A call inside a calculation">
        <CodeBlock>{`def cube(n):
    return n * n * n

volume = cube(3) + cube(2)
print(volume)`}</CodeBlock>
        <p>
          <Code>cube(3)</Code> is replaced by 27 and <Code>cube(2)</Code> by 8, so <Code>volume</Code> is 35. The
          function prints nothing itself: the program decides what to do with what it gets back.
        </p>
      </Example>
      <Slot id="rt-return" />
      <Principle name="Return the answer; print only to show it">
        <p>
          print shows a value to the person running the program. return gives it to the program. A function that prints
          its answer instead of returning it cannot be used in a calculation, a test or another call, so a function that
          works something out should return it, and leave printing to whoever calls it. A function with no return
          statement still hands something back when it finishes: None, the value that means no value, as{" "}
          <Code>print</Code> itself does.
        </p>
      </Principle>
      <Slot id="rt-print" />
      <p>
        Because a call is replaced by its value, calls can go anywhere a value can: inside an f-string, as the argument
        of another call, or as the test of an if. A function that returns True or False reads especially well there:{" "}
        <Code>if is_leap(year):</Code> says exactly what it means.
      </p>
      <Slot id="rt-use" />
      <TryIt id="rt-try-area">
        <p>Run it. Then add a kitchen of 3 metres by 2.5 to the total, and print the total area of the three rooms.</p>
      </TryIt>
      <Check>
        <p>
          With <Code>cube</Code> as in the example, what does <Code>print(cube(cube(2)))</Code> print?
        </p>
        <Answer>
          <p>
            512. <Code>cube(2)</Code> comes first, and it is 8, so the outer call is <Code>cube(8)</Code>, which is 512.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Leaving early</h2>
      <Principle name="A return ends the call">
        <p>
          The moment a return runs, the function stops, even in the middle of a loop, and no line after it in the body
          runs. So a function can return its answer as soon as it knows it.
        </p>
      </Principle>
      <Example name="Stop at the first one">
        <CodeBlock>{`def has_digit(text):
    for ch in text:
        if ch in "0123456789":
            return True
    return False`}</CodeBlock>
        <p>
          As soon as one character is a digit, the answer is True and the function returns it, without looking at the
          rest. Only if the loop finishes without finding one does the last line run. This is the search pattern from
          loops, with return doing the work of break.
        </p>
      </Example>
      <Interactive name="Follow a return">
        <p className="text-body text-ink-secondary">
          Choose a function and its argument. Lines of the body that never ran are faint, the return that ended the call
          is marked, and the readout shows the value the call handed back.
        </p>
        <ReturnTracer />
      </Interactive>
      <Slot id="rt-early" />
      <Definition term="None from a function">
        <p>
          A call that reaches the end of its body without running a return, or runs a bare <Code>return</Code> with
          nothing after it, hands back <Code>None</Code>. Every call gives back some value, and None is the value that
          means nothing was returned.
        </p>
      </Definition>
      <Gap>
        <p>
          A function that prints its answer and returns nothing is a common slip. Its call is None, so the next
          calculation with it stops with{" "}
          <Code>TypeError: unsupported operand type(s) for +: &apos;NoneType&apos; and &apos;int&apos;</Code>, and an if
          on it is always false. If a result comes back as None, look for a missing return.
        </p>
      </Gap>
      <Slot id="rt-none" />
      <Check>
        <p>
          In <Code>has_digit</Code> above, suppose the last line, <Code>return False</Code>, were indented one step
          further, inside the loop. What would <Code>has_digit(&quot;a1&quot;)</Code> return?
        </p>
        <Answer>
          <p>
            False. On the first pass, <Code>a</Code> is not a digit, so the if is skipped and the next line, now inside
            the loop, returns False at once. The loop never reaches the 1. A return inside a loop ends the whole call,
            not just the pass.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="rt-write" />

      <Next>
        <p>
          <strong className="font-medium">Where names live.</strong> Next in Python: the names a function makes belong
          to its call alone, and functions that call other functions build a program out of small pieces.
        </p>
        <p>
          <strong className="font-medium">Straight lines.</strong> Next in maths, functions whose graphs are straight
          lines, and the one number that says how steep each is.
        </p>
        <p>
          <strong className="font-medium">Testing.</strong> A function that returns its answer can be checked by calling
          it and comparing what comes back, which is how every program you write here is marked, and how pytest checks
          code in Testing with pytest.
        </p>
      </Next>
    </>
  );
}
