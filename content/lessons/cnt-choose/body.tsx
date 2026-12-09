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
import { PascalTriangle } from "@/components/viz/lazy";

/** Counting and chance, lesson 3: combinations and Pascal's triangle. */
export default function Body() {
  return (
    <>
      <p>
        A club of ten sends three of its members to a meeting. Filling three posts in order from ten people would be{" "}
        <Tex>{"10 \\times 9 \\times 8 = 720"}</Tex> ways, but here there are no posts: Asha, Bilal and Chen are the same
        three as Chen, Asha and Bilal. Counting choices where order does not matter means counting each group once,
        however many orders it could be listed in.
      </p>

      <h2 className="text-h4">Choices without order</h2>
      <Definition term="Combination">
        <p>
          A combination of <Tex>{"k"}</Tex> things from <Tex>{"n"}</Tex> different things is a choice of{" "}
          <Tex>{"k"}</Tex> of them in which order does not matter: a subset of size <Tex>{"k"}</Tex>. The number of them
          is written <Tex>{"\\binom{n}{k}"}</Tex>, or <Tex>{"C(n, k)"}</Tex>, and read &ldquo;<Tex>{"n"}</Tex> choose{" "}
          <Tex>{"k"}</Tex>&rdquo;.
        </p>
      </Definition>
      <Theorem name="Counting combinations">
        <p>
          For whole numbers <Tex>{"0 \\le k \\le n"}</Tex>,{" "}
          <Tex>{"\\displaystyle \\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Count the ways to fill <Tex>{"k"}</Tex> places in order from the <Tex>{"n"}</Tex> things in two ways. Done
          directly, there are <Tex>{"\\frac{n!}{(n-k)!}"}</Tex>. Done in two stages, first choose which <Tex>{"k"}</Tex>{" "}
          things will be used, in <Tex>{"\\binom{n}{k}"}</Tex> ways, and then put those <Tex>{"k"}</Tex> in order, in{" "}
          <Tex>{"k!"}</Tex> ways whichever they were. By the product rule that is{" "}
          <Tex>{"\\binom{n}{k} \\times k!"}</Tex>. Both count the same arrangements, so{" "}
          <Tex>{"\\binom{n}{k} \\times k! = \\frac{n!}{(n-k)!}"}</Tex>, and dividing by <Tex>{"k!"}</Tex> gives the
          formula.
        </p>
      </Proof>
      <Example name="Three of ten">
        <p>
          The club can send <Tex>{"\\binom{10}{3} = \\frac{720}{3!} = \\frac{720}{6} = 120"}</Tex> different groups of
          three: each group was counted <Tex>{"3! = 6"}</Tex> times among the 720 ordered choices. At the ends,{" "}
          <Tex>{"\\binom{n}{0} = \\binom{n}{n} = 1"}</Tex>, as there is one way to choose nothing and one way to choose
          everything, which is what <Tex>{"0! = 1"}</Tex> makes the formula say.
        </p>
      </Example>
      <Principle name="Choosing is leaving out">
        <p>
          Choosing the <Tex>{"k"}</Tex> who go is the same as choosing the <Tex>{"n - k"}</Tex> who stay, so{" "}
          <Tex>{"\\binom{n}{k} = \\binom{n}{n-k}"}</Tex>. Ten people can send seven to the meeting in{" "}
          <Tex>{"\\binom{10}{7} = 120"}</Tex> ways, the same as three. The formula agrees: swapping <Tex>{"k"}</Tex> and{" "}
          <Tex>{"n - k"}</Tex> only swaps the two factorials underneath.
        </p>
      </Principle>
      <Gap>
        <p>
          Before counting, ask whether swapping two of the chosen gives something different. A president and a secretary
          from nine is <Tex>{"9 \\times 8 = 72"}</Tex>, as Asha president with Bilal secretary is not Bilal president
          with Asha secretary. Two delegates from nine is <Tex>{"\\binom{9}{2} = 36"}</Tex>, as Asha and Bilal are the
          same pair either way round.
        </p>
      </Gap>
      <Slot id="cc-choose" />
      <Example name="Mixed teams">
        <p>
          A team of two from five women and three from six men is two choices in a row, one from each group, so the
          product rule joins them: <Tex>{"\\binom{5}{2}\\binom{6}{3} = 10 \\times 20 = 200"}</Tex>. Teams of five from
          those eleven with at least one woman are best counted by what is left out: all teams of five, less those of
          men only, <Tex>{"\\binom{11}{5} - \\binom{6}{5} = 462 - 6 = 456"}</Tex>.
        </p>
      </Example>
      <Slot id="cc-team" />
      <Check>
        <p>Six points sit on a circle. How many triangles have three of them as corners?</p>
        <Answer>
          <p>
            A triangle is a choice of three corners, and the order they are picked in does not matter:{" "}
            <Tex>{"\\binom{6}{3} = \\frac{6 \\times 5 \\times 4}{3!} = 20"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Pascal&rsquo;s triangle</h2>
      <p>
        Write the numbers <Tex>{"\\binom{n}{k}"}</Tex> in rows, row <Tex>{"n"}</Tex> holding{" "}
        <Tex>{"\\binom{n}{0}"}</Tex> to <Tex>{"\\binom{n}{n}"}</Tex>, each row centred under the one before. Row 4 is 1,
        4, 6, 4, 1. Every number inside the triangle is the sum of the two just above it.
      </p>
      <Theorem name="Pascal's rule">
        <p>
          For <Tex>{"1 \\le k \\le n - 1"}</Tex>,{" "}
          <Tex>{"\\displaystyle \\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Pick out one of the <Tex>{"n"}</Tex> things and call it <Tex>{"x"}</Tex>. Every choice of <Tex>{"k"}</Tex>{" "}
          things either takes <Tex>{"x"}</Tex> or leaves it out, never both. A choice that takes <Tex>{"x"}</Tex> is
          finished by choosing its other <Tex>{"k - 1"}</Tex> things from the other <Tex>{"n - 1"}</Tex>, in{" "}
          <Tex>{"\\binom{n-1}{k-1}"}</Tex> ways. A choice that leaves <Tex>{"x"}</Tex> out takes all <Tex>{"k"}</Tex> of
          its things from the other <Tex>{"n - 1"}</Tex>, in <Tex>{"\\binom{n-1}{k}"}</Tex> ways. The two cases share
          nothing and cover everything, so by the sum rule they add to <Tex>{"\\binom{n}{k}"}</Tex>.
        </p>
      </Proof>
      <Interactive name="Pascal's triangle">
        <p className="text-body text-ink-secondary">
          Choose a row and a place in it to see the number there, the two above that add to make it, and what the whole
          row adds up to.
        </p>
        <PascalTriangle />
      </Interactive>
      <Slot id="cc-pascal" />

      <h2 className="text-h4">The binomial theorem</h2>
      <Theorem name="The binomial theorem">
        <p>
          For any numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> and whole number <Tex>{"n \\ge 0"}</Tex>,{" "}
          <Tex>{"\\displaystyle (a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Multiplying out <Tex>{"(a + b)(a + b) \\cdots (a + b)"}</Tex>, with <Tex>{"n"}</Tex> brackets, makes one term
          for each way of taking <Tex>{"a"}</Tex> or <Tex>{"b"}</Tex> from every bracket. A term is{" "}
          <Tex>{"a^{n-k} b^k"}</Tex> exactly when <Tex>{"b"}</Tex> was taken from <Tex>{"k"}</Tex> of the brackets and{" "}
          <Tex>{"a"}</Tex> from the rest, and the brackets that give <Tex>{"b"}</Tex> can be chosen in{" "}
          <Tex>{"\\binom{n}{k}"}</Tex> ways. Collecting like terms, <Tex>{"a^{n-k} b^k"}</Tex> appears{" "}
          <Tex>{"\\binom{n}{k}"}</Tex> times, for each <Tex>{"k"}</Tex> from 0 to <Tex>{"n"}</Tex>.
        </p>
      </Proof>
      <Example name="Expanding a power of a bracket">
        <p>
          Row 4 of the triangle gives the coefficients of <Tex>{"(x + 2)^4"}</Tex>, with <Tex>{"a = x"}</Tex> and{" "}
          <Tex>{"b = 2"}</Tex>: <Tex>{"x^4 + 4x^3(2) + 6x^2(2^2) + 4x(2^3) + 2^4 = x^4 + 8x^3 + 24x^2 + 32x + 16"}</Tex>
          . The power of <Tex>{"b"}</Tex> has to be carried into each coefficient: the coefficient of <Tex>{"x^2"}</Tex>{" "}
          is <Tex>{"6 \\times 4 = 24"}</Tex>, not 6.
        </p>
      </Example>
      <Slot id="cc-binomial" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cc-prove" />

      <Next>
        <NextLesson id="prob-chance">
          When every outcome is as likely as every other, the chance of an event is a count of the outcomes in it over a
          count of them all, and those counts are very often combinations: the chance of a hand of cards, or of a
          lottery ticket winning.
        </NextLesson>
        <p>
          <strong className="font-medium">Choosing in a model.</strong> Dropout, a way of training a neural network so
          that it does not lean on any one unit, switches each unit of a layer off at random. A layer of{" "}
          <Tex>{"n"}</Tex> units can lose <Tex>{"k"}</Tex> of them in <Tex>{"\\binom{n}{k}"}</Tex> ways, so training
          visits a different thinned network almost every step.
        </p>
      </Next>
    </>
  );
}
