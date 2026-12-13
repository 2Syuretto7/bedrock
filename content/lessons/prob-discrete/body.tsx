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
import { DistributionBars } from "@/components/viz/lazy";

/** Probability, lesson 2: random variables, mass functions and CDFs, and the four discrete families. */
export default function Body() {
  return (
    <>
      <p>
        An experiment&rsquo;s outcome is often recorded as a number: the total of two dice, the number of heads in ten
        tosses, the number of requests a server gets in a second. The number is random because the outcome is. Making
        that number a function on the sample space lets the axioms of the last lesson say everything about it.
      </p>

      <h2 className="text-h4">Random variables and their distributions</h2>
      <Definition term="Random variable">
        <p>
          A <em>random variable</em> is a function <Tex>{"X : \\Omega \\to \\mathbb{R}"}</Tex>. The event{" "}
          <Tex>{"\\{X = x\\}"}</Tex> is the set of outcomes <Tex>{"\\{\\omega : X(\\omega) = x\\}"}</Tex>, and{" "}
          <Tex>{"X"}</Tex> is <em>discrete</em> when it takes finitely or countably many values. Its{" "}
          <em>probability mass function</em> is <Tex>{"p_X(x) = P(X = x)"}</Tex>: never negative, and adding up to 1
          over the values, since the events <Tex>{"\\{X = x\\}"}</Tex> are disjoint and fill <Tex>{"\\Omega"}</Tex>.
        </p>
      </Definition>
      <Definition term="Cumulative distribution function">
        <p>
          The <em>CDF</em> of any random variable is <Tex>{"F_X(x) = P(X \\le x)"}</Tex>, for every real{" "}
          <Tex>{"x"}</Tex>. It never decreases, tends to 0 as <Tex>{"x \\to -\\infty"}</Tex> and to 1 as{" "}
          <Tex>{"x \\to \\infty"}</Tex>. For a discrete variable it is a staircase, jumping at each value by that
          value&rsquo;s probability and flat in between.
        </p>
      </Definition>
      <Theorem name="Intervals from the CDF">
        <p>
          For <Tex>{"a < b"}</Tex>, <Tex>{"P(a < X \\le b) = F_X(b) - F_X(a)"}</Tex>. For a variable with whole-number
          values, <Tex>{"p_X(k) = F_X(k) - F_X(k - 1)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The event <Tex>{"\\{X \\le b\\}"}</Tex> is the disjoint union of <Tex>{"\\{X \\le a\\}"}</Tex> and{" "}
          <Tex>{"\\{a < X \\le b\\}"}</Tex>, so <Tex>{"F_X(b) = F_X(a) + P(a < X \\le b)"}</Tex>. For whole-number
          values, <Tex>{"\\{k - 1 < X \\le k\\} = \\{X = k\\}"}</Tex>.
        </p>
      </Proof>
      <Example name="The larger of two dice">
        <p>
          Throw two fair dice and let <Tex>{"M"}</Tex> be the larger number. <Tex>{"M \\le m"}</Tex> exactly when both
          dice show at most <Tex>{"m"}</Tex>, which happens in <Tex>{"m^2"}</Tex> of the 36 throws. So{" "}
          <Tex>{"F_M(m) = m^2/36"}</Tex>, and the mass function comes from the jumps:
        </p>
        <TexBlock>{"p_M(m) = \\frac{m^2 - (m - 1)^2}{36} = \\frac{2m - 1}{36}, \\qquad m = 1, \\dots, 6."}</TexBlock>
        <p>Working out the CDF first and differencing is often easier than counting each value directly.</p>
      </Example>
      <Example name="A function of a random variable">
        <p>
          If <Tex>{"X"}</Tex> is a random variable and <Tex>{"g"}</Tex> a function, <Tex>{"Y = g(X)"}</Tex> is one too,
          and <Tex>{"P(Y = y)"}</Tex> adds the chances of every <Tex>{"x"}</Tex> with <Tex>{"g(x) = y"}</Tex>. With{" "}
          <Tex>{"X"}</Tex> uniform on <Tex>{"\\{-2, -1, 0, 1, 2\\}"}</Tex> and <Tex>{"Y = X^2"}</Tex>,{" "}
          <Tex>{"p_Y(0) = \\tfrac15"}</Tex>, <Tex>{"p_Y(1) = \\tfrac25"}</Tex> and <Tex>{"p_Y(4) = \\tfrac25"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The CDF is defined at every real number, not only at the values: for a whole-number variable,{" "}
          <Tex>{"F(2.5) = F(2)"}</Tex>. And <Tex>{"P(X < b)"}</Tex> leaves out <Tex>{"P(X = b)"}</Tex>, so for a
          discrete variable it is <Tex>{"F(b) - p(b)"}</Tex>, not <Tex>{"F(b)"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          A fair coin is tossed three times and <Tex>{"H"}</Tex> counts the heads. What is <Tex>{"F_H(1.5)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"F_H(1.5) = P(H \\le 1) = P(H = 0) + P(H = 1) = \\tfrac18 + \\tfrac38 = \\tfrac12"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="dv-variables" />

      <h2 className="text-h4">Four families</h2>
      <Definition term="Bernoulli and binomial">
        <p>
          <Tex>{"X \\sim \\text{Bernoulli}(p)"}</Tex> takes the value 1 with chance <Tex>{"p"}</Tex> and 0 otherwise:
          the indicator <Tex>{"1_A"}</Tex> of an event <Tex>{"A"}</Tex> is Bernoulli with <Tex>{"p = P(A)"}</Tex>. The
          number of successes in <Tex>{"n"}</Tex> independent trials, each a success with chance <Tex>{"p"}</Tex>, is{" "}
          <Tex>{"\\text{Binomial}(n, p)"}</Tex>:
        </p>
        <TexBlock>{"p(k) = \\binom{n}{k} p^k (1 - p)^{n - k}, \\qquad k = 0, 1, \\dots, n."}</TexBlock>
      </Definition>
      <Definition term="Geometric">
        <p>
          The number of independent trials up to and including the first success, each a success with chance{" "}
          <Tex>{"p"}</Tex>, is <Tex>{"\\text{Geometric}(p)"}</Tex>: <Tex>{"p(k) = (1 - p)^{k - 1} p"}</Tex> for{" "}
          <Tex>{"k = 1, 2, \\dots"}</Tex>. More than <Tex>{"k"}</Tex> trials are needed exactly when the first{" "}
          <Tex>{"k"}</Tex> fail, so <Tex>{"P(X > k) = (1 - p)^k"}</Tex>.
        </p>
      </Definition>
      <Definition term="Poisson">
        <p>
          For a rate <Tex>{"\\lambda > 0"}</Tex>, <Tex>{"X \\sim \\text{Poisson}(\\lambda)"}</Tex> has{" "}
          <Tex>{"p(k) = e^{-\\lambda} \\lambda^k / k!"}</Tex> for <Tex>{"k = 0, 1, 2, \\dots"}</Tex>. These add up to 1
          because <Tex>{"\\sum_k \\lambda^k / k! = e^{\\lambda}"}</Tex>, the power series of the exponential. It counts
          events that happen at a steady rate, independently, in a stretch of time or space: arrivals, typing errors,
          clicks on a counter.
        </p>
      </Definition>
      <Theorem name="The Poisson as a limit of binomials">
        <p>
          Fix <Tex>{"\\lambda > 0"}</Tex> and <Tex>{"k"}</Tex>. As <Tex>{"n \\to \\infty"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\binom{n}{k} \\left(\\frac{\\lambda}{n}\\right)^k \\left(1 - \\frac{\\lambda}{n}\\right)^{n - k} \\longrightarrow e^{-\\lambda} \\frac{\\lambda^k}{k!}."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>Split the binomial probability into three factors:</p>
        <TexBlock>
          {
            "\\frac{\\lambda^k}{k!} \\cdot \\frac{n(n - 1) \\cdots (n - k + 1)}{n^k} \\cdot \\left(1 - \\frac{\\lambda}{n}\\right)^{n} \\left(1 - \\frac{\\lambda}{n}\\right)^{-k}."
          }
        </TexBlock>
        <p>
          The middle fraction is a product of <Tex>{"k"}</Tex> factors <Tex>{"(n - i)/n"}</Tex>, each tending to 1, and{" "}
          <Tex>{"k"}</Tex> is fixed, so it tends to 1. <Tex>{"(1 - \\lambda/n)^n \\to e^{-\\lambda}"}</Tex>, and{" "}
          <Tex>{"(1 - \\lambda/n)^{-k} \\to 1"}</Tex>, again because <Tex>{"k"}</Tex> is fixed. The product of the
          limits is <Tex>{"e^{-\\lambda}\\lambda^k/k!"}</Tex>.
        </p>
      </Proof>
      <Example name="Typing errors">
        <p>
          A page of 2,000 characters, each mistyped with chance 0.001 independently, has{" "}
          <Tex>{"\\text{Binomial}(2000, 0.001)"}</Tex> errors. With <Tex>{"\\lambda = np = 2"}</Tex>, the chance of a
          clean page is about <Tex>{"e^{-2} \\approx 0.1353"}</Tex>; the exact <Tex>{"0.999^{2000}"}</Tex> is{" "}
          <Tex>{"0.1352"}</Tex>.
        </p>
      </Example>
      <Principle name="Which family">
        <p>
          A fixed number of independent trials, counting successes: binomial. Independent trials until the first
          success: geometric. Rare events among very many chances, or events at a steady rate in time or space: Poisson,
          with <Tex>{"\\lambda"}</Tex> the expected count.
        </p>
      </Principle>
      <Interactive name="Distribution bars">
        <p className="text-body text-ink-secondary">
          Choose a family and its parameters, and read the chance of each value from its bar and the chance of at most
          that value from the staircase of the CDF. For a binomial, show the Poisson with the same mean beside it, and
          raise <Tex>{"n"}</Tex> while lowering <Tex>{"p"}</Tex>.
        </p>
        <DistributionBars />
      </Interactive>
      <Gap>
        <p>
          &ldquo;Geometric&rdquo; is also used for the number of failures before the first success, which starts at 0
          and has <Tex>{"p(k) = (1 - p)^k p"}</Tex>. Check which is meant. And the Poisson approximation needs{" "}
          <Tex>{"p"}</Tex> small: for <Tex>{"\\text{Binomial}(20, 0.5)"}</Tex>, the Poisson with mean 10 is poor.
        </p>
      </Gap>
      <Check>
        <p>
          Calls reach a help desk at a steady 3 a minute. What is the chance that at most 1 call comes in a given
          minute?
        </p>
        <Answer>
          <p>
            The count is <Tex>{"\\text{Poisson}(3)"}</Tex>, so the chance is{" "}
            <Tex>{"e^{-3}(1 + 3) = 4e^{-3} \\approx 0.199"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="dv-families" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dv-prove" />

      <Next>
        <NextLesson id="prob-expectation">
          The average value of a random variable, its expectation, and how far it strays from it, its variance. A sum of
          random variables has the sum of their expectations, dependent or not, which counts things that are hard to
          count directly.
        </NextLesson>
        <p>
          <strong className="font-medium">Continuous random variables.</strong> A variable that can take any value in an
          interval has no mass function, since each value has chance 0, but it has a CDF all the same, and its
          derivative, the density, takes the mass function&rsquo;s place.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> A classifier&rsquo;s output for one example is a
          Bernoulli or a categorical variable, the number of errors on a test set is binomial, and counts of words or
          events are modelled as Poisson, whose log-likelihood is the loss behind count regression.
        </p>
      </Next>
    </>
  );
}
