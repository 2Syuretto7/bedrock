import { Definition, Example, Gap, Picture, WideTable } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";
import { Tex } from "@/components/maths/tex";

function OperatorRow({ op, name, example, result }: { op: string; name: string; example: string; result: string }) {
  return (
    <tr className="border-b border-hairline last:border-b-0">
      <td className="py-2 pr-4 font-mono text-small text-ink">{op}</td>
      <td className="py-2 pr-4 text-small text-ink-secondary">{name}</td>
      <td className="py-2 pr-4 font-mono text-small text-ink">{example}</td>
      <td className="py-2 font-mono text-small text-ink">{result}</td>
    </tr>
  );
}

/** Python 1, lesson 2: arithmetic, int and float, precedence. */
export default function Body() {
  return (
    <>
      <p>
        Last time, Python worked out <Code>60 * 60 * 24</Code> for you and printed the answer. Then the maths lesson
        showed what the digits of that answer mean. First, a quick check that the first lesson has stuck.
      </p>
      <Question id="ar-recall" hints={["Text in quotes is printed as written.", "print puts one space between values."]}>
        <p>What does this print?</p>
      </Question>
      <p>
        Here is today&apos;s puzzle. You have 1,000 training examples and you feed them to a model 64 at a time, in{" "}
        <em>batches</em>. How many full batches can you make, and how many examples are left over at the end? You can
        do it on paper, but Python has an operator for each half of the answer.
      </p>

      <h2 className="text-h4">The seven operators</h2>
      <p>Python has seven arithmetic operators. Four are the ones you know. Three need a closer look.</p>
      <WideTable label="The arithmetic operators">
        <table className="w-full min-w-[420px] border-y border-hairline text-left">
          <thead>
            <tr className="border-b border-hairline">
              {["Operator", "Does", "Example", "Gives"].map((heading) => (
                <th key={heading} scope="col" className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <OperatorRow op="+" name="Add" example="7 + 2" result="9" />
            <OperatorRow op="-" name="Subtract" example="7 - 2" result="5" />
            <OperatorRow op="*" name="Multiply" example="7 * 2" result="14" />
            <OperatorRow op="/" name="Divide" example="7 / 2" result="3.5" />
            <OperatorRow op="//" name="Divide, whole part" example="7 // 2" result="3" />
            <OperatorRow op="%" name="Remainder" example="7 % 2" result="1" />
            <OperatorRow op="**" name="Power" example="7 ** 2" result="49" />
          </tbody>
        </table>
      </WideTable>
      <p>
        <Code>{"//"}</Code> and <Code>%</Code> answer the batch puzzle. Division of whole numbers has two answers at once:
        how many times one number goes into another, and what is left. <Code>1000 // 64</Code> is how many full
        batches, and <Code>1000 % 64</Code>, said &ldquo;1000 mod 64&rdquo;, is how many examples are left over. The
        maths lesson on division with remainders proves that these two always fit together as
      </p>
      <p className="font-mono text-small">1000 == (1000 // 64) * 64 + 1000 % 64</p>
      <p>
        For now, check it on small numbers: 7 is three 2s and one more, so <Code>7 // 2</Code> is 3 and{" "}
        <Code>7 % 2</Code> is 1.
      </p>

      <h2 className="text-h4">Two kinds of number</h2>
      <p>
        Python keeps whole numbers and numbers with a decimal point apart. A whole number is an <Code>int</Code>, short
        for integer: <Code>7</Code>, <Code>-3</Code>, <Code>0</Code>. A number written with a point is a{" "}
        <Code>float</Code>, for floating point, a name you will understand properly in the numerical methods module:{" "}
        <Code>3.5</Code>, <Code>2.0</Code>, <Code>-0.25</Code>.
      </p>
      <Definition term="int and float">
        <p>
          An <Code>int</Code> is an exact whole number, as large as memory allows. A <Code>float</Code> is a number
          stored with about 16 significant digits, which may include a fraction. Arithmetic on two ints gives an int,
          except <Code>/</Code>, which always gives a float. If either number is a float, the result is a float.
        </p>
      </Definition>
      <p>
        Why does <Code>/</Code> always give a float, even for <Code>6 / 3</Code>? So that the kind of answer never
        depends on the particular numbers. Code written as <Code>total / count</Code> should behave the same way when
        the division happens to come out exact, or you would get subtle bugs. Python&apos;s built-in{" "}
        <Code>type</Code> tells you which kind a value is.
      </p>
      <CodeBlock>{`print(type(7))      # <class 'int'>
print(type(7.0))    # <class 'float'>`}</CodeBlock>
      <Question id="ar-division" hints={["/ always gives a float.", "// is the whole number of times; % is what is left."]}>
        <p>What does this program print?</p>
      </Question>
      <Question id="ar-type" hints={["Is the result of / ever an int?"]}>
        <p>What does this print?</p>
      </Question>
      <Question id="ar-batches" hints={["How many 64s fit in 1000? Try 15 × 64.", "What is left after taking those away?"]}>
        <p>Back to the puzzle. With 1,000 examples in batches of 64, how many examples are left over?</p>
      </Question>

      <h2 className="text-h4">Who goes first</h2>
      <p>
        <Code>2 + 3 * 4</Code> could mean 20 or 14, depending on which operation happens first. Python, like
        mathematics, has fixed rules, called <em>precedence</em>, so that it always means 14:
      </p>
      <ol className="ml-5 list-decimal">
        <li>Brackets first, innermost first.</li>
        <li>
          Then <Code>**</Code>, which works from right to left.
        </li>
        <li>Then a minus sign in front of a number.</li>
        <li>
          Then <Code>*</Code>, <Code>/</Code>, <Code>{"//"}</Code> and <Code>%</Code>, from left to right.
        </li>
        <li>
          Then <Code>+</Code> and <Code>-</Code>, from left to right.
        </li>
      </ol>
      <p>
        Two rules surprise people. Powers stack from the right, so <Code>2 ** 3 ** 2</Code> is{" "}
        <Tex>{"2^{(3^2)} = 2^9"}</Tex>, matching how <Tex>{"2^{3^2}"}</Tex> is read in mathematics. And{" "}
        <Code>-2 ** 2</Code> is <Tex>{"-(2^2) = -4"}</Tex>, also as in mathematics, where <Tex>{"-x^2"}</Tex> means the
        negative of <Tex>{"x^2"}</Tex>. A coming maths lesson shows why these conventions, and not others, were chosen.
        When in doubt, add brackets. They cost nothing and say what you mean.
      </p>
      <Question id="ar-precedence" hints={["Work line by line, applying the order above.", "** works from the right, and before a minus sign in front."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Worked examples</h2>
      <Example name="Hours and minutes">
        <p>
          How long is 135 minutes in hours and minutes? <Code>135 // 60</Code> is 2 whole hours, and{" "}
          <Code>135 % 60</Code> is the 15 minutes left over. So
        </p>
        <CodeBlock>{`print(135 // 60, "hours", 135 % 60, "minutes")`}</CodeBlock>
        <p>
          prints <Code>2 hours 15 minutes</Code>.
        </p>
      </Example>
      <Example name="Growth">
        <p>
          A model&apos;s training compute grew 4 times a year for 5 years. In total it grew by <Code>4 ** 5</Code>,
          which is 1024 times. Repeated multiplication is a power, and powers grow startlingly fast.
        </p>
      </Example>
      <Example name="Rounding">
        <p>
          A float result often has more digits than you want. The built-in <Code>round(x, n)</Code> rounds{" "}
          <Code>x</Code> to <Code>n</Code> places after the point: <Code>round(3.14159, 2)</Code> is{" "}
          <Code>3.14</Code>. With no <Code>n</Code>, it rounds to the nearest int.
        </p>
      </Example>

      <h2 className="text-h4">Where it breaks</h2>
      <p>
        Ints are exact, however large: <Code>2 ** 100</Code> prints all 31 digits correctly. Floats are not. They store
        about 16 significant digits in binary, and most decimals, even 0.1, have no exact binary form, just as one third
        has no exact decimal form. So tiny errors creep in.
      </p>
      <TryIt id="ar-try-float">
        <p>Run it and look closely at the first line.</p>
      </TryIt>
      <Picture>
        <p>
          Think of a ruler marked only in very fine but fixed steps. Most lengths fall between two marks, so you record
          the nearest mark, a hair off. 0.1 and 0.2 are each a hair off, and their sum lands a hair away from 0.3.
          Exactly how far, and why it matters when training models in 16-bit numbers, is the subject of the numerical
          methods module. For now: never expect floats to be exactly equal.
        </p>
      </Picture>
      <Gap>
        <p>
          Dividing by zero has no answer. <Code>/</Code>, <Code>{"//"}</Code> and <Code>%</Code> all stop with{" "}
          <Code>ZeroDivisionError</Code> when the number on the right is 0.
        </p>
      </Gap>
      <Question id="ar-zero" hints={["% is the remainder after a division.", "Can anything be divided by zero?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">Write it</h2>
      <p>Each program below prints its answer, and the tests compare what it prints with what is asked.</p>
      <CodeQuestion id="ar-write-batches">
        <p>
          Print the number of full batches of 64 you can make from 1,000 examples on one line, and the number left over
          on the next. Use <Code>{"//"}</Code> and <Code>%</Code>.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ar-write-speed">
        <p>
          A car travels 150 km in 2.5 hours. Print its average speed in km per hour, as Python works it out. Notice
          what kind of number you get.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ar-write-minutes">
        <p>
          A training run took 200 minutes. Print it as <Code>3 hours 20 minutes</Code>, letting Python work out the 3
          and the 20.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ar-write-interest">
        <p>
          You put 10,000 rupees in a deposit that pays 8 per cent a year, added to the balance at the end of each year.
          Each year the balance is multiplied by 1.08. Print the balance after 3 years, rounded to 2 places.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        <Code>{"//"}</Code> and <Code>%</Code> come back constantly: splitting data into batches, wrapping around the end of
        a list, extracting digits, and in the maths lesson on division, where the remainder becomes a tool for proving
        things. Powers are the start of exponential growth and of logarithms, which undo them. The rounding error in{" "}
        <Code>0.1 + 0.2</Code> is the first sign of a deep subject that decides how fast and how stably large models
        train. Next in Python: giving values names, so a program can remember them.
      </p>
    </>
  );
}
