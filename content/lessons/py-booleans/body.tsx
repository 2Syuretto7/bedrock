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
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LogicTable } from "@/components/viz/lazy";

/** Values and types, lesson 1: comparisons, the bool type, and, or and not. */
export default function Body() {
  return (
    <>
      <p>
        Every program so far has worked something out and printed it. Real programs also have to decide: is the loss
        still falling, is the password long enough, has the batch run out of examples? Each decision rests on a question
        with only two possible answers. This lesson is about those questions and their answers, the values{" "}
        <Code>True</Code> and <Code>False</Code>, and Conditions and loops puts them to work.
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
          [
            <Code key="op">{"<="}</Code>,
            "Less than or equal?",
            <Code key="ex">{"5 <= 5"}</Code>,
            <Code key="v">True</Code>,
          ],
          [<Code key="op">{">"}</Code>, "Greater than?", <Code key="ex">{"2 > 5"}</Code>, <Code key="v">False</Code>],
          [
            <Code key="op">{">="}</Code>,
            "Greater than or equal?",
            <Code key="ex">{"4 >= 9"}</Code>,
            <Code key="v">False</Code>,
          ],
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
      <Slot id="bo-compare" />
      <Example name="Divisibility as a comparison">
        <p>
          In the division lesson, d divides n exactly when the remainder is 0. In Python that is a comparison:{" "}
          <Code>n % d == 0</Code>. So <Code>n % 2 == 0</Code> asks whether n is even, and <Code>n % 3 == 0</Code>{" "}
          whether it is a multiple of 3.
        </p>
      </Example>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(2 ** 10 % 3 == 1)`}</CodeBlock>
        <Answer>
          <p>
            <Code>True</Code>. Arithmetic comes before the comparison, and the power before the remainder:{" "}
            <Code>2 ** 10</Code> is 1024, which is <Code>341 * 3 + 1</Code>, so <Code>1024 % 3</Code> is 1, and 1 equals
            1.
          </p>
        </Answer>
      </Check>
      <Slot id="bo-even" />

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
          Numbers written as text compare as text, digit by digit. <Code>&quot;10&quot; {"<"} &quot;9&quot;</Code> is
          True, because 1 comes before 9, which is why a folder of files named 1 to 10 often lists 10 second. Compare
          numbers as numbers.
        </p>
      </Gap>
      <Slot id="bo-strings" />
      <p>
        Comparing values of different kinds is a trap. <Code>==</Code> between text and a number is allowed and simply
        False: <Code>&quot;5&quot; == 5</Code> is False, because text is never a number. But Python refuses to say which
        comes first.
      </p>
      <Slot id="bo-mixed" />

      <h2 className="text-h4">and, or and not</h2>
      <p>Most real questions have more than one part. Three words combine bools into new ones.</p>
      <Definition term="and, or, not">
        <p>
          <Code>a and b</Code> is True only when both are True. <Code>a or b</Code> is True when at least one is True.{" "}
          <Code>not a</Code> is the opposite of <Code>a</Code>.
        </p>
      </Definition>
      <Table
        label="What and and or give"
        columns={["First value", "Second value", "With and", "With or"]}
        rows={[
          [
            <Code key="a">True</Code>,
            <Code key="b">True</Code>,
            <Code key="and">True</Code>,
            <Code key="or">True</Code>,
          ],
          [
            <Code key="a">True</Code>,
            <Code key="b">False</Code>,
            <Code key="and">False</Code>,
            <Code key="or">True</Code>,
          ],
          [
            <Code key="a">False</Code>,
            <Code key="b">True</Code>,
            <Code key="and">False</Code>,
            <Code key="or">True</Code>,
          ],
          [
            <Code key="a">False</Code>,
            <Code key="b">False</Code>,
            <Code key="and">False</Code>,
            <Code key="or">False</Code>,
          ],
        ]}
      />
      <Slot id="bo-logic" />
      <p>
        Is x between 10 and 20? In mathematics you would write <Code>{"10 ≤ x < 20"}</Code>, and Python lets you write
        exactly that: <Code>{"10 <= x < 20"}</Code> means <Code>{"10 <= x and x < 20"}</Code>.
      </p>
      <Slot id="bo-range" />
      <p>Like the arithmetic operators, these have an order, just as × comes before +.</p>
      <Principle name="Precedence, with logic">
        <p>
          Arithmetic comes first, then comparisons, then <Code>not</Code>, then <Code>and</Code>, and <Code>or</Code>{" "}
          last.
        </p>
      </Principle>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(not 3 > 5 and 2 + 2 == 4)`}</CodeBlock>
        <Answer>
          <p>
            <Code>True</Code>. The arithmetic and comparisons go first: <Code>3 {">"} 5</Code> is False and{" "}
            <Code>2 + 2 == 4</Code> is True. Then <Code>not</Code> turns the False into True, and{" "}
            <Code>True and True</Code> is True.
          </p>
        </Answer>
      </Check>
      <Slot id="bo-precedence" />
      <p>
        Python also stops as soon as it knows the answer. If the left of an <Code>and</Code> is False, the whole is
        False whatever is on the right, so the right is never worked out. The same holds for an <Code>or</Code> whose
        left is True. Programmers lean on this to put a safety check first.
      </p>
      <Interactive name="Truth table">
        <p className="text-body text-ink-secondary">
          Choose an expression and the values of a and b. The table marks the row you are on, and says when Python never
          looks at b.
        </p>
        <LogicTable />
      </Interactive>
      <Slot id="bo-short-circuit" />

      <Picture>
        <p>
          Underneath, a bool is a whole number: <Code>True</Code> behaves as 1 and <Code>False</Code> as 0. So adding
          bools counts how many are true. This is exactly how a model&apos;s accuracy is measured: compare each
          prediction with the right answer, add up the Trues, and divide by how many there were.
        </p>
      </Picture>
      <Slot id="bo-count" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="bo-fix-vote" />

      <Next>
        <NextLesson id="py-floats">
          Why <Code>0.1 + 0.2</Code> is not 0.3, how to compare floats safely, and the exact types Python offers when a
          hair&rsquo;s error is not good enough.
        </NextLesson>
        <p>
          <strong className="font-medium">Decisions and loops.</strong> Comparisons and bools are the raw material of
          every decision a program makes. In Conditions and loops, <Code>if</Code> runs code only when a bool is True
          and <Code>while</Code> repeats code for as long as one is, and the logic you practised here goes straight into
          them.
        </p>
      </Next>
    </>
  );
}
