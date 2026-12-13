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
import { DescentValley } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 8: gradient descent in many dimensions and conditioning. */
export default function Body() {
  return (
    <>
      <p>
        Reverse mode gives the gradient of a loss with respect to every weight in one pass. Training then takes a step
        against it, and another, millions of times. In one variable the step was <Tex>{"x - \\eta f'(x)"}</Tex>, and{" "}
        <Tex>{"\\eta"}</Tex> had to stay below <Tex>{"2/f''"}</Tex>. In many variables there is a whole Hessian instead
        of one second derivative, and its eigenvalues decide both how large a step may be and how fast the steps arrive.
      </p>

      <h2 className="text-h4">Gradient descent</h2>
      <Definition term="Gradient descent">
        <p>
          <em>Gradient descent</em> on <Tex>{"f: \\mathbb{R}^n \\to \\mathbb{R}"}</Tex> starts at a point{" "}
          <Tex>{"x_0"}</Tex> and repeats
        </p>
        <TexBlock>{"x_{k+1} = x_k - \\eta\\,\\nabla f(x_k),"}</TexBlock>
        <p>
          with a <em>learning rate</em> <Tex>{"\\eta > 0"}</Tex>. Every coordinate moves at once, each by{" "}
          <Tex>{"\\eta"}</Tex> times its own partial derivative.
        </p>
      </Definition>
      <p>
        The gradient points the way <Tex>{"f"}</Tex> rises fastest, so <Tex>{"-\\nabla f"}</Tex> is the steepest way
        down: along the unit vector <Tex>{"-\\nabla f / \\|\\nabla f\\|"}</Tex>, <Tex>{"f"}</Tex> falls at the rate{" "}
        <Tex>{"\\|\\nabla f\\|"}</Tex>, faster than along any other. Steepest says nothing about how far to go. That
        needs the second derivatives.
      </p>
      <Theorem name="A small enough step goes downhill">
        <p>
          Suppose every eigenvalue of the Hessian of <Tex>{"f"}</Tex> lies in <Tex>{"[-L, L]"}</Tex> at every point. Let{" "}
          <Tex>{"g = \\nabla f(x)"}</Tex>. Then
        </p>
        <TexBlock>{"f(x - \\eta g) \\le f(x) - \\eta\\left(1 - \\frac{L\\eta}{2}\\right)\\|g\\|^2,"}</TexBlock>
        <p>
          so for <Tex>{"0 < \\eta < 2/L"}</Tex> each step lowers <Tex>{"f"}</Tex> unless <Tex>{"g = 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"\\varphi(t) = f(x - tg)"}</Tex>, the function along the line of the step. By the chain rule{" "}
          <Tex>{"\\varphi'(0) = -\\nabla f(x) \\cdot g = -\\|g\\|^2"}</Tex> and{" "}
          <Tex>{"\\varphi''(t) = g^{\\mathsf T} H(x - tg)\\, g"}</Tex>. Writing <Tex>{"g"}</Tex> in the orthonormal
          eigenvectors of the symmetric matrix <Tex>{"H(x - tg)"}</Tex>, the quadratic form is a sum of eigenvalues
          times squared coefficients, so it is at most <Tex>{"L\\|g\\|^2"}</Tex>. By Taylor&apos;s theorem with its
          remainder,{" "}
          <Tex>{"\\varphi(\\eta) = \\varphi(0) + \\eta\\varphi'(0) + \\tfrac{\\eta^2}{2}\\varphi''(\\tau)"}</Tex> for
          some <Tex>{"\\tau"}</Tex> in <Tex>{"(0, \\eta)"}</Tex>, which is at most{" "}
          <Tex>{"f(x) - \\eta\\|g\\|^2 + \\tfrac{L\\eta^2}{2}\\|g\\|^2"}</Tex>. That is the inequality. When{" "}
          <Tex>{"\\eta < 2/L"}</Tex>, the factor <Tex>{"1 - L\\eta/2"}</Tex> is positive, so the amount taken off is
          positive whenever <Tex>{"g \\ne 0"}</Tex>.
        </p>
      </Proof>
      <Example name="One step">
        <p>
          <Tex>{"f(x, y) = x^2 + 3y^2"}</Tex> from <Tex>{"(1, 1)"}</Tex> with <Tex>{"\\eta = 0.1"}</Tex>:{" "}
          <Tex>{"\\nabla f = (2x, 6y) = (2, 6)"}</Tex>, so the step goes to{" "}
          <Tex>{"(1 - 0.2,\\ 1 - 0.6) = (0.8, 0.4)"}</Tex>, and <Tex>{"f"}</Tex> falls from 4 to{" "}
          <Tex>{"0.64 + 0.48 = 1.12"}</Tex>. The steeper coordinate, <Tex>{"y"}</Tex>, moved three times as far.
        </p>
      </Example>
      <Gap>
        <p>
          The gradient points straight downhill, which is not straight at the minimum. In a long narrow valley the
          steepest way down runs across the valley, nearly at right angles to the way along it to the minimum.
        </p>
      </Gap>
      <Check>
        <p>
          Take one step of gradient descent on <Tex>{"f(x, y) = x^2 + y^2"}</Tex> from <Tex>{"(3, 4)"}</Tex> with{" "}
          <Tex>{"\\eta = 0.25"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"\\nabla f = (6, 8)"}</Tex>, so the step goes to <Tex>{"(3 - 1.5,\\ 4 - 2) = (1.5, 2)"}</Tex>, half
            way to the minimum.
          </p>
        </Answer>
      </Check>
      <Slot id="ds-descent" />

      <h2 className="text-h4">Conditioning</h2>
      <p>
        Near a minimum <Tex>{"x^*"}</Tex>, the Taylor polynomial of degree 2 makes any smooth function look like a
        quadratic with the Hessian <Tex>{"H"}</Tex> there. So descent on a quadratic shows what happens near every
        minimum. Take <Tex>{"f(x) = \\tfrac12 x^{\\mathsf T}Hx - b^{\\mathsf T}x"}</Tex> with <Tex>{"H"}</Tex> symmetric
        positive definite. Its gradient is <Tex>{"Hx - b = H(x - x^*)"}</Tex>, where <Tex>{"x^* = H^{-1}b"}</Tex>, so
        the error <Tex>{"e_k = x_k - x^*"}</Tex> obeys
      </p>
      <TexBlock>{"e_{k+1} = e_k - \\eta H e_k = (I - \\eta H)\\, e_k."}</TexBlock>
      <Theorem name="Descent on a quadratic">
        <p>
          Let <Tex>{"H"}</Tex> have orthonormal eigenvectors <Tex>{"q_1, \\dots, q_n"}</Tex> with eigenvalues{" "}
          <Tex>{"0 < \\lambda_1 \\le \\dots \\le \\lambda_n"}</Tex>, and write <Tex>{"e_0 = \\sum_i c_i q_i"}</Tex>.
          Then
        </p>
        <TexBlock>{"e_k = \\sum_i (1 - \\eta\\lambda_i)^k c_i\\, q_i,"}</TexBlock>
        <p>
          and gradient descent converges from every start exactly when <Tex>{"0 < \\eta < 2/\\lambda_n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"(I - \\eta H) q_i = q_i - \\eta\\lambda_i q_i = (1 - \\eta\\lambda_i) q_i"}</Tex>, so each step
          multiplies the coefficient on <Tex>{"q_i"}</Tex> by <Tex>{"1 - \\eta\\lambda_i"}</Tex>, and after{" "}
          <Tex>{"k"}</Tex> steps by its <Tex>{"k"}</Tex>th power. As the <Tex>{"q_i"}</Tex> are orthonormal,{" "}
          <Tex>{"\\|e_k\\|^2 = \\sum_i (1 - \\eta\\lambda_i)^{2k} c_i^2"}</Tex>, which tends to 0 for every choice of
          the <Tex>{"c_i"}</Tex> exactly when every <Tex>{"|1 - \\eta\\lambda_i| < 1"}</Tex>, that is when{" "}
          <Tex>{"0 < \\eta\\lambda_i < 2"}</Tex> for every <Tex>{"i"}</Tex>. The largest eigenvalue gives the tightest
          bound: <Tex>{"\\eta < 2/\\lambda_n"}</Tex>.
        </p>
      </Proof>
      <Definition term="Condition number">
        <p>
          The <em>condition number</em> of a symmetric positive definite <Tex>{"H"}</Tex> is{" "}
          <Tex>{"\\kappa = \\lambda_{\\max}/\\lambda_{\\min} \\ge 1"}</Tex>. A function whose Hessian has a large{" "}
          <Tex>{"\\kappa"}</Tex> is <em>ill-conditioned</em>: its level sets are long thin ellipses, a narrow valley.
        </p>
      </Definition>
      <Theorem name="The best fixed rate">
        <p>
          The slowest coefficient shrinks by <Tex>{"r(\\eta) = \\max_i |1 - \\eta\\lambda_i|"}</Tex> a step. It is least
          at <Tex>{"\\eta^* = 2/(\\lambda_{\\min} + \\lambda_{\\max})"}</Tex>, where
        </p>
        <TexBlock>
          {
            "r(\\eta^*) = \\frac{\\lambda_{\\max} - \\lambda_{\\min}}{\\lambda_{\\max} + \\lambda_{\\min}} = \\frac{\\kappa - 1}{\\kappa + 1}."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"|1 - \\eta\\lambda|"}</Tex> is convex in <Tex>{"\\lambda"}</Tex>, so over the eigenvalues it is largest
          at <Tex>{"\\lambda_{\\min}"}</Tex> or <Tex>{"\\lambda_{\\max}"}</Tex>. At <Tex>{"\\eta^*"}</Tex> the two are
          equal:{" "}
          <Tex>
            {
              "1 - \\eta^*\\lambda_{\\min} = \\eta^*\\lambda_{\\max} - 1 = \\frac{\\lambda_{\\max} - \\lambda_{\\min}}{\\lambda_{\\max} + \\lambda_{\\min}}"
            }
          </Tex>
          . For <Tex>{"\\eta < \\eta^*"}</Tex>, <Tex>{"1 - \\eta\\lambda_{\\min}"}</Tex> is larger than at{" "}
          <Tex>{"\\eta^*"}</Tex>; for <Tex>{"\\eta > \\eta^*"}</Tex>, <Tex>{"\\eta\\lambda_{\\max} - 1"}</Tex> is. So no
          other rate does better. Dividing top and bottom by <Tex>{"\\lambda_{\\min}"}</Tex> gives{" "}
          <Tex>{"(\\kappa - 1)/(\\kappa + 1)"}</Tex>.
        </p>
      </Proof>
      <Principle name="The steps grow with κ">
        <p>
          With <Tex>{"\\kappa = 1"}</Tex>, <Tex>{"r(\\eta^*) = 0"}</Tex>: one step lands on the minimum. For large{" "}
          <Tex>{"\\kappa"}</Tex>, <Tex>{"r(\\eta^*) \\approx 1 - 2/\\kappa"}</Tex>, and cutting the error a thousandfold
          takes about <Tex>{"3.5\\kappa"}</Tex> steps. The steep directions cap <Tex>{"\\eta"}</Tex>, and with that cap
          the flat directions crawl.
        </p>
      </Principle>
      <Example name="A narrow valley">
        <p>
          <Tex>{"f(x, y) = \\tfrac12 x^2 + 5y^2"}</Tex> has <Tex>{"H = \\operatorname{diag}(1, 10)"}</Tex> and{" "}
          <Tex>{"\\kappa = 10"}</Tex>. Descent converges for <Tex>{"\\eta < 0.2"}</Tex>; the best rate is{" "}
          <Tex>{"2/11 \\approx 0.18"}</Tex>, and even then the error shrinks only by <Tex>{"9/11 \\approx 0.82"}</Tex> a
          step. At <Tex>{"\\eta = 0.15"}</Tex>, <Tex>{"y"}</Tex> is multiplied by <Tex>{"1 - 1.5 = -0.5"}</Tex> and
          jumps from side to side, while <Tex>{"x"}</Tex> is multiplied by 0.85 and creeps.
        </p>
      </Example>
      <Interactive name="Descent down a valley">
        <p className="text-body text-ink-secondary">
          Pick a valley and a learning rate, then step. Watch the path zigzag across the steep direction and creep along
          the flat one, and push the rate past <Tex>{"2/\\lambda_{\\max}"}</Tex> to see the steps run away.
        </p>
        <DescentValley />
      </Interactive>
      <Gap>
        <p>
          The rate must suit the steepest direction, so finding <Tex>{"\\lambda_{\\max}"}</Tex> matters, and the Hessian
          of a network is far too big to form. Power iteration needs only products <Tex>{"Hv"}</Tex>, and forward mode
          run over reverse mode gives each one for the cost of a few gradients. Inputs on very different scales make{" "}
          <Tex>{"\\kappa"}</Tex> huge, which is why features are standardised before training.
        </p>
      </Gap>
      <Check>
        <p>
          For <Tex>{"f(x, y) = 2x^2 + 8y^2"}</Tex>, what is the largest learning rate that still converges, and what is{" "}
          <Tex>{"\\kappa"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"H = \\operatorname{diag}(4, 16)"}</Tex>, so descent converges for <Tex>{"\\eta < 2/16 = 0.125"}</Tex>
            , and <Tex>{"\\kappa = 16/4 = 4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ds-condition" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ds-prove" />

      <Next>
        <NextLesson id="mv-lagrange">
          Constrained optimisation: finding the best point on a curve or surface, where the gradient need not be 0 but
          must be parallel to the constraint&apos;s, with Lagrange multipliers, and what the multiplier measures.
        </NextLesson>
        <p>
          <strong className="font-medium">Faster descent.</strong> Momentum and Nesterov&apos;s method cut the number of
          steps from about <Tex>{"\\kappa"}</Tex> to about <Tex>{"\\sqrt{\\kappa}"}</Tex>, and Adam rescales each
          coordinate by its own running size, a cheap way to shrink <Tex>{"\\kappa"}</Tex>. Both come in the
          Optimisation module, built on this lesson&apos;s analysis.
        </p>
      </Next>
    </>
  );
}
