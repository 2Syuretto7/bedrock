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
import { MeanSpread } from "@/components/viz/lazy";

/** Probability, lesson 3: expectation, linearity and indicators, variance, and covariance. */
export default function Body() {
  return (
    <>
      <p>
        The expected value of a game, <Tex>{"\\sum x P(x)"}</Tex>, was its long-run average. Here it becomes the
        expectation of any discrete random variable, with the rules that make it useful: it adds over sums with no need
        for independence, and the expectation of a squared distance from the mean, the variance, measures how far the
        variable strays.
      </p>

      <h2 className="text-h4">Expectation</h2>
      <Definition term="Expectation">
        <p>
          The <em>expectation</em>, or mean, of a discrete random variable is
        </p>
        <TexBlock>{"E[X] = \\sum_x x\\, p_X(x),"}</TexBlock>
        <p>
          defined when <Tex>{"\\sum_x |x|\\, p_X(x)"}</Tex> is finite, so the sum has the same value in any order. It is
          where the bars of the mass function would balance. We often write <Tex>{"\\mu"}</Tex> or <Tex>{"\\mu_X"}</Tex>
          .
        </p>
      </Definition>
      <Theorem name="The expectation of a function">
        <p>
          For any function <Tex>{"g"}</Tex>, <Tex>{"E[g(X)] = \\sum_x g(x)\\, p_X(x)"}</Tex>, when that sum converges
          absolutely.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"Y = g(X)"}</Tex> takes the value <Tex>{"y"}</Tex> with chance{" "}
          <Tex>{"p_Y(y) = \\sum_{x : g(x) = y} p_X(x)"}</Tex>. So{" "}
          <Tex>{"E[Y] = \\sum_y y \\sum_{x : g(x) = y} p_X(x) = \\sum_y \\sum_{x : g(x) = y} g(x)\\, p_X(x)"}</Tex>, and
          the double sum takes each <Tex>{"x"}</Tex> exactly once. Absolute convergence lets the terms be regrouped.
        </p>
      </Proof>
      <Example name="A die">
        <p>
          For a fair die, <Tex>{"E[X] = 21/6 = 3.5"}</Tex> and <Tex>{"E[X^2] = 91/6"}</Tex>. And{" "}
          <Tex>{"E[1/X] = \\tfrac16(1 + \\tfrac12 + \\dots + \\tfrac16) = \\tfrac{49}{120}"}</Tex>, not{" "}
          <Tex>{"1/3.5 = \\tfrac27"}</Tex>: in general <Tex>{"E[g(X)] \\ne g(E[X])"}</Tex>.
        </p>
      </Example>
      <Theorem name="The tail sum">
        <p>
          If <Tex>{"X"}</Tex> takes values in <Tex>{"\\{0, 1, 2, \\dots\\}"}</Tex>, then{" "}
          <Tex>{"E[X] = \\sum_{k \\ge 1} P(X \\ge k)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\sum_{k \\ge 1} P(X \\ge k) = \\sum_{k \\ge 1} \\sum_{j \\ge k} p_X(j)"}</Tex>. Every term is
          positive, so the order may be swapped: for each <Tex>{"j"}</Tex>, the term <Tex>{"p_X(j)"}</Tex> appears once
          for each <Tex>{"k = 1, \\dots, j"}</Tex>, which is <Tex>{"j"}</Tex> times. The sum is{" "}
          <Tex>{"\\sum_j j\\, p_X(j) = E[X]"}</Tex>.
        </p>
      </Proof>
      <Example name="Waiting for a six">
        <p>
          For <Tex>{"X \\sim \\text{Geometric}(p)"}</Tex>, <Tex>{"P(X \\ge k) = (1 - p)^{k - 1}"}</Tex>, so{" "}
          <Tex>{"E[X] = 1 + (1 - p) + (1 - p)^2 + \\dots = 1/p"}</Tex>. A die takes 6 throws on average to show a six.
        </p>
      </Example>
      <Gap>
        <p>
          Not every random variable has an expectation. A game that pays <Tex>{"2^k"}</Tex> rupees when a coin first
          lands heads on toss <Tex>{"k"}</Tex>, with chance <Tex>{"2^{-k}"}</Tex>, has{" "}
          <Tex>{"\\sum 2^k \\cdot 2^{-k} = 1 + 1 + \\cdots"}</Tex>, which diverges.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"X \\sim \\text{Poisson}(\\lambda)"}</Tex>. Work out <Tex>{"E[X]"}</Tex> from the definition.
        </p>
        <Answer>
          <p>
            <Tex>
              {
                "\\sum_{k \\ge 1} k e^{-\\lambda} \\frac{\\lambda^k}{k!} = \\lambda \\sum_{k \\ge 1} e^{-\\lambda} \\frac{\\lambda^{k - 1}}{(k - 1)!} = \\lambda"
              }
            </Tex>
            , since the last sum adds the Poisson probabilities, which come to 1. The rate is the mean.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-expectation" />

      <h2 className="text-h4">Linearity and indicators</h2>
      <Theorem name="Linearity of expectation">
        <p>
          For random variables <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> on one sample space, with expectations, and numbers{" "}
          <Tex>{"a"}</Tex>, <Tex>{"b"}</Tex>, <Tex>{"c"}</Tex>: <Tex>{"E[aX + bY + c] = aE[X] + bE[Y] + c"}</Tex>,
          whether or not they are independent.
        </p>
      </Theorem>
      <Proof>
        <p>
          On a countable sample space, grouping the outcomes by the value <Tex>{"X"}</Tex> gives them shows{" "}
          <Tex>{"E[X] = \\sum_\\omega X(\\omega) P(\\{\\omega\\})"}</Tex>. So{" "}
          <Tex>
            {"E[aX + bY + c] = \\sum_\\omega (aX(\\omega) + bY(\\omega) + c) P(\\{\\omega\\}) = aE[X] + bE[Y] + c"}
          </Tex>
          , splitting one absolutely convergent sum into three and using{" "}
          <Tex>{"\\sum_\\omega P(\\{\\omega\\}) = 1"}</Tex>. Nothing about how <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex>{" "}
          depend on each other was used.
        </p>
      </Proof>
      <Principle name="The indicator trick">
        <p>
          The <em>indicator</em> <Tex>{"1_A"}</Tex> of an event is 1 when <Tex>{"A"}</Tex> happens and 0 otherwise, so{" "}
          <Tex>{"E[1_A] = P(A)"}</Tex>. To find the mean of a count, write the count as a sum of indicators, one for
          each thing that might be counted: <Tex>{"N = \\sum_i 1_{A_i}"}</Tex> gives{" "}
          <Tex>{"E[N] = \\sum_i P(A_i)"}</Tex>, however the events depend on each other.
        </p>
      </Principle>
      <Example name="Three counts">
        <p>
          A <Tex>{"\\text{Binomial}(n, p)"}</Tex> count is a sum of <Tex>{"n"}</Tex> indicators of success, so its mean
          is <Tex>{"np"}</Tex>. In a random order of <Tex>{"n"}</Tex> people, person <Tex>{"i"}</Tex> stays in place
          with chance <Tex>{"1/n"}</Tex>, so the expected number who stay in place is <Tex>{"n \\cdot 1/n = 1"}</Tex>,
          for every <Tex>{"n"}</Tex>. And <Tex>{"n"}</Tex> balls thrown into <Tex>{"m"}</Tex> boxes leave box{" "}
          <Tex>{"j"}</Tex> empty with chance <Tex>{"(1 - 1/m)^n"}</Tex>, so <Tex>{"m(1 - 1/m)^n"}</Tex> boxes are empty
          on average: with as many balls as boxes, about <Tex>{"m/e"}</Tex>, or 37 per cent of them.
        </p>
      </Example>
      <Gap>
        <p>
          Linearity is about sums. A product is different: <Tex>{"E[XY] = E[X]E[Y]"}</Tex> needs more, such as
          independence, and <Tex>{"E[X^2] \\ne E[X]^2"}</Tex> unless <Tex>{"X"}</Tex> never strays from its mean.
        </p>
      </Gap>
      <Check>
        <p>
          A string of 10 letters is made by choosing each letter from <Tex>{"\\{a, b\\}"}</Tex> by a fair coin. What is
          the expected number of places where a letter equals the next one?
        </p>
        <Answer>
          <p>
            There are 9 neighbouring pairs, each equal with chance <Tex>{"\\tfrac12"}</Tex>. By linearity the expected
            count is <Tex>{"9 \\cdot \\tfrac12 = 4.5"}</Tex>, though neighbouring pairs share letters.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-linearity" />

      <h2 className="text-h4">Variance</h2>
      <Definition term="Variance and standard deviation">
        <p>
          With <Tex>{"\\mu = E[X]"}</Tex>, the <em>variance</em> is{" "}
          <Tex>{"\\operatorname{Var} X = E[(X - \\mu)^2]"}</Tex>, the mean squared distance from the mean, and the{" "}
          <em>standard deviation</em> is <Tex>{"\\sigma = \\sqrt{\\operatorname{Var} X}"}</Tex>, in the units of{" "}
          <Tex>{"X"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Two rules for the variance">
        <p>
          <Tex>{"\\operatorname{Var} X = E[X^2] - (E[X])^2"}</Tex>, and{" "}
          <Tex>{"\\operatorname{Var}(aX + b) = a^2 \\operatorname{Var} X"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"(X - \\mu)^2 = X^2 - 2\\mu X + \\mu^2"}</Tex>, and by linearity its expectation is{" "}
          <Tex>{"E[X^2] - 2\\mu^2 + \\mu^2 = E[X^2] - \\mu^2"}</Tex>. And <Tex>{"aX + b"}</Tex> has mean{" "}
          <Tex>{"a\\mu + b"}</Tex>, so its distance from its mean is <Tex>{"a(X - \\mu)"}</Tex>, whose square has
          expectation <Tex>{"a^2 \\operatorname{Var} X"}</Tex>.
        </p>
      </Proof>
      <Example name="Three variances">
        <p>
          A fair die: <Tex>{"\\tfrac{91}{6} - \\tfrac{49}{4} = \\tfrac{35}{12}"}</Tex>. A{" "}
          <Tex>{"\\text{Bernoulli}(p)"}</Tex>, which equals its own square: <Tex>{"p - p^2 = p(1 - p)"}</Tex>, largest
          at <Tex>{"p = \\tfrac12"}</Tex>. A <Tex>{"\\text{Poisson}(\\lambda)"}</Tex>: the same shift of the sum as for
          the mean gives <Tex>{"E[X(X - 1)] = \\lambda^2"}</Tex>, so <Tex>{"E[X^2] = \\lambda^2 + \\lambda"}</Tex> and
          the variance is <Tex>{"\\lambda"}</Tex>, equal to the mean.
        </p>
      </Example>
      <Interactive name="Mean and spread">
        <p className="text-body text-ink-secondary">
          Choose a law for <Tex>{"X"}</Tex>, then scale and shift it to <Tex>{"aX + b"}</Tex>. Watch the balance point
          move to <Tex>{"a\\mu + b"}</Tex>, and the band of one standard deviation stretch by <Tex>{"|a|"}</Tex> and
          ignore <Tex>{"b"}</Tex>.
        </p>
        <MeanSpread />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"\\operatorname{Var}(2X) = 4 \\operatorname{Var} X"}</Tex>, not twice it, and{" "}
          <Tex>{"\\operatorname{Var}(-X) = \\operatorname{Var} X"}</Tex>. A variance is never negative, so an answer
          from <Tex>{"E[X^2] - \\mu^2"}</Tex> that comes out negative has a slip in it.
        </p>
      </Gap>
      <Check>
        <p>
          A ticket wins 10 rupees with chance 0.1 and nothing otherwise. What are the mean and the standard deviation of
          its winnings?
        </p>
        <Answer>
          <p>
            The mean is <Tex>{"10 \\times 0.1 = 1"}</Tex> and <Tex>{"E[X^2] = 100 \\times 0.1 = 10"}</Tex>, so the
            variance is <Tex>{"10 - 1 = 9"}</Tex> and the standard deviation is 3 rupees.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-variance" />

      <h2 className="text-h4">Covariance and correlation</h2>
      <Definition term="Covariance and correlation">
        <p>
          <Tex>{"\\operatorname{Cov}(X, Y) = E[(X - \\mu_X)(Y - \\mu_Y)] = E[XY] - E[X]E[Y]"}</Tex>: positive when the
          two tend to be above their means together. Scaled by the standard deviations, it is the <em>correlation</em>{" "}
          <Tex>{"\\rho = \\operatorname{Cov}(X, Y)/(\\sigma_X \\sigma_Y)"}</Tex>, which has no units. Note{" "}
          <Tex>{"\\operatorname{Cov}(X, X) = \\operatorname{Var} X"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The variance of a sum">
        <TexBlock>
          {
            "\\operatorname{Var}(X + Y) = \\operatorname{Var} X + \\operatorname{Var} Y + 2 \\operatorname{Cov}(X, Y), \\qquad \\operatorname{Var}\\Big(\\sum_i X_i\\Big) = \\sum_i \\operatorname{Var} X_i + 2\\sum_{i < j} \\operatorname{Cov}(X_i, X_j)."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          With <Tex>{"U = X - \\mu_X"}</Tex> and <Tex>{"V = Y - \\mu_Y"}</Tex>, <Tex>{"X + Y"}</Tex> is{" "}
          <Tex>{"U + V"}</Tex> from its mean, and <Tex>{"E[(U + V)^2] = E[U^2] + E[V^2] + 2E[UV]"}</Tex> by linearity.
          For <Tex>{"n"}</Tex> variables, <Tex>{"(\\sum U_i)^2 = \\sum_i U_i^2 + 2\\sum_{i < j} U_i U_j"}</Tex> in the
          same way.
        </p>
      </Proof>
      <Theorem name="Independent variables are uncorrelated">
        <p>
          If <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent, that is{" "}
          <Tex>{"P(X = x, Y = y) = P(X = x)P(Y = y)"}</Tex> for all <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>, then{" "}
          <Tex>{"E[XY] = E[X]E[Y]"}</Tex>, so <Tex>{"\\operatorname{Cov}(X, Y) = 0"}</Tex> and variances add.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>
            {
              "E[XY] = \\sum_{x, y} xy\\, P(X = x)P(Y = y) = \\Big(\\sum_x x P(X = x)\\Big)\\Big(\\sum_y y P(Y = y)\\Big)"
            }
          </Tex>
          , the double sum of a product splitting as a product of sums.
        </p>
      </Proof>
      <Example name="Uncorrelated but not independent">
        <p>
          Let <Tex>{"X"}</Tex> be uniform on <Tex>{"\\{-1, 0, 1\\}"}</Tex> and <Tex>{"Y = X^2"}</Tex>. Then{" "}
          <Tex>{"E[XY] = E[X^3] = 0 = E[X]E[Y]"}</Tex>, so the covariance is 0. Yet <Tex>{"Y"}</Tex> is fixed by{" "}
          <Tex>{"X"}</Tex>. Covariance sees only how the two move together along a straight line.
        </p>
      </Example>
      <Theorem name="Correlation lies between −1 and 1">
        <p>
          <Tex>{"|\\operatorname{Cov}(X, Y)| \\le \\sigma_X \\sigma_Y"}</Tex>, so <Tex>{"-1 \\le \\rho \\le 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"U = X - \\mu_X"}</Tex> and <Tex>{"V = Y - \\mu_Y"}</Tex>. If <Tex>{"E[V^2] = 0"}</Tex>, then{" "}
          <Tex>{"V = 0"}</Tex> with chance 1 and both sides are 0. Otherwise, for every real <Tex>{"t"}</Tex>,{" "}
          <Tex>{"0 \\le E[(U - tV)^2] = E[U^2] - 2tE[UV] + t^2 E[V^2]"}</Tex>. A quadratic in <Tex>{"t"}</Tex> that is
          never negative has discriminant at most 0: <Tex>{"4E[UV]^2 - 4E[U^2]E[V^2] \\le 0"}</Tex>, which is the claim.
          This is the Cauchy–Schwarz inequality, with <Tex>{"E[UV]"}</Tex> as the inner product.
        </p>
      </Proof>
      <Example name="The binomial's variance">
        <p>
          A <Tex>{"\\text{Binomial}(n, p)"}</Tex> count is a sum of <Tex>{"n"}</Tex> independent indicators, each of
          variance <Tex>{"p(1 - p)"}</Tex>, and the covariances are 0, so its variance is <Tex>{"np(1 - p)"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Variances add for independent variables, or at least uncorrelated ones, and not in general: for{" "}
          <Tex>{"Y = X"}</Tex>, <Tex>{"\\operatorname{Var}(X + Y) = 4 \\operatorname{Var} X"}</Tex>. And{" "}
          <Tex>
            {"\\operatorname{Var}(X - Y) = \\operatorname{Var} X + \\operatorname{Var} Y - 2\\operatorname{Cov}(X, Y)"}
          </Tex>
          : the variances still add.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"\\operatorname{Var} X = 4"}</Tex>, <Tex>{"\\operatorname{Var} Y = 9"}</Tex> and{" "}
          <Tex>{"\\operatorname{Cov}(X, Y) = -3"}</Tex>. Work out <Tex>{"\\operatorname{Var}(X - Y)"}</Tex> and the
          correlation.
        </p>
        <Answer>
          <p>
            <Tex>{"\\operatorname{Var}(X - Y) = 4 + 9 - 2(-3) = 19"}</Tex>, and{" "}
            <Tex>{"\\rho = -3/(2 \\cdot 3) = -\\tfrac12"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-covariance" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ex-prove" />

      <Next>
        <NextLesson id="prob-continuous">
          Random variables that take any value in an interval: their densities and CDFs, expectations as integrals, and
          three families, the uniform, the exponential and the normal.
        </NextLesson>
        <p>
          <strong className="font-medium">The law of large numbers.</strong> The mean of <Tex>{"n"}</Tex> independent
          copies of <Tex>{"X"}</Tex> has variance <Tex>{"\\sigma^2/n"}</Tex>, by the variance of a sum, which is why an
          average of many measurements settles on the true mean.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> A training loss is an expectation over the data,
          and a mini-batch gradient is an unbiased estimate of it by linearity, with a variance that falls as the batch
          grows. Correlated features carry overlapping information, which covariance and correlation measure.
        </p>
      </Next>
    </>
  );
}
