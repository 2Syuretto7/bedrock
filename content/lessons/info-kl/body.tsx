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
import { KlFit } from "@/components/viz/lazy";

/** Information theory, lesson 3: KL divergence, cross-entropy as a loss, and the two ways round. */
export default function Body() {
  return (
    <>
      <p>
        A forecaster believes <Tex>{"q"}</Tex>, but the weather follows <Tex>{"p"}</Tex>. Each day they are surprised by{" "}
        <Tex>{"\\log\\frac1q"}</Tex>, when someone who knew the truth would have been surprised by{" "}
        <Tex>{"\\log\\frac1p"}</Tex>. The average gap is the price of being wrong.
      </p>

      <h2 className="text-h4">The price of a wrong belief</h2>
      <Definition term="KL divergence">
        <p>
          The <em>Kullback–Leibler divergence</em> of <Tex>{"q"}</Tex> from <Tex>{"p"}</Tex>, for two distributions on
          the same values, is
        </p>
        <TexBlock>{"D(p \\| q) = \\sum_x p(x)\\log\\frac{p(x)}{q(x)}."}</TexBlock>
        <p>
          Values with <Tex>{"p(x) = 0"}</Tex> add nothing. If <Tex>{"q(x) = 0"}</Tex> somewhere that{" "}
          <Tex>{"p(x) > 0"}</Tex>, it is infinite.
        </p>
      </Definition>
      <p>
        The average is taken over <Tex>{"p"}</Tex>, the truth, as that is what decides how often each value turns up.
      </p>
      <Example name="A fair coin, thought to be loaded">
        <p>
          Let <Tex>{"p = (\\frac12, \\frac12)"}</Tex> and <Tex>{"q = (\\frac14, \\frac34)"}</Tex>. Then{" "}
          <Tex>{"D(p \\| q) = \\frac12\\log 2 + \\frac12\\log\\frac23 \\approx 0.208"}</Tex> bits a toss. The other way
          round, <Tex>{"D(q \\| p) = \\frac14\\log\\frac12 + \\frac34\\log\\frac32 \\approx 0.189"}</Tex>.
        </p>
      </Example>
      <Theorem name="Gibbs' inequality">
        <p>
          <Tex>{"D(p \\| q) \\ge 0"}</Tex>, with equality exactly when <Tex>{"p = q"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          If the divergence is infinite there is nothing to prove. Otherwise sum over the values with{" "}
          <Tex>{"p(x) > 0"}</Tex>, and use <Tex>{"\\ln t \\le t - 1"}</Tex> once more:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &{-D(p \\| q)} \\\\ &\\quad = \\sum_x p(x)\\log\\frac{q(x)}{p(x)} \\\\ &\\quad \\le \\frac{1}{\\ln 2}\\sum_x p(x)\\left(\\frac{q(x)}{p(x)} - 1\\right) \\\\ &\\quad = \\frac{1}{\\ln 2}\\left(\\sum_x q(x) - 1\\right) \\le 0. \\end{aligned}"
          }
        </TexBlock>
        <p>
          Equality in the first step needs <Tex>{"q(x) = p(x)"}</Tex> for each of those values. They then add to 1, so{" "}
          <Tex>{"q"}</Tex> has nothing left for any other value, and <Tex>{"q = p"}</Tex>.
        </p>
      </Proof>
      <p>
        You have already proved two cases of this. With <Tex>{"q"}</Tex> uniform over <Tex>{"n"}</Tex> values,{" "}
        <Tex>{"D(p \\| q) = \\log n - H(p)"}</Tex>, which is why entropy is at most <Tex>{"\\log n"}</Tex>. And
        conditioning never raises entropy because <Tex>{"H(X) - H(X \\mid Y)"}</Tex> is the divergence of{" "}
        <Tex>{"p(x)p(y)"}</Tex> from <Tex>{"p(x, y)"}</Tex>.
      </p>
      <Principle name="Divergence as evidence">
        <p>
          Watch independent draws from <Tex>{"p"}</Tex>, and after each add <Tex>{"\\log\\frac{p(x)}{q(x)}"}</Tex> to a
          score. The score is the log of the likelihood ratio, the evidence for <Tex>{"p"}</Tex> against{" "}
          <Tex>{"q"}</Tex>. It grows by <Tex>{"D(p \\| q)"}</Tex> a draw on average, so by the law of large numbers it
          is about <Tex>{"n\\,D(p \\| q)"}</Tex> after <Tex>{"n"}</Tex> draws. A small divergence means the two are hard
          to tell apart.
        </p>
      </Principle>
      <Gap>
        <p>
          It is not a distance. <Tex>{"D(p \\| q)"}</Tex> and <Tex>{"D(q \\| p)"}</Tex> differ, and a detour through a
          third distribution can be shorter than the straight road. Say which way round you mean.
        </p>
      </Gap>
      <Check>
        <p>
          A model gives chance 0 to a word that does turn up now and then. What is the divergence of the model from the
          truth, and why does a model that ends in a softmax avoid this?
        </p>
        <Answer>
          <p>
            Infinite, however rare the word is. A softmax divides positive numbers <Tex>{"e^{z}"}</Tex> by their sum, so
            it never gives exactly 0.
          </p>
        </Answer>
      </Check>
      <Slot id="kl-divergence" />

      <h2 className="text-h4">Cross-entropy</h2>
      <p>
        Training cannot use <Tex>{"D(p \\| q)"}</Tex> directly, as nobody knows <Tex>{"p(x)"}</Tex>. It can use the
        surprise the model feels, which needs only <Tex>{"q"}</Tex> and some data.
      </p>
      <Definition term="Cross-entropy">
        <p>
          The <em>cross-entropy</em> of <Tex>{"q"}</Tex> when the truth is <Tex>{"p"}</Tex> is its average surprise,{" "}
          <Tex>{"H(p, q) = \\sum_x p(x)\\log\\frac{1}{q(x)}"}</Tex>.
        </p>
      </Definition>
      <Theorem name="What the loss is made of">
        <p>
          <Tex>{"H(p, q) = H(p) + D(p \\| q)"}</Tex>. So it is at least <Tex>{"H(p)"}</Tex>, and reaches it only at{" "}
          <Tex>{"q = p"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\log\\frac{1}{q(x)} = \\log\\frac{1}{p(x)} + \\log\\frac{p(x)}{q(x)}"}</Tex>. Average both sides over{" "}
          <Tex>{"p"}</Tex>. The rest is Gibbs&apos; inequality.
        </p>
      </Proof>
      <Principle name="Training by likelihood">
        <p>
          Give a model <Tex>{"q_\\theta"}</Tex> the data <Tex>{"x_1, \\dots, x_N"}</Tex>. Its loss is the average of{" "}
          <Tex>{"\\log\\frac{1}{q_\\theta(x_i)}"}</Tex>, the negative log-likelihood divided by <Tex>{"N"}</Tex>. That
          is <Tex>{"H(\\hat p, q_\\theta)"}</Tex>, where <Tex>{"\\hat p(x)"}</Tex> is the share of the data equal to{" "}
          <Tex>{"x"}</Tex>. So three aims are one: the most likelihood, the least cross-entropy and the least{" "}
          <Tex>{"D(\\hat p \\| q_\\theta)"}</Tex>.
        </p>
      </Principle>
      <Example name="A next-token model">
        <p>
          In some context the next token is <Tex>{"a"}</Tex>, <Tex>{"b"}</Tex> or <Tex>{"c"}</Tex> with chances{" "}
          <Tex>{"\\frac12, \\frac14, \\frac14"}</Tex>, and a model says <Tex>{"\\frac14, \\frac14, \\frac12"}</Tex>. Its
          loss is <Tex>{"\\frac12 \\cdot 2 + \\frac14 \\cdot 2 + \\frac14 \\cdot 1 = 1.75"}</Tex> bits. The truth has
          entropy 1.5, so better training can win back 0.25 bits and no more.
        </p>
      </Example>
      <p>
        This is why a loss curve does not fall to 0. Its floor is the entropy of the data, and only the part above the
        floor says anything about the model. A loss of 0 on the training data means that the model has learnt the
        examples by heart, as when every context there is followed by one token only.
      </p>
      <Gap>
        <p>
          <Tex>{"H(p, q)"}</Tex> looks like the joint entropy <Tex>{"H(X, Y)"}</Tex>, and means something else. One
          takes two distributions of the same variable, the other two variables.
        </p>
      </Gap>
      <Check>
        <p>
          One model says that every one of 50,000 tokens is equally likely, whatever the context. What is its loss, and
          does it depend on the text?
        </p>
        <Answer>
          <p>
            <Tex>{"\\log 50000 \\approx 15.6"}</Tex> bits, or 10.8 nats, on any text at all, since every token has the
            same surprise. A new language model starts training at about this loss.
          </p>
        </Answer>
      </Check>
      <Slot id="kl-cross" />

      <h2 className="text-h4">Which way round</h2>
      <p>
        If the model can match the truth exactly, both divergences are 0 there and the order does not matter. When it
        cannot, the two orders forgive different mistakes.
      </p>
      <Example name="Three values">
        <p>
          Let <Tex>{"p = (\\frac12, \\frac12, 0)"}</Tex>. A <Tex>{"q"}</Tex> of <Tex>{"(1, 0, 0)"}</Tex> misses a value
          that happens: <Tex>{"D(p \\| q) = \\infty"}</Tex>, but <Tex>{"D(q \\| p) = 1"}</Tex>. A <Tex>{"q"}</Tex> of{" "}
          <Tex>{"(\\frac13, \\frac13, \\frac13)"}</Tex> allows a value that never happens:{" "}
          <Tex>{"D(p \\| q) \\approx 0.585"}</Tex>, but <Tex>{"D(q \\| p) = \\infty"}</Tex>.
        </p>
      </Example>
      <Principle name="Cover, or settle">
        <p>
          The <em>forward</em> divergence <Tex>{"D(p \\| q)"}</Tex> averages over the truth. It punishes a{" "}
          <Tex>{"q"}</Tex> that is small where <Tex>{"p"}</Tex> is not, so the best <Tex>{"q"}</Tex> covers every peak
          of <Tex>{"p"}</Tex>, and the gaps between them too.
        </p>
        <p>
          The <em>reverse</em> divergence <Tex>{"D(q \\| p)"}</Tex> averages over the model. It punishes a{" "}
          <Tex>{"q"}</Tex> that puts chance where <Tex>{"p"}</Tex> has almost none, so the best <Tex>{"q"}</Tex> settles
          on one peak and leaves the others out.
        </p>
      </Principle>
      <Interactive name="One bell, two peaks">
        <p className="text-body text-ink-secondary">
          The target has two peaks and the model only one. Find the best bell for each divergence by hand, then check
          with the buttons. What does each one get wrong?
        </p>
        <KlFit />
      </Interactive>
      <p>
        Fitting a normal by the forward divergence has a simple answer. It is maximum likelihood, so the best normal has
        the mean and the variance of <Tex>{"p"}</Tex>, however little <Tex>{"p"}</Tex> looks like a bell.
      </p>
      <p>
        The reverse divergence has more than one place to stop. Put the two peaks side by side in a plane, and slide a
        narrow round bell about. Halfway between the peaks the gradient is 0. Along the line through them that point is
        a hilltop, and across the line it is the bottom of a valley, so it is a saddle. Descent leaves it for one peak
        or the other, and the start decides which.
      </p>
      <Principle name="Where each is used">
        <p>
          Forward needs samples from the truth, which is what a data set is, so models are trained with it. Reverse
          needs samples from the model, and only the shape of <Tex>{"p"}</Tex>: multiplying <Tex>{"p"}</Tex> by a
          constant shifts it by a constant. That suits posteriors whose total is unknown. It is also the penalty that
          keeps a model tuned by reinforcement learning close to the one it started from.
        </p>
      </Principle>
      <Check>
        <p>
          A model with room for only one kind of picture is trained by likelihood on photographs of cats and dogs. What
          would you expect it to draw, and what would the reverse divergence give instead?
        </p>
        <Answer>
          <p>
            Something between a cat and a dog, as it must cover both. The reverse divergence would give cats alone, or
            dogs alone, and look better while leaving half the truth out.
          </p>
        </Answer>
      </Check>
      <Slot id="kl-ways" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="kl-prove" />

      <Next>
        <NextLesson id="info-continuous">
          Measurements, weights and activations are not picked from a list. Carry entropy and divergence over to
          densities, and see which of their properties survive.
        </NextLesson>
        <p>
          <strong className="font-medium">Distillation.</strong> A small model can learn from a large one by matching
          its whole distribution over next tokens, not only the likeliest one. The loss is a KL divergence, and its
          direction is a choice.
        </p>
        <p>
          <strong className="font-medium">Reading a loss curve.</strong> Two models with losses of 1.9 and 1.8 bits a
          token may be far apart, if the floor is at 1.7. What you want to compare is the distance to the floor.
        </p>
      </Next>
    </>
  );
}
