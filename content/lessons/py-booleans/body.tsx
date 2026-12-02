import { Definition, Example, Gap, Picture, Table } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

/** Python 2, lesson 1: comparisons, the bool type, and, or and not. */
export default function Body() {
  return (
    <>
      <p>Last time, you opened Python&apos;s toolbox. Work this one out without running it:</p>
      <Question id="bo-recall" hints={['int("101", 2) reads the text as binary.', "abs(−7) is worked out before max chooses."]}>
        <p>
          What is the value of <Code>total</Code> after this runs?
        </p>
      </Question>
      <p>
        Every program so far has worked something out and printed it. Real programs also have to decide: is the loss
        still falling, is the password long enough, has the batch run out of examples? Each decision rests on a
        question with only two possible answers. This lesson is about those questions and their answers, the values{" "}
        <Code>True</Code> and <Code>False</Code>, and the next module puts them to work.
      </p>

      <h2 className="text-h4">Comparisons</h2>
      <p>A comparison asks how two values relate, and Python answers it with a value of its own.</p>
      <Table
        label="The comparison operators"
        columns={["Operator", "Asks", "Example", "Gives"]}
        rows={[
          [<Code key="op">==</Code>, "Equal?", <Code key="ex">2 + 2 == 4</Code>, <Code key="v">True</Code>],
          [<Code key="op">!=</Code>, "Not equal?", <Code key="ex">3 != 3</Code>, <Code key="v">False</Code>],
          [<Code key="op">{"<"}</Code>, "Less than?", <Code key="ex">{"2 < 5"}</Code>, <Code key="v">True</Code>],
          [<Code key="op">{"<="}</Code>, "Less than or equal?", <Code key="ex">{"5 <= 5"}</Code>, <Code key="v">True</Code>],
          [<Code key="op">{">"}</Code>, "Greater than?", <Code key="ex">{"2 > 5"}</Code>, <Code key="v">False</Code>],
          [<Code key="op">{">="}</Code>, "Greater than or equal?", <Code key="ex">{"4 >= 9"}</Code>, <Code key="v">False</Code>],
        ]}
      />
      <Definition term="bool">
        <p>
          A <em>bool</em>, short for Boolean after the mathematician George Boole, is a value that is either{" "}
          <Code>True</Code> or <Code>False</Code>, written with capitals and no quotes. Every comparison gives a bool,
          and a bool can be stored in a variable and printed like any other value.
        </p>
      </Definition>
      <Gap>
        <p>
          One equals sign gives a name a value: <Code>x = 5</Code>. Two ask whether values are equal:{" "}
          <Code>x == 5</Code>. Mixing them up is one of the most common slips in all of programming, so read each one
          aloud as &ldquo;becomes&rdquo; or &ldquo;equals?&rdquo;.
        </p>
      </Gap>
      <Question id="bo-compare" hints={["== compares numbers by value, whatever their type.", "Work out 2 * 5 before comparing."]}>
        <p>What does this program print?</p>
      </Question>
      <Example name="Divisibility as a comparison">
        <p>
          In the division lesson, d divides n exactly when the remainder is 0. In Python that is a comparison:{" "}
          <Code>n % d == 0</Code>. So <Code>n % 2 == 0</Code> asks whether n is even, and <Code>n % 3 == 0</Code>{" "}
          whether it is a multiple of 3.
        </p>
      </Example>
      <Question id="bo-even" hints={["Work out 17 % 2 first.", "Then compare it with 0, and with 1."]}>
        <p>What does this print?</p>
      </Question>

      <h2 className="text-h4">Comparing text</h2>
      <p>
        Strings can be compared too. <Code>==</Code> asks whether two strings are exactly the same, character for
        character. <Code>{"<"}</Code> asks which comes first, and Python decides as a dictionary does, one character at
        a time from the left, with a twist: it orders characters by their <em>code point</em>, the number the computer
        stores for each one.
      </p>
      <TryIt id="bo-try-letters">
        <p>Run it. The built-in ord gives a character&apos;s code point. Then try ord on a digit and on a space.</p>
      </TryIt>
      <p>
        Among digits and letters, the digits come first, then all the capital letters, then all the small letters. So{" "}
        <Code>&quot;B&quot; {"<"} &quot;a&quot;</Code> is True, and a capital never equals its small letter.
      </p>
      <Gap>
        <p>
          Numbers written as text compare as text, digit by digit. <Code>&quot;10&quot; {"<"} &quot;9&quot;</Code> is True,
          because 1 comes before 9, which is why a folder of files named 1 to 10 often lists 10 second. Compare numbers
          as numbers.
        </p>
      </Gap>
      <Question id="bo-strings" hints={["Compare the first characters; move on only if they are the same.", "Capitals come before small letters, and digits before both."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Comparing values of different kinds is a trap. <Code>==</Code> between text and a number is allowed and simply
        False: <Code>&quot;5&quot; == 5</Code> is False, because text is never a number. But Python refuses to say which
        comes first.
      </p>
      <Question id="bo-mixed" hints={['What type is the value "17"?', "Can text be ordered against a number?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">and, or and not</h2>
      <p>Most real questions have more than one part. Three words combine bools into new ones.</p>
      <Definition term="and, or, not">
        <p>
          <Code>a and b</Code> is True only when both are True. <Code>a or b</Code> is True when at least one is
          True. <Code>not a</Code> is the opposite of <Code>a</Code>.
        </p>
      </Definition>
      <Table
        label="What and and or give"
        columns={["First value", "Second value", "With and", "With or"]}
        rows={[
          [<Code key="a">True</Code>, <Code key="b">True</Code>, <Code key="and">True</Code>, <Code key="or">True</Code>],
          [<Code key="a">True</Code>, <Code key="b">False</Code>, <Code key="and">False</Code>, <Code key="or">True</Code>],
          [<Code key="a">False</Code>, <Code key="b">True</Code>, <Code key="and">False</Code>, <Code key="or">True</Code>],
          [<Code key="a">False</Code>, <Code key="b">False</Code>, <Code key="and">False</Code>, <Code key="or">False</Code>],
        ]}
      />
      <Question id="bo-logic" hints={["and needs both; or needs one.", "Work out the bracket before the not."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Is x between 10 and 20? In mathematics you would write <Code>{"10 ≤ x < 20"}</Code>, and Python lets you write
        exactly that: <Code>{"10 <= x < 20"}</Code> means <Code>{"10 <= x and x < 20"}</Code>.
      </p>
      <Question id="bo-range" hints={["A chain of comparisons is true only if every link is.", "Work out 15 % 4."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Like the arithmetic operators, these have an order. Arithmetic comes first, then comparisons, then{" "}
        <Code>not</Code>, then <Code>and</Code>, and <Code>or</Code> last, just as × comes before +.
      </p>
      <Question id="bo-precedence" hints={["Which is done first, and or or?", "Put brackets round the part done first."]}>
        <p>What does this print?</p>
      </Question>
      <p>
        Python also stops as soon as it knows the answer. If the left of an <Code>and</Code> is False, the whole is
        False whatever is on the right, so the right is never worked out. The same holds for an <Code>or</Code> whose
        left is True. Programmers lean on this to put a safety check first.
      </p>
      <Question id="bo-short-circuit" hints={["What is count != 0?", "Does Python need to look at the right-hand side?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <Picture>
        <p>
          Underneath, a bool is a whole number: <Code>True</Code> behaves as 1 and <Code>False</Code> as 0. So adding
          bools counts how many are true. This is exactly how a model&apos;s accuracy is measured: compare each
          prediction with the right answer, add up the Trues, and divide by how many there were.
        </p>
      </Picture>
      <Question id="bo-count" hints={["True counts as 1 and False as 0.", "Work out each comparison, then add."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="bo-fix-vote">
        <p>This program says an 18-year-old cannot vote. Fix the comparison.</p>
      </CodeQuestion>
      <CodeQuestion id="bo-write-leap">
        <p>
          Set <Code>is_leap</Code> to whether <Code>year</Code> is a leap year, as a bool, then print{" "}
          <Code>1900 is a leap year: False</Code> from it. Your rule should work for any year: 2024 and 2000 are leap
          years, and 1900 and 2023 are not.
        </p>
        <CodeBlock>{`# You might start from these three questions:
year % 4 == 0      # divides by 4?
year % 100 != 0    # not a century?
year % 400 == 0    # divides by 400?`}</CodeBlock>
      </CodeQuestion>
      <CodeQuestion id="bo-write-ready">
        <p>
          Set <Code>ready</Code> to whether all three conditions hold, then print <Code>Ready: True</Code> from it.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Comparisons and bools are the raw material of every decision a program makes. In Python 3, <Code>if</Code>{" "}
        runs code only when a bool is True and <Code>while</Code> repeats code for as long as one is, and the logic you
        practised here goes straight into them. Next in maths: fractions, where comparing two values turns out to need a
        little cleverness.
      </p>
    </>
  );
}
