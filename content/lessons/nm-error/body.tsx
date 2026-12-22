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
  Proof,
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { StableRewrite } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 2: cancellation, stable formulas and log-sum-exp. */
export default function Body() {
  return (
    <>
      <p>
        One operation is off by one part in <Tex>{"2^{53}"}</Tex> at most. So how can a short formula give an answer
        with no digit right? It takes one subtraction in the wrong place.
      </p>

      <h2 className="text-h4">Where the digits go</h2>
      <Example name="Five digits, then one">
        <p>
          A machine keeps 5 digits. It stores 1.23456 as 1.2346 and 1.23411 as 1.2341, both nearly right. Their
          difference comes out as 0.0005. The true one is 0.00045, so the answer is 11 per cent out.
        </p>
      </Example>
      <p>
        The subtraction itself made no mistake: 1.2346 − 1.2341 is 0.0005 exactly. The mistakes were already there, in
        the fifth digits. The first four digits agreed and cancelled, and what was left was mostly mistake.
      </p>
      <Definition term="Cancellation">
        <p>
          Taking one number from another that agrees with it in its leading digits. Those digits vanish, and any error
          in the two becomes large beside what is left.
        </p>
      </Definition>
      <Theorem name="How much a subtraction magnifies">
        <p>
          Let <Tex>{"\\hat x = x(1 + \\delta_1)"}</Tex> and <Tex>{"\\hat y = y(1 + \\delta_2)"}</Tex> with{" "}
          <Tex>{"|\\delta_i| \\le \\delta"}</Tex>, and let <Tex>{"x \\ne y"}</Tex>. Then
        </p>
        <TexBlock>
          {"\\frac{|(\\hat x - \\hat y) - (x - y)|}{|x - y|} \\le \\frac{|x| + |y|}{|x - y|}\\,\\delta."}
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          The error on top is <Tex>{"|x\\delta_1 - y\\delta_2|"}</Tex>, which is at most{" "}
          <Tex>{"|x|\\delta + |y|\\delta"}</Tex> by the triangle inequality.
        </p>
      </Proof>
      <p>
        When <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> have opposite signs the factor is 1: nothing is lost. When they
        nearly agree it is enormous. A factor of a million costs six digits.
      </p>
      <Principle name="Near floats subtract exactly">
        <p>
          If <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> are floats with <Tex>{"\\frac y2 \\le x \\le 2y"}</Tex>, then{" "}
          <Tex>{"x - y"}</Tex> is itself a float, and is computed with no error at all. This is Sterbenz&apos;s lemma,
          and you will prove it below. Cancellation never makes an error. It uncovers the ones made before.
        </p>
      </Principle>
      <Example name="Why a gradient check has a best step">
        <p>
          The slope <Tex>{"\\frac{f(x + h) - f(x)}{h}"}</Tex> is off by about <Tex>{"\\frac h2 |f''(x)|"}</Tex>, which a
          smaller <Tex>{"h"}</Tex> makes better. But the two values of <Tex>{"f"}</Tex> are each off by about{" "}
          <Tex>{"u|f(x)|"}</Tex>, and dividing by <Tex>{"h"}</Tex> magnifies that. The two are about equal, and the
          total least, near <Tex>{"h = \\sqrt{u}"}</Tex>. So this slope never has more than about eight digits right.
        </p>
      </Example>
      <Check>
        <p>
          Two measured lengths, 8.41 m and 8.39 m, are each right to 1 part in 1,000. How well do you know the gap
          between them?
        </p>
        <Answer>
          <p>
            Hardly at all. The factor is <Tex>{"\\frac{8.41 + 8.39}{0.02} = 840"}</Tex>, so the error may be{" "}
            <Tex>{"0.84"}</Tex> of the gap itself.
          </p>
        </Answer>
      </Check>
      <Slot id="er-cancel" />

      <h2 className="text-h4">Subtract on paper</h2>
      <p>
        A formula is not the only way to write its value. Do the subtraction with algebra, where digits are never lost,
        and leave the machine something safe.
      </p>
      <Table
        label="Rewrites worth knowing"
        columns={["Instead of", "When", "Write"]}
        rows={[
          [
            <Tex key="a">{"\\sqrt{x + 1} - \\sqrt{x}"}</Tex>,
            <span key="b">
              <Tex>{"x"}</Tex> is large
            </span>,
            <Tex key="c">{"\\dfrac{1}{\\sqrt{x + 1} + \\sqrt{x}}"}</Tex>,
          ],
          [
            <Tex key="a">{"1 - \\cos x"}</Tex>,
            <span key="b">
              <Tex>{"x"}</Tex> is near 0
            </span>,
            <Tex key="c">{"2\\sin^2 \\frac x2"}</Tex>,
          ],
          [
            <Tex key="a">{"\\ln(1 + x)"}</Tex>,
            <span key="b">
              <Tex>{"x"}</Tex> is near 0
            </span>,
            <Code key="c">log1p(x)</Code>,
          ],
          [
            <Tex key="a">{"e^x - 1"}</Tex>,
            <span key="b">
              <Tex>{"x"}</Tex> is near 0
            </span>,
            <Code key="c">expm1(x)</Code>,
          ],
        ]}
      />
      <p>
        The first comes from multiplying above and below by <Tex>{"\\sqrt{x + 1} + \\sqrt{x}"}</Tex>, so that the top is{" "}
        <Tex>{"(x + 1) - x = 1"}</Tex>, worked out on paper. The last two are in every maths library, because no
        rearrangement of <Tex>{"\\ln"}</Tex> or <Tex>{"\\exp"}</Tex> alone will do. The digits of <Tex>{"x"}</Tex> are
        lost as soon as <Tex>{"1 + x"}</Tex> is stored.
      </p>
      <Example name="The small root of a quadratic">
        <p>
          The roots of <Tex>{"x^2 - 200x + 1"}</Tex> are <Tex>{"100 \\pm \\sqrt{9999}"}</Tex>. A machine with 4 digits
          stores <Tex>{"\\sqrt{9999} = 99.99499\\dots"}</Tex> as 99.99, and gets 0.01 for the small root. It is really
          0.005, half of that. But the large root is right to 4 digits, 200.0, and the two roots multiply to 1. So the
          small one is <Tex>{"1 / 200.0 = 0.005"}</Tex>, with no subtraction.
        </p>
      </Example>
      <Principle name="A safe quadratic formula">
        <p>
          Work out the root in which <Tex>{"-b"}</Tex> and the square root have the same sign, so that they add. Then
          get the other from the product of the roots, <Tex>{"x_1 x_2 = \\frac ca"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} q &= -\\tfrac12\\left(b + \\operatorname{sign}(b)\\sqrt{b^2 - 4ac}\\right), \\\\ x_1 &= \\frac qa, \\qquad x_2 = \\frac cq. \\end{aligned}"
          }
        </TexBlock>
      </Principle>
      <Interactive name="Digits lost, digits kept">
        <p className="text-body text-ink-secondary">
          Pick a formula and drag <Tex>{"x"}</Tex> towards trouble. The two lines are the same number on paper. Watch
          how many digits the first one has left.
        </p>
        <StableRewrite />
      </Interactive>
      <Gap>
        <p>
          A rewrite saves digits that the formula was about to throw away. It cannot bring back what the data never had.
          If the inputs came in rounded, their difference is as poor as the theorem says, however it is written.
        </p>
      </Gap>
      <Check>
        <p>
          A variance is worked out as the mean of the squares less the square of the mean. The data are temperatures
          near 300 kelvin that vary by 0.001. What goes wrong, and what is the cure?
        </p>
        <Answer>
          <p>
            Both parts are near 90,000 and differ by about 0.000001, a factor of about <Tex>{"10^{11}"}</Tex>. Take the
            mean from each reading first, then square: those subtractions lose next to nothing.
          </p>
        </Answer>
      </Check>
      <Slot id="er-stable" />

      <h2 className="text-h4">Softmax without overflow</h2>
      <p>
        A model gives each choice a score <Tex>{"x_i"}</Tex>, and the <em>softmax</em> turns the scores into chances,{" "}
        <Tex>{"p_i = e^{x_i} / \\sum_j e^{x_j}"}</Tex>. In fp64 <Tex>{"e^{x}"}</Tex> overflows past{" "}
        <Tex>{"x = 709"}</Tex>, in fp32 past 88, and in fp16 past 11. Then the chances are infinity over infinity, which
        is NaN.
      </p>
      <p>
        The cure is a shift. Multiplying above and below by <Tex>{"e^{-m}"}</Tex> changes no chance, so take{" "}
        <Tex>{"m"}</Tex> to be the largest score. Now every power is 0 or less and the largest term is exactly 1.
      </p>
      <Definition term="Log-sum-exp">
        <p>
          <Tex>{"\\operatorname{LSE}(x) = \\ln \\sum_i e^{x_i}"}</Tex>, worked out with <Tex>{"m = \\max_i x_i"}</Tex>{" "}
          as
        </p>
        <TexBlock>{"\\operatorname{LSE}(x) = m + \\ln \\sum_i e^{x_i - m}."}</TexBlock>
      </Definition>
      <Theorem name="Log-sum-exp is a soft maximum">
        <p>
          For <Tex>{"n"}</Tex> scores, <Tex>{"\\max_i x_i \\le \\operatorname{LSE}(x) \\le \\max_i x_i + \\ln n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          In <Tex>{"\\sum_i e^{x_i - m}"}</Tex> every term is at most 1 and one term is 1. So the sum lies from 1 to{" "}
          <Tex>{"n"}</Tex>, and its logarithm from 0 to <Tex>{"\\ln n"}</Tex>.
        </p>
      </Proof>
      <p>
        The loss needs the logarithm of a chance. Do not take the softmax and then the logarithm: a small chance
        underflows to 0, and its logarithm is minus infinity. Take the logarithm on paper:
      </p>
      <TexBlock>{"\\ln p_i = x_i - \\operatorname{LSE}(x)."}</TexBlock>
      <p>
        This is why loss functions ask for <em>logits</em>, the raw scores, and not for chances. With two choices and
        one logit <Tex>{"x"}</Tex>, the loss on a label <Tex>{"y"}</Tex> of 0 or 1 is written
      </p>
      <TexBlock>{"\\max(x, 0) - xy + \\ln(1 + e^{-|x|}),"}</TexBlock>
      <p>
        in which nothing overflows and nothing cancels. The last part is <Code>log1p(exp(-abs(x)))</Code>.
      </p>
      <TryIt id="er-try-softmax">
        <p>
          The three lists are the same scores but for a shift, and one of them has only two. See that the chances of the
          first two agree and that log-sum-exp moves by the shift. The last line tries the plain way.
        </p>
      </TryIt>
      <Picture>
        <p>
          Think of the sum as a crowd, with one voice at full volume. Everyone is measured against the loudest, so
          nobody is too loud to record. A whisper <Tex>{"e^{-800}"}</Tex> of that voice is recorded as silence, and
          rightly.
        </p>
      </Picture>
      <Check>
        <p>
          Why is it safe that <Tex>{"e^{x_i - m}"}</Tex> may underflow to 0 in the sum, when it was not safe in the
          softmax before a logarithm?
        </p>
        <Answer>
          <p>
            In the sum it stands beside a term of exactly 1, so losing something below <Tex>{"10^{-300}"}</Tex> changes
            nothing. On its own under a logarithm it is all there is, and 0 is infinitely far from the right answer.
          </p>
        </Answer>
      </Check>
      <Slot id="er-lse" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="er-prove" />

      <Next>
        <NextLesson id="nm-summation">
          A loss is a sum over billions of tokens, and a dot product one over thousands of numbers. Each addition is
          nearly perfect. See how far off a billion of them can be, and why the same sum on two machines gives two
          answers.
        </NextLesson>
        <p>
          <strong className="font-medium">Attention.</strong> Every attention layer takes a softmax over scores, and
          every implementation takes the largest score away first.
        </p>
        <p>
          <strong className="font-medium">Reinforcement learning.</strong> A ratio of two policies&apos; chances is
          worked out as the exponential of a difference of log-chances, so a long sentence with chance{" "}
          <Tex>{"10^{-400}"}</Tex> is no trouble.
        </p>
      </Next>
    </>
  );
}
