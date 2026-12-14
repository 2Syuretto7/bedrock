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
import { PermutationTest } from "@/components/viz/lazy";

/** Statistics, lesson 6: two-sample, paired and permutation tests, and multiple comparisons. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson tested one sample against a fixed value. Real questions usually compare: does the new page
        convert better than the old, does one model beat another? The difference between two groups is an estimate like
        any other, and a test measures it against its standard error.
      </p>

      <h2 className="text-h4">Two groups</h2>
      <Theorem name="The variance of a difference">
        <p>
          If two groups are independent, of sizes <Tex>{"n_1"}</Tex> and <Tex>{"n_2"}</Tex>, with variances{" "}
          <Tex>{"\\sigma_1^2"}</Tex> and <Tex>{"\\sigma_2^2"}</Tex>, then
        </p>
        <TexBlock>
          {"\\operatorname{Var}(\\bar X_1 - \\bar X_2) = \\frac{\\sigma_1^2}{n_1} + \\frac{\\sigma_2^2}{n_2}."}
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          The two means are independent, so the variance of their difference is{" "}
          <Tex>
            {
              "\\operatorname{Var}\\bar X_1 + \\operatorname{Var}(-\\bar X_2) = \\operatorname{Var}\\bar X_1 + \\operatorname{Var}\\bar X_2"
            }
          </Tex>
          , and each mean&apos;s variance is its group&apos;s variance over its size.
        </p>
      </Proof>
      <Definition term="Two-sample t-test">
        <p>
          To test <Tex>{"H_0: \\mu_1 = \\mu_2"}</Tex>, estimate the standard error of the difference with the sample
          variances and form
        </p>
        <TexBlock>{"T = \\frac{\\bar X_1 - \\bar X_2}{\\sqrt{S_1^2/n_1 + S_2^2/n_2}}."}</TexBlock>
        <p>
          For large groups <Tex>{"T"}</Tex> is close to standard normal under <Tex>{"H_0"}</Tex>; for small normal
          groups it is close to a t law, whose degrees of freedom Welch&apos;s formula gives. A proportion is a mean of
          0s and 1s, with <Tex>{"S^2"}</Tex> replaced by <Tex>{"\\hat p(1 - \\hat p)"}</Tex>.
        </p>
      </Definition>
      <Example name="Two models on separate test sets">
        <p>
          Model A scores 72 per cent on 500 questions and model B 68 per cent on 500 others. The standard error of the
          gap is <Tex>{"\\sqrt{0.72 \\times 0.28/500 + 0.68 \\times 0.32/500} \\approx 0.029"}</Tex>, so{" "}
          <Tex>{"T \\approx 0.04/0.029 \\approx 1.38"}</Tex> and the two-sided p-value is about 0.17. Four points sounds
          like a lot; on 500 questions each it is well within chance.
        </p>
      </Example>
      <Definition term="Paired t-test">
        <p>
          When the same units are measured twice, such as both models on the same questions or users before and after a
          change, work with the differences <Tex>{"d_i"}</Tex> and test their mean against 0:
        </p>
        <TexBlock>{"T = \\frac{\\bar d}{S_d/\\sqrt n},"}</TexBlock>
        <p>
          with a t law of <Tex>{"n - 1"}</Tex> degrees of freedom for normal differences.
        </p>
      </Definition>
      <Principle name="Pair when you can">
        <p>
          <Tex>
            {"\\operatorname{Var}(X - Y) = \\operatorname{Var}X + \\operatorname{Var}Y - 2\\operatorname{Cov}(X, Y)"}
          </Tex>
          . A hard question is hard for both models, so their scores on it move together, the covariance is positive,
          and the differences vary far less than two independent groups would. The same data, paired, can turn an
          invisible gap into a clear one. Treating paired data as independent wastes that; treating independent data as
          paired is simply wrong.
        </p>
      </Principle>
      <Definition term="Permutation test">
        <p>
          If the group labels make no difference, as <Tex>{"H_0"}</Tex> says, then every way of splitting the pooled
          values into groups of the original sizes was equally likely to occur. The permutation p-value is the share of
          those splits whose difference of means is at least as extreme as the one observed.
        </p>
      </Definition>
      <p>
        It needs no normal law and no formula for a standard error, only that the units could have been swapped between
        groups, which random assignment guarantees. With large groups the splits are too many to list, and a random few
        thousand of them stand in, as resamples did for the bootstrap.
      </p>
      <Example name="Three against three">
        <p>
          Group A is 12, 14 and 15; group B is 9, 10 and 13. A&apos;s mean is 3 higher. Of the{" "}
          <Tex>{"\\binom{6}{3} = 20"}</Tex> ways to choose three of the six values for A, only two give A a mean at
          least 3 higher, the observed split and 13, 14, 15. The one-sided p-value is <Tex>{"2/20 = 0.1"}</Tex>.
        </p>
      </Example>
      <Interactive name="A permutation test">
        <p className="text-body text-ink-secondary">
          Every bar counts splits of the pooled values with a given difference of means. Shift group B and watch the
          observed difference travel through the histogram, and the p-value change with it.
        </p>
        <PermutationTest />
      </Interactive>
      <Check>
        <p>
          Five users each do a task before and after a redesign, and save 2, 4, 3, 5 and 1 seconds. Work out the paired
          t statistic.
        </p>
        <Answer>
          <p>
            <Tex>{"\\bar d = 3"}</Tex>, <Tex>{"S_d = \\sqrt{10/4} \\approx 1.58"}</Tex>, so{" "}
            <Tex>{"T = 3/(1.58/\\sqrt5) \\approx 4.24"}</Tex>, far out in the tail of a t law with 4 degrees of freedom.
          </p>
        </Answer>
      </Check>
      <Slot id="cg-tests" />

      <h2 className="text-h4">Multiple comparisons</h2>
      <p>
        Test twenty metrics of an experiment that changed nothing, each at the 5 per cent level, and the chance that at
        least one comes out significant is <Tex>{"1 - 0.95^{20} \\approx 0.64"}</Tex>. Somewhere, something always looks
        interesting.
      </p>
      <Definition term="Family-wise error rate">
        <p>The family-wise error rate of a set of tests is the chance of at least one type I error among them.</p>
      </Definition>
      <Theorem name="Independent tests">
        <p>
          For <Tex>{"m"}</Tex> independent tests of true null hypotheses, each at level <Tex>{"\\alpha"}</Tex>, the
          family-wise error rate is <Tex>{"1 - (1 - \\alpha)^m"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each test fails to reject with chance <Tex>{"1 - \\alpha"}</Tex>, and by independence all of them do with
          chance <Tex>{"(1 - \\alpha)^m"}</Tex>. At least one rejects otherwise.
        </p>
      </Proof>
      <Principle name="Bonferroni's correction">
        <p>
          Testing each of <Tex>{"m"}</Tex> hypotheses at level <Tex>{"\\alpha/m"}</Tex> keeps the family-wise error rate
          at most <Tex>{"\\alpha"}</Tex>, however the tests depend on one another. The proof is the question at the end
          of the lesson. It is simple and safe, and costs power: with many tests, each needs a tiny p-value.
        </p>
      </Principle>
      <Definition term="False discovery rate">
        <p>
          The false discovery rate is the expected share of false alarms among the rejections, counting 0 when there are
          none. Controlling it at <Tex>{"q"}</Tex> allows a few false finds among many true ones, a better bargain when
          screening many hypotheses for the few worth a second look.
        </p>
      </Definition>
      <Principle name="Benjamini–Hochberg">
        <p>
          Sort the <Tex>{"m"}</Tex> p-values, <Tex>{"p_{(1)} \\le \\dots \\le p_{(m)}"}</Tex>. Find the largest{" "}
          <Tex>{"k"}</Tex> with <Tex>{"p_{(k)} \\le kq/m"}</Tex>, and reject the <Tex>{"k"}</Tex> hypotheses with the
          smallest p-values. For independent tests this keeps the false discovery rate at most <Tex>{"q"}</Tex>.
        </p>
      </Principle>
      <Example name="Ten p-values">
        <p>
          The p-values 0.001, 0.008, 0.039, 0.041, 0.042, 0.06, 0.074, 0.205, 0.212 and 0.216 meet the thresholds{" "}
          <Tex>{"k \\times 0.005"}</Tex> for <Tex>{"q = 0.05"}</Tex> only at <Tex>{"k = 1"}</Tex> and{" "}
          <Tex>{"k = 2"}</Tex>, so Benjamini–Hochberg rejects two. Bonferroni, at <Tex>{"0.05/10 = 0.005"}</Tex>,
          rejects one. Uncorrected, five fall below 0.05.
        </p>
      </Example>
      <Gap>
        <p>
          The tests that count are all the tests tried, not only those reported. Trying several outcomes, subgroups,
          cut-offs or models and reporting the one that worked is multiple testing in disguise, sometimes called the
          garden of forking paths. Fix the analysis before seeing the data, or confirm a finding on fresh data.
        </p>
      </Gap>
      <Check>
        <p>
          Four tests give p-values 0.002, 0.01, 0.03 and 0.2. How many does Benjamini–Hochberg reject at{" "}
          <Tex>{"q = 0.05"}</Tex>, and how many does Bonferroni at 0.05?
        </p>
        <Answer>
          <p>
            The thresholds are 0.0125, 0.025, 0.0375 and 0.05. The third smallest, 0.03, is below 0.0375, so
            Benjamini–Hochberg rejects three. Bonferroni tests each at 0.0125 and rejects two.
          </p>
        </Answer>
      </Check>
      <Slot id="cg-multiple" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cg-prove" />

      <Next>
        <NextLesson id="stats-regression">
          A difference of two means is the simplest model with an input: group A or group B. Regression lets the input
          be any number, fits a line, and tests its slope with the same t statistic.
        </NextLesson>
        <p>
          <strong className="font-medium">Comparing models fairly.</strong> Two models evaluated on the same questions
          should be compared paired, question by question, which can show a real gap that separate error bars hide.
        </p>
        <p>
          <strong className="font-medium">Leaderboards and sweeps.</strong> Picking the best of many runs or settings by
          a noisy score is a multiple comparison: the winner&apos;s score is biased upwards, which is why it is
          confirmed on held-out data.
        </p>
      </Next>
    </>
  );
}
