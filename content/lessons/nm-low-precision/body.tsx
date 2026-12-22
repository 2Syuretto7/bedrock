import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { LossScale } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 5: the short formats, mixed precision, and loss scaling. */
export default function Body() {
  return (
    <>
      <p>
        The time and energy of a large model go mostly into moving numbers about. A number of 16 bits moves twice as
        fast as one of 32 and takes half the memory. So the question is not whether to use fewer bits, but where.
      </p>

      <h2 className="text-h4">Range against precision</h2>
      <p>
        With the sign taken, the other bits are shared between the exponent and the fraction. Bits of exponent buy{" "}
        <em>range</em>: how large and how small a number may be. Bits of fraction buy <em>precision</em>: how close
        together the numbers are.
      </p>
      <Table
        label="The formats used in training"
        columns={["Format", "Exponent, fraction", "Largest", "Smallest normal", "Gap above 1"]}
        rows={[
          [
            "fp32",
            "8, 23",
            <Tex key="a">{"3.4 \\times 10^{38}"}</Tex>,
            <Tex key="b">{"1.2 \\times 10^{-38}"}</Tex>,
            <Tex key="c">{"2^{-23}"}</Tex>,
          ],
          [
            "bf16",
            "8, 7",
            <Tex key="a">{"3.4 \\times 10^{38}"}</Tex>,
            <Tex key="b">{"1.2 \\times 10^{-38}"}</Tex>,
            <Tex key="c">{"2^{-7}"}</Tex>,
          ],
          ["fp16", "5, 10", "65,504", <Tex key="b">{"6.1 \\times 10^{-5}"}</Tex>, <Tex key="c">{"2^{-10}"}</Tex>],
          ["fp8 E5M2", "5, 2", "57,344", <Tex key="b">{"6.1 \\times 10^{-5}"}</Tex>, <Tex key="c">{"2^{-2}"}</Tex>],
          ["fp8 E4M3", "4, 3", "448", "0.016", <Tex key="c">{"2^{-3}"}</Tex>],
        ]}
      />
      <p>
        fp16 has more digits, about three and a half against bf16&apos;s two and a half, but it overflows at 65,504.
        bf16 is fp32 with its last 16 bits cut off, so it has the same range and turning one into the other is almost
        free. For training, range has mattered more, and bf16 is the usual choice.
      </p>
      <p>
        With 8 bits there is no good choice for everything, so there are two. E4M3 has the finer steps and serves for
        weights and activations. E5M2 has the wider range and serves for gradients. E4M3 even gives up infinity: it uses
        those patterns for numbers.
      </p>
      <Principle name="Scale first, then store">
        <p>
          A narrow format works when the numbers put into it have been brought to a size it likes. So an 8-bit tensor
          comes with a scale, one fp32 number for the whole tensor or for each small block of it, chosen so that the
          largest entry just fits.
        </p>
      </Principle>
      <Check>
        <p>
          What does fp16 store for the number 5,000? Between <Tex>{"2^{12}"}</Tex> and <Tex>{"2^{13}"}</Tex> its numbers
          are 4 apart. And bf16, whose numbers there are 32 apart?
        </p>
        <Answer>
          <p>fp16 holds 5,000 exactly, as it is a multiple of 4. bf16 has 4,992 and 5,024 near by, and stores 4,992.</p>
        </Answer>
      </Check>
      <Slot id="lp-formats" />

      <h2 className="text-h4">Mixed precision</h2>
      <p>
        One step of training multiplies matrices, which are products and sums, and then nudges each weight by a little.
        The two need different things.
      </p>
      <p>
        <strong className="font-medium">Products are easy.</strong> The product of two fp16 numbers has at most{" "}
        <Tex>{"11 + 11 = 22"}</Tex> significant bits, so fp32 holds it exactly. The chip multiplies in 16 bits and adds
        up in 32. The rounding of the inputs is spread over thousands of terms and mostly averages out.
      </p>
      <p>
        <strong className="font-medium">Updates are hard.</strong> A weight near 1 changes by perhaps 0.0001 a step. In
        fp16 the gap above 1 is 0.00098, and anything under half of that is absorbed. Such a weight never moves, however
        many steps you take.
      </p>
      <Definition term="Mixed-precision training">
        <p>
          Keep a <em>master copy</em> of each weight in fp32. At every step,
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>cast the weights to 16 bits, and run the forward and backward passes with them;</li>
          <li>keep long sums, softmaxes and the loss in fp32;</li>
          <li>add the update to the master copy, in fp32.</li>
        </ol>
      </Definition>
      <p>
        The master copy collects updates too small to see in 16 bits, until together they are large enough to change the
        cast. The optimiser&apos;s averages, such as Adam&apos;s two, are long sums as well and stay in fp32.
      </p>
      <Definition term="Stochastic rounding">
        <p>
          Let <Tex>{"x"}</Tex> lie between neighbours <Tex>{"a"}</Tex> and <Tex>{"a + g"}</Tex> of a format. Round it up
          with probability <Tex>{"\\frac{x - a}{g}"}</Tex>, and otherwise down.
        </p>
      </Definition>
      <p>
        On average the result is exactly <Tex>{"x"}</Tex>, which you will prove. So an update of a tenth of a gap moves
        the weight by a whole gap about one time in ten, and nothing is lost in the long run. It adds a little noise, of
        a kind stochastic gradient descent already has plenty of.
      </p>
      <TryIt id="lp-try-updates">
        <p>
          The same update of 0.0002 is added 5,000 times, which should bring the weight from 1 to 2. Compare plain fp16,
          fp32, and fp16 with stochastic rounding. Then make the update 0.0006 and explain what plain fp16 does.
        </p>
      </TryIt>
      <Gap>
        <p>
          A loss that stops falling can be a precision fault that looks like convergence. As the learning rate decays
          the updates shrink, and one day they are all absorbed.
        </p>
      </Gap>
      <Check>
        <p>
          With the update at 0.0006, plain fp16 overshoots: it adds 0.00098 each time. Why, and what does that say about
          the cure?
        </p>
        <Answer>
          <p>
            0.0006 is more than half of the gap, so it rounds up to a whole gap every time, until the weight reaches 2.
            There the gap doubles and the update is absorbed. Rounding to nearest errs the same way at every step, so
            the errors pile up. A wider master copy or an unbiased rounding cures both faults.
          </p>
        </Answer>
      </Check>
      <Slot id="lp-mixed" />

      <h2 className="text-h4">Loss scaling</h2>
      <p>
        Backpropagation multiplies many factors, and many are less than 1. Gradients of <Tex>{"10^{-8}"}</Tex> are
        ordinary. But the smallest positive fp16 number is <Tex>{"2^{-24} \\approx 6 \\times 10^{-8}"}</Tex>, so such a
        gradient is stored as 0 and its weight learns nothing. At the same time the top of the range, 65,504, goes to
        waste.
      </p>
      <Definition term="Loss scaling">
        <p>
          Multiply the loss by a <em>scale</em> <Tex>{"S"}</Tex> before going backwards. By the chain rule,
        </p>
        <TexBlock>{"\\frac{\\partial (S L)}{\\partial w} = S\\,\\frac{\\partial L}{\\partial w},"}</TexBlock>
        <p>
          so every gradient on the way is <Tex>{"S"}</Tex> times as large. Divide by <Tex>{"S"}</Tex> in fp32 just
          before the update.
        </p>
      </Definition>
      <p>
        <Tex>{"S"}</Tex> is a power of 2, so multiplying by it changes only the exponent and rounds nothing.
      </p>
      <Interactive name="Eight gradients on their way into fp16">
        <p className="text-body text-ink-secondary">
          The gradients of eight weights are spread over seven powers of ten. Raise the loss scale until none is lost,
          then go on until something breaks.
        </p>
        <LossScale />
      </Interactive>
      <p>The best scale changes as the model learns, so the loop looks for it by itself.</p>
      <Principle name="Dynamic loss scaling">
        <p>
          Start high, at <Tex>{"2^{16}"}</Tex> say. If any gradient comes out as infinity or NaN, skip that step and
          halve the scale. After a long run of good steps, commonly 2,000, double it.
        </p>
      </Principle>
      <Example name="One bad step costs little">
        <p>
          The scale is 65,536 and the largest gradient is 1.5. Scaled, that is 98,304, which overflows. The step is
          thrown away and the scale becomes 32,768. The next step has 49,152 as its largest, which fits. The weights
          were never touched by an infinity.
        </p>
      </Example>
      <Gap>
        <p>
          Unscale before you look at the gradients. Clipping their length to 1, or logging it, while they are still{" "}
          <Tex>{"S"}</Tex> times too large, does the wrong thing without any error.
        </p>
      </Gap>
      <Picture>
        <p>
          Think of a camera&apos;s exposure. Too dark, and the shadows are all one black. Too bright, and the highlights
          are all one white. The scale is the exposure, and the loop keeps opening it a little until something burns
          out.
        </p>
      </Picture>
      <p>
        bf16 has the exponent of fp32, so its gradients neither underflow nor overflow, and it needs no scale. That is
        the main reason for its success.
      </p>
      <Check>
        <p>
          A run in fp16 reports that nearly every step is skipped, although the scale has fallen to 1. Is the scale
          still too large?
        </p>
        <Answer>
          <p>
            No. At a scale of 1 the gradients are as they are, so they really are infinite or NaN. Something else is
            broken, such as a logarithm of 0 or a learning rate that has thrown the weights far away.
          </p>
        </Answer>
      </Check>
      <Slot id="lp-scaling" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lp-prove" />

      <Next>
        <NextLesson id="nm-linear-systems">
          Back to full precision, and to the oldest problem in computing: solve <Tex>{"A\\mathbf x = \\mathbf b"}</Tex>.
          Elimination as you first learnt it can lose every digit on an easy matrix. One exchange of rows puts it right.
        </NextLesson>
        <p>
          <strong className="font-medium">Quantisation.</strong> A finished model is squeezed further, into 4-bit
          numbers with a scale for each small block. The measure of the damage is the perplexity before and after.
        </p>
        <p>
          <strong className="font-medium">Kernels.</strong> Fast matrix code is written format by format, because twice
          as many 16-bit numbers fit into every register of the chip.
        </p>
      </Next>
    </>
  );
}
