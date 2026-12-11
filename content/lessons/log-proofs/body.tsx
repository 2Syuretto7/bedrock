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
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { EuclidPrimes } from "@/components/viz/lazy";

/** Logic and first proofs, lesson 6: proofs in words, directly, by contradiction and by cases. */
export default function Body() {
  return (
    <>
      <p>
        Most theorems say something about every number at once, and so have the form{" "}
        <Tex>{"\\forall x\\, (P(x) \\to Q(x))"}</Tex>. No list of examples proves one, however long, as the last lesson
        showed. This lesson gives the four common ways to prove one, which are the subproof rules of Proofs line by line
        written out in words, and the one way to disprove one.
      </p>

      <h2 className="text-h4">Direct proof and the contrapositive</h2>
      <p>
        A proof in words is a Fitch proof written for people: the same steps, with the routine lines left out and a
        reason for every step that is not routine.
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
      <Principle name="If and only if">
        <p>
          To prove <Tex>{"P \\leftrightarrow Q"}</Tex>, prove <Tex>{"P \\to Q"}</Tex> and <Tex>{"Q \\to P"}</Tex>, each
          by whichever method suits it. That <Tex>{"n"}</Tex> is even if and only if <Tex>{"n^2"}</Tex> is even takes
          the converse just above, proved directly in one line, and the example, proved through the contrapositive.
        </p>
      </Principle>
      <Slot id="pf-direct" />

      <h2 className="text-h4">Proof by contradiction</h2>
      <Definition term="Proof by contradiction">
        <p>
          To prove a statement <Tex>{"S"}</Tex>, assume <Tex>{"\\lnot S"}</Tex> and reach a contradiction: some
          statement and its negation, both true. A true assumption cannot lead to a contradiction, so{" "}
          <Tex>{"\\lnot S"}</Tex> is false, and <Tex>{"S"}</Tex> is true. It suits statements that say something does
          not exist, or never runs out.
        </p>
      </Definition>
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
        Here it is ¬I: assume the statement, that such a fraction exists, reach <Tex>{"\\bot"}</Tex>, and conclude its
        negation. IP is the same move for a statement that is not itself a negation: assume its negation and reach{" "}
        <Tex>{"\\bot"}</Tex>, as in the next proof, which is Euclid&rsquo;s, from about 300 BCE.
      </p>
      <Theorem name="There are infinitely many primes">
        <p>No finite list holds every prime.</p>
      </Theorem>
      <Proof>
        <p>
          Suppose, for a contradiction, that <Tex>{"p_1, p_2, \\ldots, p_k"}</Tex> are all the primes. Let{" "}
          <Tex>{"N = p_1 p_2 \\cdots p_k + 1"}</Tex>. As <Tex>{"N \\ge 2"}</Tex>, it has a prime factor <Tex>{"q"}</Tex>
          , its smallest factor above 1, and <Tex>{"q"}</Tex> is on the list, since the list holds every prime. Then{" "}
          <Tex>{"q"}</Tex> divides both <Tex>{"N"}</Tex> and <Tex>{"p_1 p_2 \\cdots p_k"}</Tex>, so it divides their
          difference, which is 1. But no prime divides 1, a contradiction. So no finite list holds every prime.
        </p>
      </Proof>
      <Interactive name="Euclid's new prime">
        <p className="text-body text-ink-secondary">
          Choose the primes on the list. Their product plus 1 leaves 1 over on division by each of them, so its prime
          factors are primes the list missed.
        </p>
        <EuclidPrimes />
      </Interactive>
      <Gap>
        <p>
          The proof does not say that <Tex>{"N"}</Tex> is prime. With every prime up to 13 on the list,{" "}
          <Tex>{"N = 30{,}031 = 59 \\times 509"}</Tex>, which is not. It says only that <Tex>{"N"}</Tex> has a prime
          factor that is not on the list, and that is enough.
        </p>
      </Gap>
      <Slot id="pf-contradiction" />

      <h2 className="text-h4">Cases and counterexamples</h2>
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
      <Slot id="pf-cases" />

      <Next>
        <NextLesson id="py-sets">
          Python in depth starts here, with sets: each value kept once, and found at once, however many a set holds.
        </NextLesson>
        <p>
          <strong className="font-medium">Induction.</strong> Some statements about every whole number are proved a step
          at a time: true for 0, and true for <Tex>{"n + 1"}</Tex> whenever it is true for <Tex>{"n"}</Tex>. Proof by
          induction comes in Discrete maths and proof, after Python in depth, with sets, functions and relations, all
          written with the quantifiers of For all and there exists.
        </p>
        <p>
          <strong className="font-medium">Proof from here on.</strong> The theorems of the Mathematics track come with
          proofs, and its questions ask for proofs graded against a rubric. Contradiction and cases come back throughout
          it, wherever something must be shown not to exist, or a sign split on.
        </p>
      </Next>
    </>
  );
}
