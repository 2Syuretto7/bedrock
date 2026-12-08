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
import { Code } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { SigmaSum } from "@/components/viz/lazy";

/** Sequences and series, lesson 3: sigma notation, and rules for working with sums. */
export default function Body() {
  return (
    <>
      <p>
        A sum of a hundred terms takes a line of dots to write, and leaves the reader to guess the pattern. Sigma
        notation writes it exactly, in a few symbols: which term to add, and from where to where. Once sums are written
        that way, they can be handled by rules, split up, scaled and shifted, often without adding a single term.
      </p>

      <h2 className="text-h4">Writing a sum short</h2>
      <Definition term="Sigma notation">
        <p>
          <Tex>{"\\sum_{k=a}^{b} u_k"}</Tex> means the sum of <Tex>{"u_k"}</Tex> for every whole number <Tex>{"k"}</Tex>{" "}
          from <Tex>{"a"}</Tex> to <Tex>{"b"}</Tex>, both included: <Tex>{"u_a + u_{a+1} + \\cdots + u_b"}</Tex>. The
          letter <Tex>{"k"}</Tex> is a counter that lives only inside the sum; any other letter does the same job.
        </p>
      </Definition>
      <Example name="Written out">
        <p>
          <Tex>{"\\sum_{k=1}^{5} k^2 = 1 + 4 + 9 + 16 + 25 = 55"}</Tex>, and{" "}
          <Tex>{"\\sum_{k=3}^{6} (2k + 1) = 7 + 9 + 11 + 13 = 40"}</Tex>. Put each value of <Tex>{"k"}</Tex> into the
          term in turn, then add.
        </p>
      </Example>
      <Principle name="Count the terms">
        <p>
          A sum from <Tex>{"k = a"}</Tex> to <Tex>{"k = b"}</Tex> has <Tex>{"b - a + 1"}</Tex> terms: both ends count,
          as with fenceposts. In Python it is a loop over <Code>range(a, b + 1)</Code> that adds each term to a running
          total, and the same count is why the stop is <Code>b + 1</Code>.
        </p>
      </Principle>
      <Interactive name="Term by term">
        <p className="text-body text-ink-secondary">
          Choose a term and where <Tex>{"k"}</Tex> starts and stops, and see the sum written out with its running total.
        </p>
        <SigmaSum />
      </Interactive>
      <Gap>
        <p>
          Brackets matter. <Tex>{"\\sum_{k=1}^{3} (2k + 1)"}</Tex> adds 3, 5 and 7 to make 15, while{" "}
          <Tex>{"\\sum_{k=1}^{3} 2k + 1"}</Tex> means the sum of 2, 4 and 6, then 1 more, which is 13.
        </p>
      </Gap>
      <Slot id="sg-read" />
      <Check>
        <p>
          Write <Tex>{"\\sum_{k=1}^{4} (k^2 + 1)"}</Tex> out in full, and add it up.
        </p>
        <Answer>
          <p>2 + 5 + 10 + 17 = 34.</p>
        </Answer>
      </Check>
      <Slot id="sg-count" />

      <h2 className="text-h4">Rules for sums</h2>
      <Principle name="Constants out, sums split">
        <p>
          Adding is done term by term, so a common factor comes outside the sum, and a sum of two parts splits into two
          sums: <Tex>{"\\sum (c\\,u_k) = c \\sum u_k"}</Tex> and{" "}
          <Tex>{"\\sum (u_k + v_k) = \\sum u_k + \\sum v_k"}</Tex>, over the same values of <Tex>{"k"}</Tex>. A constant
          added on every term adds itself once a term: <Tex>{"\\sum_{k=1}^{n} c = nc"}</Tex>.
        </p>
      </Principle>
      <Principle name="Two standard sums">
        <p>
          From the arithmetic series, <Tex>{"\\sum_{k=1}^{n} k = \\dfrac{n(n + 1)}{2}"}</Tex>. And the squares add to{" "}
          <Tex>{"\\sum_{k=1}^{n} k^2 = \\dfrac{n(n + 1)(2n + 1)}{6}"}</Tex>, proved below. With the rules, these two
          work out the sum of any quadratic in <Tex>{"k"}</Tex>.
        </p>
      </Principle>
      <Example name="A quadratic term">
        <p>
          <Tex>{"\\sum_{k=1}^{10} (3k^2 - 2k) = 3\\sum_{k=1}^{10} k^2 - 2\\sum_{k=1}^{10} k"}</Tex>, which is{" "}
          <Tex>{"3 \\times 385 - 2 \\times 55 = 1045"}</Tex>, since{" "}
          <Tex>{"\\tfrac{10 \\times 11 \\times 21}{6} = 385"}</Tex>.
        </p>
      </Example>
      <Slot id="sr-rules" />

      <h2 className="text-h4">Sums that telescope</h2>
      <Principle name="A chain that cancels">
        <p>
          When each term is a difference <Tex>{"f(k + 1) - f(k)"}</Tex>, the second part of each term cancels the first
          part of the term before, like the sections of a closing telescope. Everything goes but the two ends:{" "}
          <Tex>{"\\sum_{k=1}^{n} \\big(f(k + 1) - f(k)\\big) = f(n + 1) - f(1)"}</Tex>.
        </p>
      </Principle>
      <Example name="Squares in a chain">
        <p>
          <Tex>{"\\sum_{k=1}^{n} \\big((k + 1)^2 - k^2\\big) = (n + 1)^2 - 1"}</Tex>. Each term is also{" "}
          <Tex>{"2k + 1"}</Tex>, so this says <Tex>{"\\sum_{k=1}^{n} (2k + 1) = n^2 + 2n"}</Tex>, found without adding
          anything up.
        </p>
      </Example>
      <Theorem name="The sum of the first n squares">
        <p>
          <Tex>{"\\sum_{k=1}^{n} k^2 = \\dfrac{n(n + 1)(2n + 1)}{6}"}</Tex> for every positive whole number{" "}
          <Tex>{"n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Telescope cubes. On the one hand <Tex>{"\\sum_{k=1}^{n} \\big((k + 1)^3 - k^3\\big) = (n + 1)^3 - 1"}</Tex>.
          On the other, expanding, each term is <Tex>{"3k^2 + 3k + 1"}</Tex>, so the same sum is{" "}
          <Tex>{"3\\sum k^2 + \\tfrac{3n(n + 1)}{2} + n"}</Tex>. Setting the two equal,{" "}
          <Tex>{"3\\sum k^2 = (n + 1)^3 - 1 - n - \\tfrac{3n(n + 1)}{2}"}</Tex>, and the right side factorises as{" "}
          <Tex>{"\\tfrac{n(n + 1)(2n + 1)}{2}"}</Tex>. Dividing by 3 gives the result.
        </p>
      </Proof>
      <Gap>
        <p>
          Check the ends of a telescope by writing out the first two terms and the last one: it is easy to keep{" "}
          <Tex>{"f(n)"}</Tex> where <Tex>{"f(n + 1)"}</Tex> is left, or to lose the <Tex>{"f(1)"}</Tex>.
        </p>
      </Gap>
      <Slot id="sr-telescope" />
      <Check>
        <p>
          Work out <Tex>{"\\sum_{k=1}^{50} \\big((k + 1)^3 - k^3\\big)"}</Tex> without adding any terms.
        </p>
        <Answer>
          <p>
            It telescopes to <Tex>{"51^3 - 1^3 = 132651 - 1 = 132650"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sg-prove" />

      <Next>
        <p>
          <strong className="font-medium">Geometric sequences.</strong> Next in maths, sequences that multiply by the
          same number each time, and their sums, found by a trick close to telescoping.
        </p>
        <p>
          <strong className="font-medium">Narrowing a bug down.</strong> Next in Python, finding a fault in a long run
          by halving it, where a loop that sums terms is often the first place to look.
        </p>
        <p>
          <strong className="font-medium">Losses as sums.</strong> A training loss is a sum over the examples of a
          batch, <Tex>{"\\sum_{i=1}^{B} \\ell_i"}</Tex>, divided by <Tex>{"B"}</Tex>; the constant comes outside, and
          the gradient of the sum is the sum of the gradients, the splitting rule at work.
        </p>
      </Next>
    </>
  );
}
