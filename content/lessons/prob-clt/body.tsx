import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { CltSums } from "@/components/viz/lazy";

/** Probability, lesson 9: the central limit theorem and normal approximations. */
export default function Body() {
  return (
    <>
      <p>
        The law of large numbers says that an average of many draws settles at the mean. It does not say how the average
        is spread around the mean on the way there. The central limit theorem does, and its answer is the same for
        almost every law: a normal curve. That is why the normal is everywhere, from measurement errors to test scores
        to the error bars on a model&apos;s accuracy.
      </p>

      <h2 className="text-h4">The central limit theorem</h2>
      <Definition term="The standardised sum">
        <p>
          For i.i.d. draws with mean <Tex>{"\\mu"}</Tex> and variance <Tex>{"\\sigma^2 > 0"}</Tex>, let{" "}
          <Tex>{"S_n = X_1 + \\dots + X_n"}</Tex>. It has mean <Tex>{"n\\mu"}</Tex> and standard deviation{" "}
          <Tex>{"\\sigma\\sqrt n"}</Tex>, so
        </p>
        <TexBlock>
          {"Z_n = \\frac{S_n - n\\mu}{\\sigma \\sqrt n} = \\frac{\\bar X_n - \\mu}{\\sigma/\\sqrt n}"}
        </TexBlock>
        <p>has mean 0 and variance 1 for every n: it is the sum measured in its own standard deviations.</p>
      </Definition>
      <Principle name="The central limit theorem">
        <p>
          For i.i.d. draws with finite variance <Tex>{"\\sigma^2 > 0"}</Tex>, and every number <Tex>{"z"}</Tex>,
        </p>
        <TexBlock>{"P(Z_n \\le z) \\to \\Phi(z) \\quad \\text{as } n \\to \\infty,"}</TexBlock>
        <p>
          where <Tex>{"\\Phi"}</Tex> is the standard normal CDF. In practice: for a large <Tex>{"n"}</Tex>,{" "}
          <Tex>{"S_n"}</Tex> is about <Tex>{"N(n\\mu, n\\sigma^2)"}</Tex> and <Tex>{"\\bar X_n"}</Tex> is about{" "}
          <Tex>{"N(\\mu, \\sigma^2/n)"}</Tex>, whatever the law of each draw.
        </p>
      </Principle>
      <p>
        Why it holds, when the draws have an MGF: let <Tex>{"Y = (X - \\mu)/\\sigma"}</Tex>, with mean 0 and variance 1,
        so near 0 its MGF is <Tex>{"M_Y(s) = 1 + \\tfrac12 s^2 + (\\text{terms in } s^3 \\text{ and beyond})"}</Tex> by
        the moments read off the power series. <Tex>{"Z_n"}</Tex> is a sum of <Tex>{"n"}</Tex> independent copies of{" "}
        <Tex>{"Y/\\sqrt n"}</Tex>, so its MGF is
      </p>
      <TexBlock>
        {
          "M_{Z_n}(t) = M_Y\\!\\left(\\tfrac{t}{\\sqrt n}\\right)^{n} = \\left(1 + \\frac{t^2}{2n} + \\dots\\right)^{n} \\to e^{t^2/2},"
        }
      </TexBlock>
      <p>
        as <Tex>{"(1 + a/n)^n \\to e^a"}</Tex>, and the dropped terms shrink faster than <Tex>{"1/n"}</Tex>. That is the
        MGF of the standard normal, and a theorem beyond this course says that when MGFs converge near 0, the laws
        converge too. The mean and the variance of the draws survive into the limit; every other feature of their law is
        washed out.
      </p>
      <Example name="Twelve uniforms">
        <p>
          A sum of 12 independent uniforms on <Tex>{"[0, 1]"}</Tex> has mean 6 and variance{" "}
          <Tex>{"12 \\cdot \\tfrac{1}{12} = 1"}</Tex>, so subtracting 6 gives something close to a standard normal: old
          programs drew normals exactly this way. Its law is piecewise polynomial, yet already hard to tell from the
          normal curve.
        </p>
      </Example>
      <Example name="A hundred dice">
        <p>
          The total of 100 dice has mean 350 and standard deviation{" "}
          <Tex>{"\\sqrt{100 \\cdot 35/12} \\approx 17.08"}</Tex>. So a total of 384 or more, two standard deviations up,
          has chance about <Tex>{"1 - \\Phi(2) \\approx 0.023"}</Tex>, with no convolution of a hundred laws.
        </p>
      </Example>
      <Interactive name="Sums tending to the normal">
        <p className="text-body text-ink-secondary">
          Choose the law of one draw and add more draws. The bars are the exact law of the sum and the curve is the
          normal with its mean and variance; watch even a lopsided law grow a bell shape.
        </p>
        <CltSums />
      </Interactive>
      <Gap>
        <p>
          The theorem is a limit: it says nothing about a fixed small <Tex>{"n"}</Tex>, and a skewed law needs many more
          draws than a symmetric one before the normal fits. It needs independence and a finite variance: draws with no
          variance, or strongly dependent ones, can have sums that never look normal. And it is the standardised sum
          that tends to <Tex>{"N(0, 1)"}</Tex>; <Tex>{"S_n"}</Tex> itself spreads out, and <Tex>{"\\bar X_n"}</Tex>{" "}
          itself closes in to a point.
        </p>
      </Gap>
      <Check>
        <p>
          Draws have mean 0 and standard deviation 3. Roughly, what is the chance that the mean of 100 of them is above
          0.6?
        </p>
        <Answer>
          <p>
            Here <Tex>{"\\sigma/\\sqrt n = 3/\\sqrt{100} = 0.3"}</Tex>, so 0.6 lies two of those above the mean, and the
            chance is about <Tex>{"1 - \\Phi(2) \\approx 0.023"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cl-clt" />

      <h2 className="text-h4">Normal approximations</h2>
      <Principle name="Binomial and Poisson">
        <p>
          A <Tex>{"\\text{Binomial}(n, p)"}</Tex> count is a sum of <Tex>{"n"}</Tex> independent draws that are 1 or 0,
          so it is about <Tex>{"N(np, np(1 - p))"}</Tex>; a common rule asks that <Tex>{"np"}</Tex> and{" "}
          <Tex>{"n(1 - p)"}</Tex> both be at least 10. A <Tex>{"\\text{Poisson}(\\lambda)"}</Tex> count is a sum of many
          independent Poisson counts with small means, so for a large <Tex>{"\\lambda"}</Tex> it is about{" "}
          <Tex>{"N(\\lambda, \\lambda)"}</Tex>.
        </p>
      </Principle>
      <Principle name="The continuity correction">
        <p>
          A count takes whole values, and the normal spreads each one&apos;s chance over the interval from half below it
          to half above. So approximate <Tex>{"P(S \\le k)"}</Tex> by{" "}
          <Tex>{"\\Phi\\big((k + \\tfrac12 - m)/s\\big)"}</Tex> and <Tex>{"P(S \\ge k)"}</Tex> by{" "}
          <Tex>{"1 - \\Phi\\big((k - \\tfrac12 - m)/s\\big)"}</Tex>, where <Tex>{"m"}</Tex> and <Tex>{"s"}</Tex> are the
          count&apos;s mean and standard deviation. Write a strict inequality as a weak one first: <Tex>{"S < k"}</Tex>{" "}
          is <Tex>{"S \\le k - 1"}</Tex>.
        </p>
      </Principle>
      <Example name="Heads in a hundred tosses">
        <p>
          The heads in 100 fair tosses have mean 50 and standard deviation 5. With the correction,{" "}
          <Tex>{"P(S \\ge 60) \\approx 1 - \\Phi\\big((59.5 - 50)/5\\big) = 1 - \\Phi(1.9) \\approx 0.0287"}</Tex>,
          against an exact 0.0284; without it, <Tex>{"1 - \\Phi(2) \\approx 0.0228"}</Tex> is a fifth too small.
        </p>
      </Example>
      <Example name="How many tosses, again">
        <p>
          The last lesson asked how many tosses make a miss of 0.05 in the proportion of heads a chance of at most 5 per
          cent, and Chebyshev said 2000. The proportion is about normal with standard deviation at most{" "}
          <Tex>{"0.5/\\sqrt n"}</Tex>, and a normal is within 1.96 standard deviations of its mean with chance 0.95, so{" "}
          <Tex>{"1.96 \\cdot 0.5/\\sqrt n \\le 0.05"}</Tex> is enough: <Tex>{"n \\ge 385"}</Tex>.
        </p>
      </Example>
      <Principle name="When the approximation fails">
        <p>
          With few draws, or a skewed law, the normal can be well out: a binomial with <Tex>{"n = 1000"}</Tex> and{" "}
          <Tex>{"p = 0.002"}</Tex> has mean 2, and the normal gives sizeable chance to negative counts. A Poisson law
          with mean <Tex>{"np"}</Tex> fits such rare events far better. And in the far tails, where chances are tiny,
          the normal can be wrong by a large factor even when the middle fits well, because the theorem promises a small
          difference of chances, not a small ratio.
        </p>
      </Principle>
      <Gap>
        <p>
          Two slips are common: using <Tex>{"np(1 - p)"}</Tex>, the variance, where the standard deviation belongs; and
          shifting the cut the wrong way, such as <Tex>{"k + \\tfrac12"}</Tex> for <Tex>{"P(S \\ge k)"}</Tex>, which
          leaves out the bar at <Tex>{"k"}</Tex> that should be in.
        </p>
      </Gap>
      <Check>
        <p>
          A count is binomial with <Tex>{"n = 50"}</Tex> and <Tex>{"p = 0.1"}</Tex>. Is the normal approximation
          reasonable by the rule of thumb, and what would you use otherwise?
        </p>
        <Answer>
          <p>
            Here <Tex>{"np = 5"}</Tex>, below 10, so the rule says no: the law is skewed. A Poisson law with mean 5 is a
            good approximation instead, or the exact binomial chances.
          </p>
        </Answer>
      </Check>
      <Slot id="cl-approx" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cl-prove" />

      <Next>
        <NextLesson id="prob-multivariate-normal">
          The multivariate normal, the law of several jointly normal variables, set by a mean vector and a covariance
          matrix; its contours are ellipses, and its marginals and conditionals are normal again.
        </NextLesson>
        <p>
          <strong className="font-medium">Confidence intervals.</strong> Because a sample mean is about{" "}
          <Tex>{"N(\\mu, \\sigma^2/n)"}</Tex>, the interval <Tex>{"\\bar X_n \\pm 1.96\\, \\sigma/\\sqrt n"}</Tex>{" "}
          catches <Tex>{"\\mu"}</Tex> about 95 times in 100, which is where statistics begins.
        </p>
        <p>
          <strong className="font-medium">Evaluating models.</strong> A model&apos;s accuracy on a test set of{" "}
          <Tex>{"n"}</Tex> examples is a proportion, so its error bar is about <Tex>{"\\sqrt{p(1 - p)/n}"}</Tex>: the
          reason a 0.3 point difference on a thousand examples means little.
        </p>
      </Next>
    </>
  );
}
