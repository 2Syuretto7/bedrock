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
import { ScheduleCurves } from "@/components/viz/lazy";

/** Optimisation, lesson 4: mini-batches, the noise floor and learning-rate schedules. */
export default function Body() {
  return (
    <>
      <p>
        A training loss is an average over examples: <Tex>{"F(w) = \\frac1n\\sum_{i=1}^n f_i(w)"}</Tex>. Its gradient is
        an average too, and with a million examples one exact step reads all million. A pollster does not ask everyone.
        Neither need we.
      </p>

      <h2 className="text-h4">A gradient from a few examples</h2>
      <Definition term="Stochastic gradient descent">
        <p>
          At each step draw a <em>mini-batch</em> of <Tex>{"B"}</Tex> examples at random and step along its average
          gradient:
        </p>
        <TexBlock>
          {
            "\\begin{gathered} \\hat g = \\frac1B\\sum_{i \\in \\text{batch}}\\nabla f_i(w), \\\\[4pt] w \\leftarrow w - \\eta\\hat g. \\end{gathered}"
          }
        </TexBlock>
        <p>
          An <em>epoch</em> is enough steps to go once through the data: <Tex>{"n/B"}</Tex> of them.
        </p>
      </Definition>
      <Theorem name="Right on average, with a spread that falls with the batch">
        <p>
          Let <Tex>{"\\sigma^2 = \\frac1n\\sum_i\\|\\nabla f_i(w) - \\nabla F(w)\\|^2"}</Tex>. If the <Tex>{"B"}</Tex>{" "}
          examples are drawn independently and evenly, then <Tex>{"E[\\hat g] = \\nabla F(w)"}</Tex> and{" "}
          <Tex>{"E\\|\\hat g - \\nabla F(w)\\|^2 = \\sigma^2/B"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          One draw is <Tex>{"\\nabla f_i(w)"}</Tex> with probability <Tex>{"\\frac1n"}</Tex> each, so its mean is{" "}
          <Tex>{"\\frac1n\\sum_i\\nabla f_i(w) = \\nabla F(w)"}</Tex>, and by linearity so is the mean of{" "}
          <Tex>{"\\hat g"}</Tex>. The deviations of the <Tex>{"B"}</Tex> draws have mean 0 and are independent, so in{" "}
          <Tex>{"E\\|\\frac1B\\sum(\\text{deviations})\\|^2"}</Tex> every cross term is 0, and <Tex>{"B"}</Tex> terms of{" "}
          <Tex>{"\\sigma^2"}</Tex> are left, over <Tex>{"B^2"}</Tex>.
        </p>
      </Proof>
      <p>
        In practice the data are shuffled and cut into batches, which draws without replacement. The estimate is still
        unbiased, and its spread is a little smaller: <Tex>{"\\frac{\\sigma^2}{B}\\cdot\\frac{n - B}{n - 1}"}</Tex>,
        which is 0 when the batch is everything.
      </p>
      <Example name="Four examples">
        <p>
          Their slopes are 1, 3, 5 and 7, so the full slope is 4 and{" "}
          <Tex>{"\\sigma^2 = \\frac{9 + 1 + 1 + 9}{4} = 5"}</Tex>. Batches of 2 drawn with replacement have a mean
          squared error of 2.5, and without replacement <Tex>{"2.5 \\times \\frac23 \\approx 1.67"}</Tex>.
        </p>
      </Example>
      <Principle name="Scale the rate with the batch">
        <p>
          While <Tex>{"w"}</Tex> barely moves, <Tex>{"m"}</Tex> small steps with batches of <Tex>{"B"}</Tex> add up to
          about one step with all <Tex>{"mB"}</Tex> examples at <Tex>{"m"}</Tex> times the rate. So when the batch grows{" "}
          <Tex>{"m"}</Tex> times, try a rate <Tex>{"m"}</Tex> times larger. It fails once <Tex>{"\\eta"}</Tex> nears the
          limit that curvature sets.
        </p>
      </Principle>
      <Gap>
        <p>
          A batch 100 times larger costs 100 times the work, and its typical error is only 10 times smaller. That is why
          a small batch usually learns more for each example it reads. What pushes batches up is hardware that reads
          many examples at once.
        </p>
      </Gap>
      <Check>
        <p>
          To make the typical error of <Tex>{"\\hat g"}</Tex> three times smaller, how much larger must the batch be?
        </p>
        <Answer>
          <p>
            Nine times. The mean squared error falls like <Tex>{"1/B"}</Tex>, so the typical error falls like{" "}
            <Tex>{"1/\\sqrt B"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="sgd-batches" />

      <h2 className="text-h4">The noise floor</h2>
      <p>
        Near the minimum the true gradient dies away, and the noise does not. Take{" "}
        <Tex>{"f(w) = \\frac\\lambda2w^2"}</Tex> with a gradient <Tex>{"\\lambda w + \\xi"}</Tex>, where{" "}
        <Tex>{"\\xi"}</Tex> is fresh noise with mean 0 and variance <Tex>{"\\sigma^2"}</Tex> each step. Then{" "}
        <Tex>{"w_{k+1} = (1 - \\eta\\lambda)w_k - \\eta\\xi_k"}</Tex>, and as <Tex>{"\\xi_k"}</Tex> is independent of{" "}
        <Tex>{"w_k"}</Tex>,
      </p>
      <TexBlock>{"E[w_{k+1}^2] = (1 - \\eta\\lambda)^2E[w_k^2] + \\eta^2\\sigma^2."}</TexBlock>
      <p>
        The first part shrinks and the second is added afresh every step. They balance at{" "}
        <Tex>{"E[w^2] = \\dfrac{\\eta\\sigma^2}{\\lambda(2 - \\eta\\lambda)}"}</Tex>, about{" "}
        <Tex>{"\\dfrac{\\eta\\sigma^2}{2\\lambda}"}</Tex> for a small rate. No number of steps gets below it.
      </p>
      <Theorem name="Convergence to a noise floor">
        <p>
          Let <Tex>{"f"}</Tex> be <Tex>{"L"}</Tex>-smooth and <Tex>{"\\mu"}</Tex>-strongly convex, and let every step
          use an unbiased gradient whose mean squared error is at most <Tex>{"\\sigma^2"}</Tex>. For{" "}
          <Tex>{"0 < \\eta \\le 1/L"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &E[f(w_k)] - f^* \\\\ &\\quad \\le (1 - \\eta\\mu)^k(f(w_0) - f^*) \\\\ &\\qquad + \\frac{\\eta L\\sigma^2}{2\\mu}. \\end{aligned}"
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Put <Tex>{"w^+ = w - \\eta\\hat g"}</Tex> into the quadratic upper bound and average over the draw. As{" "}
          <Tex>{"E[\\hat g] = \\nabla f(w)"}</Tex> and{" "}
          <Tex>{"E\\|\\hat g\\|^2 \\le \\|\\nabla f(w)\\|^2 + \\sigma^2"}</Tex>, we get{" "}
          <Tex>
            {"E[f(w^+)] \\le f(w) - \\eta\\|\\nabla f(w)\\|^2 + \\frac{L\\eta^2}{2}(\\|\\nabla f(w)\\|^2 + \\sigma^2)"}
          </Tex>
          . Since <Tex>{"L\\eta \\le 1"}</Tex>, this is at most{" "}
          <Tex>{"f(w) - \\frac\\eta2\\|\\nabla f(w)\\|^2 + \\frac{L\\eta^2\\sigma^2}{2}"}</Tex>. Strong convexity gives{" "}
          <Tex>{"\\|\\nabla f(w)\\|^2 \\ge 2\\mu(f(w) - f^*)"}</Tex>. So the expected error <Tex>{"a_k"}</Tex> satisfies{" "}
          <Tex>{"a_{k+1} \\le (1 - \\eta\\mu)a_k + \\frac{L\\eta^2\\sigma^2}{2}"}</Tex>. Unrolling, the added terms form
          a geometric sum of at most{" "}
          <Tex>{"\\frac{1}{\\eta\\mu}\\cdot\\frac{L\\eta^2\\sigma^2}{2} = \\frac{\\eta L\\sigma^2}{2\\mu}"}</Tex>.
        </p>
      </Proof>
      <Principle name="Two forces on one rate">
        <p>
          A large <Tex>{"\\eta"}</Tex> forgets the start quickly and settles high. A small one settles low and takes
          long to get there. So start large and shrink it. Robbins and Monro&apos;s conditions say how:{" "}
          <Tex>{"\\sum\\eta_k = \\infty"}</Tex>, so that the steps can reach any distance, and{" "}
          <Tex>{"\\sum\\eta_k^2 < \\infty"}</Tex>, so that the noise they add is finite. <Tex>{"\\eta_k = c/k"}</Tex>{" "}
          meets both.
        </p>
      </Principle>
      <Example name="A mean you already know">
        <p>
          Minimise the average of <Tex>{"\\frac12(w - x_i)^2"}</Tex>, reading one <Tex>{"x_k"}</Tex> a step with{" "}
          <Tex>{"\\eta_k = \\frac1k"}</Tex>. Then <Tex>{"w_k = w_{k-1} - \\frac1k(w_{k-1} - x_k)"}</Tex> is exactly the
          running mean of the first <Tex>{"k"}</Tex> values. Its mean squared error is <Tex>{"\\sigma^2/k"}</Tex>, which
          has no floor.
        </p>
      </Example>
      <p>
        A larger batch lowers the floor as well, since it divides <Tex>{"\\sigma^2"}</Tex>. And if one <Tex>{"w"}</Tex>{" "}
        fits every example perfectly, every <Tex>{"\\nabla f_i"}</Tex> is 0 there: near it the noise dies away with the
        error, and a fixed rate can go all the way.
      </p>
      <Check>
        <p>
          In the theorem, the rate is halved. What happens to the floor, and to the number of steps needed to forget the
          start?
        </p>
        <Answer>
          <p>
            The floor halves, as it is in proportion to <Tex>{"\\eta"}</Tex>. The factor <Tex>{"1 - \\eta\\mu"}</Tex>{" "}
            moves twice as near to 1, so forgetting the start takes about twice as many steps.
          </p>
        </Answer>
      </Check>
      <Slot id="sgd-noise" />

      <h2 className="text-h4">Learning-rate schedules</h2>
      <Definition term="Schedules">
        <p>
          A <em>schedule</em> gives the rate <Tex>{"\\eta_k"}</Tex> for each step <Tex>{"k"}</Tex> of a run of{" "}
          <Tex>{"T"}</Tex> steps with peak <Tex>{"\\eta_{\\max}"}</Tex>:
        </p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>
            <em>warm-up</em> climbs in a straight line, <Tex>{"\\eta_k = \\eta_{\\max}\\,k/W"}</Tex>, over the first{" "}
            <Tex>{"W"}</Tex> steps;
          </li>
          <li>
            <em>step decay</em> multiplies the rate by a factor <Tex>{"\\gamma"}</Tex> every <Tex>{"s"}</Tex> steps,{" "}
            <Tex>{"\\eta_k = \\eta_{\\max}\\,\\gamma^{\\lfloor k/s\\rfloor}"}</Tex>;
          </li>
          <li>
            <em>cosine decay</em> falls to <Tex>{"\\eta_{\\min}"}</Tex> along half a wave.
          </li>
        </ul>
        <TexBlock>
          {
            "\\begin{aligned} \\eta_k = \\eta_{\\min} &+ \\frac{\\eta_{\\max} - \\eta_{\\min}}{2} \\\\ &\\times \\left(1 + \\cos\\frac{\\pi k}{T}\\right). \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <p>
        Cosine decay lingers near its peak, where the ground is covered, falls fastest half-way, and lingers again near
        the end, where the run settles onto a lower and lower floor. Warm-up is for the other end. At random initial
        weights the curvature is often high and the gradients large, so a rate that will suit the rest of the run can
        throw the first steps far away. Large language models usually warm up over a small share of the run, then decay
        along a cosine to a tenth of the peak or less.
      </p>
      <Interactive name="Noise under a schedule">
        <p className="text-body text-ink-secondary">
          One weight starts at a distance 10 from the minimum of <Tex>{"\\frac12w^2"}</Tex>, and each gradient has noise
          of variance <Tex>{"1/B"}</Tex>. The curve is the exact mean squared error, on a log scale. Compare a constant
          rate with one that decays, then change the peak and the batch.
        </p>
        <ScheduleCurves />
      </Interactive>
      <Gap>
        <p>
          With warm-up, count the cosine from the end of the warm-up, not from step 0: use <Tex>{"k - W"}</Tex> in place
          of <Tex>{"k"}</Tex> and <Tex>{"T - W"}</Tex> in place of <Tex>{"T"}</Tex>. Otherwise the rate jumps down where
          the two meet.
        </p>
      </Gap>
      <Check>
        <p>
          A cosine takes a rate of 0.8 down to 0 in 400 steps. Where does it stand at the very end, and where after 200?
        </p>
        <Answer>
          <p>
            At the end, <Tex>{"\\cos\\pi = -1"}</Tex> and the rate is 0. After 200, <Tex>{"\\cos\\frac\\pi2 = 0"}</Tex>{" "}
            and it is half the peak, 0.4.
          </p>
        </Answer>
      </Check>
      <Slot id="sgd-schedules" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sgd-prove" />

      <Next>
        <NextLesson id="opt-adaptive">
          One rate for every weight is a compromise. Some weights see large gradients at every step and others a small
          one now and then, so give each its own step size, measured from its own past.
        </NextLesson>
        <p>
          <strong className="font-medium">Averaging the weights.</strong> The last iterate jitters about the minimum,
          and the mean of many iterates jitters far less. Averaged weights are often the ones a model is served with.
        </p>
        <p>
          <strong className="font-medium">Distributed training.</strong> Many machines each take a share of a batch and
          average their gradients. The arithmetic of <Tex>{"\\sigma^2/B"}</Tex> says when more machines stop helping.
        </p>
      </Next>
    </>
  );
}
