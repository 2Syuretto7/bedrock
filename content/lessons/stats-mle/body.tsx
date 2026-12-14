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
import { LikelihoodCurve } from "@/components/viz/lazy";

/** Statistics, lesson 3: the likelihood, maximum likelihood estimates and Fisher information. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson judged estimators once they were proposed. This one gives a recipe for proposing them. A model
        says how likely each possible data set is for each value of its parameter; turn that round, hold the data fixed,
        and ask which value of the parameter makes the data at hand most likely.
      </p>

      <h2 className="text-h4">The likelihood</h2>
      <Definition term="Likelihood">
        <p>
          Let a model give each observation the chance or density <Tex>{"f(x; \\theta)"}</Tex>. For independent
          observations <Tex>{"x_1, \\dots, x_n"}</Tex>, the likelihood is
        </p>
        <TexBlock>{"L(\\theta) = \\prod_{i=1}^n f(x_i; \\theta),"}</TexBlock>
        <p>read as a function of the parameter, with the data fixed.</p>
      </Definition>
      <p>
        The formula is the joint chance of the data, but the roles have swapped. As a function of the data it is a law
        and sums to 1; as a function of <Tex>{"\\theta"}</Tex> it need not. One toss that lands heads has likelihood{" "}
        <Tex>{"L(p) = p"}</Tex>, whose integral over <Tex>{"[0, 1]"}</Tex> is <Tex>{"1/2"}</Tex>. The likelihood is not
        the chance that the parameter takes a value; it is a score for how well each value explains the data.
      </p>
      <Example name="Seven heads in ten">
        <p>
          A coin lands heads 7 times in 10 tosses. The binomial law gives{" "}
          <Tex>{"L(p) = \\binom{10}{7} p^7 (1-p)^3"}</Tex>. Comparing two values,
        </p>
        <TexBlock>{"\\frac{L(0.7)}{L(0.5)} = \\frac{0.7^7 \\times 0.3^3}{0.5^{10}} \\approx 2.28,"}</TexBlock>
        <p>
          so the data are about 2.28 times as likely if the coin lands heads 70 per cent of the time as if it is fair.
          The binomial coefficient cancelled.
        </p>
      </Example>
      <Principle name="Only ratios matter">
        <p>
          A factor that does not involve <Tex>{"\\theta"}</Tex> changes no comparison between values of{" "}
          <Tex>{"\\theta"}</Tex>, so a likelihood is usually written up to a constant:{" "}
          <Tex>{"L(p) \\propto p^7(1-p)^3"}</Tex>. Recording the whole sequence of tosses or only the count of heads
          gives the same likelihood, up to such a factor, and so the same conclusions.
        </p>
      </Principle>
      <Definition term="Log-likelihood">
        <TexBlock>{"\\ell(\\theta) = \\log L(\\theta) = \\sum_{i=1}^n \\log f(x_i; \\theta)."}</TexBlock>
      </Definition>
      <Principle name="Why work with the logarithm">
        <p>
          The logarithm is increasing, so <Tex>{"\\ell"}</Tex> and <Tex>{"L"}</Tex> peak at the same place. A sum is far
          easier to differentiate than a product. And a computer must: a thousand observations each with chance 0.01
          have likelihood <Tex>{"10^{-2000}"}</Tex>, far below the smallest positive double, about{" "}
          <Tex>{"10^{-308}"}</Tex>, so the product rounds to 0 while the log-likelihood is a sensible{" "}
          <Tex>{"-4605"}</Tex>.
        </p>
      </Principle>
      <Check>
        <p>
          Waiting times of 1, 2 and 3 minutes are modelled as independent draws with density{" "}
          <Tex>{"\\lambda e^{-\\lambda x}"}</Tex>. Write their log-likelihood <Tex>{"\\ell(\\lambda)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"\\ell(\\lambda) = 3\\log\\lambda - \\lambda(1 + 2 + 3) = 3\\log\\lambda - 6\\lambda"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ml-likelihood" />

      <h2 className="text-h4">Maximum likelihood estimates</h2>
      <Definition term="Maximum likelihood estimate">
        <p>
          The maximum likelihood estimate <Tex>{"\\hat\\theta"}</Tex> is the value of <Tex>{"\\theta"}</Tex> at which{" "}
          <Tex>{"L"}</Tex>, or equally <Tex>{"\\ell"}</Tex>, is largest.
        </p>
      </Definition>
      <p>
        When <Tex>{"\\ell"}</Tex> is differentiable and peaks inside the range of <Tex>{"\\theta"}</Tex>, the peak
        solves the likelihood equation <Tex>{"\\ell'(\\theta) = 0"}</Tex>, and <Tex>{"\\ell''(\\hat\\theta) < 0"}</Tex>{" "}
        confirms a maximum.
      </p>
      <Theorem name="The coin">
        <p>
          For <Tex>{"k"}</Tex> heads in <Tex>{"n"}</Tex> independent tosses with chance <Tex>{"p"}</Tex> of heads, the
          maximum likelihood estimate is <Tex>{"\\hat p = k/n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"0 < p < 1"}</Tex>, <Tex>{"\\ell(p) = k\\log p + (n-k)\\log(1-p)"}</Tex> up to a constant. If{" "}
          <Tex>{"0 < k < n"}</Tex>, then <Tex>{"\\ell'(p) = k/p - (n-k)/(1-p)"}</Tex>, which is 0 exactly when{" "}
          <Tex>{"k(1-p) = (n-k)p"}</Tex>, that is, when <Tex>{"p = k/n"}</Tex>. Since{" "}
          <Tex>{"\\ell''(p) = -k/p^2 - (n-k)/(1-p)^2 < 0"}</Tex> for every <Tex>{"p"}</Tex>, <Tex>{"\\ell"}</Tex> is
          concave and its one stationary point is its maximum. If <Tex>{"k = 0"}</Tex>, <Tex>{"L(p) = (1-p)^n"}</Tex> is
          largest at <Tex>{"p = 0"}</Tex>; if <Tex>{"k = n"}</Tex>, <Tex>{"L(p) = p^n"}</Tex> is largest at{" "}
          <Tex>{"p = 1"}</Tex>. Both are <Tex>{"k/n"}</Tex>.
        </p>
      </Proof>
      <Example name="Counts and waiting times">
        <p>
          For Poisson counts, <Tex>{"\\log f(x; \\lambda) = x\\log\\lambda - \\lambda - \\log x!"}</Tex>, so{" "}
          <Tex>{"\\ell'(\\lambda) = \\sum x_i/\\lambda - n"}</Tex> and <Tex>{"\\hat\\lambda = \\bar x"}</Tex>. For
          exponential waiting times, <Tex>{"\\ell(\\lambda) = n\\log\\lambda - \\lambda\\sum x_i"}</Tex>, so{" "}
          <Tex>{"\\ell'(\\lambda) = n/\\lambda - \\sum x_i"}</Tex> and <Tex>{"\\hat\\lambda = 1/\\bar x"}</Tex>. Each
          second derivative is negative, so each is a maximum.
        </p>
      </Example>
      <Principle name="Invariance">
        <p>
          If <Tex>{"\\hat\\theta"}</Tex> is the maximum likelihood estimate of <Tex>{"\\theta"}</Tex> and{" "}
          <Tex>{"g"}</Tex> is one to one, the maximum likelihood estimate of <Tex>{"g(\\theta)"}</Tex> is{" "}
          <Tex>{"g(\\hat\\theta)"}</Tex>: relabelling the parameter relabels the likelihood&apos;s peak. The mean
          waiting time is <Tex>{"1/\\lambda"}</Tex>, so its estimate is <Tex>{"1/\\hat\\lambda = \\bar x"}</Tex>.
        </p>
      </Principle>
      <Interactive name="The likelihood curve">
        <p className="text-body text-ink-secondary">
          Slide the parameter along each model&apos;s log-likelihood, drawn less its peak value, and watch where it tops
          out. Forty observations with the same summary peak at the same place but more sharply; the next section
          measures that sharpness.
        </p>
        <LikelihoodCurve />
      </Interactive>
      <Gap>
        <p>
          Calculus finds stationary points and cannot see edges. For draws uniform on <Tex>{"[0, \\theta]"}</Tex>,{" "}
          <Tex>{"f(x; \\theta) = 1/\\theta"}</Tex> on <Tex>{"[0, \\theta]"}</Tex> and 0 beyond it, so{" "}
          <Tex>{"L(\\theta) = \\theta^{-n}"}</Tex> when <Tex>{"\\theta"}</Tex> is at least every observation and 0
          otherwise. Its derivative is never 0; it falls as <Tex>{"\\theta"}</Tex> grows, so the estimate is the
          smallest allowed value, the largest observation. That is the estimator the last lesson found biased low.
        </p>
      </Gap>
      <p>
        Nothing in the recipe promises an unbiased estimate either. Under the usual smoothness conditions maximum
        likelihood is consistent, and its bias fades as <Tex>{"n"}</Tex> grows, but for a normal sample its estimate of
        the variance divides by <Tex>{"n"}</Tex>, as the question at the end of the lesson proves.
      </p>
      <Check>
        <p>
          Five days bring 2, 0, 3, 1 and 4 support tickets, modelled as Poisson. Estimate the chance of a day with no
          tickets, <Tex>{"e^{-\\lambda}"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"\\hat\\lambda = \\bar x = 2"}</Tex>, so by invariance the estimate is{" "}
            <Tex>{"e^{-2} \\approx 0.135"}</Tex>. Only one day in five had none, but the model pools all five days.
          </p>
        </Answer>
      </Check>
      <Slot id="ml-mle" />

      <h2 className="text-h4">Fisher information</h2>
      <p>
        The peak of the log-likelihood gives the estimate; how sharply it falls away gives the precision. In the curve
        above, forty observations made the fall steeper and the readout&apos;s standard error halved. The score and
        Fisher information make that exact.
      </p>
      <Definition term="Score">
        <p>
          The score of one observation is{" "}
          <Tex>{"s(\\theta; x) = \\frac{\\partial}{\\partial\\theta}\\log f(x; \\theta)"}</Tex>. The score of the sample
          is <Tex>{"\\ell'(\\theta) = \\sum_i s(\\theta; x_i)"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The score has mean 0">
        <p>
          If <Tex>{"X"}</Tex> has law <Tex>{"f(\\cdot; \\theta)"}</Tex>, then <Tex>{"E[s(\\theta; X)] = 0"}</Tex> and
        </p>
        <TexBlock>
          {
            "\\operatorname{Var} s(\\theta; X) = -E\\Big[\\frac{\\partial^2}{\\partial\\theta^2}\\log f(X; \\theta)\\Big]."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"X"}</Tex> with finitely many values, each with positive chance, so sums and derivatives may be
          exchanged; the general case needs the same exchange for integrals. Writing <Tex>{"f'"}</Tex> for{" "}
          <Tex>{"\\partial f/\\partial\\theta"}</Tex>, <Tex>{"s = f'/f"}</Tex>, so
        </p>
        <TexBlock>
          {
            "E[s] = \\sum_x f(x; \\theta)\\frac{f'(x; \\theta)}{f(x; \\theta)} = \\sum_x f'(x; \\theta) = \\frac{d}{d\\theta}\\sum_x f(x; \\theta) = \\frac{d}{d\\theta}1 = 0."
          }
        </TexBlock>
        <p>
          Differentiating <Tex>{"\\sum_x s(\\theta; x)f(x; \\theta) = 0"}</Tex> once more gives{" "}
          <Tex>{"\\sum_x s'f + \\sum_x s f' = 0"}</Tex>, and <Tex>{"f' = sf"}</Tex> turns the second sum into{" "}
          <Tex>{"E[s^2]"}</Tex>. So <Tex>{"E[s^2] = -E[s']"}</Tex>, and as <Tex>{"E[s] = 0"}</Tex>,{" "}
          <Tex>{"E[s^2]"}</Tex> is the variance.
        </p>
      </Proof>
      <Definition term="Fisher information">
        <p>
          The Fisher information of one observation is{" "}
          <Tex>{"I(\\theta) = \\operatorname{Var} s(\\theta; X) = -E[s'(\\theta; X)]"}</Tex>. The sample&apos;s score is
          a sum of <Tex>{"n"}</Tex> independent scores, so <Tex>{"n"}</Tex> observations carry information{" "}
          <Tex>{"n I(\\theta)"}</Tex>.
        </p>
      </Definition>
      <Example name="A coin">
        <p>
          With <Tex>{"\\log f(x; p) = x\\log p + (1-x)\\log(1-p)"}</Tex>, <Tex>{"s' = -x/p^2 - (1-x)/(1-p)^2"}</Tex>.
          Its mean is <Tex>{"-1/p - 1/(1-p)"}</Tex>, so
        </p>
        <TexBlock>{"I(p) = \\frac{1}{p} + \\frac{1}{1-p} = \\frac{1}{p(1-p)}."}</TexBlock>
        <p>A fair coin carries the least information per toss; a coin near 0 or 1 carries the most.</p>
      </Example>
      <Principle name="The standard error of a maximum likelihood estimate">
        <p>
          When the support does not depend on <Tex>{"\\theta"}</Tex> and the log-likelihood is smooth, a maximum
          likelihood estimate from <Tex>{"n"}</Tex> observations is close to normal for large <Tex>{"n"}</Tex>, with
          mean <Tex>{"\\theta"}</Tex> and variance <Tex>{"1/(nI(\\theta))"}</Tex>. Its standard error is estimated by
        </p>
        <TexBlock>{"\\operatorname{SE}(\\hat\\theta) \\approx \\frac{1}{\\sqrt{n I(\\hat\\theta)}},"}</TexBlock>
        <p>
          or with the observed information <Tex>{"-\\ell''(\\hat\\theta)"}</Tex> in place of{" "}
          <Tex>{"nI(\\hat\\theta)"}</Tex>: the curvature at the peak, which is what the dashed parabola in the visual
          matches. For a coin it is <Tex>{"\\sqrt{\\hat p(1-\\hat p)/n}"}</Tex>, the standard error of a proportion.
        </p>
      </Principle>
      <Principle name="The Cramér–Rao bound">
        <p>
          Under the same conditions no unbiased estimator of <Tex>{"\\theta"}</Tex> has variance below{" "}
          <Tex>{"1/(nI(\\theta))"}</Tex>. Maximum likelihood reaches that bound as <Tex>{"n"}</Tex> grows, which is why,
          for large samples, it is the estimator to beat.
        </p>
      </Principle>
      <Check>
        <p>
          For exponential waiting times, <Tex>{"\\log f = \\log\\lambda - \\lambda x"}</Tex>. Find{" "}
          <Tex>{"I(\\lambda)"}</Tex>, and the standard error of the estimated rate from 400 waits whose mean is 5
          minutes.
        </p>
        <Answer>
          <p>
            <Tex>{"s' = -1/\\lambda^2"}</Tex> whatever <Tex>{"x"}</Tex> is, so <Tex>{"I(\\lambda) = 1/\\lambda^2"}</Tex>
            . Then <Tex>{"\\hat\\lambda = 1/5 = 0.2"}</Tex> and the standard error is{" "}
            <Tex>{"\\hat\\lambda/\\sqrt{400} = 0.01"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ml-fisher" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ml-prove" />

      <Next>
        <NextLesson id="stats-intervals">
          An estimate and its standard error make an interval, such as{" "}
          <Tex>{"\\hat\\theta \\pm 1.96\\,\\text{SE}"}</Tex>. The next lesson says exactly what its 95 per cent
          promises, and builds intervals by resampling the data when no formula for the standard error is at hand.
        </NextLesson>
        <p>
          <strong className="font-medium">Training is maximum likelihood.</strong> Minimising cross-entropy maximises
          the log-likelihood of the labels under the model&apos;s predicted probabilities, and minimising squared error
          is maximum likelihood when the noise is normal, which regression will use.
        </p>
        <p>
          <strong className="font-medium">Information and curvature.</strong> Fisher information is the expected
          curvature of the loss, and reappears in optimisation as the natural gradient and in second-order methods.
        </p>
      </Next>
    </>
  );
}
