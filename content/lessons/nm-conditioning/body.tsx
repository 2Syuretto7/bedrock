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
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { LeaningLines } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 4: the condition number of a problem and of a matrix, and stability. */
export default function Body() {
  return (
    <>
      <p>
        Data are never exact. They were measured, or at least rounded when they were stored. So even a perfect method
        answers a slightly wrong question. How wrong the answer is then depends on the question.
      </p>

      <h2 className="text-h4">How hard is the question?</h2>
      <p>
        Change <Tex>{"x"}</Tex> by a little, <Tex>{"\\Delta x"}</Tex>. The linear approximation says that{" "}
        <Tex>{"f(x)"}</Tex> changes by about <Tex>{"f'(x)\\,\\Delta x"}</Tex>. Write both changes as fractions of what
        they change, and divide one by the other.
      </p>
      <Definition term="Condition number of a problem">
        <p>
          For a differentiable <Tex>{"f"}</Tex> with <Tex>{"x"}</Tex> and <Tex>{"f(x)"}</Tex> not 0,
        </p>
        <TexBlock>{"\\kappa_f(x) = \\left|\\frac{x\\,f'(x)}{f(x)}\\right|."}</TexBlock>
        <p>
          A small relative error <Tex>{"\\delta"}</Tex> in <Tex>{"x"}</Tex> becomes one of about{" "}
          <Tex>{"\\kappa_f(x)\\,\\delta"}</Tex> in <Tex>{"f(x)"}</Tex>. A problem with a small <Tex>{"\\kappa"}</Tex> is{" "}
          <em>well conditioned</em>, and one with a large <Tex>{"\\kappa"}</Tex> is <em>ill conditioned</em>.
        </p>
      </Definition>
      <Table
        label="Some condition numbers"
        columns={["Problem", "Condition number", "Hard when"]}
        rows={[
          [<Tex key="a">{"x^n"}</Tex>, <Tex key="b">{"|n|"}</Tex>, "the power is large"],
          [<Tex key="a">{"e^x"}</Tex>, <Tex key="b">{"|x|"}</Tex>, "the exponent is large"],
          [<Tex key="a">{"\\ln x"}</Tex>, <Tex key="b">{"\\dfrac{1}{|\\ln x|}"}</Tex>, "x is near 1"],
          [<Tex key="a">{"x - a"}</Tex>, <Tex key="b">{"\\dfrac{|x|}{|x - a|}"}</Tex>, "x is near a"],
        ]}
      />
      <p>The last line is cancellation again, now seen as a property of the problem.</p>
      <Principle name="Digits lost">
        <p>
          If <Tex>{"\\kappa"}</Tex> is about <Tex>{"10^m"}</Tex>, the answer has about <Tex>{"m"}</Tex> fewer right
          digits than the data. No method can give them back, since the data do not say what they are.
        </p>
      </Principle>
      <Check>
        <p>
          A tower&apos;s height is found from the angle at which its top is seen, as <Tex>{"h = d\\tan\\theta"}</Tex>.
          Is it better to stand far away or close to the foot?
        </p>
        <Answer>
          <p>
            Not too close. For <Tex>{"\\tan\\theta"}</Tex>, <Tex>{"\\kappa = \\frac{2\\theta}{\\sin 2\\theta}"}</Tex>,
            and this grows without end as <Tex>{"\\theta"}</Tex> nears a right angle. From close up, the smallest error
            in the angle moves the answer by metres.
          </p>
        </Answer>
      </Check>
      <Slot id="cn-problem" />

      <h2 className="text-h4">Hard matrices</h2>
      <p>
        Now the question is <Tex>{"A\\mathbf x = \\mathbf b"}</Tex>, with an invertible <Tex>{"A"}</Tex> and an error in{" "}
        <Tex>{"\\mathbf b"}</Tex>. Let <Tex>{"\\|A\\|"}</Tex> be the most that <Tex>{"A"}</Tex> can stretch a vector,
        which is its largest singular value <Tex>{"\\sigma_1"}</Tex>. The most that <Tex>{"A^{-1}"}</Tex> can stretch
        one is <Tex>{"1/\\sigma_n"}</Tex>.
      </p>
      <Definition term="Condition number of a matrix">
        <TexBlock>{"\\kappa(A) = \\|A\\|\\,\\|A^{-1}\\| = \\frac{\\sigma_1}{\\sigma_n}."}</TexBlock>
        <p>
          <Tex>{"A"}</Tex> turns the unit ball into an ellipsoid, and <Tex>{"\\kappa(A)"}</Tex> is its longest axis over
          its shortest.
        </p>
      </Definition>
      <Theorem name="What a linear system does to an error">
        <p>
          If <Tex>{"A\\mathbf x = \\mathbf b \\ne \\mathbf 0"}</Tex> and{" "}
          <Tex>{"A(\\mathbf x + \\Delta\\mathbf x) = \\mathbf b + \\Delta\\mathbf b"}</Tex>, then
        </p>
        <TexBlock>
          {
            "\\frac{\\|\\Delta\\mathbf x\\|}{\\|\\mathbf x\\|} \\le \\kappa(A)\\,\\frac{\\|\\Delta\\mathbf b\\|}{\\|\\mathbf b\\|}."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Subtract the two equations: <Tex>{"A\\,\\Delta\\mathbf x = \\Delta\\mathbf b"}</Tex>, so{" "}
          <Tex>{"\\|\\Delta\\mathbf x\\| \\le \\|A^{-1}\\|\\|\\Delta\\mathbf b\\|"}</Tex>. Also{" "}
          <Tex>{"\\|\\mathbf b\\| = \\|A\\mathbf x\\| \\le \\|A\\|\\|\\mathbf x\\|"}</Tex>, so{" "}
          <Tex>{"\\frac{1}{\\|\\mathbf x\\|} \\le \\frac{\\|A\\|}{\\|\\mathbf b\\|}"}</Tex>. Multiply the two.
        </p>
      </Proof>
      <p>
        An error in <Tex>{"A"}</Tex> itself obeys nearly the same bound. Since storing <Tex>{"A"}</Tex> already makes
        relative errors of <Tex>{"u"}</Tex>, fp64 leaves about <Tex>{"16 - \\log_{10}\\kappa(A)"}</Tex> right digits.
      </p>
      <Interactive name="Two lines that nearly agree">
        <p className="text-body text-ink-secondary">
          Each equation is a line, and the answer is where they cross. Put an error into the second right side and watch
          the crossing move. Then make the lines nearly parallel.
        </p>
        <LeaningLines />
      </Interactive>
      <Gap>
        <p>
          A small determinant does not mean a hard matrix. <Tex>{"0.1\\,I"}</Tex> in ten dimensions has determinant{" "}
          <Tex>{"10^{-10}"}</Tex>, yet its <Tex>{"\\kappa"}</Tex> is 1: it shrinks every direction alike. What matters
          is the ratio of the most to the least, not the size.
        </p>
      </Gap>
      <p>
        The singular values of <Tex>{"A^{\\mathsf T}A"}</Tex> are the squares of those of <Tex>{"A"}</Tex>, so{" "}
        <Tex>{"\\kappa(A^{\\mathsf T}A) = \\kappa(A)^2"}</Tex>. Forming that product doubles the digits lost. Remember
        it when you meet least squares again.
      </p>
      <Check>
        <p>
          In fp32, with about 7 digits, you solve a system with <Tex>{"\\kappa(A) = 10^5"}</Tex>. What can you expect,
          and what would fp64 give?
        </p>
        <Answer>
          <p>
            About 2 right digits in fp32, and about 11 in fp64. More precision does not make the matrix any easier. It
            only gives you more digits to lose.
          </p>
        </Answer>
      </Check>
      <Slot id="cn-matrix" />

      <h2 className="text-h4">Good methods and bad ones</h2>
      <p>
        A condition number belongs to the question. The method has a measure of its own, and it is found by looking
        backwards.
      </p>
      <Definition term="Backward error, and a stable method">
        <p>
          Suppose a method gives <Tex>{"\\hat y"}</Tex> for <Tex>{"f(x)"}</Tex>. Find the nearest <Tex>{"\\hat x"}</Tex>{" "}
          with <Tex>{"f(\\hat x) = \\hat y"}</Tex> exactly. The <em>backward error</em> is{" "}
          <Tex>{"|\\hat x - x|/|x|"}</Tex>. The method is <em>backward stable</em> if this is always no more than a
          small multiple of <Tex>{"u"}</Tex>.
        </p>
      </Definition>
      <p>
        So a stable method gives the right answer to nearly the right question. That is all one can ask, since rounding
        the data already changed the question by as much.
      </p>
      <Principle name="The rule of thumb">
        <p>
          The relative error in the answer is at most about the condition number times the backward error. The first
          factor is the problem&apos;s fault and the second the method&apos;s.
        </p>
      </Principle>
      <Example name="A rule that destroys itself">
        <p>
          Let <Tex>{"I_n = \\int_0^1 x^n e^{x-1}\\,dx"}</Tex>. Integrating by parts gives{" "}
          <Tex>{"I_n = 1 - n I_{n-1}"}</Tex>, with <Tex>{"I_0 = 1 - \\frac1e"}</Tex>. Each step multiplies the error it
          was handed by <Tex>{"n"}</Tex>, so after 20 steps the rounding of <Tex>{"I_0"}</Tex> has grown{" "}
          <Tex>{"20! \\approx 2.4 \\times 10^{18}"}</Tex> times. Every <Tex>{"I_n"}</Tex> lies between 0 and 1. The
          program says that <Tex>{"I_{20}"}</Tex> is about −30.
        </p>
        <p>
          Now turn the rule round: <Tex>{"I_{n-1} = \\frac{1 - I_n}{n}"}</Tex>. Each step divides the error by{" "}
          <Tex>{"n"}</Tex>. Start far out with a wild guess of 0, and the guess is soon forgotten.
        </p>
      </Example>
      <TryIt id="cn-try-integrals">
        <p>
          See where the upward rule leaves the true values, and that the downward one is right in every place although
          it starts from a wrong number. Then start it from 5 in place of 0.
        </p>
      </TryIt>
      <p>
        The integrals themselves are perfectly well conditioned. Only the first method was bad, and the cure was a
        better method, not more digits.
      </p>
      <Principle name="What you can check">
        <p>
          You seldom know the true <Tex>{"\\mathbf x"}</Tex>, but you can always work out the <em>residual</em>{" "}
          <Tex>{"\\mathbf r = \\mathbf b - A\\hat{\\mathbf x}"}</Tex>. If it is tiny beside{" "}
          <Tex>{"\\|A\\|\\|\\hat{\\mathbf x}\\|"}</Tex>, the backward error is tiny. The error in{" "}
          <Tex>{"\\hat{\\mathbf x}"}</Tex> may still be large, by a factor of up to <Tex>{"\\kappa(A)"}</Tex>.
        </p>
      </Principle>
      <Picture>
        <p>
          Think of an archer whose arrow lands a hand&apos;s breadth from the mark. If the target was a mile off, blame
          the distance. If it was at arm&apos;s length, blame the archer.
        </p>
      </Picture>
      <Check>
        <p>
          In fp64 one program works out <Tex>{"1 - \\cos x"}</Tex> at <Tex>{"x = 10^{-8}"}</Tex> and gets 0. Is the
          problem ill conditioned?
        </p>
        <Answer>
          <p>
            No. Near 0 the function is about <Tex>{"\\frac{x^2}{2}"}</Tex>, whose condition number is 2. The method is
            to blame: it passes through <Tex>{"\\cos x"}</Tex>, which it must round, and then subtracts.{" "}
            <Tex>{"2\\sin^2\\frac x2"}</Tex> is a stable method for the same question.
          </p>
        </Answer>
      </Check>
      <Slot id="cn-method" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cn-prove" />

      <Next>
        <NextLesson id="nm-low-precision">
          Models are trained in 16 bits and served in 8 or fewer. With so few digits, every idea so far stops being
          about the last decimal place. See what each format can hold, and the two tricks that make training in it work.
        </NextLesson>
        <p>
          <strong className="font-medium">Normalisation layers.</strong> Layer normalisation and careful starting
          weights keep the matrices in a network well conditioned, so that neither the signals nor the gradients are
          stretched in one direction and lost in another.
        </p>
        <p>
          <strong className="font-medium">Condition and speed.</strong> The same number that eats digits here decides
          how many steps an iterative solver takes. Lowering it before you start is called preconditioning.
        </p>
      </Next>
    </>
  );
}
