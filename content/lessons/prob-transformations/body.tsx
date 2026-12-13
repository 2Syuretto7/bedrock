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
import { ConvolutionBars } from "@/components/viz/lazy";

/** Probability, lesson 7: the law of a function of a random variable, sums by convolution, and moment generating functions. */
export default function Body() {
  return (
    <>
      <p>
        Much of probability is finding the law of something built from variables whose laws are known: the square of a
        measurement, a quantity in other units, the total of several independent parts. There are three tools. Work with
        the event directly, through the CDF or by a change of variables; add up the ways a total can happen, by
        convolution; or pass to the moment generating function, where sums become products.
      </p>

      <h2 className="text-h4">Functions of a random variable</h2>
      <Principle name="The law of g(X) for a discrete X">
        <p>
          <Tex>{"Y = g(X)"}</Tex> takes the value <Tex>{"y"}</Tex> whenever <Tex>{"X"}</Tex> lands on a value that{" "}
          <Tex>{"g"}</Tex> sends to <Tex>{"y"}</Tex>, so its chances are added over that set, the preimage of{" "}
          <Tex>{"y"}</Tex>: <Tex>{"p_Y(y) = \\sum_{x:\\, g(x) = y} p_X(x)"}</Tex>.
        </p>
      </Principle>
      <Example name="The square of a die's distance from 3">
        <p>
          A die shows <Tex>{"X"}</Tex>, and <Tex>{"Y = (X - 3)^2"}</Tex>. The faces 1 to 6 go to 4, 1, 0, 1, 4 and 9, so{" "}
          <Tex>{"Y"}</Tex> is 0 with chance <Tex>{"\\tfrac16"}</Tex>, 1 with chance <Tex>{"\\tfrac26"}</Tex>, 4 with
          chance <Tex>{"\\tfrac26"}</Tex> and 9 with chance <Tex>{"\\tfrac16"}</Tex>.
        </p>
      </Example>
      <Principle name="The CDF method">
        <p>
          For any <Tex>{"g"}</Tex>, <Tex>{"F_Y(y) = P(g(X) \\le y)"}</Tex>. Rewrite the event{" "}
          <Tex>{"\\{g(X) \\le y\\}"}</Tex> as an event about <Tex>{"X"}</Tex>, find its chance from the law of{" "}
          <Tex>{"X"}</Tex>, and, for a continuous <Tex>{"Y"}</Tex>, differentiate to get the density.
        </p>
      </Principle>
      <Example name="The square of a uniform">
        <p>
          <Tex>{"X"}</Tex> is uniform on <Tex>{"[0, 1]"}</Tex> and <Tex>{"Y = X^2"}</Tex>. For{" "}
          <Tex>{"0 \\le y \\le 1"}</Tex>, <Tex>{"F_Y(y) = P(X \\le \\sqrt y) = \\sqrt y"}</Tex>, so{" "}
          <Tex>{"f_Y(y) = 1/(2\\sqrt y)"}</Tex>. The square piles its mass up near 0, where small numbers get smaller.
        </p>
      </Example>
      <Theorem name="Change of variables in one dimension">
        <p>
          Let <Tex>{"X"}</Tex> have density <Tex>{"f_X"}</Tex>, and let <Tex>{"g"}</Tex> be differentiable and strictly
          increasing or strictly decreasing where <Tex>{"f_X > 0"}</Tex>, with inverse <Tex>{"h"}</Tex>. Then{" "}
          <Tex>{"Y = g(X)"}</Tex> has density
        </p>
        <TexBlock>{"f_Y(y) = f_X(h(y))\\, |h'(y)|."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"g"}</Tex> increases, <Tex>{"g(X) \\le y"}</Tex> exactly when <Tex>{"X \\le h(y)"}</Tex>, so{" "}
          <Tex>{"F_Y(y) = F_X(h(y))"}</Tex>, and by the chain rule <Tex>{"f_Y(y) = f_X(h(y))\\, h'(y)"}</Tex>, where{" "}
          <Tex>{"h' > 0"}</Tex>. If <Tex>{"g"}</Tex> decreases, <Tex>{"g(X) \\le y"}</Tex> exactly when{" "}
          <Tex>{"X \\ge h(y)"}</Tex>, so <Tex>{"F_Y(y) = 1 - F_X(h(y))"}</Tex> and{" "}
          <Tex>{"f_Y(y) = -f_X(h(y))\\, h'(y)"}</Tex>, where <Tex>{"h' < 0"}</Tex>. Either way the factor is{" "}
          <Tex>{"|h'(y)|"}</Tex>.
        </p>
      </Proof>
      <Example name="Linear changes keep the family">
        <p>
          For <Tex>{"Y = aX + b"}</Tex> with <Tex>{"a \\ne 0"}</Tex>, <Tex>{"h(y) = (y - b)/a"}</Tex>, so{" "}
          <Tex>{"f_Y(y) = f_X\\big((y - b)/a\\big)/|a|"}</Tex>. Put in the normal density and the result is the normal
          density with mean <Tex>{"a\\mu + b"}</Tex> and variance <Tex>{"a^2\\sigma^2"}</Tex>: a linear function of a
          normal variable is normal. A uniform on <Tex>{"[0, 1]"}</Tex> becomes a uniform on an interval of length{" "}
          <Tex>{"|a|"}</Tex>, with height <Tex>{"1/|a|"}</Tex>.
        </p>
      </Example>
      <Theorem name="Sampling by the inverse CDF">
        <p>
          Let <Tex>{"F"}</Tex> be a CDF that is continuous and strictly increasing where it lies between 0 and 1, and
          let <Tex>{"U"}</Tex> be uniform on <Tex>{"(0, 1)"}</Tex>. Then <Tex>{"F^{-1}(U)"}</Tex> has CDF{" "}
          <Tex>{"F"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          As <Tex>{"F"}</Tex> is increasing, <Tex>{"F^{-1}(U) \\le x"}</Tex> exactly when <Tex>{"U \\le F(x)"}</Tex>,
          and a uniform lands below <Tex>{"F(x)"}</Tex> with chance <Tex>{"F(x)"}</Tex>. So{" "}
          <Tex>{"P(F^{-1}(U) \\le x) = F(x)"}</Tex>.
        </p>
      </Proof>
      <p>
        This is how a computer draws from a law it only has a formula for. The exponential with rate{" "}
        <Tex>{"\\lambda"}</Tex> has <Tex>{"F(x) = 1 - e^{-\\lambda x}"}</Tex>, whose inverse gives{" "}
        <Tex>{"-\\ln(1 - U)/\\lambda"}</Tex>, an exponential draw made from a uniform one.
      </p>
      <Principle name="Two variables at once">
        <p>
          Let <Tex>{"(U, V) = T(X, Y)"}</Tex> for a one-to-one, differentiable map <Tex>{"T"}</Tex>, whose inverse
          writes <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> in terms of <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex>. Then
        </p>
        <TexBlock>
          {
            "f_{U,V}(u, v) = f_{X,Y}\\big(x(u, v), y(u, v)\\big)\\, \\left|\\det \\frac{\\partial(x, y)}{\\partial(u, v)}\\right|,"
          }
        </TexBlock>
        <p>
          because a chance is an integral of the density over a region, and the change of variables in that integral
          brings in the Jacobian determinant of the inverse map.
        </p>
      </Principle>
      <Example name="Two normals in polar coordinates">
        <p>
          Let <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> be independent standard normals, with joint density{" "}
          <Tex>{"\\tfrac{1}{2\\pi} e^{-(x^2 + y^2)/2}"}</Tex>. In polar coordinates, <Tex>{"x = r\\cos\\theta"}</Tex>{" "}
          and <Tex>{"y = r\\sin\\theta"}</Tex>, the Jacobian determinant is <Tex>{"r"}</Tex>, so
        </p>
        <TexBlock>
          {"f_{R,\\Theta}(r, \\theta) = \\frac{1}{2\\pi} \\cdot r e^{-r^2/2}, \\quad r > 0,\\ 0 \\le \\theta < 2\\pi."}
        </TexBlock>
        <p>
          It splits into a factor for each, so the angle <Tex>{"\\Theta"}</Tex> is uniform, the distance{" "}
          <Tex>{"R"}</Tex> has density <Tex>{"r e^{-r^2/2}"}</Tex>, and the two are independent. The same calculation
          gave the Gaussian integral.
        </p>
      </Example>
      <Gap>
        <p>
          Writing <Tex>{"f_Y(y) = f_X(h(y))"}</Tex> and forgetting <Tex>{"|h'(y)|"}</Tex> gives something that does not
          integrate to 1: a density is a chance per unit length, and <Tex>{"g"}</Tex> stretches lengths. And when{" "}
          <Tex>{"g"}</Tex> is not one-to-one, as <Tex>{"x^2"}</Tex> is not on an interval either side of 0, add a term
          for each <Tex>{"x"}</Tex> that <Tex>{"g"}</Tex> sends to <Tex>{"y"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"T"}</Tex> is exponential with rate 1, and <Tex>{"W = 5T"}</Tex> is the same time in other units. What
          is the density of <Tex>{"W"}</Tex>, and which law is it?
        </p>
        <Answer>
          <p>
            Here <Tex>{"h(w) = w/5"}</Tex> and <Tex>{"h'(w) = \\tfrac15"}</Tex>, so{" "}
            <Tex>{"f_W(w) = \\tfrac15 e^{-w/5}"}</Tex> for <Tex>{"w \\ge 0"}</Tex>: the exponential with rate{" "}
            <Tex>{"\\tfrac15"}</Tex>, and mean 5.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-functions" />

      <h2 className="text-h4">Sums of independent variables</h2>
      <Theorem name="The law of a sum">
        <p>
          Let <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> be independent and <Tex>{"S = X + Y"}</Tex>. If they take whole
          numbers,
        </p>
        <TexBlock>{"p_S(s) = \\sum_k p_X(k)\\, p_Y(s - k),"}</TexBlock>
        <p>
          and if they have densities, <Tex>{"f_S(s) = \\int f_X(x)\\, f_Y(s - x)\\, dx"}</Tex>. Either is called the
          convolution of the two laws.
        </p>
      </Theorem>
      <Proof>
        <p>
          The event <Tex>{"S = s"}</Tex> is the union of the events <Tex>{"\\{X = k,\\ Y = s - k\\}"}</Tex> over the
          values <Tex>{"k"}</Tex>, which cannot happen together, and by independence each has chance{" "}
          <Tex>{"p_X(k)\\, p_Y(s - k)"}</Tex>. With densities, integrate the joint density <Tex>{"f_X(x) f_Y(y)"}</Tex>{" "}
          over <Tex>{"x + y \\le s"}</Tex>, one variable at a time:{" "}
          <Tex>{"F_S(s) = \\int f_X(x)\\, F_Y(s - x)\\, dx"}</Tex>. Differentiating in <Tex>{"s"}</Tex> under the
          integral gives the formula.
        </p>
      </Proof>
      <Example name="Two dice">
        <p>
          With two fair dice, a total of <Tex>{"s"}</Tex> from 2 to 12 has <Tex>{"6 - |s - 7|"}</Tex> terms of{" "}
          <Tex>{"\\tfrac{1}{36}"}</Tex> each, so <Tex>{"p_S(s) = (6 - |s - 7|)/36"}</Tex>: a triangle peaking at 7.
        </p>
      </Example>
      <Example name="Two uniforms">
        <p>
          For <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> independent and uniform on <Tex>{"[0, 1]"}</Tex>,{" "}
          <Tex>{"f_Y(s - x) = 1"}</Tex> when <Tex>{"s - 1 \\le x \\le s"}</Tex>, so <Tex>{"f_S(s)"}</Tex> is the length
          of the overlap of that interval with <Tex>{"[0, 1]"}</Tex>: <Tex>{"s"}</Tex> on <Tex>{"[0, 1]"}</Tex> and{" "}
          <Tex>{"2 - s"}</Tex> on <Tex>{"[1, 2]"}</Tex>. The flat densities add up to a tent.
        </p>
      </Example>
      <Principle name="Families that add">
        <p>
          For independent variables: <Tex>{"\\text{Binomial}(m, p) + \\text{Binomial}(n, p)"}</Tex> is{" "}
          <Tex>{"\\text{Binomial}(m + n, p)"}</Tex>, as it counts the successes in <Tex>{"m + n"}</Tex> trials;{" "}
          <Tex>{"\\text{Poisson}(\\lambda) + \\text{Poisson}(\\mu)"}</Tex> is{" "}
          <Tex>{"\\text{Poisson}(\\lambda + \\mu)"}</Tex>, proved at the end of the lesson;{" "}
          <Tex>{"N(\\mu_1, \\sigma_1^2) + N(\\mu_2, \\sigma_2^2)"}</Tex> is{" "}
          <Tex>{"N(\\mu_1 + \\mu_2, \\sigma_1^2 + \\sigma_2^2)"}</Tex>, proved below with moment generating functions;
          and the sum of <Tex>{"n"}</Tex> exponentials with rate <Tex>{"\\lambda"}</Tex> has the gamma density{" "}
          <Tex>{"\\lambda^n s^{n-1} e^{-\\lambda s}/(n - 1)!"}</Tex> for <Tex>{"s \\ge 0"}</Tex>.
        </p>
      </Principle>
      <Example name="Two exponential waits">
        <p>
          For two independent exponential waits with rate <Tex>{"\\lambda"}</Tex>, the convolution runs over{" "}
          <Tex>{"0 \\le x \\le s"}</Tex>, where both densities are positive:
        </p>
        <TexBlock>
          {
            "f_S(s) = \\int_0^s \\lambda e^{-\\lambda x}\\, \\lambda e^{-\\lambda (s - x)}\\, dx = \\lambda^2 e^{-\\lambda s} \\int_0^s dx = \\lambda^2 s\\, e^{-\\lambda s},"
          }
        </TexBlock>
        <p>
          the gamma density with <Tex>{"n = 2"}</Tex>.
        </p>
      </Example>
      <Interactive name="Convolution">
        <p className="text-body text-ink-secondary">
          Choose a law for each of two independent variables and a total. The bars are the law of the sum, and the
          readout lists the products whose sum is the chance of the chosen total.
        </p>
        <ConvolutionBars />
      </Interactive>
      <Gap>
        <p>
          Convolution needs independence: two variables with the same laws but tied together can have a sum with any of
          many laws. And the density of a sum is not <Tex>{"f_X + f_Y"}</Tex>, which integrates to 2; the sum adds
          values, not densities.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"A"}</Tex> is 0 or 1 with chance <Tex>{"\\tfrac12"}</Tex> each, and <Tex>{"B"}</Tex>, independent of it,
          is a fair four-sided die numbered 1 to 4. What is <Tex>{"P(A + B = 3)"}</Tex>?
        </p>
        <Answer>
          <p>
            Two ways: <Tex>{"A = 0, B = 3"}</Tex> or <Tex>{"A = 1, B = 2"}</Tex>, each with chance{" "}
            <Tex>{"\\tfrac12 \\cdot \\tfrac14"}</Tex>. Together, <Tex>{"\\tfrac14"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-sums" />

      <h2 className="text-h4">Moment generating functions</h2>
      <Definition term="Moment generating function">
        <p>
          The moment generating function of <Tex>{"X"}</Tex> is <Tex>{"M_X(t) = E[e^{tX}]"}</Tex>, for the{" "}
          <Tex>{"t"}</Tex> where the expectation is finite. It is always 1 at <Tex>{"t = 0"}</Tex>, and it is of use
          when it is finite on an interval around 0. The numbers <Tex>{"E[X^n]"}</Tex> are the moments of{" "}
          <Tex>{"X"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Moments from the MGF">
        <p>
          If <Tex>{"M_X"}</Tex> is finite on an interval around 0, then <Tex>{"M_X^{(n)}(0) = E[X^n]"}</Tex> for every{" "}
          <Tex>{"n"}</Tex>. In particular <Tex>{"E[X] = M'(0)"}</Tex> and{" "}
          <Tex>{"\\operatorname{Var} X = M''(0) - M'(0)^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Expand <Tex>{"e^{tX} = \\sum_n t^n X^n/n!"}</Tex> and take expectations term by term, which a finite MGF near
          0 allows: <Tex>{"M_X(t) = \\sum_n E[X^n]\\, t^n/n!"}</Tex>. A power series has its <Tex>{"n"}</Tex>th
          derivative at 0 equal to <Tex>{"n!"}</Tex> times its <Tex>{"n"}</Tex>th coefficient, which here is{" "}
          <Tex>{"E[X^n]"}</Tex>.
        </p>
      </Proof>
      <Example name="The exponential">
        <p>
          With rate <Tex>{"\\lambda"}</Tex> and <Tex>{"t < \\lambda"}</Tex>,{" "}
          <Tex>{"M(t) = \\int_0^\\infty \\lambda e^{-\\lambda x} e^{tx}\\, dx = \\frac{\\lambda}{\\lambda - t}"}</Tex>.
          Then <Tex>{"M'(t) = \\lambda/(\\lambda - t)^2"}</Tex> and <Tex>{"M''(t) = 2\\lambda/(\\lambda - t)^3"}</Tex>,
          so <Tex>{"E[X] = 1/\\lambda"}</Tex>, <Tex>{"E[X^2] = 2/\\lambda^2"}</Tex> and{" "}
          <Tex>{"\\operatorname{Var} X = 1/\\lambda^2"}</Tex>, as integrating by parts gave before. For{" "}
          <Tex>{"t \\ge \\lambda"}</Tex> the integral is infinite.
        </p>
      </Example>
      <Theorem name="The MGF of a sum">
        <p>
          If <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent, <Tex>{"M_{X+Y}(t) = M_X(t)\\, M_Y(t)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"e^{t(X+Y)} = e^{tX} e^{tY}"}</Tex>. Functions of independent variables are independent, and the
          expectation of a product of independent variables is the product of their expectations, so{" "}
          <Tex>{"E[e^{tX} e^{tY}] = E[e^{tX}]\\, E[e^{tY}]"}</Tex>.
        </p>
      </Proof>
      <Principle name="Linear changes, and uniqueness">
        <p>
          <Tex>{"M_{aX + b}(t) = E[e^{t(aX + b)}] = e^{bt} M_X(at)"}</Tex>. And, stated here without proof: if two MGFs
          are finite and equal on an interval around 0, the two laws are the same. So a sum whose MGF has a known
          family&apos;s form belongs to that family.
        </p>
      </Principle>
      <Example name="Some MGFs">
        <p>
          A Bernoulli with chance <Tex>{"p"}</Tex> has <Tex>{"E[e^{tX}] = 1 - p + pe^t"}</Tex>, and a binomial is a sum
          of <Tex>{"n"}</Tex> independent ones, so <Tex>{"M(t) = (1 - p + pe^t)^n"}</Tex>. A Poisson with mean{" "}
          <Tex>{"\\lambda"}</Tex> has{" "}
          <Tex>
            {
              "M(t) = \\sum_k e^{tk} e^{-\\lambda} \\lambda^k/k! = e^{-\\lambda} e^{\\lambda e^t} = e^{\\lambda(e^t - 1)}"
            }
          </Tex>
          . For a standard normal <Tex>{"Z"}</Tex>, completing the square,
        </p>
        <TexBlock>
          {
            "M_Z(t) = \\int \\frac{1}{\\sqrt{2\\pi}} e^{tz - z^2/2}\\, dz = e^{t^2/2} \\int \\frac{1}{\\sqrt{2\\pi}} e^{-(z - t)^2/2}\\, dz = e^{t^2/2},"
          }
        </TexBlock>
        <p>
          the last integral being 1 by the Gaussian integral. So{" "}
          <Tex>{"\\mu + \\sigma Z \\sim N(\\mu, \\sigma^2)"}</Tex> has{" "}
          <Tex>{"M(t) = e^{\\mu t + \\sigma^2 t^2/2}"}</Tex>.
        </p>
      </Example>
      <Example name="Normals add">
        <p>
          For independent <Tex>{"X \\sim N(\\mu_1, \\sigma_1^2)"}</Tex> and{" "}
          <Tex>{"Y \\sim N(\\mu_2, \\sigma_2^2)"}</Tex>, the product of their MGFs is{" "}
          <Tex>{"e^{(\\mu_1 + \\mu_2)t + (\\sigma_1^2 + \\sigma_2^2)t^2/2}"}</Tex>, the MGF of{" "}
          <Tex>{"N(\\mu_1 + \\mu_2, \\sigma_1^2 + \\sigma_2^2)"}</Tex>. By uniqueness, that is the law of{" "}
          <Tex>{"X + Y"}</Tex>, with no convolution integral to do.
        </p>
      </Example>
      <Gap>
        <p>
          Not every variable has an MGF: if the tails are heavy, so that the chance of exceeding <Tex>{"x"}</Tex> falls
          only like a power of <Tex>{"x"}</Tex>, then <Tex>{"e^{tx}"}</Tex> outgrows it and <Tex>{"E[e^{tX}]"}</Tex> is
          infinite for every <Tex>{"t > 0"}</Tex>. And the product rule is for independent variables;{" "}
          <Tex>{"M_{X+X}(t) = M_X(2t)"}</Tex>, not <Tex>{"M_X(t)^2"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          A variable has <Tex>{"M(t) = \\tfrac13 (e^{t} + e^{2t} + e^{3t})"}</Tex>. What is its law, and what are its
          mean and its second moment?
        </p>
        <Answer>
          <p>
            Each <Tex>{"e^{kt}"}</Tex> with weight <Tex>{"\\tfrac13"}</Tex> is a value <Tex>{"k"}</Tex> with chance{" "}
            <Tex>{"\\tfrac13"}</Tex>, so it is uniform on 1, 2 and 3. Then{" "}
            <Tex>{"M'(0) = \\tfrac13 (1 + 2 + 3) = 2"}</Tex> and{" "}
            <Tex>{"M''(0) = \\tfrac13 (1 + 4 + 9) = \\tfrac{14}{3}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-mgf" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pt-prove" />

      <Next>
        <NextLesson id="prob-lln">
          Markov&apos;s and Chebyshev&apos;s inequalities, which bound a chance by a mean or a variance alone, and the
          weak law of large numbers, which uses them to show that the average of many independent draws settles at the
          mean.
        </NextLesson>
        <p>
          <strong className="font-medium">The central limit theorem.</strong> The MGF of a standardised sum of{" "}
          <Tex>{"n"}</Tex> independent draws tends to <Tex>{"e^{t^2/2}"}</Tex>, the standard normal&apos;s, which is why
          sums of many small parts look normal.
        </p>
        <p>
          <strong className="font-medium">Generative models.</strong> A normalising flow pushes a simple density through
          an invertible network and works out the new density with the change of variables, the Jacobian determinant and
          all; inverse-CDF sampling is the one-dimensional case of the same idea.
        </p>
      </Next>
    </>
  );
}
