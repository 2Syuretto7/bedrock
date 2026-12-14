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
import { PowerCurves } from "@/components/viz/lazy";

/** Statistics, lesson 5: hypothesis tests, p-values, errors and power. */
export default function Body() {
  return (
    <>
      <p>
        A new model wins 58 of 100 head-to-head comparisons. Is it better, or would a model no better than the old one
        win 58 often enough by luck? A test answers by asking how surprising the data would be if nothing were going on.
      </p>

      <h2 className="text-h4">Null hypotheses and p-values</h2>
      <Definition term="Null and alternative hypotheses">
        <p>
          The null hypothesis <Tex>{"H_0"}</Tex> is a definite claim, usually of no effect, such as{" "}
          <Tex>{"p = 1/2"}</Tex> or <Tex>{"\\mu = \\mu_0"}</Tex>. The alternative <Tex>{"H_1"}</Tex> is what the study
          looks for: one-sided, such as <Tex>{"p > 1/2"}</Tex>, or two-sided, such as <Tex>{"\\mu \\ne \\mu_0"}</Tex>.
        </p>
      </Definition>
      <Definition term="Test statistic">
        <p>
          A test statistic <Tex>{"T"}</Tex> is worked out from the data, has a known law when <Tex>{"H_0"}</Tex> holds,
          and takes more extreme values when <Tex>{"H_1"}</Tex> does.
        </p>
      </Definition>
      <Definition term="p-value">
        <p>
          The p-value is the chance, if <Tex>{"H_0"}</Tex> holds, of a test statistic at least as extreme as the one
          observed, <Tex>{"t"}</Tex>:
        </p>
        <TexBlock>{"p = P_{H_0}(T \\ge t) \\quad \\text{or, two-sided,} \\quad p = P_{H_0}(|T| \\ge |t|)."}</TexBlock>
      </Definition>
      <Example name="Nine heads in ten">
        <p>
          Under <Tex>{"H_0: p = 1/2"}</Tex> the number of heads is binomial, and nine or more heads in ten tosses has
          chance <Tex>{"(10 + 1)/1024 \\approx 0.011"}</Tex>. That is the one-sided p-value against{" "}
          <Tex>{"p > 1/2"}</Tex>; counting the equally extreme one head or none as well doubles it to about 0.021.
        </p>
      </Example>
      <Definition term="Level and rejection">
        <p>
          A test at level <Tex>{"\\alpha"}</Tex>, chosen before the data, often 0.05, rejects <Tex>{"H_0"}</Tex> when{" "}
          <Tex>{"p \\le \\alpha"}</Tex>. Otherwise it fails to reject: it does not accept <Tex>{"H_0"}</Tex>, which may
          still be false.
        </p>
      </Definition>
      <Example name="The z-test">
        <p>
          With <Tex>{"\\sigma"}</Tex> known, <Tex>{"Z = (\\bar X - \\mu_0)/(\\sigma/\\sqrt n)"}</Tex> is standard normal
          under <Tex>{"H_0: \\mu = \\mu_0"}</Tex>, exactly for normal data and nearly for any data with large{" "}
          <Tex>{"n"}</Tex>. If 36 draws with <Tex>{"\\sigma = 6"}</Tex> average 52 and <Tex>{"\\mu_0 = 50"}</Tex>, then{" "}
          <Tex>{"Z = 2/1 = 2"}</Tex>, and the two-sided p-value is <Tex>{"2(1 - \\Phi(2)) \\approx 0.046"}</Tex>:
          rejected at 0.05, but not at 0.01.
        </p>
      </Example>
      <Theorem name="Tests and intervals">
        <p>
          The two-sided z-test at level <Tex>{"\\alpha"}</Tex> rejects <Tex>{"H_0: \\mu = \\mu_0"}</Tex> when{" "}
          <Tex>{"\\mu_0"}</Tex> lies outside the <Tex>{"1 - \\alpha"}</Tex> z-interval{" "}
          <Tex>{"\\bar x \\pm z_{1-\\alpha/2}\\sigma/\\sqrt n"}</Tex>, and does not reject it when <Tex>{"\\mu_0"}</Tex>{" "}
          lies strictly inside; at either end the p-value is exactly <Tex>{"\\alpha"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"z = z_{1-\\alpha/2}"}</Tex>. The p-value <Tex>{"2(1 - \\Phi(|Z|))"}</Tex> falls as{" "}
          <Tex>{"|Z|"}</Tex> grows and equals <Tex>{"\\alpha"}</Tex> when <Tex>{"|Z| = z"}</Tex>. So{" "}
          <Tex>{"p < \\alpha"}</Tex> when <Tex>{"|Z| > z"}</Tex>, that is, when{" "}
          <Tex>{"|\\bar x - \\mu_0| > z\\sigma/\\sqrt n"}</Tex>, which says <Tex>{"\\mu_0"}</Tex> is outside the
          interval; and <Tex>{"p > \\alpha"}</Tex> when <Tex>{"|Z| < z"}</Tex>, when <Tex>{"\\mu_0"}</Tex> is strictly
          inside it.
        </p>
      </Proof>
      <Principle name="Under the null, p is uniform">
        <p>
          When the test statistic is continuous and <Tex>{"H_0"}</Tex> holds, the p-value is uniform on{" "}
          <Tex>{"[0, 1]"}</Tex>, so rejecting when <Tex>{"p \\le \\alpha"}</Tex> rejects a true <Tex>{"H_0"}</Tex> with
          chance exactly <Tex>{"\\alpha"}</Tex>. The proof is the question at the end of the lesson.
        </p>
      </Principle>
      <Gap>
        <p>
          A p-value is worked out assuming <Tex>{"H_0"}</Tex>. It is the chance of data this extreme if there is no
          effect, not the chance that there is no effect given the data; turning one into the other needs a prior. Nor
          does it measure the size of an effect: with enough data a negligible effect gives a tiny p-value, and a large
          p-value from a small study is weak evidence of anything.
        </p>
      </Gap>
      <Check>
        <p>A coin is tossed six times and lands heads every time. What is the one-sided p-value against a fair coin?</p>
        <Answer>
          <p>
            Six heads is the most extreme result, with chance <Tex>{"(1/2)^6 = 1/64 \\approx 0.016"}</Tex> if the coin
            is fair. A test at 0.05 rejects; one at 0.01 does not.
          </p>
        </Answer>
      </Check>
      <Slot id="ht-tests" />

      <h2 className="text-h4">Errors and power</h2>
      <Definition term="Type I and type II errors">
        <p>
          A type I error rejects a true <Tex>{"H_0"}</Tex>: a false alarm, with chance <Tex>{"\\alpha"}</Tex>. A type II
          error fails to reject a false one: a miss, with chance <Tex>{"\\beta"}</Tex>, which depends on how false it
          is.
        </p>
      </Definition>
      <Definition term="Power">
        <p>
          The power of a test at an alternative is <Tex>{"1 - \\beta"}</Tex>, its chance of rejecting <Tex>{"H_0"}</Tex>{" "}
          when that alternative is true.
        </p>
      </Definition>
      <Theorem name="The power of a one-sided z-test">
        <p>
          The z-test of <Tex>{"H_0: \\mu = \\mu_0"}</Tex> against <Tex>{"\\mu > \\mu_0"}</Tex> at level{" "}
          <Tex>{"\\alpha"}</Tex>, from <Tex>{"n"}</Tex> normal draws with known <Tex>{"\\sigma"}</Tex>, has power at{" "}
          <Tex>{"\\mu = \\mu_0 + \\delta"}</Tex>
        </p>
        <TexBlock>{"1 - \\beta = 1 - \\Phi\\Big(z_{1-\\alpha} - \\frac{\\delta\\sqrt n}{\\sigma}\\Big)."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          The test rejects when <Tex>{"(\\bar X - \\mu_0)\\sqrt n/\\sigma > z_{1-\\alpha}"}</Tex>. If the mean is{" "}
          <Tex>{"\\mu_0 + \\delta"}</Tex>, then <Tex>{"W = (\\bar X - \\mu_0 - \\delta)\\sqrt n/\\sigma"}</Tex> is
          standard normal, and the test rejects when <Tex>{"W > z_{1-\\alpha} - \\delta\\sqrt n/\\sigma"}</Tex>, which
          has the chance stated.
        </p>
      </Proof>
      <p>
        Power rises with the effect <Tex>{"\\delta"}</Tex> and with <Tex>{"n"}</Tex>, through{" "}
        <Tex>{"\\delta\\sqrt n/\\sigma"}</Tex>, and falls as <Tex>{"\\alpha"}</Tex> shrinks: a stricter test misses
        more. With 25 draws, <Tex>{"\\sigma = 1"}</Tex> and <Tex>{"\\alpha = 0.05"}</Tex>, the test rejects when{" "}
        <Tex>{"\\bar x > 1.645/5 \\approx 0.33"}</Tex>, and a true effect of 0.5 is caught with chance{" "}
        <Tex>{"1 - \\Phi(1.645 - 2.5) \\approx 0.80"}</Tex>.
      </p>
      <Interactive name="Size and power">
        <p className="text-body text-ink-secondary">
          The dashed curve is the law of the sample mean if there is no effect, and the solid one its law if the true
          effect is <Tex>{"\\delta"}</Tex>. Slide <Tex>{"\\delta"}</Tex>, then change <Tex>{"n"}</Tex> and{" "}
          <Tex>{"\\alpha"}</Tex>, and watch the power, the solid curve&apos;s area past the line where the test rejects.
        </p>
        <PowerCurves />
      </Interactive>
      <Principle name="Choosing the sample size">
        <p>
          Setting the power to <Tex>{"1 - \\beta"}</Tex> and solving gives{" "}
          <Tex>{"z_{1-\\alpha} - \\delta\\sqrt n/\\sigma = -z_{1-\\beta}"}</Tex>, so
        </p>
        <TexBlock>{"n = \\Big(\\frac{(z_{1-\\alpha} + z_{1-\\beta})\\,\\sigma}{\\delta}\\Big)^2,"}</TexBlock>
        <p>
          rounded up; a two-sided test uses <Tex>{"z_{1-\\alpha/2}"}</Tex>. For 80 per cent power,{" "}
          <Tex>{"z_{0.8} \\approx 0.842"}</Tex>, so an effect of half a standard deviation needs{" "}
          <Tex>{"((1.645 + 0.842)/0.5)^2 \\approx 24.7"}</Tex>, that is 25 draws, and an effect a tenth as large needs a
          hundred times as many.
        </p>
      </Principle>
      <Gap>
        <p>
          A study too small to have much power can only find large effects, and a failure to reject in it says little:
          absence of evidence is not evidence of absence. Worse, among such studies the ones that do reject tend to
          overstate the effect, since only lucky large estimates cross the line.
        </p>
      </Gap>
      <Check>
        <p>
          A one-sided z-test at the 5 per cent level has power one half at some effect. What power does it have at the
          same effect with four times the data?
        </p>
        <Answer>
          <p>
            Power one half means <Tex>{"\\delta\\sqrt n/\\sigma = 1.645"}</Tex>. Four times the data doubles it to 3.29,
            and the power becomes <Tex>{"1 - \\Phi(1.645 - 3.29) = \\Phi(1.645) \\approx 0.95"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ht-power" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ht-prove" />

      <Next>
        <NextLesson id="stats-comparing">
          Most real tests compare two groups, such as two models or two versions of a page, with the spread estimated
          from the data: t-tests, permutation tests that need no normal law, and what happens to <Tex>{"\\alpha"}</Tex>{" "}
          when many tests are run at once.
        </NextLesson>
        <p>
          <strong className="font-medium">Is the new model better?</strong> Comparing two models on a benchmark is a
          test: the null hypothesis is that they score the same, and the power to see a two-point gain depends on how
          many questions the benchmark has.
        </p>
        <p>
          <strong className="font-medium">Planning experiments.</strong> The sample size formula is how an A/B test
          decides in advance how many users it needs.
        </p>
      </Next>
    </>
  );
}
