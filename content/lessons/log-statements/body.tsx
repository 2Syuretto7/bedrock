import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { TruthTableBuilder } from "@/components/viz/lazy";

/** Logic and first proofs, lesson 1: statements, the connectives and truth tables. */
export default function Body() {
  return (
    <>
      <p>
        Every proof so far has been written in words: this follows from that, so the claim holds. To say when an
        argument really works, the words it is built from need exact meanings. This lesson fixes the meanings of five
        small words, not, and, or, if and if and only if, and gives a way to work out the truth of any sentence built
        from them in every possible case at once.
      </p>

      <h2 className="text-h4">Statements and connectives</h2>
      <Definition term="Statement">
        <p>
          A statement is a sentence that is either true or false, and not both. &ldquo;7 is prime&rdquo; is a true
          statement and &ldquo;12 is odd&rdquo; a false one. A question or a command is not a statement, and nor is{" "}
          <Tex>{"x > 3"}</Tex> until <Tex>{"x"}</Tex> is known. Capital letters such as <Tex>{"P"}</Tex>,{" "}
          <Tex>{"Q"}</Tex> and <Tex>{"R"}</Tex> stand for statements.
        </p>
      </Definition>
      <Definition term="The connectives">
        <p>
          Five connectives build longer statements from shorter ones. Each is defined by when the result is true, given
          only whether its parts are true:
        </p>
      </Definition>
      <Table
        label="The connectives"
        columns={["Written", "Read", "True when"]}
        rows={[
          [<Tex key="n">{"\\lnot P"}</Tex>, "not P", "P is false"],
          [<Tex key="a">{"P \\land Q"}</Tex>, "P and Q", "both are true"],
          [<Tex key="o">{"P \\lor Q"}</Tex>, "P or Q", "at least one is true, both included"],
          [
            <Tex key="i">{"P \\to Q"}</Tex>,
            "if P then Q",
            "P is false or Q is true: it is false only when P is true and Q false",
          ],
          [<Tex key="f">{"P \\leftrightarrow Q"}</Tex>, "P if and only if Q", "P and Q are both true or both false"],
        ]}
      />
      <Example name="English into letters">
        <p>
          Let <Tex>{"P"}</Tex> be &ldquo;the train is late&rdquo; and <Tex>{"Q"}</Tex> be &ldquo;Arnav takes the
          bus&rdquo;. &ldquo;The train is late and Arnav does not take the bus&rdquo; is{" "}
          <Tex>{"P \\land \\lnot Q"}</Tex>. &ldquo;If the train is late, Arnav takes the bus&rdquo; is{" "}
          <Tex>{"P \\to Q"}</Tex>, and &ldquo;Arnav takes the bus exactly when the train is late&rdquo; is{" "}
          <Tex>{"P \\leftrightarrow Q"}</Tex>. &ldquo;It is not true that the train is late and Arnav takes the
          bus&rdquo; is <Tex>{"\\lnot (P \\land Q)"}</Tex>, which is not the same as <Tex>{"\\lnot P \\land Q"}</Tex>:
          the brackets say how much the not covers.
        </p>
      </Example>
      <Gap>
        <p>
          In conversation, &ldquo;tea or coffee?&rdquo; offers one, not both. In mathematics and in Python, or always
          includes both: <Tex>{"P \\lor Q"}</Tex> is true when <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex> are both true. It
          is the same or as in the rule for chance,{" "}
          <Tex>{"P(A \\text{ or } B) = P(A) + P(B) - P(A \\text{ and } B)"}</Tex>, where the outcomes in both are
          counted among the outcomes in either. &ldquo;Exactly one&rdquo; needs its own sentence, such as{" "}
          <Tex>{"\\lnot (P \\leftrightarrow Q)"}</Tex>: the two have different values.
        </p>
      </Gap>
      <Principle name="An if with a false if part">
        <p>
          <Tex>{"P \\to Q"}</Tex> is a promise that <Tex>{"Q"}</Tex> holds whenever <Tex>{"P"}</Tex> does. It is broken
          only when <Tex>{"P"}</Tex> is true and <Tex>{"Q"}</Tex> false. &ldquo;If you score 90, you win a prize&rdquo;
          is kept by a 90 and a prize, and not broken by a 60, with or without a prize; only a 90 with no prize breaks
          it. So when <Tex>{"P"}</Tex> is false, <Tex>{"P \\to Q"}</Tex> counts as true, whatever <Tex>{"Q"}</Tex> is.
        </p>
      </Principle>
      <Slot id="st-meaning" />

      <h2 className="text-h4">Brackets, and the connectives in Python</h2>
      <p>
        A not applies to the smallest piece after it, so <Tex>{"\\lnot P \\land Q"}</Tex> means{" "}
        <Tex>{"(\\lnot P) \\land Q"}</Tex>. Then <Tex>{"\\land"}</Tex> is applied before <Tex>{"\\lor"}</Tex>, and both
        before <Tex>{"\\to"}</Tex> and <Tex>{"\\leftrightarrow"}</Tex>, as multiplication comes before addition. These
        lessons write brackets around every part that has a connective of its own, so nothing rests on remembering the
        order.
      </p>
      <p>
        Python&rsquo;s <Code>not</Code>, <Code>and</Code> and <Code>or</Code> are <Tex>{"\\lnot"}</Tex>,{" "}
        <Tex>{"\\land"}</Tex> and <Tex>{"\\lor"}</Tex>, applied in the same order, so <Code>not a or b</Code> is{" "}
        <Code>(not a) or b</Code>. Python has no arrow, but <Tex>{"P \\to Q"}</Tex> is false in exactly the row where{" "}
        <Code>not p or q</Code> is, and for two booleans, <Code>==</Code> is <Tex>{"\\leftrightarrow"}</Tex>:
      </p>
      <CodeBlock label="connectives.py">{`score_90 = False
prize = True
print(not score_90 or prize)
print(score_90 == prize)`}</CodeBlock>
      <CodeBlock label="Printed">{`True
False`}</CodeBlock>
      <Slot id="st-brackets" />

      <h2 className="text-h4">Truth tables</h2>
      <Definition term="Truth table">
        <p>
          A truth table lists every way of making a sentence&rsquo;s letters true (T) or false (F), one way to a row,
          with the sentence&rsquo;s value in each. Each letter is T or F, two choices apiece, so by the product rule a
          sentence with <Tex>{"n"}</Tex> letters has <Tex>{"2^n"}</Tex> rows. They are written in a fixed order, all T
          first: the first letter is T in the top half of the rows and F in the bottom half, the next letter halves each
          half again, and the last letter alternates T, F, T, F.
        </p>
      </Definition>
      <p>
        The rows can be counted another way too. Choosing which <Tex>{"k"}</Tex> of the <Tex>{"n"}</Tex> letters are
        true picks out a row, so exactly <Tex>{"\\binom{n}{k}"}</Tex> rows have <Tex>{"k"}</Tex> letters true. Each row
        has some number of true letters from 0 to <Tex>{"n"}</Tex>, so by the sum rule{" "}
        <Tex>{"\\binom{n}{0} + \\binom{n}{1} + \\cdots + \\binom{n}{n} = 2^n"}</Tex>, the sum of row <Tex>{"n"}</Tex> of
        Pascal&rsquo;s triangle.
      </p>
      <Slot id="st-rows" />
      <Example name="A column at a time">
        <p>
          To find when <Tex>{"(P \\to Q) \\land \\lnot Q"}</Tex> is true, work from the inside out: a column for{" "}
          <Tex>{"P \\to Q"}</Tex>, then one for <Tex>{"\\lnot Q"}</Tex>, then one for the whole, each worked out from
          columns already there.
        </p>
      </Example>
      <Table
        label="The truth table of (P → Q) ∧ ¬Q"
        columns={["P", "Q", "P → Q", "¬Q", "(P → Q) ∧ ¬Q"]}
        rows={[
          ["T", "T", "T", "F", "F"],
          ["T", "F", "F", "T", "F"],
          ["F", "T", "T", "F", "F"],
          ["F", "F", "T", "T", "T"],
        ]}
      />
      <p>
        The sentence is true in one row only, where <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex> are both false. So whenever{" "}
        <Tex>{"P \\to Q"}</Tex> and <Tex>{"\\lnot Q"}</Tex> both hold, <Tex>{"P"}</Tex> must be false: a pattern of
        reasoning that comes back, with a name, two lessons on.
      </p>
      <Interactive name="A truth table, column by column">
        <p className="text-body text-ink-secondary">
          Pick a sentence and build its truth table a column at a time, each new column worked out from the ones before
          it, until the last column is the whole sentence.
        </p>
        <TruthTableBuilder />
      </Interactive>
      <Definition term="Tautology and contradiction">
        <p>
          A tautology is a sentence that is true in every row of its truth table, such as{" "}
          <Tex>{"P \\lor \\lnot P"}</Tex>: it is true whatever its letters stand for. A contradiction is false in every
          row, such as <Tex>{"P \\land \\lnot P"}</Tex>. Most sentences are neither, true in some rows and false in
          others, so whether they hold depends on the facts.
        </p>
      </Definition>
      <Slot id="st-tables" />
      <Check>
        <p>
          Is <Tex>{"(P \\to Q) \\lor (P \\to \\lnot Q)"}</Tex> a tautology?
        </p>
        <Answer>
          <p>
            Yes. If <Tex>{"P"}</Tex> is false, both ifs are true, as their first part is false. If <Tex>{"P"}</Tex> is
            true, then <Tex>{"P \\to Q"}</Tex> is true when <Tex>{"Q"}</Tex> is, and <Tex>{"P \\to \\lnot Q"}</Tex> when{" "}
            <Tex>{"Q"}</Tex> is false. Either way one side of the or is true, so all four rows are T. Splitting into the
            cases <Tex>{"P"}</Tex> true and <Tex>{"P"}</Tex> false is quicker than writing out the table, and just as
            sure.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="log-conditionals">
          &ldquo;If&rdquo; is the connective that reasoning turns on, and the one most often misread. It compares{" "}
          <Tex>{"P \\to Q"}</Tex> with its converse and its contrapositive, sorts out &ldquo;only if&rdquo;,
          &ldquo;necessary&rdquo; and &ldquo;sufficient&rdquo;, and uses truth tables to show when two sentences say the
          same thing.
        </NextLesson>
        <p>
          <strong className="font-medium">Truth tables in silicon.</strong> A chip is built from gates that compute not,
          and and or on signals that are on or off. Each addition a GPU does while training a model is a truth table
          worked out by such gates, and it does billions of them a second.
        </p>
      </Next>
    </>
  );
}
