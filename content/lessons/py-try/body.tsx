import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { TryFlow } from "@/components/viz/lazy";

/** Files and errors, lesson 2: catching errors with try and except, else and finally. */
export default function Body() {
  return (
    <>
      <p>
        A program adds up the marks in a file of a thousand lines. Line 412 says <Code>absent</Code>.{" "}
        <Code>int(&quot;absent&quot;)</Code> raises ValueError, and the whole program stops with a traceback, all for
        one line. Often you know an error may come, and you know what to do when it does: skip the line, use a default,
        ask again. Python lets you say so.
      </p>

      <h2 className="text-h4">Try, and catch what goes wrong</h2>
      <Definition term="try and except">
        <CodeBlock>{`try:
    n = int(text)
except ValueError:
    n = 0`}</CodeBlock>
        <p>
          Python runs the try block. If a line in it raises the error named after <Code>except</Code>, the rest of the
          try block is skipped and the except block runs instead. Either way, the program then goes on after the whole
          statement. If nothing goes wrong, the except block is skipped.
        </p>
      </Definition>
      <Example name="Counting the bad marks">
        <CodeBlock>{`marks = ["72", "absent", "88", "9O"]
total = 0
bad = 0
for m in marks:
    try:
        total += int(m)
    except ValueError:
        bad += 1
print(total, bad)`}</CodeBlock>
        <p>
          This prints <Code>160 2</Code>. The second mark is a word, and the last holds the letter O where a zero should
          be, so <Code>int</Code> raises ValueError for both. Each time the except block counts the mark as bad, and the
          loop goes on to the next.
        </p>
      </Example>
      <Principle name="Catch only what you expect">
        <p>
          An except catches only the error it names. Any other error still stops the program with its traceback, as
          before. <Code>except Exception:</Code> catches nearly every error, mistakes such as a misspelt name included,
          so it hides them. Name the error you expect, and keep the try block to the lines that can raise it.
        </p>
      </Principle>
      <Gap>
        <p>
          The lines of the try block before the error have run, and what they did stays done: an item appended stays in
          its list, a line written stays in its file. Only the lines after the error are skipped. An except block must
          hold at least one line; when there is nothing to do, <Code>pass</Code> is a line that does nothing.
        </p>
      </Gap>
      <Slot id="te-catch" />
      <Check>
        <p>What does this program print?</p>
        <CodeBlock>{`for n in [5, 0, 2]:
    try:
        print(10 // n)
    except ZeroDivisionError:
        print("skip")
print("end")`}</CodeBlock>
        <Answer>
          <p>
            <Code>2</Code>, <Code>skip</Code>, <Code>5</Code> and <Code>end</Code>, a line each. Dividing by 0 raises
            ZeroDivisionError, which is caught, so the loop carries on to 2 instead of stopping.
          </p>
        </Answer>
      </Check>
      <Slot id="te-flow" />

      <h2 className="text-h4">Several excepts, as, else and finally</h2>
      <Principle name="Several excepts">
        <p>
          A try can have several excepts. Python checks them in order and runs the first that catches the error, and
          only that one. An except that names the error catches it, and so does <Code>except Exception:</Code>, which
          catches nearly every error, so it wins wherever it comes first.{" "}
          <Code>except (ValueError, ZeroDivisionError):</Code> names two errors at once.{" "}
          <Code>except ValueError as e:</Code> gives the error itself the name <Code>e</Code>, and printing it gives its
          message, the words after the colon in its traceback.
        </p>
      </Principle>
      <Example name="Logarithms that cannot be taken">
        <CodeBlock>{`import math

for x in [8, 0, -2]:
    try:
        print(round(math.log(x), 3))
    except ValueError:
        print("no log of", x)`}</CodeBlock>
        <p>
          The natural logarithm is defined only for positive numbers, so <Code>math.log</Code> raises ValueError for 0
          and for −2. This prints <Code>2.079</Code>, then <Code>no log of 0</Code> and <Code>no log of -2</Code>.
        </p>
      </Example>
      <Definition term="else and finally">
        <p>
          After the excepts, an <Code>else:</Code> block runs only when the try block raised nothing. A{" "}
          <Code>finally:</Code> block runs last, whatever happened: no error, an error caught, or an error no except
          names. In that last case the error goes on once finally has run, and stops the program. finally is for tidying
          up that must happen either way.
        </p>
      </Definition>
      <Interactive name="Follow a try statement">
        <p className="text-body text-ink-secondary">
          Give the program a number, a word or zero, and run it a line at a time. Watch which except Python checks, when
          else runs, and that finally always does. Then take away the except for ZeroDivisionError and try zero again.
        </p>
        <TryFlow />
      </Interactive>
      <Slot id="te-else" />
      <Gap>
        <p>
          Code that should run only when the try block worked belongs in else, not at the end of the try block. In the
          try block an error from it would be caught by the except, as if the risky line had failed.
        </p>
      </Gap>
      <TryIt id="te-try-ask">
        <p>
          Run it. The loop tries each answer until one is a whole number, and else runs only for that one. Add an answer
          that is a whole number before <Code>&quot;12&quot;</Code>, and see the loop stop sooner.
        </p>
      </TryIt>
      <Check>
        <p>What does this program print?</p>
        <CodeBlock>{`try:
    x = [10, 20][2]
except ValueError:
    print("A")
except ZeroDivisionError:
    print("B")
else:
    print("C")
finally:
    print("D")`}</CodeBlock>
        <Answer>
          <p>
            Only <Code>D</Code>, and then the program stops with IndexError. A list of two has no item at index 2, and
            neither except names IndexError, so no except runs and else is skipped, as there was an error. finally runs
            anyway, and then the error goes on and stops the program.
          </p>
        </Answer>
      </Check>
      <Slot id="te-order" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="te-write" />

      <Next>
        <p>
          <strong className="font-medium">Raising errors.</strong> Next in Python, your own functions raising errors
          when they are given something they cannot use, and how an error travels back up the calls until a try catches
          it.
        </p>
        <p>
          <strong className="font-medium">Area and circles.</strong> Next in maths, the area of triangles and other
          shapes, and the circumference and area of a circle, with <Code>π</Code>.
        </p>
        <p>
          <strong className="font-medium">Long runs that keep going.</strong> A data loader that meets one corrupt image
          among millions catches the error, logs it and moves on, rather than stopping a training run that has been
          going for hours. The same try and except do it.
        </p>
      </Next>
    </>
  );
}
