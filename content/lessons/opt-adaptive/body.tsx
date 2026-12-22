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
import { AdaptivePaths } from "@/components/viz/lazy";

/** Optimisation, lesson 5: AdaGrad, RMSProp, Adam with bias correction, and AdamW. */
export default function Body() {
  return (
    <>
      <p>
        Curvature sets the safe learning rate, and curvature differs from weight to weight. A weight fed by a feature
        measured in thousands has huge gradients, and one fed by a rare word almost none. A single rate must be small
        enough for the first, and so it starves the second.
      </p>

      <h2 className="text-h4">A step size for each weight</h2>
      <Definition term="AdaGrad and RMSProp">
        <p>
          Both keep one more number <Tex>{"s"}</Tex> for every weight, starting at 0, that measures the size of its past
          gradients, and divide by its root. With <Tex>{"g"}</Tex> the weight&apos;s latest gradient and{" "}
          <Tex>{"\\varepsilon"}</Tex> a tiny number that prevents division by 0:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} \\text{AdaGrad: } s &\\leftarrow s + g^2 \\\\ \\text{RMSProp: } s &\\leftarrow \\rho s + (1 - \\rho)g^2 \\\\ \\text{then } w &\\leftarrow w - \\frac{\\eta\\,g}{\\sqrt s + \\varepsilon} \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <p>
        All of it is done weight by weight. AdaGrad&apos;s first step is <Tex>{"\\eta g/|g|"}</Tex>: it has length{" "}
        <Tex>{"\\eta"}</Tex>, however large or small the gradient is.
      </p>
      <Theorem name="Scale does not matter">
        <p>
          Take <Tex>{"\\varepsilon = 0"}</Tex>. If every gradient of one weight is multiplied by the same{" "}
          <Tex>{"c > 0"}</Tex>, neither method&apos;s steps for that weight change.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"s"}</Tex> is a sum of squared gradients with fixed weights, so it is multiplied by <Tex>{"c^2"}</Tex>{" "}
          and its root by <Tex>{"c"}</Tex>. The <Tex>{"c"}</Tex> above and the <Tex>{"c"}</Tex> below cancel.
        </p>
      </Proof>
      <Interactive name="Stretch the valley">
        <p className="text-body text-ink-secondary">
          The function is <Tex>{"\\frac12(ax^2 + y^2)"}</Tex>. Make <Tex>{"a"}</Tex> larger and watch what happens to
          plain descent, then to the adaptive methods.
        </p>
        <AdaptivePaths />
      </Interactive>
      <Principle name="Remember everything, or forget">
        <p>
          Under a steady gradient, AdaGrad&apos;s <Tex>{"s"}</Tex> grows like <Tex>{"t g^2"}</Tex>, so its{" "}
          <Tex>{"t"}</Tex>-th step is <Tex>{"\\eta/\\sqrt t"}</Tex>: a decaying schedule, one for each weight. A weight
          whose gradient is usually 0 keeps a large step for the day it is needed. But <Tex>{"s"}</Tex> never falls, so
          on a long run every step fades away. RMSProp&apos;s <Tex>{"s"}</Tex> is a running mean that forgets, and under
          a steady gradient its steps settle at length <Tex>{"\\eta"}</Tex>.
        </p>
      </Principle>
      <Check>
        <p>
          AdaGrad runs with <Tex>{"\\eta = 0.5"}</Tex> and no <Tex>{"\\varepsilon"}</Tex>, and a weight&apos;s first two
          gradients are 5 and 12. How long is the second step?
        </p>
        <Answer>
          <p>
            <Tex>{"s = 25 + 144 = 169"}</Tex>, so the step is <Tex>{"0.5 \\times \\frac{12}{13} \\approx 0.46"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ad-scale" />

      <h2 className="text-h4">Adam</h2>
      <Definition term="Adam">
        <p>
          Adam keeps two running means for each weight, of its gradient and of its square, both starting at 0. At step{" "}
          <Tex>{"t = 1, 2, \\dots"}</Tex>
        </p>
        <TexBlock>
          {
            "\\begin{aligned} m &\\leftarrow \\beta_1m + (1 - \\beta_1)g \\\\ v &\\leftarrow \\beta_2v + (1 - \\beta_2)g^2 \\end{aligned}"
          }
        </TexBlock>
        <TexBlock>
          {
            "\\begin{gathered} \\hat m = \\frac{m}{1 - \\beta_1^t}, \\quad \\hat v = \\frac{v}{1 - \\beta_2^t}, \\\\[4pt] w \\leftarrow w - \\frac{\\eta\\,\\hat m}{\\sqrt{\\hat v} + \\varepsilon}. \\end{gathered}"
          }
        </TexBlock>
        <p>
          The usual settings are <Tex>{"\\beta_1 = 0.9"}</Tex>, <Tex>{"\\beta_2 = 0.999"}</Tex> and{" "}
          <Tex>{"\\varepsilon = 10^{-8}"}</Tex>.
        </p>
      </Definition>
      <p>
        It is momentum on top and RMSProp underneath. The hats are the <em>bias correction</em>.
      </p>
      <Theorem name="Why the hats">
        <p>
          If the gradients <Tex>{"g_1, \\dots, g_t"}</Tex> all have the same mean <Tex>{"\\bar g"}</Tex>, then{" "}
          <Tex>{"E[m_t] = (1 - \\beta_1^t)\\,\\bar g"}</Tex>. So <Tex>{"\\hat m_t"}</Tex> has mean{" "}
          <Tex>{"\\bar g"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Unrolled, <Tex>{"m_t = (1 - \\beta_1)\\sum_{j=1}^t\\beta_1^{t-j}g_j"}</Tex>. Its mean is{" "}
          <Tex>{"(1 - \\beta_1)\\,\\bar g\\,(1 + \\beta_1 + \\dots + \\beta_1^{t-1})"}</Tex>, and the geometric sum is{" "}
          <Tex>{"\\frac{1 - \\beta_1^t}{1 - \\beta_1}"}</Tex>.
        </p>
      </Proof>
      <Example name="The first step, with and without">
        <p>
          With the correction, <Tex>{"\\hat m = g"}</Tex> and <Tex>{"\\hat v = g^2"}</Tex>, so the first step has length{" "}
          <Tex>{"\\eta"}</Tex>. Without it, <Tex>{"m = 0.1g"}</Tex> and <Tex>{"v = 0.001g^2"}</Tex>, and the step is{" "}
          <Tex>{"\\frac{0.1}{\\sqrt{0.001}}\\eta \\approx 3.2\\eta"}</Tex>. Both means start too small, but{" "}
          <Tex>{"v"}</Tex>&apos;s root is much further off, so the uncorrected steps would be largest when the least is
          known.
        </p>
      </Example>
      <Principle name="What sets the length of a step">
        <p>
          <Tex>{"|\\hat m|/\\sqrt{\\hat v}"}</Tex> is near 1 when a weight&apos;s gradients agree, and near 0 when they
          are mostly noise. So <Tex>{"\\eta"}</Tex> is roughly the longest move a weight makes in a step, and Adam makes
          it only where the gradients agree.
        </p>
      </Principle>
      <Gap>
        <p>
          Adam keeps two extra numbers for every weight, so the optimiser takes twice the memory of the weights
          themselves. And adapting does not remove the noise floor. At a fixed rate Adam jitters about a minimum too,
          and there are even convex problems on which it settles in the wrong place, so it is run with a schedule.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"\\beta_1 = 0.9"}</Tex>, and a weight&apos;s gradient is 8 at every step. What are <Tex>{"m_1"}</Tex>{" "}
          and <Tex>{"\\hat m_1"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"m_1 = 0.1 \\times 8 = 0.8"}</Tex>, and <Tex>{"\\hat m_1 = \\frac{0.8}{1 - 0.9} = 8"}</Tex>, the
            gradient itself.
          </p>
        </Answer>
      </Check>
      <Slot id="ad-adam" />

      <h2 className="text-h4">Weight decay, done apart</h2>
      <p>
        To keep weights small, add a penalty <Tex>{"\\frac\\lambda2\\|w\\|^2"}</Tex> to the loss. Its gradient is{" "}
        <Tex>{"\\lambda w"}</Tex>, so a step of plain descent becomes
      </p>
      <TexBlock>
        {
          "\\begin{aligned} w &\\leftarrow w - \\eta(\\nabla f(w) + \\lambda w) \\\\ &= (1 - \\eta\\lambda)w - \\eta\\nabla f(w). \\end{aligned}"
        }
      </TexBlock>
      <p>
        Every weight is shrunk by the same factor, which is called <em>weight decay</em>. For plain descent, the penalty
        and the decay are one and the same.
      </p>
      <Principle name="Not so for Adam">
        <p>
          Hand Adam the gradient <Tex>{"\\nabla f + \\lambda w"}</Tex>, and the <Tex>{"\\lambda w"}</Tex> is divided by{" "}
          <Tex>{"\\sqrt{\\hat v}"}</Tex> along with the rest. A weight with large gradients is then hardly decayed, and
          one with tiny gradients is decayed hard, whatever its size.
        </p>
      </Principle>
      <Definition term="AdamW">
        <p>Compute Adam&apos;s step from the loss alone, and decay the weights separately:</p>
        <TexBlock>
          {"w \\leftarrow w - \\eta\\left(\\frac{\\hat m}{\\sqrt{\\hat v} + \\varepsilon} + \\lambda w\\right)."}
        </TexBlock>
      </Definition>
      <Example name="A weight the loss ignores">
        <p>
          Let a weight&apos;s loss gradient be 0. Adam with the penalty sees <Tex>{"g = \\lambda w"}</Tex>, and its
          first step has length <Tex>{"\\eta"}</Tex>, however small <Tex>{"\\lambda"}</Tex> is. AdamW&apos;s step has
          length <Tex>{"\\eta\\lambda|w|"}</Tex>, and shrinks the weight by the factor <Tex>{"1 - \\eta\\lambda"}</Tex>,
          as intended.
        </p>
      </Example>
      <p>
        AdamW is the usual choice for training large language models. Biases and the gains of normalising layers are
        commonly left out of the decay.
      </p>
      <Check>
        <p>
          AdamW runs with <Tex>{"\\eta = 0.002"}</Tex> and <Tex>{"\\lambda = 0.05"}</Tex>. A weight&apos;s loss gradient
          is always 0. By what factor does the weight change over 10,000 steps?
        </p>
        <Answer>
          <p>
            <Tex>{"(1 - 0.0001)^{10000} \\approx e^{-1} \\approx 0.37"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ad-decay" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ad-prove" />

      <Next>
        <NextLesson id="opt-newton">
          Adam rescales each weight by itself, so it cannot help with a valley that runs diagonally. Newton&rsquo;s
          method rescales by the whole Hessian, reaches the bottom of a quadratic in one step, and pays for it in
          arithmetic.
        </NextLesson>
        <p>
          <strong className="font-medium">Sparse data.</strong> AdaGrad was made for features that are nearly always 0,
          such as the words of a vocabulary, and is still used to train tables of embeddings.
        </p>
        <p>
          <strong className="font-medium">Training language models.</strong> AdamW with a warm-up and a cosine decay is
          the recipe most open models report, with <Tex>{"\\beta_2"}</Tex> often lowered to 0.95.
        </p>
      </Next>
    </>
  );
}
