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
import { CoverageIntervals } from "@/components/viz/lazy";

/** Statistics, lesson 4: confidence intervals and the bootstrap. */
export default function Body() {
  return (
    <>
      <p>
        A poll that reports 54 per cent says little until it says how far 54 might be from the truth. The standard error
        measures that distance; this lesson turns it into an interval with a promise attached, and then finds standard
        errors for estimators that have no formula for one.
      </p>

      <h2 className="text-h4">Confidence intervals</h2>
      <Definition term="Confidence interval">
        <p>
          A confidence interval for <Tex>{"\\theta"}</Tex> at level <Tex>{"1 - \\alpha"}</Tex> is a pair of statistics{" "}
          <Tex>{"L \\le U"}</Tex>, worked out from the sample, such that
        </p>
        <TexBlock>{"P_\\theta(L \\le \\theta \\le U) = 1 - \\alpha \\quad \\text{for every } \\theta."}</TexBlock>
        <p>
          The chance is over samples: <Tex>{"L"}</Tex> and <Tex>{"U"}</Tex> are random, and <Tex>{"\\theta"}</Tex> is
          fixed. The level is the interval&apos;s coverage.
        </p>
      </Definition>
      <p>
        Write <Tex>{"z_q"}</Tex> for the standard normal&apos;s <Tex>{"q"}</Tex>-quantile, so{" "}
        <Tex>{"\\Phi(z_q) = q"}</Tex>. The ones in constant use are <Tex>{"z_{0.95} \\approx 1.645"}</Tex>,{" "}
        <Tex>{"z_{0.975} \\approx 1.96"}</Tex> and <Tex>{"z_{0.995} \\approx 2.576"}</Tex>, for two-sided intervals at
        90, 95 and 99 per cent.
      </p>
      <Theorem name="The z-interval">
        <p>
          If <Tex>{"X_1, \\dots, X_n"}</Tex> are independent <Tex>{"N(\\mu, \\sigma^2)"}</Tex> with{" "}
          <Tex>{"\\sigma"}</Tex> known, and <Tex>{"z = z_{1-\\alpha/2}"}</Tex>, then{" "}
          <Tex>{"\\bar X \\pm z\\sigma/\\sqrt n"}</Tex> is a confidence interval for <Tex>{"\\mu"}</Tex> at level{" "}
          <Tex>{"1 - \\alpha"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A sum of independent normals is normal, so <Tex>{"\\bar X \\sim N(\\mu, \\sigma^2/n)"}</Tex> and{" "}
          <Tex>{"Z = (\\bar X - \\mu)/(\\sigma/\\sqrt n)"}</Tex> is standard normal. The interval holds{" "}
          <Tex>{"\\mu"}</Tex> exactly when <Tex>{"|\\bar X - \\mu| \\le z\\sigma/\\sqrt n"}</Tex>, that is, when{" "}
          <Tex>{"|Z| \\le z"}</Tex>, which has chance{" "}
          <Tex>{"\\Phi(z) - \\Phi(-z) = 2\\Phi(z) - 1 = 2(1 - \\alpha/2) - 1 = 1 - \\alpha"}</Tex>, whatever{" "}
          <Tex>{"\\mu"}</Tex> is.
        </p>
      </Proof>
      <p>
        <Tex>{"Z"}</Tex> is a pivot: a function of the data and the parameter whose law does not depend on the
        parameter. Most exact intervals come from one.
      </p>
      <Definition term="The t-interval">
        <p>
          When <Tex>{"\\sigma"}</Tex> is unknown, put the sample standard deviation <Tex>{"S"}</Tex> in its place. For
          normal data <Tex>{"(\\bar X - \\mu)/(S/\\sqrt n)"}</Tex> has Student&apos;s t law with <Tex>{"n - 1"}</Tex>{" "}
          degrees of freedom, so
        </p>
        <TexBlock>{"\\bar X \\pm t_{n-1,\\,1-\\alpha/2}\\,\\frac{S}{\\sqrt n}"}</TexBlock>
        <p>
          has level <Tex>{"1 - \\alpha"}</Tex> exactly. The t quantile is larger than <Tex>{"z"}</Tex>, paying for the
          estimated <Tex>{"\\sigma"}</Tex>: <Tex>{"t_{4,\\,0.975} \\approx 2.776"}</Tex>,{" "}
          <Tex>{"t_{9,\\,0.975} \\approx 2.262"}</Tex>, and it falls towards 1.96 as <Tex>{"n"}</Tex> grows.
        </p>
      </Definition>
      <Principle name="The Wald interval">
        <p>
          For large samples an estimate is close to normal around the truth, by the central limit theorem or by the
          normal approximation for maximum likelihood, so
        </p>
        <TexBlock>{"\\hat\\theta \\pm z_{1-\\alpha/2}\\,\\widehat{\\operatorname{SE}}(\\hat\\theta)"}</TexBlock>
        <p>
          has level close to <Tex>{"1 - \\alpha"}</Tex>. For a proportion it is{" "}
          <Tex>{"\\hat p \\pm z\\sqrt{\\hat p(1 - \\hat p)/n}"}</Tex>.
        </p>
      </Principle>
      <Example name="A poll">
        <p>
          540 of 1000 people say yes. Then <Tex>{"\\hat p = 0.54"}</Tex>, the standard error is{" "}
          <Tex>{"\\sqrt{0.54 \\times 0.46/1000} \\approx 0.0158"}</Tex>, and the 95 per cent interval is{" "}
          <Tex>{"0.54 \\pm 0.031"}</Tex>, from about 0.509 to 0.571.
        </p>
      </Example>
      <Principle name="What 95 per cent means">
        <p>
          The 95 per cent belongs to the recipe, not to one interval. Before the data arrive, the interval about to be
          computed will hold <Tex>{"\\theta"}</Tex> with chance 0.95; across many studies, about 95 in 100 of their
          intervals hold their truths. Once the poll gives 0.509 to 0.571, that interval either holds <Tex>{"p"}</Tex>{" "}
          or does not, and nothing in this theory gives the chance that it does.
        </p>
      </Principle>
      <Gap>
        <p>
          It does not say that 95 per cent of the data lie in the interval, nor that a repeat of the study will land its
          estimate inside it with chance 0.95, nor that <Tex>{"p"}</Tex> is in 0.509 to 0.571 with chance 0.95. A
          statement of that last kind needs a prior, and comes with Bayesian inference.
        </p>
      </Gap>
      <Principle name="Width">
        <p>
          The width <Tex>{"2z\\sigma/\\sqrt n"}</Tex> grows with the level and shrinks like <Tex>{"1/\\sqrt n"}</Tex>:
          halving it takes four times the data, and keeping the width while going from 90 to 99 per cent takes{" "}
          <Tex>{"(2.576/1.645)^2 \\approx 2.45"}</Tex> times as much.
        </p>
      </Principle>
      <Principle name="Transforming an interval">
        <p>
          If <Tex>{"[L, U]"}</Tex> is a confidence interval for <Tex>{"\\theta"}</Tex> and <Tex>{"g"}</Tex> is strictly
          increasing, <Tex>{"[g(L), g(U)]"}</Tex> is one for <Tex>{"g(\\theta)"}</Tex> at the same level; for a
          decreasing <Tex>{"g"}</Tex> the ends swap. The proof is the question at the end of the lesson.
        </p>
      </Principle>
      <Interactive name="How often intervals cover">
        <p className="text-body text-ink-secondary">
          Each line is a Wald interval from one sample of tosses, and the vertical line is the true <Tex>{"p"}</Tex>.
          Slide <Tex>{"p"}</Tex> and change the sample size and level, and compare the exact coverage with the level
          promised: with 10 tosses at <Tex>{"p = 0.1"}</Tex> the 95 per cent interval covers only about 65 per cent of
          the time.
        </p>
        <CoverageIntervals />
      </Interactive>
      <p>
        The Wald interval&apos;s level is only approximate, and it fails worst where the normal approximation does:
        small samples and proportions near 0 or 1. With no heads in 10 tosses it is the single point 0, which plainly
        does not cover a <Tex>{"p"}</Tex> of 0.1. Better intervals for a proportion exist, and for large samples they
        agree with Wald&apos;s.
      </p>
      <Check>
        <p>
          A machine fills bags whose weights have standard deviation 10 grams. A sample of 100 bags weighs 50 grams over
          the label on average. Give a 95 per cent interval for the mean overfill.
        </p>
        <Answer>
          <p>
            <Tex>{"50 \\pm 1.96 \\times 10/\\sqrt{100} = 50 \\pm 1.96"}</Tex>, from 48.04 to 51.96 grams.
          </p>
        </Answer>
      </Check>
      <Slot id="ci-intervals" />

      <h2 className="text-h4">The bootstrap</h2>
      <p>
        The standard error of a mean has a formula; the standard error of a median, a trimmed mean, a ratio of two means
        or a model&apos;s accuracy on a test set usually has none. The bootstrap gets one anyway, by treating the data
        as the population.
      </p>
      <Definition term="Bootstrap sample">
        <p>
          A bootstrap sample from data <Tex>{"x_1, \\dots, x_n"}</Tex> is <Tex>{"n"}</Tex> draws from them, with
          replacement, each draw equally likely to be any <Tex>{"x_i"}</Tex>. It is a sample from the empirical law{" "}
          <Tex>{"\\hat F_n"}</Tex>, which puts chance <Tex>{"1/n"}</Tex> on each data point.
        </p>
      </Definition>
      <Principle name="The bootstrap principle">
        <p>
          The unknown law <Tex>{"F"}</Tex> is to the data what <Tex>{"\\hat F_n"}</Tex> is to a bootstrap sample. So
          recompute the estimate on <Tex>{"B"}</Tex> bootstrap samples, getting{" "}
          <Tex>{"\\hat\\theta^*_1, \\dots, \\hat\\theta^*_B"}</Tex>, and read their spread around{" "}
          <Tex>{"\\hat\\theta"}</Tex> as the spread of <Tex>{"\\hat\\theta"}</Tex> around <Tex>{"\\theta"}</Tex>.
        </p>
      </Principle>
      <Definition term="Bootstrap standard error and percentile interval">
        <p>
          The bootstrap standard error is the standard deviation of the <Tex>{"\\hat\\theta^*_b"}</Tex>. The percentile
          interval at level <Tex>{"1 - \\alpha"}</Tex> runs from their <Tex>{"\\alpha/2"}</Tex>-quantile to their{" "}
          <Tex>{"(1 - \\alpha/2)"}</Tex>-quantile.
        </p>
      </Definition>
      <Theorem name="The bootstrap mean">
        <p>
          Over all bootstrap samples from fixed data, the bootstrap mean <Tex>{"\\bar X^*"}</Tex> has mean{" "}
          <Tex>{"\\bar x"}</Tex> and variance <Tex>{"\\hat\\sigma^2/n"}</Tex>, where{" "}
          <Tex>{"\\hat\\sigma^2 = \\frac1n\\sum_i (x_i - \\bar x)^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each draw <Tex>{"X^*_j"}</Tex> takes each value <Tex>{"x_i"}</Tex> with chance <Tex>{"1/n"}</Tex>, so its mean
          is <Tex>{"\\bar x"}</Tex> and its variance <Tex>{"\\frac1n\\sum_i(x_i - \\bar x)^2 = \\hat\\sigma^2"}</Tex>.
          The <Tex>{"n"}</Tex> draws are independent, so their mean has mean <Tex>{"\\bar x"}</Tex> and variance{" "}
          <Tex>{"\\hat\\sigma^2/n"}</Tex>.
        </p>
      </Proof>
      <p>
        So for the mean the bootstrap standard error is <Tex>{"\\hat\\sigma/\\sqrt n"}</Tex>, the familiar formula with{" "}
        <Tex>{"n"}</Tex> where <Tex>{"S"}</Tex> has <Tex>{"n - 1"}</Tex>. The bootstrap reproduces the formula where one
        exists, which is the reason to trust it where none does.
      </p>
      <Example name="Every bootstrap sample of three values">
        <p>
          The data 1, 3 and 8 have <Tex>{"3^3 = 27"}</Tex> equally likely ordered bootstrap samples, few enough to list.
          Their means average <Tex>{"\\bar x = 4"}</Tex>; <Tex>{"\\hat\\sigma^2 = (9 + 1 + 16)/3 = 26/3"}</Tex>, so the
          bootstrap means have variance <Tex>{"26/9"}</Tex> and standard error about 1.70. With real data,{" "}
          <Tex>{"n^n"}</Tex> is far too many to list, so <Tex>{"B"}</Tex> samples are drawn at random instead.
        </p>
      </Example>
      <Principle name="How many resamples">
        <p>
          Drawing <Tex>{"B"}</Tex> resamples adds Monte Carlo error on top of the bootstrap&apos;s own, and{" "}
          <Tex>{"B = 1000"}</Tex> makes it small for a standard error; the tails of a percentile interval want more. No{" "}
          <Tex>{"B"}</Tex> fixes a small <Tex>{"n"}</Tex>: the method rests on <Tex>{"\\hat F_n"}</Tex> looking like{" "}
          <Tex>{"F"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          The bootstrap fails for statistics that are not smooth in the data, such as the largest value. A bootstrap
          sample from <Tex>{"n"}</Tex> distinct values repeats the sample&apos;s largest with chance{" "}
          <Tex>{"1 - (1 - 1/n)^n \\approx 0.632"}</Tex>, so the bootstrap maximum is often exactly the sample maximum,
          while the true sampling distribution of a maximum from a continuous law never puts a lump anywhere.
        </p>
      </Gap>
      <Check>
        <p>
          What is the chance that a bootstrap sample of the data 2, 4 and 9 has the same mean as the data themselves?
        </p>
        <Answer>
          <p>
            The mean is 5 when the three draws add up to 15. Of the 27 ordered samples, only the 6 orders of 2, 4 and 9
            do, so the chance is <Tex>{"6/27 = 2/9"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ci-bootstrap" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ci-prove" />

      <Next>
        <NextLesson id="stats-testing">
          An interval asks which values of a parameter fit the data; a test asks whether one particular value does. The
          two are close relatives: a value outside the 95 per cent interval is one a test at the 5 per cent level would
          reject.
        </NextLesson>
        <p>
          <strong className="font-medium">Error bars on evaluations.</strong> A benchmark score is a proportion, and its
          95 per cent interval is about <Tex>{"\\pm 2\\sqrt{\\hat p(1 - \\hat p)/n}"}</Tex>: on 500 questions at 70 per
          cent, about ±4 points, wider than many reported gains.
        </p>
        <p>
          <strong className="font-medium">Bootstrapping metrics.</strong> Metrics with no simple standard error, such as
          an F1 score or a win rate between two models, get their intervals by resampling the test set.
        </p>
      </Next>
    </>
  );
}
