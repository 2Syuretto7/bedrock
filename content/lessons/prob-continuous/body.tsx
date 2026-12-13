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
import { DensityArea } from "@/components/viz/lazy";

/** Probability, lesson 4: densities and CDFs, expectations as integrals, and the uniform, exponential and normal. */
export default function Body() {
  return (
    <>
      <p>
        A waiting time, a height or a measurement error can take any value in an interval, and every single value has
        probability 0: there are too many of them for any one to carry weight. Probability is then spread along the line
        like mass along a rod, with a density saying how thickly it lies. Sums over values become integrals, and the
        calculus of areas does the work.
      </p>

      <h2 className="text-h4">Densities</h2>
      <Definition term="Density">
        <p>
          A random variable <Tex>{"X"}</Tex> is <em>continuous</em> with <em>density</em> <Tex>{"f"}</Tex> if{" "}
          <Tex>{"f(x) \\ge 0"}</Tex> everywhere, <Tex>{"\\int_{-\\infty}^{\\infty} f(x)\\, dx = 1"}</Tex>, and for all{" "}
          <Tex>{"a \\le b"}</Tex>
        </p>
        <TexBlock>{"P(a \\le X \\le b) = \\int_a^b f(x)\\, dx."}</TexBlock>
      </Definition>
      <Principle name="Single points carry nothing">
        <p>
          <Tex>{"P(X = a) = \\int_a^a f(x)\\, dx = 0"}</Tex>, so for a continuous variable it makes no difference
          whether the ends of an interval are included: <Tex>{"P(a < X < b) = P(a \\le X \\le b)"}</Tex>. A value of
          probability 0 can still happen; some value always does.
        </p>
      </Principle>
      <Definition term="The CDF">
        <p>The cumulative distribution function is the area so far,</p>
        <TexBlock>{"F(x) = P(X \\le x) = \\int_{-\\infty}^{x} f(t)\\, dt,"}</TexBlock>
        <p>
          rising from 0 far to the left to 1 far to the right, and <Tex>{"P(a < X \\le b) = F(b) - F(a)"}</Tex>, as for
          a discrete variable.
        </p>
      </Definition>
      <Theorem name="The density is the CDF's derivative">
        <p>
          At every <Tex>{"x"}</Tex> where <Tex>{"f"}</Tex> is continuous, <Tex>{"F'(x) = f(x)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Fix any <Tex>{"c"}</Tex>. Then <Tex>{"F(x) = F(c) + \\int_c^x f(t)\\, dt"}</Tex>, a constant plus the area so
          far from <Tex>{"c"}</Tex>. By the fundamental theorem of calculus, the area so far has derivative{" "}
          <Tex>{"f(x)"}</Tex> wherever <Tex>{"f"}</Tex> is continuous, and the constant has derivative 0.
        </p>
      </Proof>
      <Example name="A density on [0, 1]">
        <p>
          <Tex>{"f(x) = 3x^2"}</Tex> on <Tex>{"[0, 1]"}</Tex>, and 0 elsewhere, has area <Tex>{"[x^3]_0^1 = 1"}</Tex>,
          so it is a density, with <Tex>{"F(x) = x^3"}</Tex> on <Tex>{"[0, 1]"}</Tex>. So{" "}
          <Tex>{"P(X \\le \\tfrac12) = \\tfrac18"}</Tex>, and the median, where <Tex>{"F(m) = \\tfrac12"}</Tex>, is{" "}
          <Tex>{"m = 2^{-1/3} \\approx 0.794"}</Tex>: most of the mass sits near 1.
        </p>
      </Example>
      <Definition term="Expectation of a continuous variable">
        <p>
          <Tex>{"E[X] = \\int_{-\\infty}^{\\infty} x f(x)\\, dx"}</Tex>, defined when{" "}
          <Tex>{"\\int |x| f(x)\\, dx"}</Tex> is finite, and <Tex>{"E[g(X)] = \\int g(x) f(x)\\, dx"}</Tex>. The sum{" "}
          <Tex>{"\\sum x\\, p(x)"}</Tex> becomes an integral, and everything proved from it carries over: linearity,{" "}
          <Tex>{"\\operatorname{Var} X = E[X^2] - \\mu^2"}</Tex> and{" "}
          <Tex>{"\\operatorname{Var}(aX + b) = a^2 \\operatorname{Var} X"}</Tex>.
        </p>
      </Definition>
      <Example name="Its mean and variance">
        <p>
          For <Tex>{"f(x) = 3x^2"}</Tex> on <Tex>{"[0, 1]"}</Tex>:{" "}
          <Tex>{"E[X] = \\int_0^1 3x^3\\, dx = \\tfrac34"}</Tex> and{" "}
          <Tex>{"E[X^2] = \\int_0^1 3x^4\\, dx = \\tfrac35"}</Tex>, so{" "}
          <Tex>{"\\operatorname{Var} X = \\tfrac35 - \\tfrac{9}{16} = \\tfrac{3}{80}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          <Tex>{"f(x)"}</Tex> is not the probability of <Tex>{"x"}</Tex>: that is 0. A density can be larger than 1, as{" "}
          <Tex>{"f(x) = 4"}</Tex> on <Tex>{"[0, \\tfrac14]"}</Tex> is; only its total area must be 1. The probability of
          a short interval near <Tex>{"x"}</Tex> is about <Tex>{"f(x)"}</Tex> times its length.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"f(x) = c(1 - x^2)"}</Tex> on <Tex>{"[-1, 1]"}</Tex>, and 0 elsewhere. Find <Tex>{"c"}</Tex>, then the
          chance that <Tex>{"X"}</Tex> is more than a half.
        </p>
        <Answer>
          <p>
            <Tex>{"\\int_{-1}^{1} (1 - x^2)\\, dx = 2 - \\tfrac23 = \\tfrac43"}</Tex>, so <Tex>{"c = \\tfrac34"}</Tex>.
            Then{" "}
            <Tex>{"\\tfrac34 \\int_{1/2}^{1} (1 - x^2)\\, dx = \\tfrac34 \\cdot \\tfrac{5}{24} = \\tfrac{5}{32}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pc-densities" />

      <h2 className="text-h4">The uniform and the exponential</h2>
      <Definition term="Uniform distribution">
        <p>
          <Tex>{"X \\sim \\text{Uniform}(a, b)"}</Tex> has the flat density <Tex>{"f(x) = \\frac{1}{b - a}"}</Tex> on{" "}
          <Tex>{"[a, b]"}</Tex>: the chance of a piece of the interval is its share of the length. Its mean is the
          midpoint <Tex>{"\\frac{a + b}{2}"}</Tex> and its variance is <Tex>{"\\frac{(b - a)^2}{12}"}</Tex>.
        </p>
      </Definition>
      <Definition term="Exponential distribution">
        <p>
          <Tex>{"X \\sim \\text{Exponential}(\\lambda)"}</Tex>, with rate <Tex>{"\\lambda > 0"}</Tex>, has density{" "}
          <Tex>{"f(x) = \\lambda e^{-\\lambda x}"}</Tex> for <Tex>{"x \\ge 0"}</Tex>. Its tail is{" "}
          <Tex>{"P(X > x) = \\int_x^\\infty \\lambda e^{-\\lambda t}\\, dt = e^{-\\lambda x}"}</Tex>. It models the wait
          for something that happens at a steady rate: a radioactive decay, a call to a help line.
        </p>
      </Definition>
      <Theorem name="Mean and variance of the exponential">
        <p>
          <Tex>{"E[X] = \\frac{1}{\\lambda}"}</Tex> and <Tex>{"\\operatorname{Var} X = \\frac{1}{\\lambda^2}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By parts, with <Tex>{"u = x^k"}</Tex> and <Tex>{"v = -e^{-\\lambda x}"}</Tex>, the boundary terms vanish, as{" "}
          <Tex>{"x^k e^{-\\lambda x} \\to 0"}</Tex>, and{" "}
          <Tex>{"E[X^k] = \\int_0^\\infty k x^{k - 1} e^{-\\lambda x}\\, dx = \\frac{k}{\\lambda} E[X^{k - 1}]"}</Tex>.
          So <Tex>{"E[X] = \\frac{1}{\\lambda}"}</Tex>, <Tex>{"E[X^2] = \\frac{2}{\\lambda^2}"}</Tex>, and the variance
          is <Tex>{"\\frac{2}{\\lambda^2} - \\frac{1}{\\lambda^2} = \\frac{1}{\\lambda^2}"}</Tex>.
        </p>
      </Proof>
      <Theorem name="The exponential forgets">
        <p>
          For <Tex>{"s, t \\ge 0"}</Tex>, <Tex>{"P(X > s + t \\mid X > s) = P(X > t)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The event <Tex>{"X > s + t"}</Tex> lies inside <Tex>{"X > s"}</Tex>, so the conditional probability is{" "}
          <Tex>{"e^{-\\lambda(s + t)} / e^{-\\lambda s} = e^{-\\lambda t}"}</Tex>.
        </p>
      </Proof>
      <Example name="Geometric waits in ever shorter trials">
        <p>
          Split each second into <Tex>{"n"}</Tex> trials, each a success with chance <Tex>{"\\lambda/n"}</Tex>, so
          successes come at rate <Tex>{"\\lambda"}</Tex> a second. The wait passes <Tex>{"t"}</Tex> seconds when the
          first <Tex>{"nt"}</Tex> trials fail, with chance <Tex>{"(1 - \\lambda/n)^{nt} \\to e^{-\\lambda t}"}</Tex> as{" "}
          <Tex>{"n"}</Tex> grows: the geometric wait becomes an exponential one, and keeps its memorylessness.
        </p>
      </Example>
      <Check>
        <p>
          A bulb lasts an exponential time with mean 1000 hours. What fraction of bulbs outlast 2000 hours? A bulb has
          already burnt for 500 hours: what is the chance it lasts at least 1000 more?
        </p>
        <Answer>
          <p>
            The rate is <Tex>{"\\lambda = 1/1000"}</Tex>, so <Tex>{"P(X > 2000) = e^{-2} \\approx 0.135"}</Tex>. By
            memorylessness the 500 hours are forgotten: <Tex>{"P(X > 1000) = e^{-1} \\approx 0.368"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pc-exponential" />

      <h2 className="text-h4">The normal distribution</h2>
      <Definition term="Normal distribution">
        <p>
          <Tex>{"X \\sim N(\\mu, \\sigma^2)"}</Tex> has density
        </p>
        <TexBlock>{"f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}}\\, e^{-(x - \\mu)^2 / (2\\sigma^2)},"}</TexBlock>
        <p>
          a bell centred on <Tex>{"\\mu"}</Tex> whose width is set by <Tex>{"\\sigma"}</Tex>. Its mean is{" "}
          <Tex>{"\\mu"}</Tex> and its variance <Tex>{"\\sigma^2"}</Tex>, as you will prove below. The{" "}
          <em>standard normal</em> <Tex>{"Z \\sim N(0, 1)"}</Tex> has density{" "}
          <Tex>{"\\varphi(z) = e^{-z^2/2}/\\sqrt{2\\pi}"}</Tex> and CDF <Tex>{"\\Phi"}</Tex>, which has no formula in
          elementary functions and is read from a table or computed.
        </p>
      </Definition>
      <Theorem name="Standardising">
        <p>
          If <Tex>{"X \\sim N(\\mu, \\sigma^2)"}</Tex>, then <Tex>{"Z = (X - \\mu)/\\sigma \\sim N(0, 1)"}</Tex>, and so{" "}
          <Tex>{"P(X \\le x) = \\Phi\\big(\\tfrac{x - \\mu}{\\sigma}\\big)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"P(Z \\le z) = P(X \\le \\mu + \\sigma z) = \\int_{-\\infty}^{\\mu + \\sigma z} f(x)\\, dx"}</Tex>.
          Substitute <Tex>{"x = \\mu + \\sigma t"}</Tex>, so <Tex>{"dx = \\sigma\\, dt"}</Tex> and the upper limit
          becomes <Tex>{"z"}</Tex>: the integral is <Tex>{"\\int_{-\\infty}^{z} \\varphi(t)\\, dt = \\Phi(z)"}</Tex>.
        </p>
      </Proof>
      <Principle name="Reading the normal">
        <p>
          By symmetry <Tex>{"\\Phi(-z) = 1 - \\Phi(z)"}</Tex>. About 68 per cent of a normal lies within one standard
          deviation of the mean, 95 per cent within two (1.96 exactly), and 99.7 per cent within three. A few values:{" "}
          <Tex>{"\\Phi(1) \\approx 0.8413"}</Tex>, <Tex>{"\\Phi(1.645) \\approx 0.95"}</Tex>,{" "}
          <Tex>{"\\Phi(2) \\approx 0.9772"}</Tex>.
        </p>
      </Principle>
      <Example name="Heights">
        <p>
          Heights are <Tex>{"N(170, 7^2)"}</Tex> in centimetres. A height over 184 cm is{" "}
          <Tex>{"(184 - 170)/7 = 2"}</Tex> standard deviations up, so its chance is{" "}
          <Tex>{"1 - \\Phi(2) \\approx 0.023"}</Tex>.
        </p>
      </Example>
      <Interactive name="Density and area">
        <p className="text-body text-ink-secondary">
          Choose a law and drag the ends <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>. The shaded area under the density is the
          chance of landing between them, and the CDF below climbs by exactly that much.
        </p>
        <DensityArea />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"N(\\mu, \\sigma^2)"}</Tex> names the variance: <Tex>{"N(170, 49)"}</Tex> has standard deviation 7, and
          standardising divides by 7, not 49.
        </p>
      </Gap>
      <Check>
        <p>
          Marks in an exam are <Tex>{"N(60, 10^2)"}</Tex>. Above what mark are the top 2.5 per cent?
        </p>
        <Answer>
          <p>
            <Tex>{"\\Phi(1.96) \\approx 0.975"}</Tex>, so the cut-off is 1.96 standard deviations up:{" "}
            <Tex>{"60 + 1.96 \\times 10 = 79.6"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pc-normal" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pc-prove" />

      <Next>
        <NextLesson id="prob-joint">
          Two random variables at once: joint mass functions and densities, the marginals of each, the distribution of
          one given the other, and what makes two random variables independent.
        </NextLesson>
        <p>
          <strong className="font-medium">The central limit theorem.</strong> Sums of many independent variables,
          whatever their law, come out close to normal, which is why the normal is everywhere and why{" "}
          <Tex>{"\\Phi"}</Tex> answers questions about averages.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> Weights are started from uniform or normal draws,
          noise in a regression is modelled as normal, so that least squares is the most likely fit, and the time
          between requests to a server is modelled as exponential.
        </p>
      </Next>
    </>
  );
}
