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
import { JointTable } from "@/components/viz/lazy";

/** Probability, lesson 5: joint laws and marginals, conditional laws and Bayes for densities, and independence. */
export default function Body() {
  return (
    <>
      <p>
        A person has a height and a weight; a model has an input and a label. To ask how two random quantities relate,
        you need their law together, not each one&apos;s alone. This lesson describes a pair by its joint law, recovers
        each variable from it, conditions one on the other, and pins down what it means for two random variables to be
        independent.
      </p>

      <h2 className="text-h4">Joint distributions</h2>
      <Definition term="Joint mass function and joint density">
        <p>
          Discrete <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> have the <em>joint mass function</em>{" "}
          <Tex>{"p(x, y) = P(X = x, Y = y)"}</Tex>. A pair has a <em>joint density</em> <Tex>{"f(x, y) \\ge 0"}</Tex> if
          for every region <Tex>{"A"}</Tex> of the plane
        </p>
        <TexBlock>{"P((X, Y) \\in A) = \\iint_A f(x, y)\\, dx\\, dy,"}</TexBlock>
        <p>
          so the whole plane has volume 1 under <Tex>{"f"}</Tex>. A chance about the pair is a sum of <Tex>{"p"}</Tex>{" "}
          over the region, or a double integral of <Tex>{"f"}</Tex>.
        </p>
      </Definition>
      <Principle name="Marginals">
        <p>
          Each variable alone is found by adding or integrating the other one out:{" "}
          <Tex>{"p_X(x) = \\sum_y p(x, y)"}</Tex>, and <Tex>{"f_X(x) = \\int_{-\\infty}^{\\infty} f(x, y)\\, dy"}</Tex>.
          In a table these are the totals in the margins, hence the name. Expectations work the same way:{" "}
          <Tex>{"E[g(X, Y)] = \\sum_{x, y} g(x, y)\\, p(x, y)"}</Tex>, or the double integral of <Tex>{"g f"}</Tex>.
        </p>
      </Principle>
      <Example name="The smaller and larger of two dice">
        <p>
          Throw two dice; let <Tex>{"X"}</Tex> be the smaller number and <Tex>{"Y"}</Tex> the larger. A cell with{" "}
          <Tex>{"x < y"}</Tex> holds two of the 36 throws, as either die can show the smaller number, so{" "}
          <Tex>{"p(2, 5) = \\tfrac{2}{36}"}</Tex>; a cell with <Tex>{"x = y"}</Tex> holds one, and a cell with{" "}
          <Tex>{"x > y"}</Tex> none. Adding along a row, <Tex>{"P(Y = y) = \\tfrac{2y - 1}{36}"}</Tex>.
        </p>
      </Example>
      <Example name="A density on the square">
        <p>
          <Tex>{"f(x, y) = x + y"}</Tex> on <Tex>{"[0, 1]^2"}</Tex> has marginal{" "}
          <Tex>{"f_X(x) = \\int_0^1 (x + y)\\, dy = x + \\tfrac12"}</Tex>. The chance the pair lands under the line{" "}
          <Tex>{"x + y = 1"}</Tex> is an iterated integral:{" "}
          <Tex>{"\\int_0^1 \\int_0^{1 - x} (x + y)\\, dy\\, dx = \\int_0^1 \\tfrac{1 - x^2}{2}\\, dx = \\tfrac13"}</Tex>
          .
        </p>
      </Example>
      <Gap>
        <p>
          The marginals do not fix the joint law. Two fair coins tossed separately, and one fair coin whose result is
          copied, have the same marginals, but the second pair always agrees. The joint law holds how the variables are
          tied together, which the marginals throw away.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"f(x, y) = 8xy"}</Tex> on the triangle <Tex>{"0 \\le y \\le x \\le 1"}</Tex>, and 0 elsewhere. Check
          that it is a joint density and find the marginal density of <Tex>{"X"}</Tex>.
        </p>
        <Answer>
          <p>
            For fixed <Tex>{"x"}</Tex>, <Tex>{"y"}</Tex> runs from 0 to <Tex>{"x"}</Tex>:{" "}
            <Tex>{"f_X(x) = \\int_0^x 8xy\\, dy = 4x^3"}</Tex> on <Tex>{"[0, 1]"}</Tex>, and{" "}
            <Tex>{"\\int_0^1 4x^3\\, dx = 1"}</Tex>, so the total volume is 1.
          </p>
        </Answer>
      </Check>
      <Slot id="pj-joint" />

      <h2 className="text-h4">Conditional distributions</h2>
      <Definition term="Conditional law">
        <p>
          Given <Tex>{"Y = y"}</Tex>, with <Tex>{"p_Y(y) > 0"}</Tex>, the <em>conditional mass function</em> of{" "}
          <Tex>{"X"}</Tex> is <Tex>{"p_{X \\mid Y}(x \\mid y) = p(x, y)/p_Y(y)"}</Tex>: the row for <Tex>{"y"}</Tex>,
          rescaled to add up to 1. With a joint density, <Tex>{"f_{X \\mid Y}(x \\mid y) = f(x, y)/f_Y(y)"}</Tex> where{" "}
          <Tex>{"f_Y(y) > 0"}</Tex>, the slice of the density along <Tex>{"Y = y"}</Tex>, rescaled to have area 1, even
          though the event <Tex>{"Y = y"}</Tex> has probability 0.
        </p>
      </Definition>
      <Example name="Given the larger die">
        <p>
          Given that the larger die shows 4, the row for <Tex>{"Y = 4"}</Tex> holds <Tex>{"2, 2, 2, 1"}</Tex> throws for{" "}
          <Tex>{"X = 1, 2, 3, 4"}</Tex>, 7 in all. So the smaller die is 1, 2 or 3 with chance <Tex>{"\\tfrac27"}</Tex>{" "}
          each, and 4 with chance <Tex>{"\\tfrac17"}</Tex>.
        </p>
      </Example>
      <Principle name="Multiplying back and adding over cases">
        <p>
          <Tex>{"f(x, y) = f_{X \\mid Y}(x \\mid y)\\, f_Y(y)"}</Tex>, and integrating over <Tex>{"y"}</Tex> gives the
          law of total probability for densities, <Tex>{"f_X(x) = \\int f_{X \\mid Y}(x \\mid y) f_Y(y)\\, dy"}</Tex>,
          with sums for mass functions.
        </p>
      </Principle>
      <Theorem name="Bayes' theorem for densities">
        <p>
          <Tex>
            {
              "f_{Y \\mid X}(y \\mid x) = \\dfrac{f_{X \\mid Y}(x \\mid y)\\, f_Y(y)}{\\int f_{X \\mid Y}(x \\mid t)\\, f_Y(t)\\, dt}"
            }
          </Tex>
          , and the same holds when either variable is discrete, with a sum or a mass function in its place.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the definition, <Tex>{"f_{Y \\mid X}(y \\mid x) = f(x, y)/f_X(x)"}</Tex>. The numerator is{" "}
          <Tex>{"f_{X \\mid Y}(x \\mid y) f_Y(y)"}</Tex> by multiplying back, and the denominator is the integral of the
          same thing over <Tex>{"y"}</Tex>, by the law of total probability.
        </p>
      </Proof>
      <Example name="A coin of unknown bias">
        <p>
          A coin&apos;s chance of heads, <Tex>{"P"}</Tex>, is unknown, and we take it to be uniform on{" "}
          <Tex>{"[0, 1]"}</Tex>. One toss lands heads, which has chance <Tex>{"p"}</Tex> given <Tex>{"P = p"}</Tex>.
          Bayes gives the posterior density <Tex>{"p \\cdot 1 / \\int_0^1 t\\, dt = 2p"}</Tex>: the head makes large
          values of <Tex>{"P"}</Tex> more believable, and a value near 0 almost ruled out.
        </p>
      </Example>
      <Interactive name="Joint table">
        <p className="text-body text-ink-secondary">
          Choose a joint law, then a value of <Tex>{"Y"}</Tex> to condition on. Its row, rescaled, is the law of{" "}
          <Tex>{"X"}</Tex> given that value, drawn beside the law of <Tex>{"X"}</Tex> alone.
        </p>
        <JointTable />
      </Interactive>
      <Check>
        <p>
          In the table of the smaller number <Tex>{"X"}</Tex> and the larger <Tex>{"Y"}</Tex> on two dice, what is the
          law of <Tex>{"Y"}</Tex> given <Tex>{"X = 5"}</Tex>?
        </p>
        <Answer>
          <p>
            The column for <Tex>{"X = 5"}</Tex> holds 1 throw with <Tex>{"Y = 5"}</Tex> and 2 with <Tex>{"Y = 6"}</Tex>.
            Rescaled, <Tex>{"Y"}</Tex> is 5 with chance <Tex>{"\\tfrac13"}</Tex> and 6 with chance{" "}
            <Tex>{"\\tfrac23"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pj-conditional" />

      <h2 className="text-h4">Independent random variables</h2>
      <Definition term="Independent random variables">
        <p>
          <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are <em>independent</em> if{" "}
          <Tex>{"P(X \\in A, Y \\in B) = P(X \\in A)\\, P(Y \\in B)"}</Tex> for all sets <Tex>{"A"}</Tex> and{" "}
          <Tex>{"B"}</Tex>: every event about one is independent of every event about the other. For mass functions this
          is <Tex>{"p(x, y) = p_X(x)\\, p_Y(y)"}</Tex> for every <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>, and for
          densities <Tex>{"f(x, y) = f_X(x)\\, f_Y(y)"}</Tex>. Then every conditional law of <Tex>{"X"}</Tex> is just
          its marginal: knowing <Tex>{"Y"}</Tex> changes nothing.
        </p>
      </Definition>
      <Theorem name="Independence multiplies expectations">
        <p>
          If <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent, <Tex>{"E[g(X)\\, h(Y)] = E[g(X)]\\, E[h(Y)]"}</Tex>{" "}
          for any functions <Tex>{"g"}</Tex> and <Tex>{"h"}</Tex> with finite expectations. In particular{" "}
          <Tex>{"\\operatorname{Cov}(X, Y) = 0"}</Tex> and{" "}
          <Tex>{"\\operatorname{Var}(X + Y) = \\operatorname{Var} X + \\operatorname{Var} Y"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For mass functions,{" "}
          <Tex>
            {"\\sum_{x, y} g(x) h(y)\\, p_X(x) p_Y(y) = \\Big(\\sum_x g(x) p_X(x)\\Big)\\Big(\\sum_y h(y) p_Y(y)\\Big)"}
          </Tex>
          ; for densities the double integral splits the same way. With <Tex>{"g(x) = x"}</Tex> and{" "}
          <Tex>{"h(y) = y"}</Tex>, <Tex>{"E[XY] = E[X]E[Y]"}</Tex>, so the covariance is 0, and the variance of the sum
          loses its covariance term.
        </p>
      </Proof>
      <Example name="Two tests">
        <p>
          The smaller and larger of two dice are not independent: <Tex>{"P(X = 6, Y = 1) = 0"}</Tex>, but{" "}
          <Tex>{"P(X = 6)\\, P(Y = 1) = \\tfrac{1}{36} \\cdot \\tfrac{1}{36} > 0"}</Tex>. And{" "}
          <Tex>{"f(x, y) = 6xy^2"}</Tex> on <Tex>{"[0, 1]^2"}</Tex> is <Tex>{"2x \\cdot 3y^2"}</Tex>, a density in{" "}
          <Tex>{"x"}</Tex> times a density in <Tex>{"y"}</Tex>, so there the two are independent.
        </p>
      </Example>
      <Gap>
        <p>
          A density that is a product of a function of <Tex>{"x"}</Tex> and one of <Tex>{"y"}</Tex> gives independence
          only on a rectangle. <Tex>{"8xy"}</Tex> on the triangle <Tex>{"y \\le x"}</Tex> looks like a product, but the
          triangle ties the variables: knowing <Tex>{"X = 0.1"}</Tex> forces <Tex>{"Y \\le 0.1"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"X \\sim \\text{Exponential}(1)"}</Tex> and <Tex>{"Y \\sim \\text{Exponential}(2)"}</Tex> are
          independent. What is the chance that both are more than 1?
        </p>
        <Answer>
          <p>
            By independence the chance is <Tex>{"P(X > 1)\\, P(Y > 1) = e^{-1} e^{-2} = e^{-3} \\approx 0.050"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pj-independence" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pj-prove" />

      <Next>
        <NextLesson id="prob-conditional-expectation">
          The mean of a conditional law, E[X | Y], read as a random variable: the best prediction of X from Y, the tower
          property that averages it back to E[X], and the law of total variance.
        </NextLesson>
        <p>
          <strong className="font-medium">The multivariate normal.</strong> The joint law of many variables at once, set
          by a mean vector and a covariance matrix, whose conditional laws are normal again.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> A generative model is a joint law of inputs and
          labels; a classifier is a conditional law of the label given the input; and naive Bayes assumes the features
          are independent given the class, so their joint law is a product.
        </p>
      </Next>
    </>
  );
}
