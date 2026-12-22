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
import { Tex } from "@/components/maths/tex";
import { TwoWeights } from "@/components/viz/lazy";

/** Optimisation, lesson 9: saddle points, symmetries, and flat and sharp minima. */
export default function Body() {
  return (
    <>
      <p>
        Multiply two weights together, as any network with two layers does, and convexity is gone. Nothing now promises
        that descent finds the best point, or that one exists alone. Yet networks train. The reasons lie in the shape of
        the ground: where it is flat, which way it falls away, and how wide its valleys are.
      </p>

      <h2 className="text-h4">Mostly saddles</h2>
      <p>
        At a critical point the gradient is 0, and the signs of the Hessian&apos;s eigenvalues say what kind it is. A
        minimum needs all <Tex>{"n"}</Tex> of them to be at least 0, and one negative eigenvalue is enough for a way
        down.
      </p>
      <Principle name="Why bad minima are rare">
        <p>
          Suppose, as a rough picture, that each eigenvalue at a critical point high up were positive or negative by the
          toss of a coin. All <Tex>{"n"}</Tex> would be positive with chance <Tex>{"2^{-n}"}</Tex>: one in a thousand
          for <Tex>{"n = 10"}</Tex>, and never in practice for a million weights. Real Hessians are not coins, but
          studies of networks find the same pattern. Critical points with a high loss are nearly always saddles, and
          those with few or no negative eigenvalues have a low loss.
        </p>
      </Principle>
      <Theorem name="Descent leaves a saddle">
        <p>
          Let <Tex>{"f(x) = \\frac12x^{\\mathsf T}Hx"}</Tex> with <Tex>{"H"}</Tex> symmetric. Along an eigenvector with
          eigenvalue <Tex>{"\\lambda < 0"}</Tex>, each step of descent multiplies the coordinate by{" "}
          <Tex>{"1 + \\eta|\\lambda| > 1"}</Tex>. So descent can converge to the saddle at 0 only from starts with no
          part at all along any such eigenvector.
        </p>
      </Theorem>
      <Proof>
        <p>
          The step is <Tex>{"x \\leftarrow (I - \\eta H)x"}</Tex>, which multiplies the coordinate along the eigenvector
          by <Tex>{"1 - \\eta\\lambda = 1 + \\eta|\\lambda|"}</Tex>. If the coordinate starts at <Tex>{"c \\ne 0"}</Tex>
          , its size after <Tex>{"k"}</Tex> steps is <Tex>{"|c|(1 + \\eta|\\lambda|)^k"}</Tex>, which grows without
          limit.
        </p>
      </Proof>
      <Example name="Two weights in a row">
        <p>
          A network <Tex>{"x \\mapsto abx"}</Tex> should learn to copy its input. Its loss is{" "}
          <Tex>{"f(a, b) = \\frac12(ab - 1)^2"}</Tex>, with gradient <Tex>{"\\big(b(ab - 1),\\ a(ab - 1)\\big)"}</Tex>.
          That is 0 where <Tex>{"ab = 1"}</Tex>, the global minima, and at <Tex>{"(0, 0)"}</Tex>, where the Hessian has
          0 on its diagonal and <Tex>{"-1"}</Tex> off it. Its eigenvalues are 1 and <Tex>{"-1"}</Tex>: a saddle, and the
          only critical point that is not a global minimum.
        </p>
      </Example>
      <Gap>
        <p>
          Leaving is sure, but not quick. From a distance <Tex>{"\\delta"}</Tex> along the way down it takes about{" "}
          <Tex>{"\\frac{\\ln(1/\\delta)}{\\ln(1 + \\eta|\\lambda|)}"}</Tex> steps to get to a distance of 1. A small{" "}
          <Tex>{"|\\lambda|"}</Tex> makes that a long plateau, which on a loss curve looks just like the end of
          training. The noise of mini-batches helps, as it keeps pushing the point off the flat directions.
        </p>
      </Gap>
      <p>
        Second-order methods need more care. Plain Newton heads straight for the saddle, since it goes to wherever the
        gradient is 0. BFGS needs <Tex>{"y^{\\mathsf T}s > 0"}</Tex>, which fails where the curvature is negative. A
        line search still helps, as it only asks for a direction that goes down.
      </p>
      <Check>
        <p>
          Weights are never started at exactly 0. In the example above, what would descent do from <Tex>{"(0, 0)"}</Tex>
          ?
        </p>
        <Answer>
          <p>
            Nothing, for ever: the gradient there is <Tex>{"(0, 0)"}</Tex>. Any small random start has some part along
            the way down, and leaves.
          </p>
        </Answer>
      </Check>
      <Slot id="nc-saddles" />

      <h2 className="text-h4">Valleys, not points</h2>
      <Principle name="Symmetries">
        <p>
          Many settings of the weights compute the same function. Swapping two hidden units, with all their weights,
          changes nothing, so a layer of <Tex>{"k"}</Tex> units has <Tex>{"k!"}</Tex> copies of every solution. With{" "}
          <Tex>{"\\operatorname{relu}(z) = \\max(z, 0)"}</Tex>, a unit <Tex>{"a\\operatorname{relu}(bx)"}</Tex> stays
          the same when <Tex>{"a"}</Tex> is multiplied by any <Tex>{"c > 0"}</Tex> and <Tex>{"b"}</Tex> divided by it.
          So minima come in continuous families, and along a family the Hessian has the eigenvalue 0.
        </p>
      </Principle>
      <p>
        In the example the minima fill both branches of the curve <Tex>{"ab = 1"}</Tex>. In large networks it goes
        further. Two solutions trained from different starts can usually be joined by a curved path along which the loss
        stays low, and often by a nearly straight one, once the units of one network are put in the order that best
        matches the other. This is called <em>mode connectivity</em>.
      </p>
      <Check>
        <p>
          A network computes <Tex>{"a_1\\operatorname{relu}(b_1x) + a_2\\operatorname{relu}(b_2x)"}</Tex> with{" "}
          <Tex>{"(a_1, b_1) = (2, 3)"}</Tex> and <Tex>{"(a_2, b_2) = (1, 5)"}</Tex>. Give two other settings that
          compute the same function.
        </p>
        <Answer>
          <p>
            Swap the units: <Tex>{"(1, 5)"}</Tex> and <Tex>{"(2, 3)"}</Tex>. Or rescale one: <Tex>{"(4, 1.5)"}</Tex> and{" "}
            <Tex>{"(1, 5)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="nc-symmetry" />

      <h2 className="text-h4">Flat and sharp</h2>
      <Definition term="Sharpness">
        <p>
          The <em>sharpness</em> of a minimum is the largest eigenvalue of the Hessian there,{" "}
          <Tex>{"\\lambda_{\\max}(H)"}</Tex>: how steeply the ground rises in its steepest direction.
        </p>
      </Definition>
      <Example name="The two-weight valley">
        <p>
          Where <Tex>{"ab = 1"}</Tex>, the Hessian of <Tex>{"\\frac12(ab - 1)^2"}</Tex> has diagonal <Tex>{"b^2"}</Tex>{" "}
          and <Tex>{"a^2"}</Tex>, and 1 off the diagonal. Its determinant is <Tex>{"a^2b^2 - 1 = 0"}</Tex> and its trace{" "}
          <Tex>{"a^2 + b^2"}</Tex>, so its eigenvalues are 0, along the valley, and <Tex>{"a^2 + b^2"}</Tex>, across it.
          The flattest minima are <Tex>{"(1, 1)"}</Tex> and <Tex>{"(-1, -1)"}</Tex>, with sharpness 2. At{" "}
          <Tex>{"(5, 0.2)"}</Tex> it is 25.04, for the very same function of <Tex>{"x"}</Tex>.
        </p>
      </Example>
      <Principle name="The rate chooses the valley">
        <p>
          Near a minimum descent multiplies the error in the sharpest direction by{" "}
          <Tex>{"1 - \\eta\\lambda_{\\max}"}</Tex>, so it can settle only where{" "}
          <Tex>{"\\lambda_{\\max} \\le \\frac2\\eta"}</Tex>. Anything sharper throws it out. A larger rate can only rest
          somewhere flatter.
        </p>
      </Principle>
      <Interactive name="Where will it settle?">
        <p className="text-body text-ink-secondary">
          The loss is <Tex>{"\\frac12(ab - 1)^2"}</Tex>, and the thick curve is its valley of minima. Start near the
          saddle and watch the wait. Then start unbalanced, and raise <Tex>{"\\eta"}</Tex> until the sharp end of the
          valley will not hold the point.
        </p>
        <TwoWeights />
      </Interactive>
      <p>
        Something stranger happens when a real network is trained on its full data at a fixed rate. Sharpness climbs as
        training goes on, until it reaches about <Tex>{"\\frac2\\eta"}</Tex>, and then stays near it, while the loss
        goes on falling in a jagged line. Descent lives at the <em>edge of stability</em>, where the theorem of{" "}
        <Tex>{"\\eta \\le \\frac1L"}</Tex> no longer applies.
      </p>
      <Principle name="Does flat mean good?">
        <p>
          A flat minimum moves little when the data change a little, so it ought to do better on new data, and flat
          minima often do. Methods such as sharpness-aware minimisation look for them on purpose, by taking the gradient
          a short step uphill. But the example is a warning: rescaling changes sharpness as much as you like and the
          function not at all. So sharpness alone cannot be the cause.
        </p>
      </Principle>
      <Gap>
        <p>
          Runs with small batches tend to end flatter and to generalise better. They also take more steps for each
          epoch, and usually have other settings changed with them. To say which of these matters, change one at a time,
          over many random seeds: an experiment, with the confounders held fixed.
        </p>
      </Gap>
      <p>
        The rest of the module still works here. The descent bound, momentum, noise floors and adaptive steps never
        needed one global minimum to be useful, and weight decay picks the balanced end of a valley. What is lost is the
        guarantee of the best point. What replaces it is a landscape with many points nearly as good.
      </p>
      <Check>
        <p>
          Descent on <Tex>{"\\frac12(ab - 1)^2"}</Tex> runs with <Tex>{"\\eta = 1.2"}</Tex>. At which minima can it
          settle?
        </p>
        <Answer>
          <p>
            None. <Tex>{"\\frac{2}{1.2} \\approx 1.67"}</Tex>, and every minimum has a sharpness of at least 2.
          </p>
        </Answer>
      </Check>
      <Slot id="nc-sharp" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="nc-prove" />

      <Next>
        <NextLesson id="sql-relational">
          The runs you train leave records behind, and a database keeps them. A first look at tables, keys and queries.
        </NextLesson>
        <p>
          <strong className="font-medium">Training networks.</strong> Initialisation, normalising layers and residual
          connections all change the ground before a step is taken: they keep curvature moderate and saddles escapable,
          so that one rate can serve a whole network.
        </p>
        <p>
          <strong className="font-medium">Losses from probability.</strong> The loss most networks minimise,
          cross-entropy, is a measure of surprise. Information theory says what its least value is, and why it is not 0.
        </p>
        <p>
          <strong className="font-medium">Joining models.</strong> Because solutions are connected, the weights of
          several fine-tuned models can often be averaged into one that is better than any of them.
        </p>
      </Next>
    </>
  );
}
