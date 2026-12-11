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
import { ProductRuleArea } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 4: the power, sum, product and quotient rules, and the derivatives of eˣ, ln x, sin x and cos x. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson worked each derivative out from its limit: expand, cancel the <Tex>{"h"}</Tex>, let it shrink.
        That works, but it is slow, and it gets no easier with practice. A handful of rules, each proved once from the
        definition, does almost all the work from here on.
      </p>

      <h2 className="text-h4">Powers, sums and multiples</h2>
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
          <Tex>{"(f + g)' = f' + g'"}</Tex> and <Tex>{"(c f)' = c f'"}</Tex> for a constant <Tex>{"c"}</Tex>. The
          difference quotient of <Tex>{"f + g"}</Tex> is the quotient of <Tex>{"f"}</Tex> plus the quotient of{" "}
          <Tex>{"g"}</Tex>, and that of <Tex>{"cf"}</Tex> is <Tex>{"c"}</Tex> times that of <Tex>{"f"}</Tex>; the sum
          and product laws of limits do the rest. So a polynomial is differentiated term by term, and a constant term,
          whose graph is flat, contributes 0: <Tex>{"\\frac{d}{dx}(5x^4 - 3x + 8) = 20x^3 - 3"}</Tex>.
        </p>
      </Principle>
      <Example name="Other powers">
        <p>
          The last lesson found <Tex>{"\\frac{d}{dx} \\frac{1}{x} = -\\frac{1}{x^2}"}</Tex> from the definition: that is{" "}
          <Tex>{"x^{-1}"}</Tex> becoming <Tex>{"-1 \\cdot x^{-2}"}</Tex>, the power rule with <Tex>{"n = -1"}</Tex>. For{" "}
          <Tex>{"\\sqrt{x}"}</Tex>, multiplying the quotient by the conjugate gives{" "}
          <Tex>{"\\frac{\\sqrt{x + h} - \\sqrt{x}}{h} = \\frac{1}{\\sqrt{x + h} + \\sqrt{x}}"}</Tex>, which tends to{" "}
          <Tex>{"\\frac{1}{2\\sqrt{x}} = \\frac{1}{2} x^{-1/2}"}</Tex> for <Tex>{"x > 0"}</Tex>: the power rule with{" "}
          <Tex>{"n = \\frac{1}{2}"}</Tex>. In fact it holds for every real power when <Tex>{"x > 0"}</Tex>, which the
          next lesson proves.
        </p>
      </Example>
      <Check>
        <p>
          Differentiate <Tex>{"x^6 - 4\\sqrt{x}"}</Tex>, and find the slope of its graph at <Tex>{"x = 1"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"6x^5 - 4 \\cdot \\frac{1}{2} x^{-1/2} = 6x^5 - \\frac{2}{\\sqrt{x}}"}</Tex>, which is{" "}
            <Tex>{"6 - 2 = 4"}</Tex> at 1.
          </p>
        </Answer>
      </Check>
      <Slot id="dr-power" />

      <h2 className="text-h4">Products and quotients</h2>
      <p>
        The derivative of a product is not the product of the derivatives. Picture <Tex>{"f(x) g(x)"}</Tex> as the area
        of a rectangle <Tex>{"f"}</Tex> wide and <Tex>{"g"}</Tex> tall, and move <Tex>{"x"}</Tex> on a little.
      </p>
      <Interactive name="The product rule as a rectangle">
        <p className="text-body text-ink-secondary">
          Choose a product and shrink <Tex>{"h"}</Tex>. The rectangle grows by a strip along the top, a strip down the
          side and a small corner. Compare each piece, divided by <Tex>{"h"}</Tex>, with the derivative of the product.
        </p>
        <ProductRuleArea />
      </Interactive>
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
          Where <Tex>{"g(x) \\ne 0"}</Tex>, <Tex>{"\\left(\\frac{f}{g}\\right)' = \\frac{f' g - f g'}{g^2}"}</Tex>. Once{" "}
          <Tex>{"\\frac{f}{g}"}</Tex> is known to have a derivative, which a limit argument like the product
          rule&rsquo;s shows, apply the product rule to <Tex>{"f = \\frac{f}{g} \\cdot g"}</Tex>:{" "}
          <Tex>{"f' = \\left(\\frac{f}{g}\\right)' g + \\frac{f}{g} g'"}</Tex>, and solving for{" "}
          <Tex>{"\\left(\\frac{f}{g}\\right)'"}</Tex> gives the rule. The minus sign and the order on top matter:{" "}
          <Tex>{"f'g"}</Tex> first.
        </p>
      </Principle>
      <Gap>
        <p>
          For <Tex>{"x \\cdot x"}</Tex>, multiplying the derivatives gives <Tex>{"1 \\cdot 1 = 1"}</Tex>, but{" "}
          <Tex>{"x^2"}</Tex> has derivative <Tex>{"2x"}</Tex>. And the power rule is for a variable raised to a fixed
          power: it says nothing about <Tex>{"2^x"}</Tex>, a fixed number raised to a variable power, whose derivative
          is not <Tex>{"x \\cdot 2^{x-1}"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          What does the quotient rule give for <Tex>{"\\frac{1}{x^3}"}</Tex>? Does it agree with the power rule for{" "}
          <Tex>{"x^{-3}"}</Tex>?
        </p>
        <Answer>
          <p>
            With <Tex>{"f = 1"}</Tex> and <Tex>{"g = x^3"}</Tex>, it gives{" "}
            <Tex>{"\\frac{0 \\cdot x^3 - 1 \\cdot 3x^2}{x^6} = -\\frac{3}{x^4}"}</Tex>, and the power rule gives{" "}
            <Tex>{"-3 x^{-4}"}</Tex>, the same. The quotient rule proves the power rule for every negative whole power
            this way.
          </p>
        </Answer>
      </Check>
      <Slot id="dr-product" />

      <h2 className="text-h4">Four functions to know</h2>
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
      <Definition term="e, by its slope">
        <p>
          For any base <Tex>{"b > 0"}</Tex>, <Tex>{"\\frac{b^{x + h} - b^x}{h} = b^x \\cdot \\frac{b^h - 1}{h}"}</Tex>:
          the slope of <Tex>{"b^x"}</Tex> anywhere is <Tex>{"b^x"}</Tex> times its slope at 0. The number{" "}
          <Tex>{"e \\approx 2.71828"}</Tex> is the one base whose slope at 0 is exactly 1,{" "}
          <Tex>{"\\frac{e^h - 1}{h} \\to 1"}</Tex>. So <Tex>{"\\frac{d}{dx} e^x = e^x"}</Tex>: the height of{" "}
          <Tex>{"e^x"}</Tex> is its own slope.
        </p>
      </Definition>
      <Example name="Why the derivative of ln x is 1/x">
        <p>
          For <Tex>{"x > 0"}</Tex>,{" "}
          <Tex>{"\\frac{\\ln(x + h) - \\ln x}{h} = \\frac{1}{x} \\cdot \\frac{\\ln(1 + t)}{t}"}</Tex> with{" "}
          <Tex>{"t = \\frac{h}{x}"}</Tex>. Put <Tex>{"s = \\ln(1 + t)"}</Tex>, so that <Tex>{"t = e^s - 1"}</Tex>; as{" "}
          <Tex>{"t \\to 0"}</Tex> so does <Tex>{"s"}</Tex>, and{" "}
          <Tex>{"\\frac{\\ln(1 + t)}{t} = \\frac{s}{e^s - 1}"}</Tex> tends to 1. So{" "}
          <Tex>{"\\frac{d}{dx} \\ln x = \\frac{1}{x}"}</Tex>.
        </p>
      </Example>
      <Example name="Why the derivative of sin x is cos x">
        <p>
          By the addition formula, <Tex>{"\\sin(x + h) = \\sin x \\cos h + \\cos x \\sin h"}</Tex>, so the difference
          quotient is <Tex>{"\\sin x \\cdot \\frac{\\cos h - 1}{h} + \\cos x \\cdot \\frac{\\sin h}{h}"}</Tex>. The
          first lesson squeezed <Tex>{"\\frac{\\sin h}{h} \\to 1"}</Tex>. Multiplying top and bottom by{" "}
          <Tex>{"1 + \\cos h"}</Tex> gives{" "}
          <Tex>{"\\frac{\\cos h - 1}{h} = -\\frac{\\sin h}{h} \\cdot \\frac{\\sin h}{1 + \\cos h}"}</Tex>, which tends
          to <Tex>{"-1 \\cdot \\frac{0}{2} = 0"}</Tex>. So the limit is <Tex>{"\\cos x"}</Tex>. Both limits need{" "}
          <Tex>{"h"}</Tex> in radians, which is why calculus measures angles that way. The same two limits give the
          derivative of <Tex>{"\\cos x"}</Tex>, as the proof at the end of this lesson asks.
        </p>
      </Example>
      <TryIt id="dv-try-slopes">
        <p>
          Run it. The secant slopes of <Tex>{"\\sin"}</Tex> at 1 close in on <Tex>{"\\cos 1"}</Tex> as <Tex>{"h"}</Tex>{" "}
          shrinks, until about <Tex>{"h = 10^{-8}"}</Tex>. Beyond that the error grows again: the two values of{" "}
          <Tex>{"\\sin"}</Tex> agree in so many digits that rounding in the last ones swamps their difference.
        </p>
      </TryIt>
      <Check>
        <p>
          Use the quotient rule to differentiate <Tex>{"\\tan x = \\frac{\\sin x}{\\cos x}"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"\\frac{\\cos x \\cdot \\cos x - \\sin x \\cdot (-\\sin x)}{\\cos^2 x} = \\frac{1}{\\cos^2 x}"}</Tex>,
            since <Tex>{"\\cos^2 x + \\sin^2 x = 1"}</Tex>. It is never negative: <Tex>{"\\tan"}</Tex> rises wherever it
            is defined.
          </p>
        </Answer>
      </Check>
      <Slot id="dr-table" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dr-prove" />

      <Next>
        <NextLesson id="calc-chain-rule">
          The derivative of a function of a function, such as <Tex>{"\\sin(x^2)"}</Tex> or <Tex>{"e^{-x^2}"}</Tex>, by
          multiplying rates; then implicit differentiation, which finds slopes on curves such as a circle and the
          derivatives of inverse functions, and proves the power rule for every real power.
        </NextLesson>
        <p>
          <strong className="font-medium">Training a network.</strong> Every derivative a neural network needs is built
          from these rules and the chain rule: sums, products and the four functions here, combined.
        </p>
      </Next>
    </>
  );
}
