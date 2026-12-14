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
import { MonteCarloDarts } from "@/components/viz/lazy";

/** Probability, lesson 12: Monte Carlo, importance and rejection sampling, and Markov chain Monte Carlo. */
export default function Body() {
  return (
    <>
      <p>
        Most expectations that matter cannot be worked out by hand: the chance a portfolio loses a tenth of its value,
        the average reward of a policy, the evidence for a model with a million parameters. But each is an average, and
        an average can be estimated by sampling. Monte Carlo methods turn the law of large numbers and the central limit
        theorem into a way of computing, and say how far off the answer is likely to be.
      </p>

      <h2 className="text-h4">Monte Carlo estimates</h2>
      <Definition term="Monte Carlo estimate">
        <p>
          To estimate <Tex>{"\\theta = E[g(X)]"}</Tex>, draw <Tex>{"X_1, \\dots, X_n"}</Tex> independently with the law
          of <Tex>{"X"}</Tex> and take
        </p>
        <TexBlock>{"\\hat\\theta_n = \\frac1n \\sum_{i=1}^n g(X_i)."}</TexBlock>
        <p>
          It is unbiased, <Tex>{"E[\\hat\\theta_n] = \\theta"}</Tex>, and with{" "}
          <Tex>{"\\sigma^2 = \\operatorname{Var} g(X)"}</Tex> its variance is <Tex>{"\\sigma^2/n"}</Tex>. By the law of
          large numbers it tends to <Tex>{"\\theta"}</Tex>; by the central limit theorem it is about{" "}
          <Tex>{"N(\\theta, \\sigma^2/n)"}</Tex>.
        </p>
      </Definition>
      <Principle name="The standard error and an interval">
        <p>
          The standard error of <Tex>{"\\hat\\theta_n"}</Tex> is <Tex>{"\\sigma/\\sqrt n"}</Tex>, estimated by{" "}
          <Tex>{"s/\\sqrt n"}</Tex>, where <Tex>{"s"}</Tex> is the sample standard deviation of the{" "}
          <Tex>{"g(X_i)"}</Tex>. Then <Tex>{"\\hat\\theta_n \\pm 1.96\\, s/\\sqrt n"}</Tex> covers{" "}
          <Tex>{"\\theta"}</Tex> about 95 times in 100. To halve the error takes four times the draws, and a tenth of it
          a hundred times. The rate does not depend on the dimension of <Tex>{"X"}</Tex>, which is why Monte Carlo wins
          in many dimensions: a grid with ten points along each of thirty axes would need <Tex>{"10^{30}"}</Tex> of
          them.
        </p>
      </Principle>
      <Principle name="Integrals as expectations">
        <p>
          If <Tex>{"U"}</Tex> is uniform on <Tex>{"[a, b]"}</Tex>, then{" "}
          <Tex>{"\\int_a^b h(x)\\,dx = (b - a)\\,E[h(U)]"}</Tex>, so the average of <Tex>{"h"}</Tex> at uniform draws,
          times the length, estimates the integral; in several dimensions, multiply by the volume instead.
        </p>
      </Principle>
      <Example name="Darts and π">
        <p>
          Throw points uniformly at the unit square. Each lands inside the quarter circle{" "}
          <Tex>{"x^2 + y^2 \\le 1"}</Tex> with chance <Tex>{"\\pi/4"}</Tex>, so four times the share of hits estimates{" "}
          <Tex>{"\\pi"}</Tex>. Each hit is a Bernoulli draw with variance{" "}
          <Tex>{"\\tfrac\\pi4\\big(1 - \\tfrac\\pi4\\big) \\approx 0.169"}</Tex>, so with 10,000 darts the estimate of{" "}
          <Tex>{"\\pi"}</Tex> has standard error <Tex>{"4\\sqrt{0.169/10{,}000} \\approx 0.016"}</Tex>: about two
          decimal places, for ten thousand darts.
        </p>
      </Example>
      <Gap>
        <p>
          The interval rests on the central limit theorem, so it needs a finite variance. If <Tex>{"g(X)"}</Tex> has
          heavy tails, a run can look settled for a long time and then jump when one huge value arrives, and{" "}
          <Tex>{"s"}</Tex> understates the error until it does. The error bar is itself an estimate.
        </p>
      </Gap>
      <Interactive name="Monte Carlo darts">
        <p className="text-body text-ink-secondary">
          Throw darts at the unit square and watch the estimate settle. The readout gives its standard error and 95 per
          cent interval, and counts how many of 100 runs of the same size have intervals that cover the truth. Quadruple
          the darts and the interval halves.
        </p>
        <MonteCarloDarts />
      </Interactive>
      <Check>
        <p>
          A Monte Carlo average of 400 draws has sample standard deviation 2. What is its standard error, and how many
          draws would bring it down to 0.05?
        </p>
        <Answer>
          <p>
            <Tex>{"2/\\sqrt{400} = 0.1"}</Tex>. Halving it needs four times the draws: 1600.
          </p>
        </Answer>
      </Check>
      <Slot id="mo-mc" />

      <h2 className="text-h4">Importance and rejection sampling</h2>
      <Theorem name="Importance sampling">
        <p>
          Let <Tex>{"X"}</Tex> have density <Tex>{"p"}</Tex>, and <Tex>{"q"}</Tex> be a density with{" "}
          <Tex>{"q(x) > 0"}</Tex> wherever <Tex>{"g(x)p(x) \\ne 0"}</Tex>. If <Tex>{"Y"}</Tex> has density{" "}
          <Tex>{"q"}</Tex>, then
        </p>
        <TexBlock>{"E[g(X)] = E\\Big[g(Y)\\,\\frac{p(Y)}{q(Y)}\\Big]."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"E[g(X)] = \\int g(x)\\,p(x)\\,dx = \\int g(x)\\,\\frac{p(x)}{q(x)}\\,q(x)\\,dx"}</Tex>, which is the
          expectation of <Tex>{"g(Y)p(Y)/q(Y)"}</Tex> when <Tex>{"Y"}</Tex> has density <Tex>{"q"}</Tex>. The condition
          on <Tex>{"q"}</Tex> makes the division safe wherever the integrand is not 0.
        </p>
      </Proof>
      <Principle name="Weights and their variance">
        <p>
          So draw <Tex>{"Y_1, \\dots, Y_n"}</Tex> from <Tex>{"q"}</Tex> and average <Tex>{"g(Y_i)\\,w(Y_i)"}</Tex>, with
          weights <Tex>{"w = p/q"}</Tex>: an unbiased estimate. Its variance depends on <Tex>{"q"}</Tex>, and is
          smallest when <Tex>{"q"}</Tex> is roughly proportional to <Tex>{"|g|\\,p"}</Tex>: draw most where the
          integrand is largest. When <Tex>{"p"}</Tex> is known only up to a constant, divide{" "}
          <Tex>{"\\sum g(Y_i) w(Y_i)"}</Tex> by <Tex>{"\\sum w(Y_i)"}</Tex> instead of by <Tex>{"n"}</Tex>: the
          self-normalised estimate, slightly biased for a small <Tex>{"n"}</Tex> but tending to the right answer.
        </p>
      </Principle>
      <Example name="A rare event">
        <p>
          For a standard normal <Tex>{"Z"}</Tex>, <Tex>{"P(Z > 4) \\approx 3.2 \\times 10^{-5}"}</Tex>. Plain Monte
          Carlo sees a hit once in about 30,000 draws, and needs about three million for a 10 per cent error. Draw
          instead from <Tex>{"q = N(4, 1)"}</Tex>: half the draws pass 4, and each is weighted by{" "}
          <Tex>{"p(y)/q(y) = e^{8 - 4y}"}</Tex>. The same 10 per cent error now takes about 450 draws.
        </p>
      </Example>
      <Gap>
        <p>
          A proposal with lighter tails than <Tex>{"p"}</Tex> is dangerous. Far out, <Tex>{"p/q"}</Tex> grows without
          bound; the estimate stays unbiased, but its variance can be infinite, with most runs too low and a rare one
          far too high.
        </p>
      </Gap>
      <Theorem name="Rejection sampling">
        <p>
          Suppose <Tex>{"p(x) \\le M q(x)"}</Tex> for every <Tex>{"x"}</Tex>. Draw <Tex>{"Y"}</Tex> from{" "}
          <Tex>{"q"}</Tex> and <Tex>{"U"}</Tex> uniform on <Tex>{"[0, 1]"}</Tex>, independently, and accept{" "}
          <Tex>{"Y"}</Tex> if <Tex>{"U \\le p(Y)/(Mq(Y))"}</Tex>. Each proposal is accepted with chance{" "}
          <Tex>{"1/M"}</Tex>, and an accepted <Tex>{"Y"}</Tex> has density <Tex>{"p"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Given <Tex>{"Y = y"}</Tex>, the chance of acceptance is <Tex>{"p(y)/(Mq(y))"}</Tex>, at most 1 by the bound.
          So{" "}
          <Tex>
            {
              "P(Y \\le t \\text{ and accepted}) = \\int_{-\\infty}^t q(y)\\,\\frac{p(y)}{Mq(y)}\\,dy = \\frac1M \\int_{-\\infty}^t p(y)\\,dy"
            }
          </Tex>
          . Letting <Tex>{"t \\to \\infty"}</Tex>, the chance of acceptance is <Tex>{"1/M"}</Tex>, and dividing,{" "}
          <Tex>{"P(Y \\le t \\mid \\text{accepted}) = \\int_{-\\infty}^t p"}</Tex>: the CDF of <Tex>{"p"}</Tex>.
        </p>
      </Proof>
      <Check>
        <p>
          A density is <Tex>{"p(x) = \\tfrac34(1 - x^2)"}</Tex> on <Tex>{"[-1, 1]"}</Tex>, and proposals are uniform on{" "}
          <Tex>{"[-1, 1]"}</Tex>, with density <Tex>{"\\tfrac12"}</Tex>. What is the smallest <Tex>{"M"}</Tex> that
          works, and what share of proposals are kept?
        </p>
        <Answer>
          <p>
            <Tex>{"p"}</Tex> is largest at 0, where it is <Tex>{"\\tfrac34"}</Tex>, so <Tex>{"M"}</Tex> must be at least{" "}
            <Tex>{"\\tfrac34 \\big/ \\tfrac12 = \\tfrac32"}</Tex>; a share <Tex>{"\\tfrac23"}</Tex> is kept.
          </p>
        </Answer>
      </Check>
      <Slot id="mo-importance" />

      <h2 className="text-h4">Markov chain Monte Carlo</h2>
      <p>
        Independent draws from a law over a million dimensions are usually out of reach, and often its density is known
        only up to a constant. Markov chain Monte Carlo builds a chain that has the wanted law as its stationary
        distribution, runs it, and averages along the way.
      </p>
      <Theorem name="Detailed balance">
        <p>
          If <Tex>{"\\pi_i\\, p_{ij} = \\pi_j\\, p_{ji}"}</Tex> for all states <Tex>{"i"}</Tex> and <Tex>{"j"}</Tex>,
          then <Tex>{"\\pi"}</Tex> is stationary for <Tex>{"P"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For each <Tex>{"j"}</Tex>,{" "}
          <Tex>
            {"(\\pi P)_j = \\sum_i \\pi_i\\, p_{ij} = \\sum_i \\pi_j\\, p_{ji} = \\pi_j \\sum_i p_{ji} = \\pi_j"}
          </Tex>
          , since row <Tex>{"j"}</Tex> of <Tex>{"P"}</Tex> adds to 1.
        </p>
      </Proof>
      <Definition term="The Metropolis algorithm">
        <p>
          The target is <Tex>{"\\pi_i \\propto f_i"}</Tex>, with <Tex>{"f"}</Tex> known and its total perhaps not.
          Choose proposal chances <Tex>{"q_{ij} = q_{ji}"}</Tex>, the same both ways. From state <Tex>{"i"}</Tex>,
          propose <Tex>{"j"}</Tex> with chance <Tex>{"q_{ij}"}</Tex> and move there with chance{" "}
          <Tex>{"\\min(1, f_j/f_i)"}</Tex>; otherwise stay at <Tex>{"i"}</Tex>. On a continuous space the same rule uses
          a symmetric proposal density, such as <Tex>{"y = x + \\varepsilon"}</Tex> with{" "}
          <Tex>{"\\varepsilon \\sim N(0, s^2)"}</Tex>, and the ratio of target densities.
        </p>
      </Definition>
      <Principle name="Why it works">
        <p>
          The Metropolis chain satisfies detailed balance with respect to <Tex>{"\\pi"}</Tex>, as the proof below shows,
          so <Tex>{"\\pi"}</Tex> is stationary. If the chain is irreducible and aperiodic, the law of <Tex>{"X_n"}</Tex>{" "}
          tends to <Tex>{"\\pi"}</Tex>, and long-run averages <Tex>{"\\frac1n \\sum_t g(X_t)"}</Tex> tend to{" "}
          <Tex>{"E_\\pi[g]"}</Tex>. Only ratios <Tex>{"f_j/f_i"}</Tex> appear, so the normalising constant is never
          needed: the reason Markov chain Monte Carlo is the workhorse of Bayesian inference, where it is the one thing
          nobody knows.
        </p>
      </Principle>
      <Principle name="Correlated draws">
        <p>
          The chain&rsquo;s draws are dependent. Early ones still remember the start, so a burn-in is discarded; and if
          successive draws have correlation <Tex>{"\\rho_k"}</Tex> at lag <Tex>{"k"}</Tex>, then <Tex>{"n"}</Tex> of
          them estimate a mean about as well as <Tex>{"n/(1 + 2\\sum_{k \\ge 1} \\rho_k)"}</Tex> independent ones would:
          the effective sample size. Proposals that are too timid are nearly always accepted but crawl; proposals that
          are too bold are mostly rejected, and the chain sits still.
        </p>
      </Principle>
      <Example name="Gibbs sampling a Gaussian">
        <p>
          Gibbs sampling updates one coordinate at a time from its conditional law given the rest; each update keeps the
          target stationary. For a standard bivariate normal with correlation <Tex>{"\\rho"}</Tex>, the conditioning
          formula gives the two steps: draw <Tex>{"X \\sim N(\\rho Y, 1 - \\rho^2)"}</Tex>, then{" "}
          <Tex>{"Y \\sim N(\\rho X, 1 - \\rho^2)"}</Tex>. Each new <Tex>{"X"}</Tex> is <Tex>{"\\rho^2"}</Tex> times the
          old one plus independent normal noise, so its correlation with the <Tex>{"X"}</Tex> from <Tex>{"k"}</Tex>{" "}
          sweeps before is <Tex>{"\\rho^{2k}"}</Tex>. With <Tex>{"\\rho"}</Tex> near 1 the chain creeps along the narrow
          ellipse, and needs many sweeps to cross it.
        </p>
      </Example>
      <Check>
        <p>
          Metropolis targets <Tex>{"\\pi \\propto (1, 2, 4)"}</Tex> on states 1, 2 and 3. From state 3 it proposes state
          2 with chance <Tex>{"\\tfrac12"}</Tex>, and otherwise a state beyond 3, which does not exist and is refused.
          What is the chance it moves from 3 to 2 in one step?
        </p>
        <Answer>
          <p>
            A proposal of 2 comes with chance <Tex>{"\\tfrac12"}</Tex> and is accepted with chance{" "}
            <Tex>{"\\min(1, 2/4) = \\tfrac12"}</Tex>, so <Tex>{"\\tfrac14"}</Tex>; the rest of the time the chain stays
            at 3.
          </p>
        </Answer>
      </Check>
      <Slot id="mo-mcmc" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mo-prove" />

      <Next>
        <NextLesson id="conc-threads">
          Threads and races: several flows of control in one program, what CPython&rsquo;s global interpreter lock lets
          them overlap, and how two threads that read, change and write the same value lose work between them.
        </NextLesson>
        <p>
          <strong className="font-medium">Inference from data.</strong> A sample mean with its standard error is the
          first step of statistics: estimators, confidence intervals and tests are the same reasoning about a mean of
          draws, with data in place of a generator.
        </p>
        <p>
          <strong className="font-medium">Bayesian models.</strong> A posterior is a likelihood times a prior, divided
          by a constant that cannot be computed; Markov chain Monte Carlo, with Hamiltonian refinements of the
          Metropolis proposal, draws from it anyway.
        </p>
        <p>
          <strong className="font-medium">Learning by sampling.</strong> Stochastic gradient descent is a Monte Carlo
          estimate of a gradient from a minibatch; reinforcement learning estimates a policy&rsquo;s value from sampled
          episodes, and off-policy methods reweight them by importance sampling; diffusion models generate by running a
          Markov chain backwards from noise.
        </p>
      </Next>
    </>
  );
}
