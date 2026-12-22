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
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { MomentumPaths } from "@/components/viz/lazy";

/** Optimisation, lesson 3: heavy-ball momentum and Nesterov's accelerated gradient. */
export default function Body() {
  return (
    <>
      <p>
        In a narrow valley, descent spends its steps crossing from side to side. The sideways gradients cancel from one
        step to the next, while the gentle pull along the floor always points the same way. A method that remembers its
        past gradients can tell the two apart.
      </p>

      <h2 className="text-h4">Give the point a velocity</h2>
      <Definition term="Heavy-ball momentum">
        <p>
          Start with <Tex>{"v_0 = 0"}</Tex> and choose <Tex>{"0 \\le \\beta < 1"}</Tex>. Each step takes
        </p>
        <TexBlock>
          {"\\begin{aligned} v_{k+1} &= \\beta v_k + \\nabla f(x_k) \\\\ x_{k+1} &= x_k - \\eta v_{k+1} \\end{aligned}"}
        </TexBlock>
        <p>
          With <Tex>{"\\beta = 0"}</Tex> this is gradient descent. Since <Tex>{"\\eta v_k = x_{k-1} - x_k"}</Tex>, the
          same step reads <Tex>{"x_{k+1} = x_k - \\eta\\nabla f(x_k) + \\beta(x_k - x_{k-1})"}</Tex>: a step of descent,
          plus a share of the last move.
        </p>
      </Definition>
      <Principle name="What the velocity remembers">
        <p>
          Unrolling the rule, <Tex>{"v_k"}</Tex> is a weighted sum of every gradient so far, with weights that fade by{" "}
          <Tex>{"\\beta"}</Tex> a step:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} v_k = g_{k-1} &+ \\beta g_{k-2} + \\beta^2 g_{k-3} \\\\ &+ \\dots + \\beta^{k-1} g_0. \\end{aligned}"
          }
        </TexBlock>
        <p>
          A gradient that keeps the value <Tex>{"g"}</Tex> builds up to <Tex>{"g/(1 - \\beta)"}</Tex>. One that flips
          sign every step settles at size <Tex>{"g/(1 + \\beta)"}</Tex>.
        </p>
      </Principle>
      <Example name="The usual setting">
        <p>
          With <Tex>{"\\beta = 0.9"}</Tex>, a steady gradient ends up moving the point ten times as far per step as
          descent would, and one that keeps flipping about half as far. The zigzag shrinks while the progress along the
          floor grows.
        </p>
      </Example>
      <Picture>
        <p>
          A heavy ball rolling down the valley. The gradient is the push, the velocity is what it has gathered, and{" "}
          <Tex>{"1 - \\beta"}</Tex> is the friction that stops it rolling for ever.
        </p>
      </Picture>
      <Gap>
        <p>
          Some libraries average instead: <Tex>{"v \\leftarrow \\beta v + (1 - \\beta)\\nabla f"}</Tex>. The path is the
          same if their rate is <Tex>{"1/(1 - \\beta)"}</Tex> times larger, so a rate copied from one to the other is
          wrong by that factor.
        </p>
      </Gap>
      <Check>
        <p>
          With <Tex>{"\\beta = 0.7"}</Tex> and <Tex>{"v_0 = 0"}</Tex>, the gradients are 10, 2 and <Tex>{"-1"}</Tex>.
          What is <Tex>{"v_3"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"v_1 = 10"}</Tex>, <Tex>{"v_2 = 7 + 2 = 9"}</Tex> and <Tex>{"v_3 = 6.3 - 1 = 5.3"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mom-velocity" />

      <h2 className="text-h4">Why it is faster</h2>
      <p>
        Take a quadratic with its minimum at 0, and follow the error <Tex>{"e_k"}</Tex> along an eigenvector of its
        Hessian with eigenvalue <Tex>{"\\lambda"}</Tex>. The gradient there is <Tex>{"\\lambda e_k"}</Tex>, so the step
        becomes a linear recurrence of second order:
      </p>
      <TexBlock>{"e_{k+1} = (1 + \\beta - \\eta\\lambda)\\,e_k - \\beta\\,e_{k-1}."}</TexBlock>
      <Theorem name="Swinging errors shrink alike">
        <p>
          If <Tex>{"(1 + \\beta - \\eta\\lambda)^2 < 4\\beta"}</Tex>, choose the angle <Tex>{"\\theta"}</Tex> with{" "}
          <Tex>{"\\cos\\theta = \\dfrac{1 + \\beta - \\eta\\lambda}{2\\sqrt\\beta}"}</Tex>. Then the solutions of the
          recurrence are <Tex>{"e_k = (\\sqrt\\beta)^k(A\\cos k\\theta + B\\sin k\\theta)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Put <Tex>{"e_k = (\\sqrt\\beta)^k\\cos k\\theta"}</Tex>. The angle-sum formulas give{" "}
          <Tex>{"\\cos(k+1)\\theta + \\cos(k-1)\\theta = 2\\cos\\theta\\cos k\\theta"}</Tex>. Multiply by{" "}
          <Tex>{"(\\sqrt\\beta)^{k+1}"}</Tex>: the left side is <Tex>{"e_{k+1} + \\beta e_{k-1}"}</Tex>, and the right
          side is <Tex>{"2\\sqrt\\beta\\cos\\theta\\,e_k = (1 + \\beta - \\eta\\lambda)e_k"}</Tex>. So{" "}
          <Tex>{"e_k"}</Tex> solves the recurrence, and sines work the same way. As <Tex>{"\\sin\\theta \\ne 0"}</Tex>,{" "}
          <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> can match any first two errors, and those two fix the rest.
        </p>
      </Proof>
      <p>
        The condition says <Tex>{"(1 - \\sqrt\\beta)^2 < \\eta\\lambda < (1 + \\sqrt\\beta)^2"}</Tex>. Every eigenvalue
        in that range swings as it shrinks, and shrinks by the same factor <Tex>{"\\sqrt\\beta"}</Tex> a step, however
        gentle or steep its direction.
      </p>
      <Principle name="From κ to its square root">
        <p>
          Make the range just cover <Tex>{"\\mu"}</Tex> to <Tex>{"L"}</Tex>:{" "}
          <Tex>{"\\eta\\mu = (1 - \\sqrt\\beta)^2"}</Tex> and <Tex>{"\\eta L = (1 + \\sqrt\\beta)^2"}</Tex>. Then
        </p>
        <TexBlock>
          {
            "\\sqrt\\beta = \\frac{\\sqrt\\kappa - 1}{\\sqrt\\kappa + 1}, \\quad \\sqrt\\eta = \\frac{2}{\\sqrt L + \\sqrt\\mu}."
          }
        </TexBlock>
        <p>
          The best fixed rate of plain descent manages <Tex>{"\\frac{\\kappa - 1}{\\kappa + 1}"}</Tex> a step. For a
          large <Tex>{"\\kappa"}</Tex>, descent needs a number of steps in proportion to <Tex>{"\\kappa"}</Tex>, and
          momentum one in proportion to <Tex>{"\\sqrt\\kappa"}</Tex>.
        </p>
      </Principle>
      <Example name="κ = 100">
        <p>
          Descent&apos;s factor is <Tex>{"\\frac{99}{101} \\approx 0.980"}</Tex> and momentum&apos;s{" "}
          <Tex>{"\\frac{9}{11} \\approx 0.818"}</Tex>. To shrink the error a thousandfold takes about 345 steps of
          descent, and about 35 with momentum.
        </p>
      </Example>
      <Gap>
        <p>
          Momentum is not a descent method: the ball overshoots, and <Tex>{"f"}</Tex> can rise on the way. And this
          analysis is for quadratics. With the settings above there are smooth, strongly convex functions on which heavy
          ball circles for ever.
        </p>
      </Gap>
      <Check>
        <p>
          A quadratic has <Tex>{"\\mu = 1"}</Tex> and <Tex>{"L = 16"}</Tex>. What are the best <Tex>{"\\beta"}</Tex> and{" "}
          <Tex>{"\\eta"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"\\sqrt\\beta = \\frac{4 - 1}{4 + 1} = 0.6"}</Tex>, so <Tex>{"\\beta = 0.36"}</Tex>. And{" "}
            <Tex>{"\\sqrt\\eta = \\frac{2}{4 + 1} = 0.4"}</Tex>, so <Tex>{"\\eta = 0.16"}</Tex>, above the 0.125 at
            which plain descent starts to run away.
          </p>
        </Answer>
      </Check>
      <Slot id="mom-quadratic" />

      <h2 className="text-h4">Look before you step</h2>
      <Definition term="Nesterov's accelerated gradient">
        <p>
          Carry on along the last move first, and take the gradient there. With <Tex>{"x_{-1} = x_0"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\begin{aligned} y_k &= x_k + \\beta(x_k - x_{k-1}) \\\\ x_{k+1} &= y_k - \\eta\\nabla f(y_k) \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <p>
        Heavy ball measures the slope where it stands and then coasts. Nesterov&apos;s version coasts first, so if the
        coasting has gone too far, the gradient at the new point already pulls back.
      </p>
      <Principle name="Extra damping where it is steep">
        <p>
          Along an eigenvector, <Tex>{"\\nabla f(y_k) = \\lambda y_k"}</Tex>, so
        </p>
        <TexBlock>
          {
            "\\begin{aligned} e_{k+1} = (1 &- \\eta\\lambda) \\\\ &\\times \\left((1 + \\beta)e_k - \\beta e_{k-1}\\right). \\end{aligned}"
          }
        </TexBlock>
        <p>
          A swinging error now shrinks by <Tex>{"\\sqrt{\\beta(1 - \\eta\\lambda)}"}</Tex> a step, which is less than
          heavy ball&apos;s <Tex>{"\\sqrt\\beta"}</Tex>, and least where <Tex>{"\\lambda"}</Tex> is largest.
        </p>
      </Principle>
      <Principle name="A guarantee for every smooth convex function">
        <p>
          Nesterov proved these for <Tex>{"\\eta = 1/L"}</Tex>. We use them without their proof. If <Tex>{"f"}</Tex> is{" "}
          <Tex>{"\\mu"}</Tex>-strongly convex and <Tex>{"\\beta = \\frac{\\sqrt\\kappa - 1}{\\sqrt\\kappa + 1}"}</Tex>,
          the error is at most a constant times <Tex>{"\\left(1 - \\frac{1}{\\sqrt\\kappa}\\right)^k"}</Tex>. If{" "}
          <Tex>{"f"}</Tex> is only convex, and <Tex>{"\\beta"}</Tex> grows towards 1 in the right way as{" "}
          <Tex>{"k"}</Tex> does,
        </p>
        <TexBlock>{"f(x_k) - f^* \\le \\frac{2L\\|x_0 - x^*\\|^2}{(k + 1)^2}."}</TexBlock>
        <p>
          Nesterov also showed that no method that only adds up gradients can beat these rates by more than a constant,
          over all such functions.
        </p>
      </Principle>
      <Interactive name="Three ways down a valley">
        <p className="text-body text-ink-secondary">
          The valley is <Tex>{"\\frac12(x^2 + 16y^2)"}</Tex>, so <Tex>{"\\kappa = 16"}</Tex>. Follow each method from
          the same start. Try <Tex>{"\\eta = 0.16"}</Tex> with <Tex>{"\\beta = 0.35"}</Tex>, then a{" "}
          <Tex>{"\\beta"}</Tex> near 1.
        </p>
        <MomentumPaths />
      </Interactive>
      <Check>
        <p>
          For a convex function with <Tex>{"L = 10"}</Tex> and <Tex>{"\\|x_0 - x^*\\| = 1"}</Tex>, compare what the two
          theorems promise after 99 steps: descent&apos;s <Tex>{"\\frac{L\\|x_0 - x^*\\|^2}{2k}"}</Tex> and
          Nesterov&apos;s bound.
        </p>
        <Answer>
          <p>
            Descent: <Tex>{"\\frac{10}{198} \\approx 0.051"}</Tex>. Nesterov: <Tex>{"\\frac{20}{100^2} = 0.002"}</Tex>,
            about 25 times smaller.
          </p>
        </Answer>
      </Check>
      <Slot id="mom-nesterov" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mom-prove" />

      <Next>
        <NextLesson id="opt-sgd">
          Give up the exact gradient. On a million examples it costs a million evaluations a step, so estimate it from a
          few, and find out what the noise costs and how to pay it off.
        </NextLesson>
        <p>
          <strong className="font-medium">Adam.</strong> The velocity becomes half of Adam, as a running mean of
          gradients. The other half is a running mean of their squares.
        </p>
        <p>
          <strong className="font-medium">Frameworks.</strong> In deep learning libraries, stochastic gradient descent
          takes a momentum setting, usually 0.9, and a switch for Nesterov&apos;s version.
        </p>
      </Next>
    </>
  );
}
