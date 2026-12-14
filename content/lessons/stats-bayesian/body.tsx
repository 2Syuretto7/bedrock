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
import { BetaPosterior } from "@/components/viz/lazy";

/** Statistics, lesson 8: priors and posteriors, and conjugate priors. */
export default function Body() {
  return (
    <>
      <p>
        Every method so far treated the parameter as a fixed unknown and the data as random: an interval covers the
        parameter in 95 per cent of samples, a test is wrong in 5 per cent of them. Bayesian inference also puts
        probabilities on the parameter itself, and then answers a different question: given the data actually seen, how
        likely is each value?
      </p>

      <h2 className="text-h4">Priors and posteriors</h2>
      <Definition term="Prior, likelihood and posterior">
        <p>
          A <em>prior</em> <Tex>{"\\pi(\\theta)"}</Tex> gives the probability, or density, of each value of the
          parameter before the data are seen. The data <Tex>{"x"}</Tex> have likelihood{" "}
          <Tex>{"L(\\theta) = p(x \\mid \\theta)"}</Tex> under each value. Bayes&apos; theorem then gives the{" "}
          <em>posterior</em>
        </p>
        <TexBlock>
          {
            "\\pi(\\theta \\mid x) = \\frac{L(\\theta)\\,\\pi(\\theta)}{p(x)}, \\qquad p(x) = \\sum_\\theta L(\\theta)\\,\\pi(\\theta) \\ \\text{ or } \\int L(\\theta)\\,\\pi(\\theta)\\,d\\theta."
          }
        </TexBlock>
        <p>
          The denominator is the chance of the data by total probability, and does not depend on <Tex>{"\\theta"}</Tex>:
          the posterior is proportional to likelihood times prior, scaled to add up to 1.
        </p>
      </Definition>
      <Example name="Three coins">
        <p>
          A bag holds three coins whose chances of heads are 0.2, 0.5 and 0.8, and one is drawn at random, so each has
          prior probability 1/3. It is tossed three times and shows heads, heads, tails. The likelihoods are
        </p>
        <TexBlock>{"0.2^2 \\times 0.8 = 0.032, \\qquad 0.5^3 = 0.125, \\qquad 0.8^2 \\times 0.2 = 0.128."}</TexBlock>
        <p>
          The equal priors cancel, and the likelihoods add up to 0.285, so the posterior probabilities are about 0.112,
          0.439 and 0.449. Two heads in three tosses make the 0.8 coin a little more likely than the fair one, but not
          much: three tosses say little.
        </p>
      </Example>
      <Principle name="Summarising a posterior">
        <p>
          The posterior is the whole answer, and a few numbers summarise it. The <em>posterior mean</em>{" "}
          <Tex>{"E[\\theta \\mid x]"}</Tex> is the estimate with the least expected squared error, the posterior median
          the one with the least expected absolute error, and the posterior mode, the <em>maximum a posteriori</em> or
          MAP estimate, the single most probable value. A <em>credible interval</em> at level <Tex>{"1 - \\alpha"}</Tex>{" "}
          holds <Tex>{"\\theta"}</Tex> with posterior probability <Tex>{"1 - \\alpha"}</Tex>; the equal-tailed one runs
          from the posterior&apos;s <Tex>{"\\alpha/2"}</Tex> quantile to its <Tex>{"1 - \\alpha/2"}</Tex> quantile.
        </p>
      </Principle>
      <Principle name="Credible is not confident">
        <p>
          A 95 per cent credible interval says that, given this sample and this prior, the parameter lies in it with
          probability 0.95. A 95 per cent confidence interval says nothing about this sample: the procedure covers the
          fixed parameter in 95 per cent of samples. Yet with plenty of data they nearly agree. As <Tex>{"n"}</Tex>{" "}
          grows, any prior that gives every value near the truth some weight is outweighed, and the posterior approaches
          the normal <Tex>{"N\\big(\\hat\\theta, 1/(n I(\\hat\\theta))\\big)"}</Tex> centred on the maximum likelihood
          estimate, with the variance its Fisher information gives (the Bernstein–von Mises theorem).
        </p>
      </Principle>
      <Principle name="Predicting the next observation">
        <p>
          The chance that the next observation is <Tex>{"y"}</Tex> averages its chance under each value of the
          parameter, weighted by the posterior:{" "}
          <Tex>{"p(y \\mid x) = \\sum_\\theta p(y \\mid \\theta)\\,\\pi(\\theta \\mid x)"}</Tex>, total probability
          again. It is not the chance under the single best value, which would ignore how unsure the posterior still is.
        </p>
      </Principle>
      <Principle name="One observation at a time">
        <p>
          When the observations are independent given <Tex>{"\\theta"}</Tex>, the likelihood of all of them is the
          product of theirs, so updating on <Tex>{"x_1"}</Tex> and then using that posterior as the prior for{" "}
          <Tex>{"x_2"}</Tex> gives the same posterior as updating on both at once. Today&apos;s posterior is
          tomorrow&apos;s prior, and the order of the data does not matter.
        </p>
      </Principle>
      <Gap>
        <p>
          A prior of zero is final. If <Tex>{"\\pi(\\theta) = 0"}</Tex>, then likelihood times prior is 0 there for
          every data set, and no evidence can raise it. Give some weight to every value that could be true, however
          unlikely it seems; a small prior is overcome by enough data, a zero never is.
        </p>
      </Gap>
      <Check>
        <p>
          A coin is either fair or has heads on both sides, and you think each equally likely. It is tossed three times
          and lands heads every time. How likely is it now that the coin has two heads?
        </p>
        <Answer>
          <p>
            The likelihoods of three heads are <Tex>{"1/8"}</Tex> and <Tex>{"1"}</Tex>, and the equal priors cancel, so
            the chance is <Tex>{"1/(1 + 1/8) = 8/9"}</Tex>. One tail would bring it to 0 for good.
          </p>
        </Answer>
      </Check>
      <Slot id="by-posterior" />

      <h2 className="text-h4">Conjugate priors</h2>
      <p>
        For a parameter that can take any value in an interval, the denominator <Tex>{"p(x)"}</Tex> is an integral, and
        usually it has no closed form. But some priors fit some likelihoods so well that the posterior is a distribution
        of the same kind, and updating only changes its parameters.
      </p>
      <Definition term="The Beta distribution">
        <p>
          For <Tex>{"a, b > 0"}</Tex>, the Beta<Tex>{"(a, b)"}</Tex> distribution on <Tex>{"[0, 1]"}</Tex> has density
        </p>
        <TexBlock>
          {"f(p) = \\frac{p^{a-1}(1-p)^{b-1}}{B(a, b)}, \\qquad B(a, b) = \\int_0^1 p^{a-1}(1-p)^{b-1}\\,dp,"}
        </TexBlock>
        <p>
          which for whole numbers is <Tex>{"B(a, b) = \\frac{(a-1)!\\,(b-1)!}{(a+b-1)!}"}</Tex>. Its mean is{" "}
          <Tex>{"\\frac{a}{a+b}"}</Tex>, and when <Tex>{"a, b > 1"}</Tex> its mode is <Tex>{"\\frac{a-1}{a+b-2}"}</Tex>.
          Beta<Tex>{"(1, 1)"}</Tex> is the uniform distribution.
        </p>
      </Definition>
      <Theorem name="Beta–binomial conjugacy">
        <p>
          If the chance of heads <Tex>{"p"}</Tex> has prior Beta<Tex>{"(a, b)"}</Tex> and <Tex>{"k"}</Tex> heads are
          seen in <Tex>{"n"}</Tex> independent tosses, the posterior is Beta<Tex>{"(a + k,\\ b + n - k)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The likelihood is <Tex>{"\\binom{n}{k}p^k(1-p)^{n-k}"}</Tex>, so the posterior density is proportional to
        </p>
        <TexBlock>{"p^k(1-p)^{n-k} \\cdot p^{a-1}(1-p)^{b-1} = p^{(a+k)-1}(1-p)^{(b+n-k)-1},"}</TexBlock>
        <p>
          dropping every factor free of <Tex>{"p"}</Tex>. That is the Beta<Tex>{"(a+k, b+n-k)"}</Tex> density up to its
          constant, and both integrate to 1 over <Tex>{"[0, 1]"}</Tex>, so the constants agree and the two are equal.
        </p>
      </Proof>
      <Definition term="Conjugate prior">
        <p>
          A family of priors is <em>conjugate</em> to a likelihood when every posterior is again in the family. The Beta
          family is conjugate to the binomial likelihood: the update adds the heads to <Tex>{"a"}</Tex> and the tails to{" "}
          <Tex>{"b"}</Tex>.
        </p>
      </Definition>
      <Principle name="A prior as pseudo-counts">
        <p>
          Beta<Tex>{"(a, b)"}</Tex> behaves like <Tex>{"a"}</Tex> heads and <Tex>{"b"}</Tex> tails seen before the data.
          The posterior mean is a weighted average of the prior mean and the proportion of heads,
        </p>
        <TexBlock>
          {
            "\\frac{a + k}{a + b + n} = w \\cdot \\frac{a}{a + b} + (1 - w)\\cdot\\frac{k}{n}, \\qquad w = \\frac{a + b}{a + b + n},"
          }
        </TexBlock>
        <p>
          and the prior&apos;s weight <Tex>{"w"}</Tex> shrinks as <Tex>{"n"}</Tex> grows. One toss at a time, it is the
          running mean with <Tex>{"a + b"}</Tex> earlier values: after the <Tex>{"n"}</Tex>th toss <Tex>{"x_n"}</Tex> (1
          for heads, 0 for tails), the mean <Tex>{"m_n"}</Tex> moves to{" "}
          <Tex>{"m_{n-1} + (x_n - m_{n-1})/(a + b + n)"}</Tex>.
        </p>
      </Principle>
      <Example name="Counts with a Gamma prior">
        <p>
          The Gamma<Tex>{"(\\alpha, \\beta)"}</Tex> distribution, with shape <Tex>{"\\alpha"}</Tex> and rate{" "}
          <Tex>{"\\beta"}</Tex>, has density proportional to <Tex>{"\\lambda^{\\alpha-1}e^{-\\beta\\lambda}"}</Tex> on{" "}
          <Tex>{"\\lambda > 0"}</Tex> and mean <Tex>{"\\alpha/\\beta"}</Tex>. Poisson counts{" "}
          <Tex>{"x_1, \\dots, x_n"}</Tex> have likelihood proportional to{" "}
          <Tex>{"\\lambda^{\\sum x_i}e^{-n\\lambda}"}</Tex>, so the product is proportional to{" "}
          <Tex>{"\\lambda^{\\alpha + \\sum x_i - 1}e^{-(\\beta + n)\\lambda}"}</Tex>: the posterior is Gamma
          <Tex>{"(\\alpha + \\sum x_i,\\ \\beta + n)"}</Tex>. With a Gamma<Tex>{"(3, 2)"}</Tex> prior, a single day of 7
          events gives Gamma<Tex>{"(10, 3)"}</Tex>, whose mean 10/3 sits between the prior mean 1.5 and the count 7.
        </p>
      </Example>
      <Principle name="Normal–normal conjugacy">
        <p>
          With a normal prior <Tex>{"\\mu \\sim N(m, \\tau^2)"}</Tex> and observations from{" "}
          <Tex>{"N(\\mu, \\sigma^2)"}</Tex> with <Tex>{"\\sigma"}</Tex> known, the posterior of <Tex>{"\\mu"}</Tex> is
          normal again. Precisions, one over a variance, add: after <Tex>{"n"}</Tex> observations with mean{" "}
          <Tex>{"\\bar x"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\frac{1}{\\tau_n^2} = \\frac{1}{\\tau^2} + \\frac{n}{\\sigma^2}, \\qquad m_n = \\tau_n^2\\Big(\\frac{m}{\\tau^2} + \\frac{n\\bar x}{\\sigma^2}\\Big),"
          }
        </TexBlock>
        <p>
          so the posterior mean is the average of the prior mean and the data&apos;s mean, each weighted by its
          precision. The proof, for one observation, is the question at the end of the lesson.
        </p>
      </Principle>
      <Principle name="MAP is maximum likelihood with a penalty">
        <p>
          The log of the posterior is <Tex>{"\\log L(\\theta) + \\log \\pi(\\theta)"}</Tex> plus a constant, so the MAP
          estimate maximises the log-likelihood plus the log-prior. A flat prior adds nothing, and MAP is maximum
          likelihood. A normal prior <Tex>{"N(0, \\tau^2)"}</Tex> on a weight adds <Tex>{"-\\theta^2/(2\\tau^2)"}</Tex>,
          a penalty on large weights: training a network with weight decay finds the MAP estimate under such a prior.
          For the Beta–binomial, the MAP estimate is <Tex>{"\\frac{a + k - 1}{a + b + n - 2}"}</Tex>.
        </p>
      </Principle>
      <Principle name="Without a conjugate prior">
        <p>
          Most models have no conjugate prior, and then <Tex>{"p(x)"}</Tex> is an integral no one can do. The posterior
          is still known up to that constant, and that is enough for Monte Carlo: the Metropolis algorithm accepts a
          move with a ratio of posterior densities, in which the constant cancels, and importance sampling can draw from
          the prior and weight each draw by its likelihood.
        </p>
      </Principle>
      <Gap>
        <p>
          A confident prior can drown a small sample. Beta<Tex>{"(50, 50)"}</Tex> is worth a hundred tosses, and ten
          tosses barely move it. Choose the prior before seeing the data, say what it is, and check how much the
          conclusion changes under a weaker one.
        </p>
      </Gap>
      <Interactive name="A prior updated by tosses">
        <p className="text-body text-ink-secondary">
          Slide the number of heads, and change the prior and the number of tosses. The dashed curve is the prior, the
          solid one the posterior, and the shaded band its 95 per cent credible interval; see how many tosses the
          confident prior needs before the posterior follows the proportion of heads.
        </p>
        <BetaPosterior />
      </Interactive>
      <Check>
        <p>
          Two people watch the same 40 tosses, which show 30 heads. One starts from Beta<Tex>{"(1, 1)"}</Tex>, the other
          from Beta<Tex>{"(10, 10)"}</Tex>. What are their posterior means, and which is closer to 3/4?
        </p>
        <Answer>
          <p>
            Their posteriors are Beta<Tex>{"(31, 11)"}</Tex> and Beta<Tex>{"(40, 20)"}</Tex>, with means{" "}
            <Tex>{"31/42 \\approx 0.738"}</Tex> and <Tex>{"40/60 \\approx 0.667"}</Tex>. The uniform prior is worth only
            2 tosses and the other 20, so the first is closer to 0.75.
          </p>
        </Answer>
      </Check>
      <Slot id="by-conjugacy" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="by-prove" />

      <Next>
        <NextLesson id="stats-experiments">
          Every method so far analysed data as they came. The next lesson designs the data: a randomised experiment lets
          a difference in means measure a cause, which no amount of observational data can, and an A/B test fixes its
          sample size before it starts.
        </NextLesson>
        <p>
          <strong className="font-medium">Regularisation.</strong> Weight decay, and the penalties of optimisation, are
          priors in disguise; reading them as priors says what they assume about the weights.
        </p>
        <p>
          <strong className="font-medium">Learning while deciding.</strong> Thompson sampling keeps a Beta posterior for
          each option, draws a chance from each and acts on the best draw, so it explores while it is unsure and settles
          as its posteriors narrow.
        </p>
      </Next>
    </>
  );
}
