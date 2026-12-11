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

/** Logic and first proofs, lesson 5: quantifiers, and the methods of proof in words. */
export default function Body() {
  return (
    <>
      <p>
        Every sentence so far has been a whole statement, a letter that is true or false. But mathematics is mostly
        about every number or some number: every multiple of 4 is even; some prime is even. This lesson gives such
        statements their symbols, and then the four ways mathematicians prove them, which are the subproof rules of the
        last lesson written out in words.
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
      <Principle name="A not swaps the quantifier">
        <p>
          <Tex>{"\\lnot \\forall x\\, P(x)"}</Tex> is equivalent to <Tex>{"\\exists x\\, \\lnot P(x)"}</Tex>, and{" "}
          <Tex>{"\\lnot \\exists x\\, P(x)"}</Tex> to <Tex>{"\\forall x\\, \\lnot P(x)"}</Tex>: &ldquo;not every{" "}
          <Tex>{"x"}</Tex> has it&rdquo; means some <Tex>{"x"}</Tex> lacks it, and &ldquo;no <Tex>{"x"}</Tex> has
          it&rdquo; means every <Tex>{"x"}</Tex> lacks it. With more quantifiers, the not moves in one at a time,
          swapping each as it passes: <Tex>{"\\lnot \\forall x\\, \\exists y\\, P(x, y)"}</Tex> is{" "}
          <Tex>{"\\exists x\\, \\forall y\\, \\lnot P(x, y)"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          The negation of &ldquo;every prime is odd&rdquo; is &ldquo;some prime is not odd&rdquo;, which 2 makes true.
          It is not &ldquo;every prime is even&rdquo;, which is false as well. A statement and its negation are never
          both false; a statement and its opposite can be.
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
      <Slot id="pf-negate" />

      <h2 className="text-h4">Order matters</h2>
      <p>
        With two quantifiers, the order changes the meaning. Over the whole numbers 0, 1, 2, …,{" "}
        <Tex>{"\\forall x\\, \\exists y\\, (y > x)"}</Tex> says every number has a bigger one, which is true.{" "}
        <Tex>{"\\exists y\\, \\forall x\\, (y > x)"}</Tex> says one number is bigger than every number, itself included,
        which is false. In the first, <Tex>{"y"}</Tex> may depend on <Tex>{"x"}</Tex>; in the second, one{" "}
        <Tex>{"y"}</Tex> must serve every <Tex>{"x"}</Tex>.
      </p>
      <Interactive name="Every and some on a grid">
        <p className="text-body text-ink-secondary">
          Pick a statement about <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> from 1 to 4, and the order of its quantifiers,
          and see which rows or columns make it true.
        </p>
        <QuantifierGrid />
      </Interactive>
      <Slot id="pf-order" />

      <h2 className="text-h4">Methods of proof</h2>
      <p>
        A proof in words is a Fitch proof written for people: the same steps, with the routine lines left out and a
        reason for every step that is not routine. Most theorems have the form{" "}
        <Tex>{"\\forall x\\, (P(x) \\to Q(x))"}</Tex>, and there are four common ways to prove one.
      </p>
      <Definition term="Direct proof">
        <p>
          Take an arbitrary <Tex>{"x"}</Tex>, one about which you assume nothing but <Tex>{"P(x)"}</Tex>, and reach{" "}
          <Tex>{"Q(x)"}</Tex>. Since <Tex>{"x"}</Tex> was arbitrary, the same steps work for every <Tex>{"x"}</Tex>, so{" "}
          <Tex>{"\\forall x\\, (P(x) \\to Q(x))"}</Tex>. It is →I, for every <Tex>{"x"}</Tex> at once.
        </p>
      </Definition>
      <Example name="The sum of two odd numbers is even">
        <p>
          Let <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> be odd. Then <Tex>{"a = 2m + 1"}</Tex> and <Tex>{"b = 2n + 1"}</Tex>{" "}
          for some whole numbers <Tex>{"m"}</Tex> and <Tex>{"n"}</Tex>, so{" "}
          <Tex>{"a + b = 2m + 2n + 2 = 2(m + n + 1)"}</Tex>, which is even.
        </p>
      </Example>
      <Definition term="Proof by contrapositive">
        <p>
          <Tex>{"P \\to Q"}</Tex> is equivalent to its contrapositive, <Tex>{"\\lnot Q \\to \\lnot P"}</Tex>, so it is
          enough to take an <Tex>{"x"}</Tex> for which <Tex>{"Q(x)"}</Tex> is false and show that <Tex>{"P(x)"}</Tex> is
          false. It helps when <Tex>{"\\lnot Q"}</Tex> gives you more to work with than <Tex>{"P"}</Tex> does.
        </p>
      </Definition>
      <Example name="If n² is even, then n is even">
        <p>
          The contrapositive is: if <Tex>{"n"}</Tex> is odd, then <Tex>{"n^2"}</Tex> is odd. Let{" "}
          <Tex>{"n = 2k + 1"}</Tex>. Then <Tex>{"n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1"}</Tex>, which is odd. So
          whenever <Tex>{"n^2"}</Tex> is even, <Tex>{"n"}</Tex> is even.
        </p>
      </Example>
      <Gap>
        <p>
          Showing that if <Tex>{"n"}</Tex> is even then <Tex>{"n^2"}</Tex> is even proves the converse, which is true
          but a different statement. A proof of the converse proves nothing about the original.
        </p>
      </Gap>
      <Slot id="pf-direct" />

      <Theorem name="√2 is irrational">
        <p>
          There are no whole numbers <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>, with <Tex>{"q \\ne 0"}</Tex>, such that{" "}
          <Tex>{"\\left(\\frac{p}{q}\\right)^2 = 2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose, for a contradiction, that there are such <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>. Dividing both by any
          factor they share, we may take <Tex>{"\\frac{p}{q}"}</Tex> in its simplest form, as every fraction can be
          written. Then <Tex>{"p^2 = 2q^2"}</Tex>, so <Tex>{"p^2"}</Tex> is even, and by the example above,{" "}
          <Tex>{"p"}</Tex> is even: <Tex>{"p = 2r"}</Tex>. Then <Tex>{"4r^2 = 2q^2"}</Tex>, so <Tex>{"q^2 = 2r^2"}</Tex>{" "}
          is even, and <Tex>{"q"}</Tex> is even too. Both are even, so <Tex>{"\\frac{p}{q}"}</Tex> was not in its
          simplest form, which contradicts how it was chosen. So no such fraction exists.
        </p>
      </Proof>
      <p>
        That is proof by contradiction. Here it is ¬I: assume the statement, that such a fraction exists, reach{" "}
        <Tex>{"\\bot"}</Tex>, and conclude its negation. IP is the same move for a statement that is not itself a
        negation: assume its negation and reach <Tex>{"\\bot"}</Tex>. It suits statements that say something does not
        exist, or never runs out, such as Euclid&rsquo;s proof that there are infinitely many primes.
      </p>
      <Definition term="Proof by cases">
        <p>
          When the possibilities split into cases that cover all of them, such as <Tex>{"n"}</Tex> even or{" "}
          <Tex>{"n"}</Tex> odd, prove the conclusion in each case. It is ∨E. The cases must cover everything: a proof
          for <Tex>{"n"}</Tex> even alone proves nothing about odd <Tex>{"n"}</Tex>. The law of total probability splits
          outcomes in the same way, into cases with no overlap and nothing left out.
        </p>
      </Definition>
      <Example name="A square leaves 0 or 1 over on division by 4">
        <p>
          If <Tex>{"n"}</Tex> is even, <Tex>{"n = 2k"}</Tex> and <Tex>{"n^2 = 4k^2"}</Tex>, which leaves 0. If{" "}
          <Tex>{"n"}</Tex> is odd, <Tex>{"n = 2k + 1"}</Tex> and <Tex>{"n^2 = 4(k^2 + k) + 1"}</Tex>, which leaves 1.
          Every whole number is even or odd, so the two cases cover them all.
        </p>
      </Example>
      <Principle name="Disproof">
        <p>
          To show that a &ldquo;for all&rdquo; is false, give one counterexample, and check that it is one. Nothing more
          is needed: no proof of a general pattern, and no second example.
        </p>
      </Principle>
      <Check>
        <p>
          Prove or disprove: for all integers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, if <Tex>{"a^2 = b^2"}</Tex>, then{" "}
          <Tex>{"a = b"}</Tex>.
        </p>
        <Answer>
          <p>
            False: <Tex>{"a = 2"}</Tex> and <Tex>{"b = -2"}</Tex> give <Tex>{"a^2 = b^2 = 4"}</Tex>, yet{" "}
            <Tex>{"a \\ne b"}</Tex>. Over the whole numbers 0, 1, 2, … it is true: <Tex>{"a^2 = b^2"}</Tex> gives{" "}
            <Tex>{"(a - b)(a + b) = 0"}</Tex>, so <Tex>{"a = b"}</Tex> or <Tex>{"a = -b"}</Tex>, and{" "}
            <Tex>{"a = -b"}</Tex> with neither negative means both are 0. The domain decides.
          </p>
        </Answer>
      </Check>
      <Slot id="pf-indirect" />

      <Next>
        <NextLesson id="py-sets">
          Python in depth starts here, with sets: each value kept once, and found at once, however many a set holds.
        </NextLesson>
        <p>
          <strong className="font-medium">Induction.</strong> Some statements about every whole number are proved a step
          at a time: true for 0, and true for <Tex>{"n + 1"}</Tex> whenever it is true for <Tex>{"n"}</Tex>. Proof by
          induction comes in Discrete maths and proof, after Python in depth, with sets, functions and relations, all
          written with the quantifiers of this lesson.
        </p>
        <p>
          <strong className="font-medium">Proof from here on.</strong> The theorems of the Mathematics track come with
          proofs, and its questions ask for proofs graded against a rubric. The definition of a limit, for every{" "}
          <Tex>{"\\varepsilon > 0"}</Tex> there is an <Tex>{"N"}</Tex>, is quantifiers in a row, and their order matters
          there as it does here.
        </p>
      </Next>
    </>
  );
}
