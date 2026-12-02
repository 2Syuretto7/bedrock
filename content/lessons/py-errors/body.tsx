import { Definition, Example, Gap, Picture, WideTable } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

function ErrorRow({ name, means, example }: { name: string; means: string; example: string }) {
  return (
    <tr className="border-b border-hairline last:border-b-0">
      <td className="py-2 pr-4 font-mono text-small text-ink">{name}</td>
      <td className="py-2 pr-4 text-small text-ink-secondary">{means}</td>
      <td className="py-2 font-mono text-small text-ink">{example}</td>
    </tr>
  );
}

/** Python 1, lesson 5: tracebacks, the common errors and debugging. */
export default function Body() {
  return (
    <>
      <p>Last time, f-strings put values inside text. One to warm up:</p>
      <Question id="err-recall" hints={["Inside the braces, the expression is worked out first.", "Outside braces, a string prints exactly as written."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Every programmer&apos;s code crashes, many times a day. What separates an experienced programmer from a
        beginner is not how often it happens but what they do next. A beginner sees a block of error text and starts
        changing things at random. An experienced programmer reads it, because a crash is not a failure. It is Python
        telling you, as exactly as it can, what went wrong and where. A training run that dies overnight leaves this
        same kind of message behind, and reading it well is how you have it running again in minutes.
      </p>

      <h2 className="text-h4">Anatomy of a traceback</h2>
      <p>
        When Python cannot carry on, it stops the program and prints a <em>traceback</em>. In Bedrock it appears in the
        Errors tab under the editor, with a button that jumps to the line.
      </p>
      <TryIt id="err-try-crash">
        <p>Run it and open the Errors tab. Then change the 0 to a 4 and run it again.</p>
      </TryIt>
      <p>Here is the traceback it gives:</p>
      <CodeBlock>{`Traceback (most recent call last):
  File "crash.py", line 3, in <module>
    total = 10 / 0
            ~~~^~~
ZeroDivisionError: division by zero`}</CodeBlock>
      <Definition term="Reading a traceback">
        <p>
          Read it from the bottom up. The last line is the error: its <em>type</em>, here{" "}
          <Code>ZeroDivisionError</Code>, then a colon and a <em>message</em> in plain words. Above it is the line of
          code Python was running, with marks under the exact part that failed. Above that, the file and the line
          number. The first line, <Code>Traceback (most recent call last)</Code>, is always the same, and you can skip
          it.
        </p>
      </Definition>
      <p>
        &ldquo;In &lt;module&gt;&rdquo; means the line is in the main part of the file. Once you write functions, a
        traceback grows a frame for each function that was running, most recent last, and that is where its name comes
        from. The rule stays the same: start at the bottom.
      </p>
      <Question id="err-traceback-line" hints={["Look just above the code line in the traceback.", "It names a file and a line number."]}>
        <p>A training script stopped with this traceback. Which line of train.py should you open first?</p>
      </Question>
      <p>
        Notice too what the program printed before it crashed: <Code>before</Code> appeared, and <Code>after</Code> did
        not. Python runs one line at a time, so everything above the crash has already happened, and nothing below it
        will.
      </p>
      <Question id="err-partial" hints={["Trace it line by line, as Python does.", "What happens on the line that cannot read its text as a number?"]}>
        <p>What does this program print before it stops?</p>
      </Question>

      <h2 className="text-h4">Before the run, and during it</h2>
      <p>
        There is one exception to &ldquo;everything above has run&rdquo;. Before running a single line, Python reads
        the whole file to check that it is written in Python at all: brackets closed, quotes matched, nothing out of
        place. If that check fails, the error is a <Code>SyntaxError</Code> and nothing runs, not even the first line.
        Every other error happens during the run, at the line where it happens.
      </p>
      <Question id="err-syntax" hints={["Count the opening and closing brackets.", "Does Python run anything when the file is not valid Python?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">The errors you will meet most</h2>
      <p>
        A handful of error types cover most crashes in a beginner&apos;s code, and you have met most of them already.
        Each name tells you what kind of thing went wrong before you read another word.
      </p>
      <WideTable label="Common errors">
        <table className="w-full min-w-[520px] border-y border-hairline text-left">
          <thead>
            <tr className="border-b border-hairline">
              {["Error", "What it means", "Example"].map((heading) => (
                <th key={heading} scope="col" className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <ErrorRow name="SyntaxError" means="Not valid Python; found before the run" example='print("hi"' />
            <ErrorRow name="NameError" means="A name that has no value yet, often a typo" example="print(totl)" />
            <ErrorRow name="TypeError" means="The right operation on the wrong type of value" example='"Loss: " + 2.31' />
            <ErrorRow name="ValueError" means="The right type, but a value it cannot use" example='int("seven")' />
            <ErrorRow name="ZeroDivisionError" means="Dividing by zero, with /, // or %" example="10 / 0" />
          </tbody>
        </table>
      </WideTable>
      <p>
        The difference between the middle two is worth holding on to. <Code>int</Code> accepts text, so{" "}
        <Code>int(&quot;seven&quot;)</Code> has the right type of value and the wrong value: <Code>ValueError</Code>.{" "}
        <Code>len</Code> does not accept a number at all, so <Code>len(5)</Code> is a <Code>TypeError</Code>.
      </p>
      <Question id="err-type" hints={["What does len count?", "Does a number have characters to count?"]}>
        <p>What happens when this runs?</p>
      </Question>
      <Question id="err-line" hints={["Trace the type of total after line 3.", "Can + join text and an int?"]}>
        <p>This program stops with an error. On which line?</p>
      </Question>

      <h2 className="text-h4">Where it crashed is not always where it went wrong</h2>
      <p>
        The line in the traceback is where Python <em>noticed</em> the problem. Often that is also where the mistake
        is, but not always. A wrong value can be made on one line and only cause trouble several lines later, when
        something tries to use it.
      </p>
      <Question id="err-cause" hints={["Find the line Python stops on, then ask where its values came from.", "Which line made distance the wrong type?"]}>
        <p>
          Python stops on line 3 with <Code>TypeError</Code>. On which line is the mistake that you should fix?
        </p>
      </Question>
      <p>
        This is where tracing earns its keep. When the line in the traceback looks innocent, trace backwards: which
        values does it use, and where did each of them come from?
      </p>

      <h2 className="text-h4">Bugs that give no error</h2>
      <p>
        The worst bugs do not crash. The program runs to the end and prints a wrong answer, with nothing to tell you.
        Python did exactly what you wrote, and what you wrote was not what you meant. Programmers call this a{" "}
        <em>logic error</em>, and the only defence is to know what the answer should be, at least roughly, and check.
      </p>
      <Question id="err-logic" hints={["Which comes first, division or addition?", "Work out the right side with the order of operations."]}>
        <p>This program is meant to print the mean of three marks, which is 60. What does it actually print?</p>
      </Question>
      <Picture>
        <p>
          The same is true of models. A training script with a bug in its loss can run for days without a single
          error, and the only sign is a model that learns less than it should. Knowing roughly what a number ought to
          be, and checking it, is one of the most valuable habits in machine learning.
        </p>
      </Picture>

      <h2 className="text-h4">A method for any bug</h2>
      <Example name="From the crash to the fix">
        <ol className="ml-5 list-decimal">
          <li>Read the last line of the traceback: which type of error, and what does the message say?</li>
          <li>Go to the line it names, and read that line slowly.</li>
          <li>If the line looks right, trace backwards to where its values were made.</li>
          <li>
            Make one change, run again, and read the new result. One change at a time, so you always know which change
            did what.
          </li>
        </ol>
      </Example>
      <p>
        When you cannot see a value, print it. A temporary <Code>print(distance, type(distance))</Code> on the line
        before the crash settles most arguments at once, because it shows both the value and its type. And to check
        whether a line is to blame, turn it into a comment by putting <Code>#</Code> in front of it: Python skips it,
        and you can bring it back by deleting one character.
      </p>
      <Gap>
        <p>
          A fix that makes the error disappear is not always a fix. Wrapping a value in <Code>str()</Code> stops a{" "}
          <Code>TypeError</Code>, but if the value should have been a number all along, the program now does the wrong
          thing quietly. Fix the cause, not the message.
        </p>
      </Gap>

      <h2 className="text-h4">Fix it</h2>
      <p>
        Each program below has one bug. The comment at the top says what it should print. Run it, read what happens,
        and fix the cause.
      </p>
      <CodeQuestion id="err-fix-temperature">
        <p>This program crashes. Read the traceback, then find where the bad value came from.</p>
      </CodeQuestion>
      <CodeQuestion id="err-fix-average">
        <p>This one crashes too. The message names the problem exactly.</p>
      </CodeQuestion>
      <CodeQuestion id="err-fix-receipt">
        <p>
          The price arrives as text, as it would from a file, so leave <Code>price</Code> as it is and fix the
          conversion.
        </p>
      </CodeQuestion>
      <CodeQuestion id="err-fix-minutes">
        <p>
          No error this time: it runs and prints the wrong thing. Remember the division theorem: 200 seconds is some
          whole minutes and a remainder.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        From now on, a crash is information. You will see longer tracebacks once you write functions, one frame for
        each, and in machine learning the most common crash of all is a shape mismatch: two arrays of the wrong sizes
        meeting in one operation. It is read exactly the same way, from the bottom up. Next in maths: prime numbers,
        the atoms that every whole number is built from.
      </p>
    </>
  );
}
