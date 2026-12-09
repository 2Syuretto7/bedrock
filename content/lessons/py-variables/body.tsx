import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  WideTable,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { NameTrace } from "@/components/viz/lazy";
import { TRACE } from "@/lib/viz/programs";

function TraceTable({ rows }: { rows: [string, string, string][] }) {
  return (
    <WideTable label="Trace table">
      <table className="w-full min-w-[360px] border-y border-hairline text-left">
        <thead>
          <tr className="border-b border-hairline">
            {["After line", "a", "b"].map((heading) => (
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
          {rows.map(([line, a, b]) => (
            <tr key={line} className="border-b border-hairline last:border-b-0">
              <td className="py-2 pr-4 font-mono text-small text-ink">{line}</td>
              <td className="py-2 pr-4 font-mono text-small text-ink">{a}</td>
              <td className="py-2 font-mono text-small text-ink">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </WideTable>
  );
}

/** First programs, lesson 3: variables, assignment and tracing. */
export default function Body() {
  return (
    <>
      <p>
        Every program so far has forgotten each answer the moment it printed it. Real programs need memory. Training a
        model, for instance, keeps millions of numbers called weights and changes each of them a little, thousands of
        times. The heart of it is a line like this:
      </p>
      <CodeBlock>{`w = w - learning_rate * gradient`}</CodeBlock>
      <p>
        Read as mathematics, that is nonsense: no number equals itself minus something else, unless the something is
        zero. Read as Python, it is perfectly clear, and by the end of this lesson you will be able to say exactly what
        it does.
      </p>

      <h2 className="text-h4">Names for values</h2>
      <p>
        A <em>variable</em> is a name that refers to a value. You create one with <Code>=</Code>, which Python calls{" "}
        <em>assignment</em>:
      </p>
      <TryIt id="var-try-names">
        <p>Run it, then change the price and run it again.</p>
      </TryIt>
      <p>
        The first line makes the name <Code>price</Code> refer to the value 120. After that, wherever <Code>price</Code>{" "}
        appears, Python uses 120. Names make a program readable, since <Code>price * quantity</Code> says what it means
        where <Code>120 * 3</Code> does not, and they let a program keep a value to use later.
      </p>
      <Definition term="Assignment">
        <p>
          <Code>name = expression</Code> runs in two steps. First Python works out the value of the expression on the
          right, using the values names have at that moment. Then it makes the name on the left refer to that value,
          creating the name if it is new and replacing what it referred to if not.
        </p>
      </Definition>
      <Picture>
        <p>
          Picture a value as a parcel, and a name as a label tied to it. Assignment ties a label onto a parcel.
          Assigning the same name again unties the label and ties it to a different parcel. The old parcel is not
          changed; if no label is left on it, Python throws it away.
        </p>
      </Picture>

      <h2 className="text-h4">Right side first</h2>
      <p>
        Now the training line makes sense. Python works out <Code>w - learning_rate * gradient</Code> using the current
        value of <Code>w</Code>, and then makes <Code>w</Code> refer to the result. The <Code>=</Code> is not a claim
        that two things are equal. It is an instruction: make this name refer to that value. The simplest case is
        counting:
      </p>
      <CodeBlock>{`count = 0
count = count + 1    # right side: 0 + 1, so count is now 1
count = count + 1    # right side: 1 + 1, so count is now 2`}</CodeBlock>
      <p>
        Updating a variable from its own value is so common that Python has a shorthand. <Code>count += 1</Code> means{" "}
        <Code>count = count + 1</Code>, and the same works for the other operators: <Code>-=</Code>, <Code>*=</Code>,{" "}
        <Code>/=</Code>, <Code>{"//="}</Code>.
      </p>
      <Check>
        <p>
          Back to the training line. If <Code>w</Code> is 3.0, <Code>learning_rate</Code> is 0.1 and{" "}
          <Code>gradient</Code> is 5.0, what does <Code>w</Code> refer to after this line runs?
        </p>
        <CodeBlock>{`w = w - learning_rate * gradient`}</CodeBlock>
        <Answer>
          <p>
            2.5. The right side is worked out first, with the old <Code>w</Code>: <Code>0.1 * 5.0</Code> is 0.5, and{" "}
            <Code>3.0 - 0.5</Code> is 2.5. Only then is <Code>w</Code> made to refer to 2.5. Run again, the line would
            take <Code>w</Code> down to 2.0.
          </p>
        </Answer>
      </Check>
      <Slot id="var-update" />

      <h2 className="text-h4">Tracing</h2>
      <p>
        The most reliable way to understand a program is to <em>trace</em> it: go through it line by line, as Python
        does, and write down the value of every variable after each line. It feels slow. It is far faster than staring
        at code and guessing, and it is how experienced programmers find bugs that have beaten everyone else.
      </p>
      <Example name="A trace">
        <CodeBlock>{`a = 4
b = a + 1
a = a * b
b = b - a`}</CodeBlock>
        <TraceTable
          rows={[
            ["1", "4", "not yet"],
            ["2", "4", "5"],
            ["3", "20", "5"],
            ["4", "20", "-15"],
          ]}
        />
        <p>
          Each row uses only the row above it. On line 3 the right side, <Code>a * b</Code>, is worked out with a = 4
          and b = 5, and only then does a become 20.
        </p>
      </Example>
      <Check>
        <p>Trace this program. What do x and y refer to at the end?</p>
        <CodeBlock>{`x = 1
y = x + x
x = y * y
y = x - y`}</CodeBlock>
        <Answer>
          <p>
            x is 4 and y is 2. After line 2, x is 1 and y is 2. Line 3 works out <Code>2 * 2</Code>, so x becomes 4.
            Line 4 works out <Code>4 - 2</Code> with the new x, so y becomes 2 again.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          The most common misreading of assignment is to think it creates a link. After <Code>b = a * 2</Code>, b holds
          a number, the value <Code>a * 2</Code> had at that moment. It does not remember where the number came from, so
          changing a afterwards leaves b alone.
        </p>
      </Gap>
      <Interactive name="A trace">
        <p className="text-body text-ink-secondary">
          Run the program a line at a time. On each line the right side is worked out first, with the values the names
          have then. Watch total when price changes.
        </p>
        <NameTrace program={TRACE} />
      </Interactive>
      <Slot id="var-trace" />

      <h2 className="text-h4">What a name may be</h2>
      <p>
        Names are made of letters, digits and underscores, and must not start with a digit. Capitals count, so{" "}
        <Code>total</Code> and <Code>Total</Code> are different names. A few words, such as <Code>if</Code>,{" "}
        <Code>for</Code> and <Code>class</Code>, are reserved for Python itself. By convention Python names are lower
        case, with underscores between words: <Code>learning_rate</Code>, <Code>max_steps</Code>. A good name says what
        the value means, not what kind of value it is.
      </p>
      <Slot id="var-names" />

      <h2 className="text-h4">Write it</h2>
      <p>
        From here, the tests can look inside your program: they check the values your variables hold at the end, as well
        as what it prints.
      </p>
      <Slot id="var-write-celsius" />
      <p>
        Python also has a neat way to do this in one line, <Code>a, b = b, a</Code>, which works out both values on the
        right before assigning either. You will see why it works when you meet tuples. Now the training update itself.
      </p>
      <Slot id="var-write-steps" />

      <Next>
        <NextLesson id="py-text">
          Words as values: joining and repeating text, turning text into numbers and back, and f-strings, which print a
          number exactly the way you want.
        </NextLesson>
        <p>
          <strong className="font-medium">Loops.</strong> Every program from now on keeps values in variables and
          updates them. In a loop, a variable updated on each pass becomes a running total, a counter or a model&apos;s
          weight being trained.
        </p>
        <p>
          <strong className="font-medium">Lists.</strong> The label picture, a name tied to a value, matters most when
          values can be changed in place, as lists can: two names can then share one parcel.
        </p>
      </Next>
    </>
  );
}
