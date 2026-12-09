import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { LikeTerms } from "@/components/viz/lazy";

/** Algebra, lesson 1: expressions, substitution and collecting like terms. */
export default function Body() {
  return (
    <>
      <p>
        Try this on a friend. Think of a whole number. Add the next whole number up. Add 9. Now take away twice the
        number you first thought of. Whatever they chose, the answer is 10. Checking a few numbers shows that it works;
        it cannot show that it always works, because there are infinitely many numbers to check. Algebra can, in one
        line, and by the end of this lesson you will have written that line.
      </p>

      <h2 className="text-h4">Letters for numbers</h2>
      <p>
        The trick works for every number, so to talk about every number at once we give it a name. Call the number{" "}
        <Tex>{"n"}</Tex>. Then the next one up is <Tex>{"n + 1"}</Tex>, twice it is <Tex>{"2n"}</Tex>, and the whole
        trick is <Tex>{"n + (n + 1) + 9 - 2n"}</Tex>. A letter used like this is a variable, exactly as in Python: a
        name that stands for a number.
      </p>
      <Definition term="Expression">
        <p>
          An <em>expression</em> is a calculation with letters standing for some of its numbers, such as{" "}
          <Tex>{"3x^2 - 2x + 4"}</Tex>. Its <em>terms</em> are the parts added or taken away: here <Tex>{"3x^2"}</Tex>,{" "}
          <Tex>{"-2x"}</Tex> and <Tex>{"4"}</Tex>, each keeping the sign in front of it. The number multiplying the
          letters in a term is its <em>coefficient</em>: 3 in <Tex>{"3x^2"}</Tex> and <Tex>{"-2"}</Tex> in{" "}
          <Tex>{"-2x"}</Tex>.
        </p>
      </Definition>
      <p>
        Algebra leaves out the multiplication sign wherever it can. <Tex>{"3x"}</Tex> means <Tex>{"3 \\times x"}</Tex>,{" "}
        <Tex>{"ab"}</Tex> means <Tex>{"a \\times b"}</Tex>, and <Tex>{"x^2"}</Tex> means <Tex>{"x \\times x"}</Tex>. The
        number comes first, so we write <Tex>{"3x"}</Tex>, never <Tex>{"x3"}</Tex>, and a coefficient of 1 is left out:{" "}
        <Tex>{"1x"}</Tex> is just <Tex>{"x"}</Tex>. Division is usually written as a fraction, so{" "}
        <Tex>{"\\frac{x}{2}"}</Tex> is half of <Tex>{"x"}</Tex>.
      </p>
      <Example name="From words to an expression">
        <p>
          &ldquo;Five more than twice a number&rdquo; is <Tex>{"2n + 5"}</Tex>. &ldquo;Twice the sum of a number and
          five&rdquo; is <Tex>{"2(n + 5)"}</Tex>: the bracket says the adding happens first. The two sound alike and are
          different, as <Tex>{"n = 1"}</Tex> shows: 7 and 12.
        </p>
      </Example>
      <Slot id="ex-words" />

      <h2 className="text-h4">Putting numbers in</h2>
      <p>
        To <em>substitute</em> is to put a number in place of a letter and work the expression out, with the usual order
        of operations: brackets, then powers, then multiplying and dividing, then adding and taking away. Write the
        multiplication signs back in as you do it.
      </p>
      <Example name="Substituting">
        <p>
          With <Tex>{"x = 4"}</Tex>, <Tex>{"3x^2 - 2x + 4 = 3 \\times 16 - 8 + 4 = 44"}</Tex>. The power belongs to{" "}
          <Tex>{"x"}</Tex> alone, so square first and then multiply by 3. Squaring <Tex>{"3x"}</Tex> would give{" "}
          <Tex>{"(3x)^2 = 144"}</Tex>, a different expression.
        </p>
      </Example>
      <Gap>
        <p>
          When the number is negative, put it in brackets. With <Tex>{"x = -3"}</Tex>, <Tex>{"x^2 = (-3)^2 = 9"}</Tex>,
          but <Tex>{"-x^2 = -(x^2) = -9"}</Tex>, because the power comes before the minus in front. Python agrees:{" "}
          <Code>-x ** 2</Code> is <Code>-9</Code> when <Code>x</Code> is <Code>-3</Code>.
        </p>
      </Gap>
      <TryIt id="ex-try-minus">
        <p>Three ways to square with a minus sign about. Predict the three numbers, then run it.</p>
      </TryIt>
      <Check>
        <p>
          Work out <Tex>{"2a^2 - 3b"}</Tex> when <Tex>{"a = -2"}</Tex> and <Tex>{"b = 4"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"-4"}</Tex>. First <Tex>{"a^2 = (-2)^2 = 4"}</Tex>, so <Tex>{"2a^2 = 8"}</Tex>; then{" "}
            <Tex>{"3b = 12"}</Tex>, and <Tex>{"8 - 12 = -4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-substitute" />

      <h2 className="text-h4">Like terms</h2>
      <p>
        Back to the trick: <Tex>{"n + (n + 1) + 9 - 2n"}</Tex>. Some of its terms are the same kind of thing. Three are
        multiples of <Tex>{"n"}</Tex>, and two are plain numbers. Terms of the same kind can be added into one.
      </p>
      <Definition term="Like terms">
        <p>
          Terms are <em>like terms</em> when they have exactly the same letters, each to the same power, so that only
          their coefficients differ. <Tex>{"4x"}</Tex> and <Tex>{"-x"}</Tex> are like terms; so are <Tex>{"3ab"}</Tex>{" "}
          and <Tex>{"5ba"}</Tex>, since <Tex>{"ba = ab"}</Tex>. But <Tex>{"x"}</Tex> and <Tex>{"x^2"}</Tex> are not, and
          neither are <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>.
        </p>
      </Definition>
      <Principle name="Collect like terms by adding their coefficients">
        <p>
          This is the distributive law read backwards: <Tex>{"4x - x = (4 - 1)x = 3x"}</Tex>, and{" "}
          <Tex>{"4x + 3y - x + 5y = 3x + 8y"}</Tex>. Collecting changes how an expression looks, never its value, so the
          simpler form can be used in its place for every value of the letters.
        </p>
      </Principle>
      <p>
        Unlike terms stay apart. <Tex>{"x + x^2"}</Tex> is already as simple as it can be: at <Tex>{"x = 3"}</Tex> the
        two terms are 3 and 9, quite different amounts, and no single term in <Tex>{"x"}</Tex> or <Tex>{"x^2"}</Tex>{" "}
        gives 12 there and the right value everywhere else too.
      </p>
      <Interactive name="Like terms">
        <p className="text-body text-ink-secondary">
          Choose values for the letters and an expression, then sort its terms into kinds. The long form and the
          collected form give the same value whatever numbers you choose.
        </p>
        <LikeTerms />
      </Interactive>
      <Check>
        <p>
          Is <Tex>{"2x + 3"}</Tex> the same expression as <Tex>{"5x"}</Tex>? Try <Tex>{"x = 1"}</Tex>, then{" "}
          <Tex>{"x = 2"}</Tex>.
        </p>
        <Answer>
          <p>
            No. At <Tex>{"x = 1"}</Tex> both give 5, but at <Tex>{"x = 2"}</Tex> they give 7 and 10. One value where two
            expressions agree proves nothing; one value where they differ proves they are different. The 3 is a number,
            not a multiple of <Tex>{"x"}</Tex>, so it cannot join the <Tex>{"2x"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-like" />

      <h2 className="text-h4">Multiplying terms</h2>
      <p>
        Multiplying is different from adding: any two terms can be multiplied, like or not. By the commutative and
        associative laws the numbers can be gathered together and the letters together:
      </p>
      <TexBlock>{"3x \\times 4y = 3 \\times 4 \\times x \\times y = 12xy, \\qquad 2x \\times 5x = 10x^2."}</TexBlock>
      <p>
        Compare <Tex>{"2x + 5x = 7x"}</Tex> with <Tex>{"2x \\times 5x = 10x^2"}</Tex>: adding keeps the kind of term the
        same, multiplying makes a new kind.
      </p>
      <Slot id="ex-multiply" />

      <h2 className="text-h4">Your first proofs in algebra</h2>
      <p>
        The trick from the start is now one line. Collect the terms in <Tex>{"n"}</Tex> and the plain numbers:
      </p>
      <TexBlock>{"n + (n + 1) + 9 - 2n = (1 + 1 - 2)n + (1 + 9) = 0n + 10 = 10."}</TexBlock>
      <p>
        The <Tex>{"n"}</Tex> cancels, so the answer is 10 whatever <Tex>{"n"}</Tex> was. That is a proof: it covers
        every number at once, which no list of examples can. The same idea proves facts about whole numbers.
      </p>
      <Theorem name="Three in a row">
        <p>The sum of three consecutive whole numbers is three times the middle one.</p>
      </Theorem>
      <Proof>
        <p>
          Let the middle number be <Tex>{"n"}</Tex>. Then the three numbers are <Tex>{"n - 1"}</Tex>, <Tex>{"n"}</Tex>{" "}
          and <Tex>{"n + 1"}</Tex>, and collecting like terms,
        </p>
        <TexBlock>{"(n - 1) + n + (n + 1) = 3n + (-1 + 1) = 3n."}</TexBlock>
        <p>
          So the sum is three times the middle number, <Tex>{"n"}</Tex>, for every choice of <Tex>{"n"}</Tex>. In
          particular it is always a multiple of 3.
        </p>
      </Proof>
      <p>
        Two habits make proofs like this work. Name a general number with a letter, never a particular one. And write
        what a word means as an expression: an even number is <Tex>{"2k"}</Tex> for a whole number <Tex>{"k"}</Tex>, and
        an odd number is <Tex>{"2k + 1"}</Tex>. Two different numbers need two different letters, or you have quietly
        assumed they are equal.
      </p>
      <Slot id="ex-proof" />

      <h2 className="text-h4">Expressions in Python</h2>
      <p>
        Python reads an expression with the same order of operations, but it never fills in a missing multiplication:{" "}
        <Code>3x</Code> is a <Code>SyntaxError</Code>, and you must write <Code>3 * x</Code>. Once the names have
        values, Python substitutes them for you, which makes it a quick way to test whether two expressions agree. It
        tests particular values only, so a match is evidence and a mismatch is proof of a mistake, just as with the Try
        it above.
      </p>
      <Slot id="ex-python" />

      <Next>
        <NextLesson id="alg-brackets">
          Expanding a bracket, and putting one back by factorising, are the distributive law used on expressions.
          Together with collecting like terms they are the moves for rewriting any expression into the form you need.
        </NextLesson>
        <p>
          <strong className="font-medium">Equations.</strong> An expression has a value for every number; an equation
          asks which numbers give a particular value. Solving one is a chain of the rewrites you met here, done to both
          sides at once.
        </p>
      </Next>
    </>
  );
}
