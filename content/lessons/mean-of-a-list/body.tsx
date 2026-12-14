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
import { Code } from "@/components/lesson/code-block";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { DataSummary } from "@/components/viz/lazy";

/** Statistics, lesson 1: describing data by its centre and its spread. */
export default function Body() {
  return (
    <>
      <p>
        Probability starts from a law and asks what data it makes. Statistics runs the other way: it starts from data
        and asks what law made them. Before any of that, a list of numbers has to be described, and two numbers do most
        of the work: where the list is centred, and how far it spreads. This lesson builds both, with care for what each
        one hides.
      </p>

      <h2 className="text-h4">The mean</h2>
      <Definition term="Mean">
        <p>
          The mean of the numbers <Tex>{"x_1, \\dots, x_n"}</Tex> is their sum shared equally between them:
        </p>
        <TexBlock>{"\\bar x = \\frac{1}{n} \\sum_{i=1}^{n} x_i."}</TexBlock>
      </Definition>
      <p>
        Pool everything, deal it back out evenly, and each value gets <Tex>{"\\bar x"}</Tex>: the mean is the fair
        share. It is also the point the values balance on.
      </p>
      <Theorem name="The mean balances">
        <p>
          The deviations from the mean add up to zero: <Tex>{"\\sum_{i=1}^n (x_i - \\bar x) = 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Split the sum: <Tex>{"\\sum x_i = n\\bar x"}</Tex> by the definition, and <Tex>{"\\bar x"}</Tex> added{" "}
          <Tex>{"n"}</Tex> times is <Tex>{"n\\bar x"}</Tex> too, so the difference is 0.
        </p>
      </Proof>
      <Theorem name="The mean has the least squared error">
        <p>
          For every number <Tex>{"c"}</Tex>,
        </p>
        <TexBlock>{"\\sum_{i=1}^n (x_i - c)^2 = \\sum_{i=1}^n (x_i - \\bar x)^2 + n(\\bar x - c)^2,"}</TexBlock>
        <p>
          so the sum of squared errors is least when <Tex>{"c = \\bar x"}</Tex>, and only then.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"x_i - c = (x_i - \\bar x) + (\\bar x - c)"}</Tex> and square. The cross terms add up to{" "}
          <Tex>{"2(\\bar x - c)\\sum (x_i - \\bar x)"}</Tex>, which is 0 because the mean balances. The last term,{" "}
          <Tex>{"n(\\bar x - c)^2"}</Tex>, is never negative and is 0 only at <Tex>{"c = \\bar x"}</Tex>.
        </p>
      </Proof>
      <p>
        That is why the mean is the natural summary when errors are scored by their squares, as mean squared error
        scores them: if a model must predict one constant for every example, the best constant is the mean of the
        targets.
      </p>
      <Principle name="Pooling groups">
        <p>
          Groups of sizes <Tex>{"n_1"}</Tex> and <Tex>{"n_2"}</Tex> with means <Tex>{"m_1"}</Tex> and <Tex>{"m_2"}</Tex>{" "}
          have totals <Tex>{"n_1 m_1"}</Tex> and <Tex>{"n_2 m_2"}</Tex>, so together their mean is
        </p>
        <TexBlock>{"\\frac{n_1 m_1 + n_2 m_2}{n_1 + n_2},"}</TexBlock>
        <p>
          a weighted mean of the two, pulled towards the larger group. The plain mean of the two means is right only
          when the groups are the same size.
        </p>
      </Principle>
      <Example name="Losses across seeds">
        <p>
          Three runs of the same model, changing only the random seed, end with losses 2.1, 1.9 and 2.3. Their mean,{" "}
          <Tex>{"6.3/3 = 2.1"}</Tex>, is the loss to report; the spread of the three says how much to trust it, and
          later lessons make that exact.
        </p>
      </Example>
      <Gap>
        <p>
          The mean listens to every value equally, so one wild value moves it as far as it likes. Nine salaries of
          ₹30,000 and one of ₹30,00,000 have a mean of ₹3,27,000, which describes nobody. And an empty list has no mean:
          there is nothing to share and nobody to share it with, so code that takes a mean must refuse one.
        </p>
      </Gap>
      <Check>
        <p>
          A model scores 0.70 on a test set of 800 questions and 0.90 on a second set of 200. What is its score over all
          1000, and why is it not 0.80?
        </p>
        <Answer>
          <p>
            <Tex>{"(800 \\times 0.70 + 200 \\times 0.90)/1000 = 0.74"}</Tex>. The plain mean of the two scores treats
            200 questions as if they counted as much as 800.
          </p>
        </Answer>
      </Check>
      <Slot id="dd-mean" />

      <h2 className="text-h4">The running mean</h2>
      <p>
        A training run logs a loss at every step, and the raw values jump about. To see the trend, keep the mean of
        everything so far, and update it as each value arrives, without storing the list.
      </p>
      <Theorem name="Updating a mean">
        <p>
          If <Tex>{"m_k"}</Tex> is the mean of <Tex>{"x_1, \\dots, x_k"}</Tex>, then
        </p>
        <TexBlock>{"m_k = m_{k-1} + \\frac{x_k - m_{k-1}}{k}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          The first <Tex>{"k - 1"}</Tex> values add up to <Tex>{"(k-1)m_{k-1}"}</Tex>, so{" "}
          <Tex>{"m_k = \\frac{(k-1)m_{k-1} + x_k}{k} = m_{k-1} + \\frac{x_k - m_{k-1}}{k}"}</Tex>.
        </p>
      </Proof>
      <p>
        Each new value moves the mean towards itself by a <Tex>{"1/k"}</Tex> share of the gap. Late in a long run one
        step barely moves it. The update needs one number of memory, and it never builds a huge total that loses
        precision, which is why streaming code uses it.
      </p>
      <Definition term="Exponential moving average">
        <p>
          With a decay <Tex>{"\\beta"}</Tex> between 0 and 1, and <Tex>{"e_0 = 0"}</Tex>,
        </p>
        <TexBlock>{"e_k = \\beta e_{k-1} + (1 - \\beta) x_k."}</TexBlock>
      </Definition>
      <p>
        The running mean never forgets: the first loss of a run counts as much as the last. An exponential moving
        average forgets on purpose. Unrolled, it weighs the value <Tex>{"j"}</Tex> steps back by{" "}
        <Tex>{"(1 - \\beta)\\beta^j"}</Tex>, weights that shrink geometrically, so recent values count most and the
        average follows a trend as it moves.
      </p>
      <Principle name="Its window and its bias">
        <p>
          The weights on the last <Tex>{"k"}</Tex> values add up to{" "}
          <Tex>{"(1 - \\beta)(1 + \\beta + \\dots + \\beta^{k-1}) = 1 - \\beta^k"}</Tex>. In the long run that is about
          1, and most of the weight sits on the last <Tex>{"1/(1 - \\beta)"}</Tex> or so values: about 10 for{" "}
          <Tex>{"\\beta = 0.9"}</Tex>, about 100 for <Tex>{"\\beta = 0.99"}</Tex>. Early on it is well short of 1, so
          the average starts too close to 0. Dividing by the total weight corrects it:
        </p>
        <TexBlock>{"\\hat e_k = \\frac{e_k}{1 - \\beta^k}."}</TexBlock>
        <p>
          A stream of equal values <Tex>{"x"}</Tex> then reads <Tex>{"x"}</Tex> from the first step. The Adam optimiser
          keeps two such averages, of gradients and of their squares, and corrects both this way.
        </p>
      </Principle>
      <Check>
        <p>
          Take <Tex>{"\\beta = 0.8"}</Tex>, start the average at 0 and feed it the value 10 three times. What does it
          read, and what does the corrected average read?
        </p>
        <Answer>
          <p>
            It reads 2, then 3.6, then 4.88, which is <Tex>{"10(1 - 0.8^3)"}</Tex>. Dividing by{" "}
            <Tex>{"1 - 0.8^3 = 0.488"}</Tex> gives exactly 10.
          </p>
        </Answer>
      </Check>
      <Slot id="dd-running" />

      <h2 className="text-h4">The median and quantiles</h2>
      <Definition term="Median">
        <p>
          Sort the values: <Tex>{"x_{(1)} \\le x_{(2)} \\le \\dots \\le x_{(n)}"}</Tex>. The median is the middle one
          when <Tex>{"n"}</Tex> is odd, and the mean of the middle two when <Tex>{"n"}</Tex> is even.
        </p>
      </Definition>
      <Definition term="Quantile">
        <p>
          For <Tex>{"0 \\le q \\le 1"}</Tex>, the <Tex>{"q"}</Tex>-quantile sits at position <Tex>{"h = (n - 1)q"}</Tex>{" "}
          in the sorted list, counting from 0. When <Tex>{"h"}</Tex> falls between two positions, go that fraction of
          the way from one value to the next. The quartiles are the 0.25- and 0.75-quantiles, and the interquartile
          range is <Tex>{"\\text{IQR} = Q_3 - Q_1"}</Tex>.
        </p>
      </Definition>
      <p>
        The median is the 0.5-quantile. There are several conventions for quantiles that differ slightly on small data;
        this one is the default of <Code>numpy.quantile</Code>, and of <Code>statistics.quantiles</Code> with{" "}
        <Code>method=&quot;inclusive&quot;</Code>. Percentiles are quantiles in hundredths: the 99th percentile of
        response times, the p99, is the time 99 per cent of requests beat.
      </p>
      <Example name="Interpolating">
        <p>
          For the sorted values 3, 8, 10, 15, 20, the 0.6-quantile is at <Tex>{"h = 4 \\times 0.6 = 2.4"}</Tex>:
          position 2 holds 10 and position 3 holds 15, so go 0.4 of the way, to <Tex>{"10 + 0.4 \\times 5 = 12"}</Tex>.
        </p>
      </Example>
      <Principle name="Robustness">
        <p>
          Move one value as far as you like and the mean follows it without limit. The median of <Tex>{"n \\ge 3"}</Tex>{" "}
          values cannot leave the range of the other values; to drag it anywhere, about half the data must move. The
          same holds for the quartiles and the IQR, which is why box plots are built from them, and why a common rule
          flags as outliers the values more than <Tex>{"1.5 \\times \\text{IQR}"}</Tex> below <Tex>{"Q_1"}</Tex> or
          above <Tex>{"Q_3"}</Tex>.
        </p>
      </Principle>
      <Principle name="The median has the least absolute error">
        <p>
          The mean makes <Tex>{"\\sum (x_i - c)^2"}</Tex> least. The median makes <Tex>{"\\sum |x_i - c|"}</Tex> least:
          moving <Tex>{"c"}</Tex> a little changes that sum by the step times the number of values on one side minus the
          number on the other, and only at the median do the two sides balance. The proof is the question at the end of
          the lesson.
        </p>
      </Principle>
      <Check>
        <p>
          Seven exam marks have median 61. The lowest, 12, was entered wrongly and is really 45, still the lowest. What
          is the median now?
        </p>
        <Answer>
          <p>Still 61. The middle value of the sorted list has not changed place, and nothing above it moved.</p>
        </Answer>
      </Check>
      <Slot id="dd-quantiles" />

      <h2 className="text-h4">Variance and standard deviation</h2>
      <Definition term="Variance and standard deviation of data">
        <p>
          The variance of the data is the mean squared deviation from their mean, and the standard deviation is its
          square root:
        </p>
        <TexBlock>{"s^2 = \\frac{1}{n} \\sum_{i=1}^n (x_i - \\bar x)^2, \\qquad s = \\sqrt{s^2}."}</TexBlock>
      </Definition>
      <p>
        It is the variance of a law, Var X, with the data as the law: each value with chance <Tex>{"1/n"}</Tex>. So the
        rules for Var X hold for it, and the standard deviation is in the data&apos;s own units.
      </p>
      <Theorem name="The shortcut">
        <p>
          The variance is the mean of the squares minus the square of the mean:{" "}
          <Tex>{"s^2 = \\frac1n \\sum x_i^2 - \\bar x^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Expand <Tex>{"(x_i - \\bar x)^2 = x_i^2 - 2\\bar x x_i + \\bar x^2"}</Tex> and take the mean of each term:{" "}
          <Tex>{"\\frac1n\\sum x_i^2 - 2\\bar x \\cdot \\bar x + \\bar x^2 = \\frac1n\\sum x_i^2 - \\bar x^2"}</Tex>.
        </p>
      </Proof>
      <Principle name="Shifting and scaling">
        <p>
          If <Tex>{"y_i = a + b x_i"}</Tex>, then <Tex>{"\\bar y = a + b\\bar x"}</Tex>,{" "}
          <Tex>{"s_y^2 = b^2 s_x^2"}</Tex> and <Tex>{"s_y = |b| s_x"}</Tex>. Adding a constant moves the data without
          spreading it; multiplying stretches every deviation.
        </p>
      </Principle>
      <Definition term="z-score">
        <p>
          The z-score of a value says how many standard deviations it sits from the mean:{" "}
          <Tex>{"z_i = (x_i - \\bar x)/s"}</Tex>. By the rules above, z-scores have mean 0 and standard deviation 1,
          whatever the data&apos;s units.
        </p>
      </Definition>
      <p>
        Standardising features to z-scores before training puts them on one scale, so that no feature dominates a
        distance or a gradient because of its units; batch and layer normalisation do the same inside a network.
      </p>
      <Principle name="Dividing by n or by n − 1">
        <p>
          Software disagrees here. <Code>statistics.pvariance</Code> and <Code>numpy.var</Code> divide by{" "}
          <Tex>{"n"}</Tex>, as above; <Code>statistics.variance</Code> and pandas divide by <Tex>{"n - 1"}</Tex>. The
          first describes the data; the second estimates the variance of the law the data came from, and the next lesson
          shows why it needs the <Tex>{"n - 1"}</Tex>. On large data the two hardly differ.
        </p>
      </Principle>
      <Gap>
        <p>
          The standard deviation is built from the mean and from squares, so one wild value inflates it even more than
          it moves the mean. A robust measure of spread is the IQR, or the median absolute deviation from the median.
        </p>
      </Gap>
      <Interactive name="Describing data">
        <p className="text-body text-ink-secondary">
          Slide the last value of the data from ordinary to extreme. The mean and its band of one standard deviation
          chase it; the median and the quartiles stay with the rest, and the fences of the 1.5 × IQR rule say when it
          has become an outlier.
        </p>
        <DataSummary />
      </Interactive>
      <Check>
        <p>
          Heights in centimetres have mean 165 and standard deviation 8. What are the mean and standard deviation in
          metres, and what is the z-score of a height of 1.81 m?
        </p>
        <Answer>
          <p>
            1.65 m and 0.08 m, as every value is multiplied by 0.01. The z-score is{" "}
            <Tex>{"(1.81 - 1.65)/0.08 = 2"}</Tex>, the same as in centimetres, since z-scores have no units.
          </p>
        </Answer>
      </Check>
      <Slot id="dd-spread" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dd-prove" />

      <Next>
        <NextLesson id="stats-estimators">
          Treat the data as a sample drawn from a law: then the mean, the median and the variance of the data are
          random, with sampling distributions of their own, and their bias, standard error and consistency say how well
          they estimate the law&apos;s mean and variance.
        </NextLesson>
        <p>
          <strong className="font-medium">Losses and metrics.</strong> Mean squared error is a mean, and the mean is the
          best constant prediction under it; mean absolute error is minimised by the median instead, which is why it is
          the robust choice.
        </p>
        <p>
          <strong className="font-medium">Optimisers and normalisation.</strong> Momentum and Adam keep exponential
          moving averages of gradients with the bias correction above, and normalisation layers turn activations into
          z-scores at every step of training.
        </p>
      </Next>
    </>
  );
}
