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
import { FacesEstimate } from "@/components/viz/lazy";

/** Statistics, lesson 2: estimators, their sampling distributions, bias, variance and consistency. */
export default function Body() {
  return (
    <>
      <p>
        Suppose the data <Tex>{"X_1, \\dots, X_n"}</Tex> are independent draws from one law whose mean, variance or some
        other parameter is unknown. Any number worked out from them is a guess at that parameter, and since a fresh
        sample would give a different guess, the guess is itself a random variable. This lesson studies that random
        variable: where it lands on average, how widely it scatters, and whether more data pin it down.
      </p>

      <h2 className="text-h4">Sampling distributions</h2>
      <Definition term="Statistic and estimator">
        <p>
          A statistic is any function <Tex>{"T(X_1, \\dots, X_n)"}</Tex> of the sample. An estimator of a parameter{" "}
          <Tex>{"\\theta"}</Tex> is a statistic used to guess it, written <Tex>{"\\hat\\theta"}</Tex>; its value on the
          data at hand is the estimate.
        </p>
      </Definition>
      <Definition term="Sampling distribution">
        <p>
          The sampling distribution of a statistic is its law over repeated samples of the same size from the same law.
        </p>
      </Definition>
      <p>
        For small samples it can be counted exactly. For the mean it is the law of a sum, scaled, and Probability gave
        its shape: mean <Tex>{"\\mu"}</Tex>, variance <Tex>{"\\sigma^2/n"}</Tex>, and close to normal for large{" "}
        <Tex>{"n"}</Tex> by the central limit theorem, whatever the law of one draw.
      </p>
      <Example name="The mean of two throws">
        <p>
          Two throws of a fair die have 36 equally likely outcomes, and their mean is one of 1, 1.5, …, 6. It is 3.5 for
          the six outcomes with total 7, so <Tex>{"P(\\bar X = 3.5) = 6/36"}</Tex>, and the chances fall away evenly on
          either side: a triangle, peaked where one throw is flat.
        </p>
      </Example>
      <Example name="The largest of n throws">
        <p>
          The largest of <Tex>{"n"}</Tex> throws of an <Tex>{"N"}</Tex>-sided die is at most <Tex>{"k"}</Tex> exactly
          when every throw is, so <Tex>{"P(M \\le k) = (k/N)^n"}</Tex>, and{" "}
          <Tex>{"P(M = k) = (k/N)^n - ((k-1)/N)^n"}</Tex>. Its sampling distribution piles up at the top as{" "}
          <Tex>{"n"}</Tex> grows.
        </p>
      </Example>
      <Check>
        <p>What is the chance that the smallest of three throws of a fair die is 2 or more?</p>
        <Answer>
          <p>
            Every throw must avoid 1, so <Tex>{"(5/6)^3 = 125/216"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="se-sampling" />

      <h2 className="text-h4">The standard error</h2>
      <Definition term="Standard error">
        <p>
          The standard error of an estimator is the standard deviation of its sampling distribution: how far, typically,
          the estimate lands from where it lands on average.
        </p>
      </Definition>
      <Theorem name="The standard error of a mean">
        <p>
          If the draws are independent with variance <Tex>{"\\sigma^2"}</Tex>, then{" "}
          <Tex>{"\\operatorname{SE}(\\bar X) = \\sigma/\\sqrt n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Independent draws have no covariances, so <Tex>{"\\operatorname{Var}(X_1 + \\dots + X_n) = n\\sigma^2"}</Tex>,
          and dividing by <Tex>{"n"}</Tex> divides the variance by <Tex>{"n^2"}</Tex>, leaving{" "}
          <Tex>{"\\sigma^2/n"}</Tex>. The standard error is its square root.
        </p>
      </Proof>
      <p>
        In practice <Tex>{"\\sigma"}</Tex> is unknown too, and the data&apos;s own standard deviation stands in for it:
        the estimated standard error is <Tex>{"s/\\sqrt n"}</Tex>. For a proportion, the mean of draws that are 1 or 0
        with chance <Tex>{"p"}</Tex>, it is <Tex>{"\\sqrt{p(1 - p)/n}"}</Tex>, estimated with <Tex>{"\\hat p"}</Tex>;
        since <Tex>{"p(1 - p) \\le 1/4"}</Tex>, it is never more than <Tex>{"0.5/\\sqrt n"}</Tex>.
      </p>
      <Principle name="The square root law">
        <p>
          The standard error falls like <Tex>{"1/\\sqrt n"}</Tex>, so halving it takes four times the data, and one more
          decimal place takes a hundred times.
        </p>
      </Principle>
      <Example name="An evaluation">
        <p>
          A model gets 900 of 1200 benchmark questions right, an accuracy of 0.75. Its standard error is{" "}
          <Tex>{"\\sqrt{0.75 \\times 0.25/1200} = 0.0125"}</Tex>: a second model one point better on the same benchmark
          is within one standard error, and the difference may be noise.
        </p>
      </Example>
      <Check>
        <p>A mean from 50 draws has standard error 0.6. Roughly how many draws would bring it down to 0.2?</p>
        <Answer>
          <p>A third of the standard error needs nine times the draws: 450.</p>
        </Answer>
      </Check>
      <Slot id="se-error" />

      <h2 className="text-h4">Bias, variance and mean squared error</h2>
      <Definition term="Bias and mean squared error">
        <p>
          The bias of <Tex>{"\\hat\\theta"}</Tex> is <Tex>{"E[\\hat\\theta] - \\theta"}</Tex>, and it is unbiased when
          the bias is 0 whatever <Tex>{"\\theta"}</Tex> is. Its mean squared error is{" "}
          <Tex>{"E[(\\hat\\theta - \\theta)^2]"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Bias and variance">
        <TexBlock>
          {"E[(\\hat\\theta - \\theta)^2] = \\operatorname{Var} \\hat\\theta + (E[\\hat\\theta] - \\theta)^2."}
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"\\hat\\theta - \\theta = (\\hat\\theta - E[\\hat\\theta]) + (E[\\hat\\theta] - \\theta)"}</Tex>.
          The second part is a constant, and the first has mean 0, so on squaring and taking expectations the cross term
          vanishes, leaving the variance plus the squared bias.
        </p>
      </Proof>
      <p>
        An estimator can miss in two ways: by aiming at the wrong place, which is bias, or by scattering, which is
        variance. The mean squared error charges for both, and the two trade against each other.
      </p>
      <Example name="How many faces">
        <p>
          A die has an unknown number of faces <Tex>{"N"}</Tex>, numbered 1 to <Tex>{"N"}</Tex>, and is thrown{" "}
          <Tex>{"n"}</Tex> times. One throw has mean <Tex>{"(N + 1)/2"}</Tex>, so <Tex>{"2\\bar X - 1"}</Tex> is
          unbiased; yet it can come out below the largest throw seen, which is absurd, and it scatters widely. The
          largest throw <Tex>{"M"}</Tex> is never too big but usually too small, so it is biased low. Stretching it,{" "}
          <Tex>{"(n + 1)M/n"}</Tex>, removes most of that bias and keeps the small spread.
        </p>
      </Example>
      <Interactive name="Estimating a die's faces">
        <p className="text-body text-ink-secondary">
          Pick an estimator and the true number of faces, and slide the number of throws. The bars are the exact
          sampling distribution of the estimate; compare where it centres with the true N, and its mean squared error
          with the others&apos;.
        </p>
        <FacesEstimate />
      </Interactive>
      <Principle name="Unbiased is not best">
        <p>
          Shrinking an unbiased estimate towards 0, as <Tex>{"c\\bar X"}</Tex> with <Tex>{"c"}</Tex> a little under 1,
          adds bias <Tex>{"(c - 1)\\mu"}</Tex> but cuts the variance by <Tex>{"c^2"}</Tex>, and when the variance is
          large the trade pays. Regularisation in machine learning is the same bargain: a little bias bought for much
          less variance.
        </p>
      </Principle>
      <Check>
        <p>
          Estimator A is unbiased with standard error 3. Estimator B has bias 2 and standard error 2. Which has the
          smaller mean squared error?
        </p>
        <Answer>
          <p>
            B: its mean squared error is <Tex>{"4 + 4 = 8"}</Tex>, against 9 for A.
          </p>
        </Answer>
      </Check>
      <Slot id="se-bias" />

      <h2 className="text-h4">Consistency, and the n − 1</h2>
      <Definition term="Consistent estimator">
        <p>
          A sequence of estimators <Tex>{"\\hat\\theta_n"}</Tex>, one for each sample size, is consistent for{" "}
          <Tex>{"\\theta"}</Tex> if <Tex>{"P(|\\hat\\theta_n - \\theta| \\ge \\varepsilon) \\to 0"}</Tex> as{" "}
          <Tex>{"n \\to \\infty"}</Tex>, for every <Tex>{"\\varepsilon > 0"}</Tex>.
        </p>
      </Definition>
      <Theorem name="A test for consistency">
        <p>
          If the mean squared error of <Tex>{"\\hat\\theta_n"}</Tex> tends to 0, as it does when its bias and its
          variance both tend to 0, then <Tex>{"\\hat\\theta_n"}</Tex> is consistent.
        </p>
      </Theorem>
      <Proof>
        <p>
          Markov&apos;s inequality for <Tex>{"(\\hat\\theta_n - \\theta)^2"}</Tex> gives{" "}
          <Tex>
            {"P(|\\hat\\theta_n - \\theta| \\ge \\varepsilon) \\le E[(\\hat\\theta_n - \\theta)^2]/\\varepsilon^2"}
          </Tex>
          , which tends to 0.
        </p>
      </Proof>
      <p>
        So the sample mean is consistent, its mean squared error being <Tex>{"\\sigma^2/n"}</Tex>: that is the weak law
        of large numbers again. The largest of <Tex>{"n"}</Tex> die throws is consistent for <Tex>{"N"}</Tex> though
        biased, since it misses <Tex>{"N"}</Tex> only if every throw does, with chance{" "}
        <Tex>{"((N - 1)/N)^n \\to 0"}</Tex>. Unbiased and consistent are different promises: one is about the average
        over samples of a fixed size, the other about a single estimate as the sample grows.
      </p>
      <Principle name="Why the sample variance divides by n − 1">
        <p>
          For independent draws with variance <Tex>{"\\sigma^2"}</Tex>,
        </p>
        <TexBlock>{"E\\Big[\\sum_{i=1}^n (X_i - \\bar X)^2\\Big] = (n - 1)\\sigma^2."}</TexBlock>
        <p>
          The deviations are measured from <Tex>{"\\bar X"}</Tex>, which makes their squares as small as any centre can,
          smaller on average than the deviations from the true mean. So dividing by <Tex>{"n"}</Tex> gives an estimate
          with mean <Tex>{"(n-1)\\sigma^2/n"}</Tex>, biased low by <Tex>{"\\sigma^2/n"}</Tex>, while the sample variance
        </p>
        <TexBlock>{"S^2 = \\frac{1}{n - 1} \\sum_{i=1}^n (X_i - \\bar X)^2"}</TexBlock>
        <p>
          is unbiased. Both are consistent; the bias matters for small samples. The proof is the question at the end of
          the lesson.
        </p>
      </Principle>
      <Gap>
        <p>
          Unbiasedness does not survive a square root: <Tex>{"S"}</Tex> is biased low as an estimate of{" "}
          <Tex>{"\\sigma"}</Tex>, because the square root bends. Two tosses of a fair coin, scored 1 and 0, already show
          it.
        </p>
      </Gap>
      <Check>
        <p>
          Draws have variance 12. What is the mean of the variance estimate that divides by <Tex>{"n"}</Tex>, for
          samples of 4?
        </p>
        <Answer>
          <p>
            <Tex>{"3 \\times 12/4 = 9"}</Tex>, a quarter short of the truth. Dividing the same sum by 3 instead would
            average exactly 12.
          </p>
        </Answer>
      </Check>
      <Slot id="se-consistency" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="se-prove" />

      <Next>
        <NextLesson id="stats-mle">
          A recipe for estimators: choose the parameters under which the data were most likely. Maximum likelihood gives
          the sample mean, the proportion and many estimators besides, and Fisher information gives their standard
          errors.
        </NextLesson>
        <p>
          <strong className="font-medium">Error bars.</strong> Every evaluation score and every loss averaged over a
          batch is an estimate with a standard error, and comparing two models means comparing the gap with it.
        </p>
        <p>
          <strong className="font-medium">The bias–variance trade-off.</strong> A model&apos;s test error splits the
          same way as an estimator&apos;s mean squared error: a rigid model is biased, a flexible one varies with its
          training data, and the best sits between.
        </p>
      </Next>
    </>
  );
}
