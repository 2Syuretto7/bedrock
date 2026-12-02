import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";
import { RunningYourCode } from "@/components/lesson/running-your-code";

/** Python 1, lesson 1: what a program is, and print. */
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
        A computer does nothing on its own. It follows instructions, exactly and only as written, and a{" "}
        <em>program</em> is a list of them in a language the computer can follow. We use Python, the language most
        machine learning research is written in. Here is a whole program:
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
      <Question
        id="fp-quotes"
        hints={["One of the two prints has quotes inside its brackets and one does not.", "Text between quotes is shown exactly as written; a calculation is worked out first."]}
      >
        <p>What does this program print?</p>
      </Question>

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
      <Question
        id="fp-two-values"
        hints={["print puts one space between the values it is given.", "An empty print() still prints a line: an empty one."]}
      >
        <p>What does this program print? Type an empty line where it prints one.</p>
      </Question>

      <h2 className="text-h4">Top to bottom, one line at a time</h2>
      <p>
        Python runs a program from the first line to the last, one line at a time, finishing each before it starts the
        next. This sounds too obvious to say, but it is the whole model of what a program does, and almost every bug
        you will meet in your first months is a moment when the program did something in a different order from the
        one you pictured.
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
      <Question id="fp-order" hints={["Find every # and cross out from there to the end of its line.", "Then read what is left, top to bottom."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Two settings for print</h2>
      <p>
        <Code>print</Code> has two settings you can change by name inside its brackets. <Code>sep</Code> is what it
        puts between values, a space unless you say otherwise. <Code>end</Code> is what it puts after the last value, a
        new line unless you say otherwise.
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
      <Question
        id="fp-sep-end"
        hints={["sep goes between the values; end goes after the last one.", "If end is not a new line, the next print continues on the same line."]}
      >
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Where it breaks</h2>
      <p>
        Python is strict, and that is a kindness. When it cannot follow an instruction it stops at once and says why,
        rather than guessing. The message names the kind of error on its last line, and that name is the first thing
        to read. Two kinds are worth knowing from day one.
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
      <Question id="fp-name-error" hints={["Is Hello in quotes?", "Without quotes, Python looks for something already named Hello."]}>
        <p>What happens when this program runs?</p>
      </Question>
      <Question
        id="fp-syntax-error"
        hints={["Count the quotation marks.", "Can Python tell where the text ends?"]}
      >
        <p>And this one?</p>
      </Question>

      <h2 className="text-h4">Write it</h2>
      <p>
        Now write programs of your own. Each question below is checked by tests: small pieces of code that run your
        program and compare what it printed with what was asked. Press Run tests (Ctrl+Shift+Enter) to see which pass,
        and open the tests themselves to see exactly what they check.
      </p>
      <CodeQuestion id="fp-write-lines">
        <p>Write a program that prints exactly these three lines, and nothing else:</p>
        <CodeBlock>{`Bedrock
Lesson 1
Ready`}</CodeBlock>
      </CodeQuestion>
      <p>
        Python can multiply with <Code>*</Code>, and it never makes an arithmetic slip. Let it do the sums: a program
        that shows its working is easier to check than one with a number typed in.
      </p>
      <CodeQuestion id="fp-write-seconds">
        <p>
          Print the number of seconds in one day, as a number on a line of its own. Let Python do the multiplying: there
          are 60 seconds in a minute, 60 minutes in an hour and 24 hours in a day.
        </p>
      </CodeQuestion>
      <p>
        Fixing broken code is half of programming. The next program has three mistakes, one on each line. Run it, read
        the error, fix that line, and run it again until it prints what it should.
      </p>
      <CodeQuestion id="fp-fix">
        <p>Fix the program so that it prints:</p>
        <CodeBlock>{`Shopping list
eggs
Items: 3`}</CodeBlock>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Everything you write from here is built from what you have just used: values, things done to values, and output
        you can check against what you expected. The next Python lesson turns <Code>*</Code> into a whole set of
        arithmetic, with a few surprises about division. Before that, the maths strand looks at the numbers themselves,
        starting with how we write them down and why a computer writes them in twos.
      </p>
    </>
  );
}
