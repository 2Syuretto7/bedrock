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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { SecantTangent } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 2: the derivative, and the rules for working derivatives out. */
export default function Body() {
  return (
    <>
      <p>
        A car&rsquo;s speedometer reads 60 at one instant. Over an hour it might have covered 60 kilometres, but the
        reading means something sharper: how fast the distance is growing at that very moment, over no interval at all.
        An average over an interval is a slope between two points; the speed at an instant is a slope at one point, and
        a limit is what makes it exact.
      </p>

      <h2 className="text-h4">The slope at a point</h2>
      <p>
        A line through two points of a curve, <Tex>{"(a, f(a))"}</Tex> and <Tex>{"(a + h, f(a + h))"}</Tex>, is a
        secant. Its slope is the change in height over the change in <Tex>{"x"}</Tex>:{" "}
        <Tex>{"\\frac{f(a + h) - f(a)}{h}"}</Tex>, the difference quotient. Slide the second point towards the first and
        the secant swings round towards the line that just touches the curve at <Tex>{"a"}</Tex>, the tangent.
      </p>
      <Definition term="Derivative">
        <p>
          The derivative of <Tex>{"f"}</Tex> at <Tex>{"a"}</Tex> is{" "}
          <Tex>{"f'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}"}</Tex>, when the limit exists; then{" "}
          <Tex>{"f"}</Tex> is differentiable at <Tex>{"a"}</Tex>. The tangent at <Tex>{"a"}</Tex> is the line through{" "}
          <Tex>{"(a, f(a))"}</Tex> with slope <Tex>{"f'(a)"}</Tex>: <Tex>{"y = f(a) + f'(a)(x - a)"}</Tex>.
        </p>
      </Definition>
      <Example name="x² at 3">
        <p>
          For <Tex>{"f(x) = x^2"}</Tex>, the difference quotient at 3 is{" "}
          <Tex>{"\\frac{(3 + h)^2 - 9}{h} = \\frac{6h + h^2}{h} = 6 + h"}</Tex> for every <Tex>{"h \\ne 0"}</Tex>. As{" "}
          <Tex>{"h \\to 0"}</Tex> it closes in on 6, so <Tex>{"f'(3) = 6"}</Tex>. The tangent is{" "}
          <Tex>{"y = 9 + 6(x - 3)"}</Tex>, which is <Tex>{"y = 6x - 9"}</Tex>. The <Tex>{"h"}</Tex> could cancel only
          because the limit never sets <Tex>{"h"}</Tex> to 0.
        </p>
      </Example>
      <Interactive name="Secant to tangent">
        <p className="text-body text-ink-secondary">
          Choose a curve and a point, then shrink <Tex>{"h"}</Tex>. The solid line is the secant through the two dots,
          the dashed one the tangent. Watch the table of slopes settle, from the right and from the left, and see what
          happens at the corner of <Tex>{"|x|"}</Tex>.
        </p>
        <SecantTangent />
      </Interactive>
      <Slot id="dv-secant" />

      <Definition term="The derivative as a function">
        <p>
          Working the limit out at every <Tex>{"x"}</Tex> at once gives a new function, <Tex>{"f'"}</Tex>, the slope of{" "}
          <Tex>{"f"}</Tex> at each point. For <Tex>{"f(x) = x^2"}</Tex>,{" "}
          <Tex>{"\\frac{(x + h)^2 - x^2}{h} = 2x + h"}</Tex>, so <Tex>{"f'(x) = 2x"}</Tex>. If <Tex>{"y = f(x)"}</Tex>{" "}
          it is also written <Tex>{"\\frac{dy}{dx}"}</Tex>, a small change in <Tex>{"y"}</Tex> over a small change in{" "}
          <Tex>{"x"}</Tex>, and <Tex>{"\\frac{d}{dx}"}</Tex> on its own means &ldquo;the derivative of&rdquo;:{" "}
          <Tex>{"\\frac{d}{dx} x^2 = 2x"}</Tex>. A height&rsquo;s derivative over time is a velocity, and a
          velocity&rsquo;s is an acceleration.
        </p>
      </Definition>
      <Check>
        <p>
          Use the definition to find the derivative of <Tex>{"f(x) = x^3"}</Tex> at <Tex>{"x = 2"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"(2 + h)^3 = 8 + 12h + 6h^2 + h^3"}</Tex>, so the difference quotient is{" "}
            <Tex>{"\\frac{12h + 6h^2 + h^3}{h} = 12 + 6h + h^2"}</Tex>, which closes in on 12 as <Tex>{"h \\to 0"}</Tex>
            .
          </p>
        </Answer>
      </Check>
      <Slot id="dv-tangent" />

      <Example name="A corner">
        <p>
          For <Tex>{"|x|"}</Tex> at 0 the difference quotient is <Tex>{"\\frac{|h|}{h}"}</Tex>: 1 for every{" "}
          <Tex>{"h > 0"}</Tex> and <Tex>{"-1"}</Tex> for every <Tex>{"h < 0"}</Tex>. The two one-sided limits differ, so
          there is no limit and no derivative: the graph has a corner, and no single line touches it there. A curve can
          also fail by turning vertical: for the cube root, the quotient at 0 is <Tex>{"h^{1/3} / h = h^{-2/3}"}</Tex>,
          which grows without bound.
        </p>
      </Example>
      <Theorem name="Differentiable means continuous">
        <p>
          If <Tex>{"f"}</Tex> has a derivative at <Tex>{"a"}</Tex>, then <Tex>{"f"}</Tex> is continuous at{" "}
          <Tex>{"a"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"h \\ne 0"}</Tex>, <Tex>{"f(a + h) - f(a) = h \\cdot \\frac{f(a + h) - f(a)}{h}"}</Tex>. As{" "}
          <Tex>{"h \\to 0"}</Tex> the first factor closes in on 0 and the second on <Tex>{"f'(a)"}</Tex>, so by the
          product law of limits the difference closes in on <Tex>{"0 \\cdot f'(a) = 0"}</Tex>. That is,{" "}
          <Tex>{"f(a + h) \\to f(a)"}</Tex>, which is continuity at <Tex>{"a"}</Tex>.
        </p>
      </Proof>
      <p>
        So a jump rules a derivative out at once. The converse fails: <Tex>{"|x|"}</Tex> is continuous at 0 with no
        derivative there.
      </p>
      <Slot id="dv-where" />

      <h2 className="text-h4">The rules</h2>
      <p>
        Working every derivative out from the limit would be slow. A few rules, each proved once from the definition, do
        almost all the work.
      </p>
      <Theorem name="The power rule">
        <p>
          For every whole number <Tex>{"n \\ge 1"}</Tex>, <Tex>{"\\frac{d}{dx} x^n = n x^{n-1}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the binomial theorem, <Tex>{"(x + h)^n = x^n + n x^{n-1} h + h^2 \\cdot q(x, h)"}</Tex>, where{" "}
          <Tex>{"q"}</Tex> is a polynomial in <Tex>{"x"}</Tex> and <Tex>{"h"}</Tex> gathering every term with{" "}
          <Tex>{"h^2"}</Tex> or a higher power. Taking <Tex>{"x^n"}</Tex> away and dividing by <Tex>{"h"}</Tex> leaves{" "}
          <Tex>{"n x^{n-1} + h \\cdot q(x, h)"}</Tex>, and the second term closes in on 0 as <Tex>{"h \\to 0"}</Tex>.
        </p>
      </Proof>
      <Principle name="Sums and constant multiples">
        <p>
          <Tex>{"(f + g)' = f' + g'"}</Tex> and <Tex>{"(c f)' = c f'"}</Tex> for a constant <Tex>{"c"}</Tex>: the
          difference quotient of a sum is the sum of the two quotients, and the limit laws do the rest. So a polynomial
          is differentiated term by term, and a constant term, whose graph is flat, contributes 0:{" "}
          <Tex>{"\\frac{d}{dx}(5x^4 - 3x + 8) = 20x^3 - 3"}</Tex>. The power rule also holds for every real power when{" "}
          <Tex>{"x > 0"}</Tex>, as a later lesson shows: <Tex>{"\\frac{d}{dx} x^{-1} = -x^{-2}"}</Tex> and{" "}
          <Tex>{"\\frac{d}{dx} \\sqrt{x} = \\frac{1}{2\\sqrt{x}}"}</Tex>.
        </p>
      </Principle>
      <Slot id="dr-power" />

      <Theorem name="The product rule">
        <p>
          If <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex> have derivatives at <Tex>{"x"}</Tex>, then{" "}
          <Tex>{"(fg)'(x) = f'(x) g(x) + f(x) g'(x)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"f(x) g(x + h)"}</Tex> away and add it back:{" "}
          <Tex>{"f(x + h) g(x + h) - f(x) g(x) = [f(x + h) - f(x)] \\, g(x + h) + f(x) \\, [g(x + h) - g(x)]"}</Tex>.
          Divide by <Tex>{"h"}</Tex> and let <Tex>{"h \\to 0"}</Tex>. The first part closes in on{" "}
          <Tex>{"f'(x) g(x)"}</Tex>, as <Tex>{"g(x + h) \\to g(x)"}</Tex> because <Tex>{"g"}</Tex>, having a derivative,
          is continuous; the second closes in on <Tex>{"f(x) g'(x)"}</Tex>.
        </p>
      </Proof>
      <Principle name="The quotient rule">
        <p>
          Where <Tex>{"g(x) \\ne 0"}</Tex>, <Tex>{"\\left(\\frac{f}{g}\\right)' = \\frac{f' g - f g'}{g^2}"}</Tex>. It
          follows from the product rule applied to <Tex>{"f = \\frac{f}{g} \\cdot g"}</Tex>, once{" "}
          <Tex>{"\\frac{f}{g}"}</Tex> is known to have a derivative there, which a limit argument like the product
          rule&rsquo;s shows: then <Tex>{"f' = \\left(\\frac{f}{g}\\right)' g + \\frac{f}{g} g'"}</Tex>, and solving for{" "}
          <Tex>{"\\left(\\frac{f}{g}\\right)'"}</Tex> gives the rule.
        </p>
      </Principle>
      <Gap>
        <p>
          The derivative of a product is not the product of the derivatives. For <Tex>{"x \\cdot x"}</Tex>, multiplying
          the derivatives gives <Tex>{"1 \\cdot 1 = 1"}</Tex>, but <Tex>{"x^2"}</Tex> has derivative <Tex>{"2x"}</Tex>.
          And the power rule is for a variable raised to a fixed power: it says nothing about <Tex>{"2^x"}</Tex>, a
          fixed number raised to a variable power, whose derivative is not <Tex>{"x \\cdot 2^{x-1}"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          What does the quotient rule give for <Tex>{"\\frac{1}{x}"}</Tex>? Does it agree with the power rule for{" "}
          <Tex>{"x^{-1}"}</Tex>?
        </p>
        <Answer>
          <p>
            With <Tex>{"f = 1"}</Tex> and <Tex>{"g = x"}</Tex>, it gives{" "}
            <Tex>{"\\frac{0 \\cdot x - 1 \\cdot 1}{x^2} = -\\frac{1}{x^2}"}</Tex>, and the power rule gives{" "}
            <Tex>{"-1 \\cdot x^{-2}"}</Tex>, the same.
          </p>
        </Answer>
      </Check>
      <Slot id="dr-product" />

      <Table
        label="Derivatives to know"
        columns={["Function", "Derivative", "Where"]}
        rows={[
          [<Tex key="a">{"x^n"}</Tex>, <Tex key="b">{"n x^{n-1}"}</Tex>, "every x for whole n; x > 0 for any real n"],
          [<Tex key="c">{"e^x"}</Tex>, <Tex key="d">{"e^x"}</Tex>, "every x"],
          [<Tex key="e">{"\\ln x"}</Tex>, <Tex key="f">{"\\frac{1}{x}"}</Tex>, "x > 0"],
          [<Tex key="g">{"\\sin x"}</Tex>, <Tex key="h">{"\\cos x"}</Tex>, "every x, in radians"],
          [<Tex key="i">{"\\cos x"}</Tex>, <Tex key="j">{"-\\sin x"}</Tex>, "every x, in radians"],
        ]}
      />
      <Example name="Why the derivative of sin x is cos x">
        <p>
          By the addition formula, <Tex>{"\\sin(x + h) = \\sin x \\cos h + \\cos x \\sin h"}</Tex>, so the difference
          quotient is <Tex>{"\\sin x \\cdot \\frac{\\cos h - 1}{h} + \\cos x \\cdot \\frac{\\sin h}{h}"}</Tex>. The last
          lesson showed <Tex>{"\\frac{\\sin h}{h} \\to 1"}</Tex>. Multiplying top and bottom by{" "}
          <Tex>{"1 + \\cos h"}</Tex> and using <Tex>{"\\cos^2 h - 1 = -\\sin^2 h"}</Tex> gives{" "}
          <Tex>{"\\frac{\\cos h - 1}{h} = -\\frac{\\sin h}{h} \\cdot \\frac{\\sin h}{1 + \\cos h}"}</Tex>, which tends
          to <Tex>{"-1 \\cdot \\frac{0}{2} = 0"}</Tex>. So the limit is <Tex>{"\\cos x"}</Tex>. Both limits need{" "}
          <Tex>{"h"}</Tex> in radians, which is why calculus measures angles that way. In the same spirit,{" "}
          <Tex>{"\\frac{e^{x + h} - e^x}{h} = e^x \\cdot \\frac{e^h - 1}{h}"}</Tex>, and <Tex>{"e"}</Tex> is exactly the
          base for which <Tex>{"\\frac{e^h - 1}{h} \\to 1"}</Tex>.
        </p>
      </Example>
      <TryIt id="dv-try-slopes">
        <p>
          Run it. The secant slopes of <Tex>{"\\sin"}</Tex> at 1 close in on <Tex>{"\\cos 1"}</Tex> as <Tex>{"h"}</Tex>{" "}
          shrinks, until about <Tex>{"h = 10^{-8}"}</Tex>. Beyond that the error grows again: the two values of{" "}
          <Tex>{"\\sin"}</Tex> agree in so many digits that rounding in the last ones swamps their difference.
        </p>
      </TryIt>
      <Slot id="dr-table" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dr-prove" />

      <Next>
        <NextLesson id="calc-chain-rule">
          The derivative of a function of a function, such as <Tex>{"\\sin(x^2)"}</Tex>, and the tangent line put to
          work, to estimate values and, in Newton&rsquo;s method, to find roots fast.
        </NextLesson>
        <p>
          <strong className="font-medium">Maxima and minima.</strong> Where a smooth function is largest or smallest,
          away from the ends of its domain, its tangent is flat, so the derivative is 0 there; and following the slope
          downhill is gradient descent, how neural networks are trained.
        </p>
        <p>
          <strong className="font-medium">Integrals.</strong> The area under a curve, and the fundamental theorem of
          calculus, which says that finding areas undoes finding derivatives.
        </p>
      </Next>
    </>
  );
}
