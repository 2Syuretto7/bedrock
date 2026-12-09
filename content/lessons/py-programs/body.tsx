import { Answer, Check, Definition, Example, Gap, Interactive, Next, Picture } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { RoundingTools } from "@/components/viz/lazy";

/** First programs, lesson 6: built-in functions, importing, number bases and whole programs. */
export default function Body() {
  return (
    <>
      <p>
        You do not have to write every tool yourself. Python comes with a <em>standard library</em> of thousands of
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
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(max(-3, -8), abs(min(-3, -8)))`}</CodeBlock>
        <Answer>
          <p>
            <Code>-3 8</Code>. The larger of two negative numbers is the one nearer zero, so <Code>max</Code> gives{" "}
            <Code>-3</Code>. <Code>min</Code> gives <Code>-8</Code>, and its distance from 0 is 8.
          </p>
        </Answer>
      </Check>
      <Slot id="pp-builtins" />
      <Gap>
        <p>
          School rounding sends a half upwards, so 2.5 becomes 3. Python does not: a number exactly halfway goes to the
          even neighbour. Rounding every half up pushes a long column of numbers slightly upwards, and rounding to even
          cancels that out, which is why banks and statisticians use it.
        </p>
      </Gap>
      <Slot id="pp-round" />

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
      <Slot id="pp-import-error" />
      <p>
        Misspell a name inside a module, as in <Code>math.squareroot(16)</Code>, and the error is new:{" "}
        <Code>AttributeError: module &apos;math&apos; has no attribute &apos;squareroot&apos;</Code>. An{" "}
        <em>attribute</em> is anything reached with a dot, so the message says exactly what is wrong.
      </p>
      <p>
        <Code>math.gcd(a, b)</Code> gives the greatest common divisor of two whole numbers: the largest number that
        divides both. A screen 1,920 pixels wide and 1,080 high has <Code>math.gcd(1920, 1080)</Code> equal to 120, and
        dividing both by 120 gives its shape, 16:9. The maths module after this one shows how the gcd is found by hand.
      </p>
      <Slot id="pp-gcd" />
      <p>
        <Code>math.floor</Code> rounds down to a whole number and <Code>math.ceil</Code>, short for ceiling, rounds up.
        Ceiling is what you need when a part counts as a whole, such as the last, smaller batch of a dataset.
      </p>
      <Interactive name="Making a float whole">
        <p className="text-body text-ink-secondary">
          Slide x, through the halves and below zero especially, and compare the four ways to make it whole.
        </p>
        <RoundingTools />
      </Interactive>
      <Slot id="pp-ceil" />

      <h2 className="text-h4">Binary and hex in Python</h2>
      <p>
        We count in tens: in 345, each place is worth ten times the one to its right. Computers count in twos. In{" "}
        <em>binary</em>, base 2, each place is worth twice the one to its right, 1, 2, 4, 8 and so on, so{" "}
        <Code>1011</Code> is 8 + 2 + 1, eleven. In <em>hex</em>, base 16, each place is worth sixteen times the one to
        its right, and the digits run from 0 to 9 and then a to f, for ten to fifteen. The next lesson, Place value and
        bases, works both by hand. Python does it with built-ins: <Code>bin(n)</Code> and <Code>hex(n)</Code> give text
        with <Code>0b</Code> or <Code>0x</Code> in front, and <Code>int(text, base)</Code> reads text written in any
        base back into a number. In an f-string, the formats <Code>b</Code> and <Code>x</Code> show a number in binary
        or hex with no prefix. A width after a 0 pads with zeros: <Code>{'f"{5:08b}"'}</Code> shows all eight bits of a
        byte, and <Code>{'f"{7:02d}"'}</Code> shows a whole number as at least two digits, <Code>07</Code>, as a clock
        does.
      </p>
      <Check>
        <p>The same two digits, read three ways. What does this line print?</p>
        <CodeBlock>{`print(int("11", 2), int("11", 16), f"{11:b}")`}</CodeBlock>
        <Answer>
          <p>
            <Code>3 17 1011</Code>. In binary, 11 is 2 + 1, which is 3; in hex it is 16 + 1, which is 17. The last one
            goes the other way: eleven is 8 + 2 + 1, which is <Code>1011</Code> in binary.
          </p>
        </Answer>
      </Check>
      <Slot id="pp-bases" />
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
      <Slot id="pp-wrap" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="pp-fix-import" />

      <Next>
        <p>
          That completes First programs. You can write a program that names its values, works with numbers and text,
          prints exactly what you want, uses the standard library, and gets fixed when it breaks.
        </p>
        <NextLesson id="num-place-value">
          The maths module starts with how numbers are written down, and why a computer writes them in twos: the binary
          you met above, worked by hand.
        </NextLesson>
        <p>
          <strong className="font-medium">Values and types.</strong> After that maths module, the next Python module
          looks harder at values and their types.
        </p>
        <p>
          <strong className="font-medium">Decisions and loops.</strong> Then Conditions and loops gives programs the
          power to decide and to repeat, which is where they start to do things no calculator can.
        </p>
      </Next>
    </>
  );
}
