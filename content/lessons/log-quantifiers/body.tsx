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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { QuantifierGrid } from "@/components/viz/lazy";

/** Logic and first proofs, lesson 5: quantifiers, their negations, and their order. */
export default function Body() {
  return (
    <>
      <p>
        Every sentence so far has been a whole statement, a letter that is true or false. But mathematics is mostly
        about every number or some number: every multiple of 4 is even; some prime is even. This lesson gives such
        sentences their symbols, says how to deny them, and shows what changes when two of them meet. The next lesson
        proves them.
      </p>

      <h2 className="text-h4">Every and some</h2>
      <Definition term="Quantifiers">
        <p>
          A predicate is a statement with a gap for a variable, such as <Tex>{"P(x)"}</Tex>: &ldquo;
          <Tex>{"x"}</Tex> is even&rdquo;, which is true or false once <Tex>{"x"}</Tex> is a particular number. The
          domain is the set of values the variable may take. <Tex>{"\\forall x\\, P(x)"}</Tex>, read &ldquo;for all{" "}
          <Tex>{"x"}</Tex>, <Tex>{"P(x)"}</Tex>&rdquo;, is true when <Tex>{"P(x)"}</Tex> is true for every{" "}
          <Tex>{"x"}</Tex> in the domain. <Tex>{"\\exists x\\, P(x)"}</Tex>, read &ldquo;there exists an{" "}
          <Tex>{"x"}</Tex> such that <Tex>{"P(x)"}</Tex>&rdquo;, is true when it is true for at least one.
        </p>
      </Definition>
      <Example name="Over the domain {1, 2, 3, 4}">
        <p>
          <Tex>{"\\forall x\\, (x < 5)"}</Tex> is true. <Tex>{"\\forall x\\, (x \\text{ is even})"}</Tex> is false,
          because 1 is not even. <Tex>{"\\exists x\\, (x \\text{ is even})"}</Tex> is true, because 2 is, and{" "}
          <Tex>{"\\exists x\\, (x > 4)"}</Tex> is false. The domain matters: over all the whole numbers,{" "}
          <Tex>{"\\forall x\\, (x < 5)"}</Tex> is false.
        </p>
      </Example>
      <p>
        Over a finite domain, Python checks both. <Code>all(…)</Code> is <Code>True</Code> when every value it is given
        is true, which is <Tex>{"\\forall"}</Tex>, and <Code>any(…)</Code> is <Code>True</Code> when at least one is,
        which is <Tex>{"\\exists"}</Tex>. Each takes a comprehension without its square brackets:
      </p>
      <CodeBlock label="quantifiers.py">{`primes = [2, 3, 5, 7, 11, 13]
print(all(p % 2 == 1 for p in primes))
print(any(p % 2 == 0 for p in primes))`}</CodeBlock>
      <CodeBlock label="Printed">{`False
True`}</CodeBlock>
      <p>
        Over an empty domain, <Code>all([])</Code> is <Code>True</Code> and <Code>any([])</Code> is <Code>False</Code>:
        with nothing to check, nothing fails a &ldquo;for all&rdquo;, and nothing passes a &ldquo;there exists&rdquo;.
      </p>
      <Principle name="Every goes with if, some goes with and">
        <p>
          &ldquo;Every prime is odd&rdquo; speaks of primes alone, so it is{" "}
          <Tex>{"\\forall x\\, (\\mathrm{Prime}(x) \\to \\mathrm{Odd}(x))"}</Tex>: whatever <Tex>{"x"}</Tex> is, if it
          is prime, it is odd. &ldquo;Some prime is even&rdquo; is{" "}
          <Tex>{"\\exists x\\, (\\mathrm{Prime}(x) \\land \\mathrm{Even}(x))"}</Tex>: one <Tex>{"x"}</Tex> that is both.
        </p>
      </Principle>
      <Gap>
        <p>
          Swap the connectives and the meaning goes wrong.{" "}
          <Tex>{"\\forall x\\, (\\mathrm{Prime}(x) \\land \\mathrm{Odd}(x))"}</Tex> says everything is an odd prime, and{" "}
          <Tex>{"\\exists x\\, (\\mathrm{Prime}(x) \\to \\mathrm{Even}(x))"}</Tex> is made true by 9, which is not
          prime, since an if with a false if part is true.
        </p>
      </Gap>
      <Principle name="Examples and counterexamples">
        <p>
          One counterexample shows that <Tex>{"\\forall x\\, P(x)"}</Tex> is false, and one example shows that{" "}
          <Tex>{"\\exists x\\, P(x)"}</Tex> is true. But no number of examples shows that{" "}
          <Tex>{"\\forall x\\, P(x)"}</Tex> is true over an infinite domain, however many a program checks:{" "}
          <Tex>{"n^2 + n + 41"}</Tex> is prime for every <Tex>{"n"}</Tex> from 0 to 39, and not for{" "}
          <Tex>{"n = 40"}</Tex>, where it is <Tex>{"41^2"}</Tex>.
        </p>
      </Principle>
      <Slot id="pf-all-some" />

      <h2 className="text-h4">Negating a quantifier</h2>
      <Theorem name="A not swaps the quantifier">
        <p>
          Over any domain, <Tex>{"\\lnot \\forall x\\, P(x)"}</Tex> is equivalent to{" "}
          <Tex>{"\\exists x\\, \\lnot P(x)"}</Tex>, and <Tex>{"\\lnot \\exists x\\, P(x)"}</Tex> to{" "}
          <Tex>{"\\forall x\\, \\lnot P(x)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\forall x\\, P(x)"}</Tex> is false exactly when <Tex>{"P(a)"}</Tex> fails for at least one{" "}
          <Tex>{"a"}</Tex> in the domain, which is to say <Tex>{"\\lnot P(a)"}</Tex> holds for some <Tex>{"a"}</Tex>:{" "}
          <Tex>{"\\exists x\\, \\lnot P(x)"}</Tex>. For the second, use the first with <Tex>{"\\lnot P"}</Tex> in place
          of <Tex>{"P"}</Tex>: <Tex>{"\\lnot \\forall x\\, \\lnot P(x)"}</Tex> is{" "}
          <Tex>{"\\exists x\\, \\lnot\\lnot P(x)"}</Tex>, that is <Tex>{"\\exists x\\, P(x)"}</Tex>. Negating both
          sides, <Tex>{"\\forall x\\, \\lnot P(x)"}</Tex> is <Tex>{"\\lnot \\exists x\\, P(x)"}</Tex>.
        </p>
      </Proof>
      <p>
        In words: &ldquo;not every <Tex>{"x"}</Tex> has it&rdquo; means some <Tex>{"x"}</Tex> lacks it, and &ldquo;no{" "}
        <Tex>{"x"}</Tex> has it&rdquo; means every <Tex>{"x"}</Tex> lacks it. Once the not is past the quantifier, the
        laws of If, only if and equivalence carry it inside: De Morgan&rsquo;s laws for and and or, and{" "}
        <Tex>{"\\lnot (P \\to Q) \\equiv P \\land \\lnot Q"}</Tex> for an if.
      </p>
      <Example name="Denying “every prime is odd”">
        <p>
          <Tex>{"\\lnot \\forall x\\, (\\mathrm{Prime}(x) \\to \\mathrm{Odd}(x))"}</Tex> is{" "}
          <Tex>{"\\exists x\\, \\lnot (\\mathrm{Prime}(x) \\to \\mathrm{Odd}(x))"}</Tex>, which is{" "}
          <Tex>{"\\exists x\\, (\\mathrm{Prime}(x) \\land \\lnot \\mathrm{Odd}(x))"}</Tex>: some prime is not odd. The
          number 2 makes it true, so &ldquo;every prime is odd&rdquo; is false.
        </p>
      </Example>
      <Gap>
        <p>
          The negation of &ldquo;every prime is odd&rdquo; is &ldquo;some prime is not odd&rdquo;. It is not
          &ldquo;every prime is even&rdquo;, which is false as well. A sentence and its negation are never both false; a
          sentence and its opposite can be.
        </p>
      </Gap>
      <Check>
        <p>
          A tester claims that every request to the server is answered within a second. Write the claim with{" "}
          <Tex>{"R(q)"}</Tex> for &ldquo;<Tex>{"q"}</Tex> is a request&rdquo; and <Tex>{"F(q)"}</Tex> for &ldquo;
          <Tex>{"q"}</Tex> is answered within a second&rdquo;, then write its negation, in symbols and in words.
        </p>
        <Answer>
          <p>
            <Tex>{"\\forall q\\, (R(q) \\to F(q))"}</Tex>. Its negation is{" "}
            <Tex>{"\\exists q\\, (R(q) \\land \\lnot F(q))"}</Tex>: some request takes longer than a second. One slow
            request in the logs refutes the claim; a million fast ones never prove it.
          </p>
        </Answer>
      </Check>
      <Slot id="pf-negate" />

      <h2 className="text-h4">Order matters</h2>
      <p>
        With two quantifiers, the order changes the meaning. Over the whole numbers 0, 1, 2, …,{" "}
        <Tex>{"\\forall x\\, \\exists y\\, (y > x)"}</Tex> says every number has a bigger one, which is true.{" "}
        <Tex>{"\\exists y\\, \\forall x\\, (y > x)"}</Tex> says one number is bigger than every number, itself included,
        which is false.
      </p>
      <Principle name="Read nested quantifiers from the left">
        <p>
          In <Tex>{"\\forall x\\, \\exists y"}</Tex>, the <Tex>{"y"}</Tex> is chosen after <Tex>{"x"}</Tex>, so it may
          depend on <Tex>{"x"}</Tex>: for <Tex>{"y > x"}</Tex>, <Tex>{"y = x + 1"}</Tex> serves. In{" "}
          <Tex>{"\\exists y\\, \\forall x"}</Tex>, one <Tex>{"y"}</Tex> is chosen first and must serve every{" "}
          <Tex>{"x"}</Tex>. Two quantifiers of the same kind can swap freely: <Tex>{"\\forall x\\, \\forall y"}</Tex> is{" "}
          <Tex>{"\\forall y\\, \\forall x"}</Tex>, and <Tex>{"\\exists x\\, \\exists y"}</Tex> is{" "}
          <Tex>{"\\exists y\\, \\exists x"}</Tex>.
        </p>
      </Principle>
      <Theorem name="One y for all is a y for each">
        <p>
          For any relation <Tex>{"L"}</Tex> on any domain, <Tex>{"\\exists y\\, \\forall x\\, L(x, y)"}</Tex> implies{" "}
          <Tex>{"\\forall x\\, \\exists y\\, L(x, y)"}</Tex>. The converse can fail.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"b"}</Tex> be a <Tex>{"y"}</Tex> with <Tex>{"L(x, b)"}</Tex> for every <Tex>{"x"}</Tex>. Then for
          any <Tex>{"x"}</Tex>, <Tex>{"b"}</Tex> itself is a <Tex>{"y"}</Tex> with <Tex>{"L(x, y)"}</Tex>, so{" "}
          <Tex>{"\\forall x\\, \\exists y\\, L(x, y)"}</Tex>. For the converse, <Tex>{"y > x"}</Tex> on the whole
          numbers makes <Tex>{"\\forall x\\, \\exists y"}</Tex> true and <Tex>{"\\exists y\\, \\forall x"}</Tex> false,
          as above.
        </p>
      </Proof>
      <Interactive name="Every and some on a grid">
        <p className="text-body text-ink-secondary">
          Pick a statement about <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> from 1 to 4, and the order of its quantifiers,
          and see which rows or columns make it true.
        </p>
        <QuantifierGrid />
      </Interactive>
      <p>
        To negate nested quantifiers, move the not in one quantifier at a time, swapping each as it passes:{" "}
        <Tex>{"\\lnot \\forall x\\, \\exists y\\, P(x, y)"}</Tex> is{" "}
        <Tex>{"\\exists x\\, \\lnot \\exists y\\, P(x, y)"}</Tex>, which is{" "}
        <Tex>{"\\exists x\\, \\forall y\\, \\lnot P(x, y)"}</Tex>. So &ldquo;every number has a bigger one&rdquo; is
        denied by &ldquo;some number is at least as big as every number&rdquo;.
      </p>
      <Gap>
        <p>
          Everyday speech hides the order. &ldquo;Everyone has a phone number&rdquo; means each person has their own,{" "}
          <Tex>{"\\forall p\\, \\exists n"}</Tex>; read as <Tex>{"\\exists n\\, \\forall p"}</Tex>, it would mean
          everyone shares one number. Write the quantifiers out and the two cannot be confused.
        </p>
      </Gap>
      <Check>
        <p>
          With <Tex>{"I(b)"}</Tex> for &ldquo;<Tex>{"b"}</Tex> is by an Indian author&rdquo; and <Tex>{"R(s, b)"}</Tex>{" "}
          for &ldquo;<Tex>{"s"}</Tex> has read <Tex>{"b"}</Tex>&rdquo;, write &ldquo;every student has read some book by
          an Indian author&rdquo; in symbols, then negate it, in symbols and in words.
        </p>
        <Answer>
          <p>
            <Tex>{"\\forall s\\, \\exists b\\, (I(b) \\land R(s, b))"}</Tex>. Its negation is{" "}
            <Tex>{"\\exists s\\, \\forall b\\, (I(b) \\to \\lnot R(s, b))"}</Tex>: some student has read no book by an
            Indian author. The not turns the and inside into an if, as <Tex>{"\\lnot (A \\land B)"}</Tex> is{" "}
            <Tex>{"A \\to \\lnot B"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pf-order" />

      <Next>
        <NextLesson id="log-proofs">
          Proofs in words: with every and some in hand, statements about every whole number at once, proved directly,
          through the contrapositive, by contradiction and by cases, and disproved by one counterexample.
        </NextLesson>
        <p>
          <strong className="font-medium">Limits.</strong> The definition of a limit, for every{" "}
          <Tex>{"\\varepsilon > 0"}</Tex> there is an <Tex>{"N"}</Tex>, is two quantifiers in a row, and their order
          matters there as it does here: <Tex>{"N"}</Tex> may depend on <Tex>{"\\varepsilon"}</Tex>, and no single{" "}
          <Tex>{"N"}</Tex> serves every <Tex>{"\\varepsilon"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Specifications.</strong> A program&rsquo;s specification is a{" "}
          <Tex>{"\\forall"}</Tex>, every input gives the right output, and a test suite checks finitely many examples of
          it. A failing test is a counterexample that refutes it; passing tests are examples, and prove only that it was
          not refuted on them.
        </p>
      </Next>
    </>
  );
}
