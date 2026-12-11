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
import { Tex, TexBlock } from "@/components/maths/tex";
import { RecurrenceRoots } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 6: unrolling recurrences, and linear recurrences. */
export default function Body() {
  return (
    <>
      <p>
        A recursive definition tells you how to get each term from the ones before it, which is how a program computes
        it, one step at a time. A closed form tells you the <Tex>{"n"}</Tex>-th term at once, and how fast the terms
        grow, which is what a running time needs. This lesson turns the first into the second, in two ways: unrolling,
        for a term that leans on one before it, and the characteristic equation, for a term that leans on two.
      </p>

      <h2 className="text-h4">Unrolling</h2>
      <Definition term="Recurrence and closed form">
        <p>
          A recurrence is an equation that gives <Tex>{"a_n"}</Tex> in terms of earlier terms, such as{" "}
          <Tex>{"a_n = 2a_{n-1} + 1"}</Tex>; with its first terms it fixes the whole sequence, as a recursive definition
          does. A closed form, or solution, is a formula for <Tex>{"a_n"}</Tex> that needs no earlier terms, such as{" "}
          <Tex>{"a_n = 2^n - 1"}</Tex>.
        </p>
      </Definition>
      <Example name="The towers of Hanoi">
        <p>
          To move a tower of <Tex>{"n"}</Tex> discs to another peg, one disc at a time and never a larger on a smaller,
          move the top <Tex>{"n - 1"}</Tex> to the spare peg, move the largest, and move the <Tex>{"n - 1"}</Tex> back
          on top. So the moves satisfy <Tex>{"H_0 = 0"}</Tex> and <Tex>{"H_n = 2H_{n-1} + 1"}</Tex>. Unroll it, putting
          the rule into itself:
        </p>
        <TexBlock>
          {
            "H_n = 2H_{n-1} + 1 = 4H_{n-2} + 2 + 1 = 8H_{n-3} + 4 + 2 + 1 = \\dots = 2^k H_{n-k} + (2^{k-1} + \\dots + 2 + 1)."
          }
        </TexBlock>
        <p>
          At <Tex>{"k = n"}</Tex> the first term is <Tex>{"2^n H_0 = 0"}</Tex>, and the rest is a geometric series, so{" "}
          <Tex>{"H_n = 2^n - 1"}</Tex>.
        </p>
      </Example>
      <Principle name="Unroll, guess, prove">
        <p>
          Unroll a few steps until the pattern in <Tex>{"k"}</Tex>, the number of steps, is clear. Choose{" "}
          <Tex>{"k"}</Tex> to reach the first term, and add up what has piled up, often a geometric or arithmetic
          series. Then prove the guess by induction, because the dots hide a claim about every <Tex>{"k"}</Tex>. For the
          towers: <Tex>{"H_0 = 0 = 2^0 - 1"}</Tex>, and if <Tex>{"H_n = 2^n - 1"}</Tex> then{" "}
          <Tex>{"H_{n+1} = 2(2^n - 1) + 1 = 2^{n+1} - 1"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          A pattern seen in a few terms is a guess, not a proof. The terms <Tex>{"1, 2, 4, 8, 16"}</Tex> fit{" "}
          <Tex>{"2^n"}</Tex>, but they also start the number of regions that the chords between <Tex>{"n + 1"}</Tex>{" "}
          points on a circle cut it into, which is 31, not 32, at the next step. The induction is what makes the guess a
          theorem.
        </p>
      </Gap>
      <Slot id="ur-unroll" />
      <Example name="Halving">
        <p>
          A search that halves its range each step takes <Tex>{"T(n) = T(n/2) + 1"}</Tex> steps, with{" "}
          <Tex>{"T(1) = 0"}</Tex>. For <Tex>{"n = 2^m"}</Tex>, unrolling gives <Tex>{"T(n) = T(n/2^k) + k"}</Tex>, and{" "}
          <Tex>{"k = m"}</Tex> reaches <Tex>{"T(1)"}</Tex>, so <Tex>{"T(n) = m = \\log_2 n"}</Tex>. Recurrences that
          halve are solved first for powers of 2, where every division is exact; other <Tex>{"n"}</Tex> lie between two
          powers of 2, and so do their values.
        </p>
      </Example>
      <Slot id="ur-divide" />
      <Check>
        <p>
          Unroll <Tex>{"a_n = 3a_{n-1}"}</Tex> with <Tex>{"a_0 = 5"}</Tex>, and then <Tex>{"b_n = b_{n-1} + 4"}</Tex>{" "}
          with <Tex>{"b_0 = 5"}</Tex>. Which sequences from earlier are these?
        </p>
        <Answer>
          <p>
            <Tex>{"a_n = 3^k a_{n-k} = 5 \\cdot 3^n"}</Tex>, a geometric sequence, and{" "}
            <Tex>{"b_n = b_{n-k} + 4k = 5 + 4n"}</Tex>, an arithmetic one. Unrolling a recurrence that multiplies gives
            powers; one that adds gives multiples.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Linear recurrences</h2>
      <Definition term="Linear recurrence, characteristic equation">
        <p>
          A linear recurrence of order 2 with constant coefficients is <Tex>{"a_n = r a_{n-1} + s a_{n-2}"}</Tex> for
          fixed numbers <Tex>{"r"}</Tex> and <Tex>{"s"}</Tex>. Its characteristic equation is{" "}
          <Tex>{"x^2 = rx + s"}</Tex>, what you get by asking which powers <Tex>{"a_n = x^n"}</Tex> satisfy it and
          dividing by <Tex>{"x^{n-2}"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Two roots">
        <p>
          If <Tex>{"x^2 = rx + s"}</Tex> has two different roots <Tex>{"\\alpha"}</Tex> and <Tex>{"\\beta"}</Tex>, every
          sequence with <Tex>{"a_n = r a_{n-1} + s a_{n-2}"}</Tex> is <Tex>{"a_n = A\\alpha^n + B\\beta^n"}</Tex>, for
          numbers <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> fixed by <Tex>{"a_0"}</Tex> and <Tex>{"a_1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\alpha^n"}</Tex> satisfies the recurrence, since{" "}
          <Tex>
            {"\\alpha^n = \\alpha^{n-2}\\alpha^2 = \\alpha^{n-2}(r\\alpha + s) = r\\alpha^{n-1} + s\\alpha^{n-2}"}
          </Tex>
          , and so does <Tex>{"\\beta^n"}</Tex>. The rule is linear, so <Tex>{"A\\alpha^n + B\\beta^n"}</Tex> satisfies
          it too, for any <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex>. Choose them so that <Tex>{"A + B = a_0"}</Tex> and{" "}
          <Tex>{"A\\alpha + B\\beta = a_1"}</Tex>, two equations that have a solution because{" "}
          <Tex>{"\\alpha \\ne \\beta"}</Tex>. Then the formula and the sequence agree at 0 and 1 and follow the same
          rule, so by strong induction they agree at every <Tex>{"n"}</Tex>.
        </p>
      </Proof>
      <Example name="Fibonacci in closed form">
        <p>
          <Tex>{"F_n = F_{n-1} + F_{n-2}"}</Tex> has <Tex>{"x^2 = x + 1"}</Tex>, with roots{" "}
          <Tex>{"\\varphi = \\tfrac{1 + \\sqrt5}{2} \\approx 1.618"}</Tex> and{" "}
          <Tex>{"\\psi = \\tfrac{1 - \\sqrt5}{2} \\approx -0.618"}</Tex>. From <Tex>{"F_0 = 0"}</Tex> and{" "}
          <Tex>{"F_1 = 1"}</Tex>, <Tex>{"A + B = 0"}</Tex> and <Tex>{"A\\varphi + B\\psi = 1"}</Tex>, so{" "}
          <Tex>{"A = -B = 1/\\sqrt5"}</Tex>:
        </p>
        <TexBlock>{"F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt5}."}</TexBlock>
        <p>
          Every <Tex>{"F_n"}</Tex> is a whole number, though the formula is full of <Tex>{"\\sqrt5"}</Tex>. Since{" "}
          <Tex>{"|\\psi| < 1"}</Tex>, the <Tex>{"\\psi^n"}</Tex> term shrinks away, so <Tex>{"F_n"}</Tex> grows like{" "}
          <Tex>{"\\varphi^n"}</Tex>: each term is about 1.618 times the last.
        </p>
      </Example>
      <Principle name="A repeated root">
        <p>
          When the two roots are the same, <Tex>{"\\alpha"}</Tex> twice, the powers give only one solution, and{" "}
          <Tex>{"n\\alpha^n"}</Tex> supplies the second: <Tex>{"a_n = (A + Bn)\\alpha^n"}</Tex>. The method works the
          same for higher orders, a cubic for a term that leans on three before it, and with a root of each.
        </p>
      </Principle>
      <Interactive name="Roots and terms">
        <p className="text-body text-ink-secondary">
          Choose a recurrence and set its first two terms. The visual solves the characteristic equation, fits the
          closed form to <Tex>{"a_0"}</Tex> and <Tex>{"a_1"}</Tex>, and lists the first ten terms both ways. Try the
          repeated root, and the recurrence whose roots are complex.
        </p>
        <RecurrenceRoots />
      </Interactive>
      <Gap>
        <p>
          The method needs every term to be a fixed multiple of earlier terms and nothing else.{" "}
          <Tex>{"a_n = 2a_{n-1} + 1"}</Tex> has a constant added, and its solutions are not powers. Shift it first: the
          constant sequence <Tex>{"-1"}</Tex> satisfies it, and <Tex>{"b_n = a_n + 1"}</Tex> then satisfies{" "}
          <Tex>{"b_n = 2b_{n-1}"}</Tex>, which the method solves.
        </p>
      </Gap>
      <Slot id="lr-roots" />
      <Check>
        <p>
          Which recurrence <Tex>{"a_n = r a_{n-1} + s a_{n-2}"}</Tex> has <Tex>{"a_n = 4^n - (-1)^n"}</Tex> as a
          solution, and what are its first two terms?
        </p>
        <Answer>
          <p>
            Its characteristic equation has roots 4 and <Tex>{"-1"}</Tex>, so it is{" "}
            <Tex>{"(x - 4)(x + 1) = x^2 - 3x - 4 = 0"}</Tex>, that is <Tex>{"x^2 = 3x + 4"}</Tex>, and the recurrence is{" "}
            <Tex>{"a_n = 3a_{n-1} + 4a_{n-2}"}</Tex>. The terms start <Tex>{"a_0 = 0"}</Tex> and <Tex>{"a_1 = 5"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="rc-prove" />

      <Next>
        <NextLesson id="dm-bezout">
          Bézout&rsquo;s identity: Euclid&rsquo;s algorithm, itself a recurrence on remainders, run backwards to write
          the greatest common divisor of two numbers as a combination of them, and the proof that factorising into
          primes can be done in only one way.
        </NextLesson>
        <p>
          <strong className="font-medium">Running times.</strong> An algorithm that splits its input and calls itself
          has a running time given by a recurrence, and unrolling it is how the running times of binary search and merge
          sort are found.
        </p>
      </Next>
    </>
  );
}
