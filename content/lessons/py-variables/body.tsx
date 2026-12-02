import { Definition, Example, Gap, Picture, WideTable } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

function TraceTable({ rows }: { rows: [string, string, string][] }) {
  return (
    <WideTable label="Trace table">
      <table className="w-full min-w-[360px] border-y border-hairline text-left">
        <thead>
          <tr className="border-b border-hairline">
            {["After line", "a", "b"].map((heading) => (
              <th key={heading} scope="col" className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase">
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

/** Python 1, lesson 3: variables, assignment and tracing. */
export default function Body() {
  return (
    <>
      <p>
        The last two lessons gave you numbers, positive and negative, and the operators that combine them. A quick check
        before going on:
      </p>
      <Question id="var-recall" hints={["// rounds down, towards the left of the number line.", "% is what is left after taking away whole 3s."]}>
        <p>What does this print?</p>
      </Question>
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
        The first line makes the name <Code>price</Code> refer to the value 120. After that, wherever{" "}
        <Code>price</Code> appears, Python uses 120. Names make a program readable, since{" "}
        <Code>price * quantity</Code> says what it means where <Code>120 * 3</Code> does not, and they let a program
        keep a value to use later.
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
          Picture a value as a parcel, and a name as a label tied to it. Assignment ties a label onto a parcel. Assigning
          the same name again unties the label and ties it to a different parcel. The old parcel is not changed; if no
          label is left on it, Python throws it away.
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
      <Question id="var-update" hints={["Follow x line by line, writing its value after each.", "x -= 6 means x = x - 6."]}>
        <p>
          What is the value of <Code>x</Code> after this program runs?
        </p>
      </Question>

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
      <Gap>
        <p>
          The most common misreading of assignment is to think it creates a link. After <Code>b = a * 2</Code>, b holds
          a number, the value <Code>a * 2</Code> had at that moment. It does not remember where the number came from,
          so changing a afterwards leaves b alone.
        </p>
      </Gap>
      <Question id="var-trace" hints={["Write down a and b after every line.", "Does b change when a is given a new value?"]}>
        <p>What does this program print?</p>
      </Question>
      <Question id="var-swap" hints={["Trace it: what are a and b after the third line?", "Where did the 1 go?"]}>
        <p>This program tries to swap a and b. What does it actually print?</p>
      </Question>

      <h2 className="text-h4">What a name may be</h2>
      <p>
        Names are made of letters, digits and underscores, and must not start with a digit. Capitals count, so{" "}
        <Code>total</Code> and <Code>Total</Code> are different names. A few words, such as <Code>if</Code>,{" "}
        <Code>for</Code> and <Code>class</Code>, are reserved for Python itself. By convention Python names are lower
        case, with underscores between words: <Code>learning_rate</Code>, <Code>max_steps</Code>. A good name says
        what the value means, not what kind of value it is.
      </p>
      <Question id="var-names" hints={["Can a name start with a digit?", "What would Python make of a minus sign in the middle of a name?"]}>
        <p>Which of these can be used as a variable name?</p>
      </Question>
      <Question id="var-name-error" hints={["Look closely at the capital letters."]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">Write it</h2>
      <p>
        From here, the tests can look inside your program: they check the values your variables hold at the end, as well
        as what it prints.
      </p>
      <CodeQuestion id="var-write-celsius">
        <p>
          A body temperature of 37 degrees Celsius. Set <Code>fahrenheit</Code> from <Code>celsius</Code>, using{" "}
          <em>F = C × 9 / 5 + 32</em>, and print it. Do not type the answer in: if <Code>celsius</Code> changed, your
          program should still be right.
        </p>
      </CodeQuestion>
      <CodeQuestion id="var-write-swap">
        <p>
          Swap the values of <Code>a</Code> and <Code>b</Code>, so a ends up holding <Code>&quot;right&quot;</Code> and
          b holds <Code>&quot;left&quot;</Code>. Use assignment, and no new text.
        </p>
      </CodeQuestion>
      <p>
        Python also has a neat way to do this in one line, <Code>a, b = b, a</Code>, which works out both values on the
        right before assigning either. You will see why it works when you meet tuples. Now the training update itself.
      </p>
      <CodeQuestion id="var-write-steps">
        <p>
          A weight <Code>w</Code> starts at 2.0. Apply the update <Code>w = w - lr * grad</Code> three times, printing
          w after each step. The gradient stays at 0.5 throughout. Look closely at the last number printed, and remember
          what you learnt about floats.
        </p>
      </CodeQuestion>
      <CodeQuestion id="var-write-digits">
        <p>
          Set <Code>ones</Code>, <Code>tens</Code>, <Code>hundreds</Code> and <Code>thousands</Code> to the digits of{" "}
          <Code>n</Code>, using <Code>{"//"}</Code> and <Code>%</Code> on n rather than typing the digits. Dividing by 10
          shifts every digit one place to the right, and <Code>% 10</Code> keeps only the last one.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Every program from now on keeps values in variables and updates them. When you meet loops, a variable updated on
        each pass becomes a running total, a counter or a model&apos;s weight being trained. The label picture, a name
        tied to a value, matters most when values can be changed in place, as lists can: two names can then share one
        parcel. Next in maths: the laws arithmetic obeys, and the proof that a minus times a minus must be a plus.
      </p>
    </>
  );
}
