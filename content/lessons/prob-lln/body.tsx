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
import { RunningMean } from "@/components/viz/lazy";

/** Probability, lesson 8: Markov's and Chebyshev's inequalities, and the weak law of large numbers. */
export default function Body() {
  return (
    <>
      <p>
        Often the law of a variable is unknown, but its mean or its variance is not. Two inequalities turn that little
        into a guarantee about how far the variable can stray, whatever its law. Applied to the average of many
        independent draws, the second proves that averages settle: the law of large numbers, which is why repeating an
        experiment and averaging works at all.
      </p>

      <h2 className="text-h4">Markov&apos;s and Chebyshev&apos;s inequalities</h2>
      <Theorem name="Markov's inequality">
        <p>
          If <Tex>{"X \\ge 0"}</Tex> and <Tex>{"a > 0"}</Tex>, then <Tex>{"P(X \\ge a) \\le E[X]/a"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"I"}</Tex> be 1 when <Tex>{"X \\ge a"}</Tex> and 0 otherwise. Then <Tex>{"aI \\le X"}</Tex> always:
          when <Tex>{"I = 1"}</Tex> because <Tex>{"X \\ge a"}</Tex>, and when <Tex>{"I = 0"}</Tex> because{" "}
          <Tex>{"X \\ge 0"}</Tex>. Taking expectations, which keep inequalities,{" "}
          <Tex>{"a P(X \\ge a) = E[aI] \\le E[X]"}</Tex>.
        </p>
      </Proof>
      <Example name="A queue">
        <p>
          If the wait in a queue averages 4 minutes, at most a fifth of customers wait 20 minutes or more, whatever the
          law of the wait: <Tex>{"P(W \\ge 20) \\le 4/20"}</Tex>. Nothing more can be said from the mean alone, since a
          wait that is 0 with chance 0.8 and 20 with chance 0.2 has mean 4 and makes the bound an equality.
        </p>
      </Example>
      <Theorem name="Chebyshev's inequality">
        <p>
          If <Tex>{"X"}</Tex> has mean <Tex>{"\\mu"}</Tex> and variance <Tex>{"\\sigma^2"}</Tex>, then for every{" "}
          <Tex>{"k > 0"}</Tex>,
        </p>
        <TexBlock>{"P(|X - \\mu| \\ge k) \\le \\frac{\\sigma^2}{k^2}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"|X - \\mu| \\ge k"}</Tex> exactly when <Tex>{"(X - \\mu)^2 \\ge k^2"}</Tex>, and{" "}
          <Tex>{"(X - \\mu)^2"}</Tex> is not negative, with mean <Tex>{"\\sigma^2"}</Tex>. Markov&apos;s inequality with{" "}
          <Tex>{"a = k^2"}</Tex> gives the bound.
        </p>
      </Proof>
      <Principle name="Within so many standard deviations">
        <p>
          Put <Tex>{"k = c\\sigma"}</Tex>: <Tex>{"P(|X - \\mu| \\ge c\\sigma) \\le 1/c^2"}</Tex>. So every law with a
          variance keeps at least three quarters of its mass within 2 standard deviations of its mean, and at least
          eight ninths within 3. A normal keeps about 95 and 99.7 per cent; the inequality pays for holding for every
          law by being loose for most.
        </p>
      </Principle>
      <Principle name="The Chernoff bound">
        <p>
          Markov&apos;s inequality works on any increasing function of <Tex>{"X"}</Tex>. With <Tex>{"e^{tX}"}</Tex> for{" "}
          <Tex>{"t > 0"}</Tex>, <Tex>{"P(X \\ge a) = P(e^{tX} \\ge e^{ta}) \\le e^{-ta} M_X(t)"}</Tex>, and the bound
          can be made as small as the best <Tex>{"t"}</Tex> allows. For a standard normal,{" "}
          <Tex>{"e^{-ta + t^2/2}"}</Tex> is least at <Tex>{"t = a"}</Tex>, giving <Tex>{"e^{-a^2/2}"}</Tex>: a tail that
          falls exponentially, where Chebyshev&apos;s falls only like <Tex>{"1/a^2"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          Markov&apos;s inequality needs <Tex>{"X \\ge 0"}</Tex>; a variable with mean 0 can still be large with high
          chance if it can be negative too. And both are bounds, not estimates: a bound above 1, as Chebyshev&apos;s
          gives for <Tex>{"k < \\sigma"}</Tex>, says nothing at all.
        </p>
      </Gap>
      <Check>
        <p>
          A score is never negative and averages 3. What can be said about the chance that it is 12 or more? And if its
          standard deviation is also known to be 1, what then?
        </p>
        <Answer>
          <p>
            By Markov, at most <Tex>{"3/12 = \\tfrac14"}</Tex>. With the standard deviation, a score of 12 or more is at
            least 9 from the mean, so by Chebyshev the chance is at most <Tex>{"1/81"}</Tex>, far smaller.
          </p>
        </Answer>
      </Check>
      <Slot id="pl-inequalities" />

      <h2 className="text-h4">The law of large numbers</h2>
      <Definition term="Independent draws and their mean">
        <p>
          Variables <Tex>{"X_1, X_2, \\dots"}</Tex> are independent and identically distributed, i.i.d. for short, when
          they are independent and share one law, as repeated runs of an experiment do. Their sample mean is{" "}
          <Tex>{"\\bar X_n = (X_1 + \\dots + X_n)/n"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The mean and variance of the sample mean">
        <p>
          If the draws are i.i.d. with mean <Tex>{"\\mu"}</Tex> and variance <Tex>{"\\sigma^2"}</Tex>, then{" "}
          <Tex>{"E[\\bar X_n] = \\mu"}</Tex> and <Tex>{"\\operatorname{Var} \\bar X_n = \\sigma^2/n"}</Tex>, so its
          standard deviation is <Tex>{"\\sigma/\\sqrt n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By linearity, <Tex>{"E[\\bar X_n] = \\tfrac1n (\\mu + \\dots + \\mu) = \\mu"}</Tex>. Independent variables
          have no covariance, so the variance of the sum is <Tex>{"n\\sigma^2"}</Tex>, and dividing by <Tex>{"n"}</Tex>{" "}
          divides the variance by <Tex>{"n^2"}</Tex>: <Tex>{"n\\sigma^2/n^2 = \\sigma^2/n"}</Tex>.
        </p>
      </Proof>
      <Principle name="The weak law of large numbers">
        <p>
          If the draws are i.i.d. with mean <Tex>{"\\mu"}</Tex> and finite variance, then for every{" "}
          <Tex>{"\\varepsilon > 0"}</Tex>,
        </p>
        <TexBlock>{"P(|\\bar X_n - \\mu| \\ge \\varepsilon) \\to 0 \\quad \\text{as } n \\to \\infty."}</TexBlock>
        <p>
          However narrow the band around the mean, the sample mean is almost sure to land in it once there are enough
          draws. The proof, from Chebyshev&apos;s inequality, is the question at the end of the lesson.
        </p>
      </Principle>
      <Example name="How many tosses">
        <p>
          The fraction of heads in <Tex>{"n"}</Tex> tosses of a coin with chance <Tex>{"p"}</Tex> is a sample mean of
          draws with variance <Tex>{"p(1 - p) \\le \\tfrac14"}</Tex>. Chebyshev gives{" "}
          <Tex>{"P(|\\bar X_n - p| \\ge 0.05) \\le \\frac{1/4}{n \\cdot 0.0025} = \\frac{100}{n}"}</Tex>, so 2000 tosses
          make a miss of 0.05 or more a chance of at most 5 per cent, whatever <Tex>{"p"}</Tex> is. The next lesson will
          show that far fewer are enough.
        </p>
      </Example>
      <Interactive name="Running mean">
        <p className="text-body text-ink-secondary">
          Pick a law and watch the mean of its first <Tex>{"n"}</Tex> draws wander, then settle into the band around the
          law&apos;s mean. The readout sets Chebyshev&apos;s bound beside how often 200 runs actually ended outside the
          band.
        </p>
        <RunningMean />
      </Interactive>
      <Principle name="What the law does not say">
        <p>
          It is about the mean, not the sum: <Tex>{"X_1 + \\dots + X_n - n\\mu"}</Tex> has standard deviation{" "}
          <Tex>{"\\sigma\\sqrt n"}</Tex>, which grows. Nor do later draws make up for earlier ones: a run of heads is
          not cancelled by tails to come, only outweighed by the many tosses after it. The strong law of large numbers
          says more, that <Tex>{"\\bar X_n \\to \\mu"}</Tex> with chance 1, and needs only a finite mean; its proof is
          harder.
        </p>
      </Principle>
      <Gap>
        <p>
          The law needs a finite mean. Draws with heavy enough tails, such as the ratio of two independent standard
          normals, have no mean, and their sample mean never settles: one huge draw can always arrive to move it.
        </p>
      </Gap>
      <Check>
        <p>Draws have standard deviation 12. How many are needed for their mean to have standard deviation 1.5?</p>
        <Answer>
          <p>
            <Tex>{"12/\\sqrt n = 1.5"}</Tex> gives <Tex>{"\\sqrt n = 8"}</Tex>, so <Tex>{"n = 64"}</Tex>. Halving the
            spread takes four times as many draws.
          </p>
        </Answer>
      </Check>
      <Slot id="pl-lln" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pl-prove" />

      <Next>
        <NextLesson id="prob-clt">
          The central limit theorem, which says not just that the sample mean settles but how it is spread on the way:
          like a normal with standard deviation <Tex>{"\\sigma/\\sqrt n"}</Tex>, whatever the law of the draws, and the
          normal approximations that follow from it.
        </NextLesson>
        <p>
          <strong className="font-medium">Monte Carlo.</strong> An expectation too hard to work out can be estimated by
          the mean of many simulated draws, and the law of large numbers is why the estimate is right in the long run;{" "}
          <Tex>{"\\sigma/\\sqrt n"}</Tex> says how long.
        </p>
        <p>
          <strong className="font-medium">Learning from data.</strong> A model&apos;s average loss on a large sample of
          training data is close to its expected loss, by the same law, and inequalities like Chernoff&apos;s say how
          close with what chance: the start of every guarantee that learning generalises.
        </p>
      </Next>
    </>
  );
}
