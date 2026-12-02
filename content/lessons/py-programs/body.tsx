import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

/** Python 1, lesson 6: built-in functions, importing, number bases and whole programs. */
export default function Body() {
  return (
    <>
      <p>Last time, you learnt to read a traceback. Find the line without running it:</p>
      <Question id="pp-recall" hints={["Check that every name is given a value before it is used.", "Compare the names on the last line with those above."]}>
        <p>This program stops with an error. On which line?</p>
      </Question>
      <p>
        Last maths lesson ended with a promise: Python would find the 16:9 of a screen for you. It can, because you do
        not have to write every tool yourself. Python comes with a <em>standard library</em> of thousands of
        ready-made functions, written and tested by experts, and knowing how to reach for them is half of programming.
        This lesson opens the toolbox, then puts everything from this module together into whole programs.
      </p>

      <h2 className="text-h4">Built-in functions</h2>
      <p>
        A <em>function</em> is a named piece of code that takes values in brackets and gives back a result. You have
        used several already: <Code>print</Code>, <Code>len</Code>, <Code>int</Code>, <Code>float</Code>,{" "}
        <Code>str</Code> and <Code>type</Code>. Four more come up constantly:
      </p>
      <Definition term="Four built-ins">
        <p>
          <Code>abs(x)</Code> is the absolute value of x, its distance from 0. <Code>round(x, n)</Code> rounds x to n
          digits after the point, and <Code>round(x)</Code> to a whole number. <Code>max(a, b, ...)</Code> and{" "}
          <Code>min(a, b, ...)</Code> give the largest and smallest of any number of values.
        </p>
      </Definition>
      <Question id="pp-builtins" hints={["abs gives the distance from 0.", "round(x, 2) keeps two digits after the point."]}>
        <p>What does this program print?</p>
      </Question>
      <Gap>
        <p>
          School rounding sends a half upwards, so 2.5 becomes 3. Python does not: a number exactly halfway goes to the
          even neighbour. Rounding every half up pushes a long column of numbers slightly upwards, and rounding to even
          cancels that out, which is why banks and statisticians use it.
        </p>
      </Gap>
      <Question id="pp-round" hints={["A number exactly halfway goes to the even neighbour.", "Which of 2 and 3 is even? Of 3 and 4?"]}>
        <p>What does this print?</p>
      </Question>

      <h2 className="text-h4">Importing a module</h2>
      <p>
        The built-ins are always there. Everything else in the standard library lives in <em>modules</em>, grouped by
        subject, and a program asks for a module by importing it. Mathematics lives in <Code>math</Code>:
      </p>
      <TryIt id="pp-try-math">
        <p>Run it. Then try math.sqrt(-1) and read the error.</p>
      </TryIt>
      <p>
        <Code>import math</Code> makes the name <Code>math</Code> refer to the module, and a dot reaches inside it:{" "}
        <Code>math.sqrt</Code> is the <Code>sqrt</Code> that lives in <Code>math</Code>. Keeping tools in modules,
        rather than all built in, keeps names from clashing and programs quick to start. By convention, imports go at
        the very top of a file, so a reader sees at once what a program depends on.
      </p>
      <Question id="pp-import-error" hints={["Where would the name math get its value from?", "What does Python do with a name that has no value?"]}>
        <p>What happens when this runs?</p>
      </Question>
      <p>
        Misspell a name inside a module, as in <Code>math.squareroot(16)</Code>, and the error is new:{" "}
        <Code>AttributeError: module &apos;math&apos; has no attribute &apos;squareroot&apos;</Code>. An{" "}
        <em>attribute</em> is anything reached with a dot, so the message says exactly what is wrong.
      </p>
      <Question id="pp-gcd" hints={["Work out the powers first.", "Factorise 84 and keep the primes it shares with 360."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        <Code>math.floor</Code> rounds down to a whole number and <Code>math.ceil</Code>, short for ceiling, rounds up.
        Ceiling is what you need when a part counts as a whole, such as the last, smaller batch of a dataset.
      </p>
      <Question id="pp-ceil" hints={["Work out 1000 / 64.", "A final batch that is not full still counts."]}>
        <p>
          What is the value of <Code>batches</Code> after this runs?
        </p>
      </Question>

      <h2 className="text-h4">Binary and hex in Python</h2>
      <p>
        In the place value lesson you read binary and hex by hand. Python does it with built-ins: <Code>bin(n)</Code>{" "}
        and <Code>hex(n)</Code> give text with <Code>0b</Code> or <Code>0x</Code> in front, and{" "}
        <Code>int(text, base)</Code> reads text written in any base back into a number. In an f-string, the formats{" "}
        <Code>b</Code> and <Code>x</Code> show a number in binary or hex with no prefix. A width after a 0 pads with
        zeros: <Code>{'f"{5:08b}"'}</Code> shows all eight bits of a byte, and <Code>{'f"{7:02d}"'}</Code> shows a
        whole number as at least two digits, <Code>07</Code>, as a clock does.
      </p>
      <Question id="pp-bases" hints={["hex(255) is two hex digits, both f.", "int(text, 16) reads the text as base 16."]}>
        <p>What does this program print?</p>
      </Question>
      <Picture>
        <p>
          Hex is everywhere a programmer looks underneath: memory addresses, error codes, the identifier of every git
          commit, and the colour codes of web pages, where each pair of hex digits is one byte of red, green or blue.
          Being able to read it at a glance is a small skill that keeps paying.
        </p>
      </Picture>

      <h2 className="text-h4">A whole program</h2>
      <p>
        Small programs that do real work tend to share a shape: the values they start from, named, at the top; then the
        working, one idea per line; then the output. Comments say what the program is for, and the names say the rest.
      </p>
      <Example name="When does the run finish?">
        <CodeBlock>{`# When will a training run finish, on a 24-hour clock?
start = 22    # starts at 22:00
hours = 7     # takes 7 hours

finish = (start + hours) % 24
print(f"Finishes at {finish:02d}:00")`}</CodeBlock>
        <p>
          A clock is arithmetic modulo 24, so the remainder on division by 24 wraps past midnight for you. Change{" "}
          <Code>start</Code> or <Code>hours</Code> and the program stays right, which is the point of naming the values
          instead of typing the answer.
        </p>
      </Example>
      <Question id="pp-wrap" hints={["Add first, then take the remainder on division by 24."]}>
        <p>
          What is the value of <Code>finish</Code> after this runs?
        </p>
      </Question>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="pp-fix-import">
        <p>This program crashes. Read the error, then fix it with an import.</p>
      </CodeQuestion>
      <CodeQuestion id="pp-write-ratio">
        <p>
          Set <Code>a</Code> and <Code>b</Code> to the screen&apos;s ratio in simplest form, using{" "}
          <Code>math.gcd</Code>, and print it as <Code>16:9</Code>. Do not type 16 or 9: a different screen should
          give its own ratio.
        </p>
      </CodeQuestion>
      <CodeQuestion id="pp-write-circle">
        <p>
          Set <Code>area</Code> to the area of the circle, <em>πr²</em>, using <Code>math.pi</Code>, and print{" "}
          <Code>Area: 28.27</Code>, formatted from <Code>area</Code>.
        </p>
      </CodeQuestion>
      <CodeQuestion id="pp-write-finish">
        <p>
          Set <Code>finish_hour</Code> and <Code>finish_minute</Code> to the time the run ends on a 24-hour clock, then
          print <Code>Finishes at 05:25</Code>. Turn the start time into minutes after midnight first; there are{" "}
          <Code>24 * 60</Code> minutes in a day.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        That completes Python 1. You can write a program that names its values, works with numbers and text, prints
        exactly what you want, uses the standard library, and gets fixed when it breaks. Every program so far runs
        straight from top to bottom, once. Python 2 looks harder at values and their types, and then Python 3 gives
        programs the power to decide and to repeat, which is where they start to do things no calculator can. Next in
        maths: estimation, and how to tell in seconds whether a number is about right.
      </p>
    </>
  );
}
