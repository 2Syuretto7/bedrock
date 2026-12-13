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
import { AutodiffPasses } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 7: forward mode, reverse mode and gradient checking. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson ran the chain rule backwards through a graph by hand. Libraries such as PyTorch and JAX do it
        for any program built from elementary operations, and they can run it either way through the graph. Which way is
        cheaper depends on how many inputs and outputs the function has. Whichever is used, a gradient written by hand
        should be checked, and finite differences check it with an error that can be worked out in advance.
      </p>

      <h2 className="text-h4">Forward mode</h2>
      <Definition term="Dual number">
        <p>
          A <em>dual number</em> is <Tex>{"a + b\\varepsilon"}</Tex>, with <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> real
          and a new symbol <Tex>{"\\varepsilon"}</Tex> with <Tex>{"\\varepsilon^2 = 0"}</Tex> and{" "}
          <Tex>{"\\varepsilon \\ne 0"}</Tex>. They add part by part, and multiply as polynomials in{" "}
          <Tex>{"\\varepsilon"}</Tex> with the <Tex>{"\\varepsilon^2"}</Tex> term dropped:
        </p>
        <TexBlock>{"(a + b\\varepsilon)(c + d\\varepsilon) = ac + (ad + bc)\\,\\varepsilon."}</TexBlock>
        <p>
          <Tex>{"a"}</Tex> is the <em>value</em> and <Tex>{"b"}</Tex> the <em>tangent</em>.
        </p>
      </Definition>
      <Theorem name="Dual numbers carry the derivative">
        <p>
          For every polynomial <Tex>{"p"}</Tex> and real <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>,
        </p>
        <TexBlock>{"p(a + b\\varepsilon) = p(a) + p'(a)\\,b\\,\\varepsilon."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Both sides are linear in <Tex>{"p"}</Tex>, so it is enough to take <Tex>{"p(x) = x^n"}</Tex>. By the binomial
          theorem, <Tex>{"(a + b\\varepsilon)^n = \\sum_k \\binom{n}{k} a^{n-k} (b\\varepsilon)^k"}</Tex>, and every
          term with <Tex>{"k \\ge 2"}</Tex> holds <Tex>{"\\varepsilon^2 = 0"}</Tex>. What is left is{" "}
          <Tex>{"a^n + n a^{n-1} b\\,\\varepsilon"}</Tex>, which is <Tex>{"p(a) + p'(a)\\,b\\,\\varepsilon"}</Tex>.
        </p>
      </Proof>
      <p>
        For other elementary functions the rule is taken as the definition: <Tex>{"\\sin(a + b\\varepsilon)"}</Tex> is{" "}
        <Tex>{"\\sin a + b\\cos a\\,\\varepsilon"}</Tex>, and <Tex>{"e^{a + b\\varepsilon}"}</Tex> is{" "}
        <Tex>{"e^a + b e^a \\varepsilon"}</Tex>. A program that computes <Tex>{"f(x)"}</Tex> from these, run on{" "}
        <Tex>{"x = a + \\varepsilon"}</Tex>, returns <Tex>{"f(a) + f'(a)\\,\\varepsilon"}</Tex>: the derivative, with no
        formula for it and no rounding beyond the arithmetic&apos;s own.
      </p>
      <Example name="A derivative by running the function">
        <p>
          For <Tex>{"f(x) = x^2 + 3x"}</Tex> at <Tex>{"x = 2"}</Tex>, run <Tex>{"f"}</Tex> on{" "}
          <Tex>{"2 + \\varepsilon"}</Tex>:
        </p>
        <TexBlock>
          {"(2 + \\varepsilon)^2 + 3(2 + \\varepsilon) = 4 + 4\\varepsilon + 6 + 3\\varepsilon = 10 + 7\\varepsilon."}
        </TexBlock>
        <p>
          So <Tex>{"f(2) = 10"}</Tex> and <Tex>{"f'(2) = 7"}</Tex>, as <Tex>{"2x + 3"}</Tex> says.
        </p>
      </Example>
      <Definition term="Forward mode">
        <p>
          In <em>forward mode</em> every value <Tex>{"v"}</Tex> in the computational graph carries a tangent{" "}
          <Tex>{"\\dot v"}</Tex>. The inputs&apos; tangents are seeded with a direction <Tex>{"u"}</Tex>, and each
          node&apos;s tangent is worked out with its value, from its arguments:
        </p>
        <TexBlock>
          {"\\dot v = \\sum_{\\text{arguments } a \\text{ of } v} \\frac{\\partial v}{\\partial a}\\,\\dot a."}
        </TexBlock>
        <p>
          The outputs&apos; tangents are the <em>Jacobian-vector product</em> <Tex>{"J u"}</Tex>. Seeded with{" "}
          <Tex>{"u = e_j"}</Tex>, one pass gives column <Tex>{"j"}</Tex> of <Tex>{"J"}</Tex>; seeded with any{" "}
          <Tex>{"u"}</Tex>, it gives the derivative along <Tex>{"u"}</Tex>.
        </p>
      </Definition>
      <Example name="A column of a Jacobian">
        <p>
          <Tex>{"F(x, y) = (xy,\\ x + y^2)"}</Tex> at <Tex>{"(3, 1)"}</Tex>, seeded with <Tex>{"u = (1, 0)"}</Tex>:{" "}
          <Tex>{"\\dot x = 1"}</Tex> and <Tex>{"\\dot y = 0"}</Tex>. Then{" "}
          <Tex>{"\\dot{(xy)} = y\\dot x + x\\dot y = 1"}</Tex> and{" "}
          <Tex>{"\\dot{(x + y^2)} = \\dot x + 2y\\dot y = 1"}</Tex>, so <Tex>{"Ju = (1, 1)"}</Tex>, the first column of{" "}
          <Tex>{"J = \\begin{pmatrix} 1 & 3 \\\\ 1 & 2 \\end{pmatrix}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          A forward pass gives <Tex>{"Ju"}</Tex>, one column or one direction, not the whole Jacobian. A function of{" "}
          <Tex>{"n"}</Tex> inputs needs <Tex>{"n"}</Tex> passes for its gradient this way.
        </p>
      </Gap>
      <Check>
        <p>
          Multiply the dual numbers <Tex>{"(1 + 2\\varepsilon)(3 - \\varepsilon)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"3 - \\varepsilon + 6\\varepsilon - 2\\varepsilon^2 = 3 + 5\\varepsilon"}</Tex>, since{" "}
            <Tex>{"\\varepsilon^2 = 0"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ad-forward" />

      <h2 className="text-h4">Reverse mode</h2>
      <Definition term="Reverse mode">
        <p>
          In <em>reverse mode</em> a forward pass computes and stores every value, then the outputs&apos; adjoints are
          seeded with a weighting <Tex>{"w"}</Tex>, and a backward pass sends adjoints back to every value, as
          backpropagation does:
        </p>
        <TexBlock>
          {"\\bar v = \\sum_{\\text{nodes } c \\text{ that use } v} \\bar c\\,\\frac{\\partial c}{\\partial v}."}
        </TexBlock>
        <p>
          The inputs&apos; adjoints are the <em>vector-Jacobian product</em> <Tex>{"w^{\\mathsf T} J"}</Tex>. Seeded
          with <Tex>{"w = e_i"}</Tex>, one pass gives row <Tex>{"i"}</Tex> of <Tex>{"J"}</Tex>. Backpropagation is
          reverse mode with one output and <Tex>{"w = 1"}</Tex>.
        </p>
      </Definition>
      <Theorem name="What each pass computes">
        <p>
          Let <Tex>{"f = g_N \\circ \\dots \\circ g_1"}</Tex>, with <Tex>{"J_k"}</Tex> the Jacobian of{" "}
          <Tex>{"g_k"}</Tex> at the point the forward pass reaches it. Then the forward pass seeded with{" "}
          <Tex>{"u"}</Tex> computes <Tex>{"J_N(\\cdots(J_2(J_1 u)))"}</Tex>, the backward pass seeded with{" "}
          <Tex>{"w"}</Tex> computes <Tex>{"J_1^{\\mathsf T}(\\cdots(J_N^{\\mathsf T} w))"}</Tex>, and these are{" "}
          <Tex>{"Ju"}</Tex> and <Tex>{"(w^{\\mathsf T} J)^{\\mathsf T}"}</Tex> for the Jacobian <Tex>{"J"}</Tex> of{" "}
          <Tex>{"f"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each step of the forward pass takes the tangents of one stage to the next by that stage&apos;s Jacobian, so
          after <Tex>{"N"}</Tex> stages they are <Tex>{"J_N \\cdots J_1 u"}</Tex>. Each step of the backward pass sends
          the adjoints of a stage&apos;s outputs to its inputs by the transposed Jacobian, as the sum over users says,
          so they end as <Tex>{"J_1^{\\mathsf T} \\cdots J_N^{\\mathsf T} w"}</Tex>. By the chain rule{" "}
          <Tex>{"J = J_N \\cdots J_1"}</Tex>, so the first is <Tex>{"Ju"}</Tex>, and the second is{" "}
          <Tex>{"(J_N \\cdots J_1)^{\\mathsf T} w = J^{\\mathsf T} w"}</Tex>, the transpose of{" "}
          <Tex>{"w^{\\mathsf T} J"}</Tex>.
        </p>
      </Proof>
      <p>
        Both multiply the same matrices; they differ in the end they start from. Starting from a vector, every product
        is a matrix times a vector, and no matrix of the chain is ever multiplied by another.
      </p>
      <Principle name="Which mode to use">
        <p>
          For <Tex>{"f: \\mathbb{R}^n \\to \\mathbb{R}^m"}</Tex>, each pass of either mode costs a small multiple of
          evaluating <Tex>{"f"}</Tex>. The whole Jacobian takes <Tex>{"n"}</Tex> forward passes or <Tex>{"m"}</Tex>{" "}
          reverse ones. A loss has <Tex>{"m = 1"}</Tex> and perhaps a billion weights, so reverse mode gives the
          gradient in one pass where forward mode would need a billion. A function of one input with many outputs, such
          as a curve or a simulation&apos;s response to one setting, is the other way round.
        </p>
      </Principle>
      <Interactive name="Forward and reverse passes">
        <p className="text-body text-ink-secondary">
          Fill in a Jacobian a pass at a time in each mode. A forward pass fills a column and a reverse pass a row, so
          count the passes each takes for a function with many inputs and for one with many outputs.
        </p>
        <AutodiffPasses />
      </Interactive>
      <Gap>
        <p>
          Reverse mode&apos;s backward pass needs every value of the forward pass, so its memory grows with the length
          of the computation. Training keeps every layer&apos;s activations for this; checkpointing keeps only some and
          computes the rest again.
        </p>
      </Gap>
      <Check>
        <p>A function has 1000 inputs and 10 outputs. How many passes does its whole Jacobian take in each mode?</p>
        <Answer>
          <p>Forward mode, one for each input: 1000. Reverse mode, one for each output: 10.</p>
        </Answer>
      </Check>
      <Slot id="ad-reverse" />

      <h2 className="text-h4">Checking a gradient</h2>
      <Definition term="Difference quotients">
        <p>
          The <em>forward difference</em> and the <em>central difference</em> with step <Tex>{"h > 0"}</Tex> are
        </p>
        <TexBlock>{"\\frac{f(x + h) - f(x)}{h} \\quad\\text{and}\\quad \\frac{f(x + h) - f(x - h)}{2h}."}</TexBlock>
        <p>
          For a partial derivative, move only coordinate <Tex>{"i"}</Tex>: <Tex>{"x \\pm h e_i"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The error of the difference quotients">
        <p>
          If <Tex>{"f''"}</Tex> is continuous near <Tex>{"x"}</Tex>, the forward difference is{" "}
          <Tex>{"f'(x) + \\tfrac{h}{2} f''(\\xi)"}</Tex> for some <Tex>{"\\xi"}</Tex> between <Tex>{"x"}</Tex> and{" "}
          <Tex>{"x + h"}</Tex>. If <Tex>{"f'''"}</Tex> is continuous near <Tex>{"x"}</Tex>, the central difference is{" "}
          <Tex>{"f'(x) + \\tfrac{h^2}{6} f'''(\\eta)"}</Tex> for some <Tex>{"\\eta"}</Tex> between <Tex>{"x - h"}</Tex>{" "}
          and <Tex>{"x + h"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By Taylor&apos;s theorem with its remainder,{" "}
          <Tex>{"f(x + h) = f(x) + hf'(x) + \\tfrac{h^2}{2} f''(\\xi)"}</Tex>; subtract <Tex>{"f(x)"}</Tex> and divide
          by <Tex>{"h"}</Tex>. For the central difference, one order further,{" "}
          <Tex>{"f(x \\pm h) = f(x) \\pm hf'(x) + \\tfrac{h^2}{2} f''(x) \\pm \\tfrac{h^3}{6} f'''(\\eta_\\pm)"}</Tex>.
          Subtracting, <Tex>{"f(x + h) - f(x - h) = 2hf'(x) + \\tfrac{h^3}{6}(f'''(\\eta_+) + f'''(\\eta_-))"}</Tex>.
          The average of <Tex>{"f'''(\\eta_+)"}</Tex> and <Tex>{"f'''(\\eta_-)"}</Tex> lies between them, so by the
          intermediate value theorem it is <Tex>{"f'''(\\eta)"}</Tex> for some <Tex>{"\\eta"}</Tex> between them.
          Dividing by <Tex>{"2h"}</Tex> gives the result.
        </p>
      </Proof>
      <Principle name="Rounding sets a floor">
        <p>
          A float holds about 16 significant figures: each value of <Tex>{"f"}</Tex> is off by about{" "}
          <Tex>{"\\epsilon |f|"}</Tex>, with <Tex>{"\\epsilon \\approx 2.2 \\times 10^{-16}"}</Tex>, and dividing by{" "}
          <Tex>{"h"}</Tex> makes that about <Tex>{"\\epsilon |f| / h"}</Tex> in the quotient. A smaller <Tex>{"h"}</Tex>{" "}
          shrinks the Taylor error and grows the rounding error. For the central difference the sum{" "}
          <Tex>{"Ch^2 + \\epsilon/h"}</Tex> is least near <Tex>{"h \\approx \\epsilon^{1/3} \\approx 10^{-5}"}</Tex>,
          where it is about <Tex>{"10^{-10}"}</Tex> for values of size 1.
        </p>
      </Principle>
      <Definition term="Gradient check">
        <p>
          A <em>gradient check</em> compares each entry <Tex>{"g_i"}</Tex> of a gradient computed by the code under test
          with the central difference <Tex>{"\\hat g_i"}</Tex> by their <em>relative error</em>
        </p>
        <TexBlock>{"\\frac{|g_i - \\hat g_i|}{\\max(|g_i|, |\\hat g_i|)}."}</TexBlock>
        <p>
          In double precision with <Tex>{"h"}</Tex> near <Tex>{"10^{-5}"}</Tex>, about <Tex>{"10^{-7}"}</Tex> or less
          means they agree; <Tex>{"10^{-2}"}</Tex> or more means a bug.
        </p>
      </Definition>
      <Example name="The error, exactly">
        <p>
          For <Tex>{"f(x) = x^3"}</Tex>,{" "}
          <Tex>{"\\frac{(x + h)^3 - (x - h)^3}{2h} = \\frac{6x^2 h + 2h^3}{2h} = 3x^2 + h^2"}</Tex>. The error is{" "}
          <Tex>{"h^2"}</Tex>, which is <Tex>{"\\tfrac{h^2}{6} f'''"}</Tex> with <Tex>{"f''' = 6"}</Tex>. At{" "}
          <Tex>{"x = 1"}</Tex> with <Tex>{"h = 0.1"}</Tex> the central difference is 3.01; the forward difference is{" "}
          <Tex>{"3 + 3h + h^2 = 3.31"}</Tex>, ten times further off.
        </p>
      </Example>
      <Gap>
        <p>
          Check at a random point, not at 0 or 1, where a wrong factor of <Tex>{"x"}</Tex> can hide; check every entry,
          not only the sum; keep away from kinks, such as ReLU at 0, where the difference straddles two slopes; and use
          double precision, since in single precision rounding swamps the check.
        </p>
      </Gap>
      <Check>
        <p>
          What error has the central difference for <Tex>{"f(x) = x^2"}</Tex>, at any <Tex>{"x"}</Tex> and{" "}
          <Tex>{"h"}</Tex>, in exact arithmetic?
        </p>
        <Answer>
          <p>
            None: <Tex>{"\\frac{(x + h)^2 - (x - h)^2}{2h} = \\frac{4xh}{2h} = 2x"}</Tex>. The error is{" "}
            <Tex>{"\\tfrac{h^2}{6} f'''"}</Tex>, and <Tex>{"f''' = 0"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ad-check" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ad-prove" />

      <Next>
        <NextLesson id="mv-descent">
          Descent in many dimensions: gradient descent on a function of many variables, why a step against the gradient
          lowers it, and how the Hessian&apos;s eigenvalues limit the learning rate and slow descent down a narrow
          valley.
        </NextLesson>
        <p>
          <strong className="font-medium">Second derivatives.</strong> Forward mode run over reverse mode gives a
          Hessian-vector product <Tex>{"Hu"}</Tex> at a few passes&apos; cost, without forming <Tex>{"H"}</Tex>. Methods
          that use curvature in training, and the analysis of a trained network&apos;s loss surface, rest on it.
        </p>
      </Next>
    </>
  );
}
