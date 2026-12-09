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
  WideTable,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { TracebackReader } from "@/components/viz/lazy";
import { CRASHES } from "@/lib/viz/programs";

function ErrorRow({ name, means, example }: { name: string; means: string; example: string }) {
  return (
    <tr className="border-b border-hairline last:border-b-0">
      <td className="py-2 pr-4 font-mono text-small text-ink">{name}</td>
      <td className="py-2 pr-4 text-small text-ink-secondary">{means}</td>
      <td className="py-2 font-mono text-small text-ink">{example}</td>
    </tr>
  );
}

/** First programs, lesson 5: tracebacks, the common errors and debugging. */
export default function Body() {
  return (
    <>
      <p>
        Every programmer&apos;s code crashes, many times a day. What separates an experienced programmer from a beginner
        is not how often it happens but what they do next. A beginner sees a block of error text and starts changing
        things at random. An experienced programmer reads it, because a crash is not a failure. It is Python telling
        you, as exactly as it can, what went wrong and where. A training run that dies overnight leaves this same kind
        of message behind, and reading it well is how you have it running again in minutes.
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
          Read it from the bottom up. The last line is the error: its <em>type</em>, here <Code>ZeroDivisionError</Code>
          , then a colon and a <em>message</em> in plain words. Above it is the line of code Python was running, with
          marks under the exact part that failed. Above that, the file and the line number. The first line,{" "}
          <Code>Traceback (most recent call last)</Code>, is always the same, and you can skip it.
        </p>
      </Definition>
      <p>
        &ldquo;In &lt;module&gt;&rdquo; means the line is in the main part of the file. Once you write functions, a
        traceback grows a frame for each function that was running, most recent last, and that is where its name comes
        from. The rule stays the same: start at the bottom.
      </p>
      <Interactive name="Reading a traceback">
        <p className="text-body text-ink-secondary">
          Choose a crash and read its traceback from the bottom up, a part at a time.
        </p>
        <TracebackReader crashes={CRASHES} />
      </Interactive>
      <Slot id="err-traceback-line" />
      <p>
        Notice too what the program printed before it crashed: <Code>before</Code> appeared, and <Code>after</Code> did
        not. Python runs one line at a time, so everything above the crash has already happened, and nothing below it
        will.
      </p>
      <Slot id="err-partial" />

      <h2 className="text-h4">Before the run, and during it</h2>
      <p>
        There is one exception to &ldquo;everything above has run&rdquo;. Before running a single line, Python reads the
        whole file to check that it is written in Python at all: brackets closed, quotes matched, nothing out of place.
      </p>
      <Principle name="When an error stops a program">
        <p>
          A <Code>SyntaxError</Code> is found before the run, so nothing runs, not even the first line. Every other
          error happens during the run, at the line where it happens, after every line above it has run.
        </p>
      </Principle>
      <Slot id="err-syntax" />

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
                <th
                  key={heading}
                  scope="col"
                  className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <ErrorRow name="SyntaxError" means="Not valid Python; found before the run" example='print("hi"' />
            <ErrorRow name="NameError" means="A name that has no value yet, often a typo" example="print(totl)" />
            <ErrorRow
              name="TypeError"
              means="The right operation on the wrong type of value"
              example='"Loss: " + 2.31'
            />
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
      <Check>
        <p>Each of these lines stops with an error. Which type of error is each?</p>
        <CodeBlock>{`int("3.5")
"3" * "2"`}</CodeBlock>
        <Answer>
          <p>
            The first is a <Code>ValueError</Code>: <Code>int</Code> accepts text, but only text that writes a whole
            number. The second is a <Code>TypeError</Code>: a string can be repeated a whole number of times, but not
            multiplied by another string.
          </p>
        </Answer>
      </Check>
      <Slot id="err-type" />

      <h2 className="text-h4">Where it crashed is not always where it went wrong</h2>
      <p>
        The line in the traceback is where Python <em>noticed</em> the problem. Often that is also where the mistake is,
        but not always. A wrong value can be made on one line and only cause trouble several lines later, when something
        tries to use it.
      </p>
      <Slot id="err-cause" />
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
      <Slot id="err-logic" />
      <Picture>
        <p>
          The same is true of models. A training script with a bug in its loss can run for days without a single error,
          and the only sign is a model that learns less than it should. Knowing roughly what a number ought to be, and
          checking it, is one of the most valuable habits in machine learning.
        </p>
      </Picture>
      <Check>
        <p>This program should print 12, and it runs to the end with no error. What does it print instead?</p>
        <CodeBlock>{`a = "4"
b = "8"
print(a + b)`}</CodeBlock>
        <Answer>
          <p>
            <Code>48</Code>. Both values are text, so <Code>+</Code> joins them instead of adding. Nothing crashes,
            because joining two strings is a perfectly good thing to do. The fix is to make them numbers, with{" "}
            <Code>int</Code>, where they are made.
          </p>
        </Answer>
      </Check>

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
        Each program below has one bug. The comment at the top says what it should print. Run it, read what happens, and
        fix the cause.
      </p>
      <Slot id="err-fix-temperature" />

      <Next>
        <p>From now on, a crash is information, read from the bottom up.</p>
        <NextLesson id="py-programs">
          Python comes with thousands of ready-made tools. The last lesson of this module uses the everyday ones, and
          puts the whole module together into complete programs.
        </NextLesson>
        <p>
          <strong className="font-medium">Functions.</strong> You will see longer tracebacks once you write functions,
          one frame for each function that was running.
        </p>
        <p>
          <strong className="font-medium">Shape errors.</strong> In machine learning the most common crash of all is a
          shape mismatch: two arrays of the wrong sizes meeting in one operation. It is read exactly the same way.
        </p>
      </Next>
    </>
  );
}
