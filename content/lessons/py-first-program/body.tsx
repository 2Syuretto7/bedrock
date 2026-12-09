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
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { RunningYourCode } from "@/components/lesson/running-your-code";
import { Slot } from "@/components/lesson/slot";
import { ProgramStepper } from "@/components/viz/lazy";
import { FIRST_PROGRAM } from "@/lib/viz/programs";

/** First programs, lesson 1: what a program is, and print. */
export default function Body() {
  return (
    <>
      <p>
        A large language model is trained by a program. Somewhere in a data centre, thousands of chips run the same few
        thousand lines of code for months, and every number they produce was asked for by a line someone wrote. That
        program is far from where you are today, but it is made of exactly the same stuff as the one you will write in
        the next ten minutes: values, things done to them, and output you can check.
      </p>
      <p>
        So start with the smallest program there is, and look at it closely enough that nothing about it is a mystery.
      </p>

      <h2 className="text-h4">A program is a list of instructions</h2>
      <p>
        A computer does nothing on its own. It follows instructions, exactly and only as written, and a <em>program</em>{" "}
        is a list of them in a language the computer can follow. We use Python, the language most machine learning
        research is written in. Here is a whole program:
      </p>
      <TryIt id="fp-try-hello">
        <p>Open it in the editor and press Run. The words appear in the output below the editor.</p>
      </TryIt>
      <RunningYourCode />
      <p>
        One line, and it has three parts. <Code>print</Code> is the name of an instruction Python already knows: show
        something. The brackets hold what to show. The quotation marks say where a piece of text starts and stops, and
        are not themselves shown. Change the words between the quotes and run it again. Then delete one of the quotes
        and run it, and see what Python says. We will come back to that.
      </p>

      <h2 className="text-h4">Text and numbers</h2>
      <p>
        Python works with <em>values</em>, and the first two kinds you need are numbers and text. A number is written as
        it is: <Code>42</Code>, <Code>3.5</Code>, <Code>-7</Code>. Text is written between quotes, and Python calls a
        piece of text a <em>string</em>, because it is a string of characters: <Code>&quot;Hello&quot;</Code>,{" "}
        <Code>&quot;42&quot;</Code>, <Code>&quot;7 * 6&quot;</Code>.
      </p>
      <p>
        The quotes change everything. Without them, <Code>2 + 3</Code> is a calculation, and Python works it out before
        it prints. With them, <Code>&quot;2 + 3&quot;</Code> is five characters of text, which Python prints exactly as
        written.
      </p>
      <TryIt id="fp-try-quotes" />
      <Definition term="Value, string, literal">
        <p>
          A <strong className="font-medium">value</strong> is a piece of data a program works with, such as a number or
          a piece of text. A <strong className="font-medium">string</strong> is a value made of text. A value written
          directly into a program, like <Code>42</Code> or <Code>&quot;Hello&quot;</Code>, is a{" "}
          <strong className="font-medium">literal</strong>: it means literally itself.
        </p>
      </Definition>
      <p>
        Before you run anything, read the next program and decide exactly what it prints. Reading code and predicting
        what it does is the most useful skill in programming, and it is a skill: it improves with practice.
      </p>
      <Slot id="fp-quotes" />

      <h2 className="text-h4">How print shows things</h2>
      <p>
        <Code>print</Code> can show several values at once: separate them with commas, and it prints them on one line
        with a single space between each. <Code>print()</Code> with nothing in the brackets prints an empty line. And
        each <Code>print</Code> finishes by moving to a new line, so the next one starts underneath.
      </p>
      <Example name="Several values">
        <CodeBlock>{`print("Seconds in an hour:", 60 * 60)`}</CodeBlock>
        <p>
          prints <Code>Seconds in an hour: 3600</Code>. Python works out <Code>60 * 60</Code> first, then prints the
          text, a space, and the number. The space comes from <Code>print</Code>, not from the text.
        </p>
      </Example>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print("7 + 1", 7 + 1)`}</CodeBlock>
        <Answer>
          <p>
            <Code>7 + 1 8</Code>. The first value is in quotes, so it is text and is printed as written. The second is a
            calculation, which Python works out first. <Code>print</Code> puts one space between the two.
          </p>
        </Answer>
      </Check>
      <Slot id="fp-two-values" />

      <h2 className="text-h4">Top to bottom, one line at a time</h2>
      <Principle name="How Python runs a program">
        <p>
          Python runs a program from the first line to the last, one line at a time, finishing each line before it
          starts the next.
        </p>
      </Principle>
      <p>
        This sounds too obvious to say, but it is the whole model of what a program does, and almost every bug you will
        meet in your first months is a moment when the program did something in a different order from the one you
        pictured.
      </p>
      <p>
        One kind of line is skipped. Everything from a <Code>#</Code> to the end of its line is a <em>comment</em>, a
        note for people that Python ignores entirely. Comments explain why code is the way it is, and they are also
        handy for switching a line off without deleting it.
      </p>
      <Picture>
        <p>
          Picture a finger moving down the program. It stops on each line, does what the line says, then moves to the
          next. It never goes back up and never skips ahead, except over comments, which it does not even read. Later
          lessons give the finger ways to repeat lines and to jump over them, and you will see exactly how.
        </p>
      </Picture>
      <Interactive name="Line by line">
        <p className="text-body text-ink-secondary">
          Move the finger yourself. Each press runs the next line: watch which lines it passes over, and how the output
          grows.
        </p>
        <ProgramStepper program={FIRST_PROGRAM} />
      </Interactive>
      <Slot id="fp-order" />

      <h2 className="text-h4">Two settings for print</h2>
      <p>
        <Code>print</Code> has two settings you can change by name inside its brackets. <Code>sep</Code> is what it puts
        between values, a space unless you say otherwise. <Code>end</Code> is what it puts after the last value, a new
        line unless you say otherwise.
      </p>
      <Example name="Changing sep and end">
        <CodeBlock>{`print("a", "b", "c", sep=", ")
print("no new line", end="")
print("!")`}</CodeBlock>
        <p>
          prints <Code>a, b, c</Code> on the first line, and <Code>no new line!</Code> on the second: the first{" "}
          <Code>print</Code> on that line ended with nothing at all, so the next one carried on where it stopped.
        </p>
      </Example>
      <Check>
        <p>What does this program print? Give every line.</p>
        <CodeBlock>{`print("A", end=" ")
print("B", end=" ")
print("C")
print("D", "E", sep="")`}</CodeBlock>
        <Answer>
          <p>
            Two lines: <Code>A B C</Code>, then <Code>DE</Code>. The first two <Code>print</Code>s end with a space
            instead of a new line, so <Code>B</Code> and <Code>C</Code> carry on along the same line. The last one puts
            nothing between its two values.
          </p>
        </Answer>
      </Check>
      <Slot id="fp-sep-end" />

      <h2 className="text-h4">Where it breaks</h2>
      <p>
        Python is strict, and that is a kindness. When it cannot follow an instruction it stops at once and says why,
        rather than guessing. The message names the kind of error on its last line, and that name is the first thing to
        read. Two kinds are worth knowing from day one.
      </p>
      <Gap>
        <p>
          A <Code>SyntaxError</Code> means the program is not written in valid Python, so Python cannot even begin to
          run it: a quote that never closes, a bracket left open. A <Code>NameError</Code> means the line is valid
          Python, but it uses a name Python does not know. Leave the quotes off some text and Python reads it as a name,
          not as text.
        </p>
      </Gap>
      <TryIt id="fp-try-broken">
        <p>Run it and read the message from the bottom up. Then fix it.</p>
      </TryIt>
      <Slot id="fp-name-error" />

      <h2 className="text-h4">Write it</h2>
      <p>
        Now write programs of your own. Each question below is checked by tests: small pieces of code that run your
        program and compare what it printed with what was asked. Press Run tests (Ctrl+Shift+Enter) to see which pass,
        and open the tests themselves to see exactly what they check.
      </p>
      <Slot id="fp-write-lines" />
      <p>
        Python can multiply with <Code>*</Code>, and it never makes an arithmetic slip. Let it do the sums: a program
        that shows its working is easier to check than one with a number typed in.
      </p>
      <Slot id="fp-write-seconds" />
      <p>
        Fixing broken code is half of programming. The next program has three mistakes, one on each line. Run it, read
        the error, fix that line, and run it again until it prints what it should.
      </p>
      <Slot id="fp-fix" />

      <Next>
        <p>
          Everything you write from here is built from what you have just used: values, things done to values, and
          output you can check against what you expected.
        </p>
        <NextLesson id="py-arithmetic">
          It turns <Code>*</Code> into a whole set of arithmetic, with a few surprises about division.
        </NextLesson>
        <p>
          <strong className="font-medium">Place value.</strong> After this module, the maths module looks at the numbers
          themselves: how we write them down, and why a computer writes them in twos.
        </p>
      </Next>
    </>
  );
}
