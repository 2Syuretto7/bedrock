import { Answer, Check, Example, Gap, Interactive, Next, Principle, Proof, Theorem } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { ChainGraph } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 5: the chain rule, implicit differentiation and the derivatives of inverse functions. */
export default function Body() {
  return (
    <>
      <p>
        Most functions worth differentiating are built by feeding one function into another: <Tex>{"\\sin(x^2)"}</Tex>,{" "}
        <Tex>{"e^{-x^2}"}</Tex>, <Tex>{"(3x + 1)^{10}"}</Tex>, or a neural network, which is hundreds of simple
        functions applied one after another. The chain rule says how fast such a chain changes, and training a network
        is the chain rule applied to every one of its weights.
      </p>

      <h2 className="text-h4">Functions of functions</h2>
      <p>
        If <Tex>{"u = g(x)"}</Tex> changes 3 times as fast as <Tex>{"x"}</Tex> near some point, and{" "}
        <Tex>{"y = f(u)"}</Tex> changes 5 times as fast as <Tex>{"u"}</Tex> near the matching point, then a small nudge
        to <Tex>{"x"}</Tex> is tripled in <Tex>{"u"}</Tex> and then multiplied by five in <Tex>{"y"}</Tex>:{" "}
        <Tex>{"y"}</Tex> changes 15 times as fast as <Tex>{"x"}</Tex>. Rates along a chain multiply.
      </p>
      <Theorem name="The chain rule">
        <p>
          If <Tex>{"g"}</Tex> has a derivative at <Tex>{"x"}</Tex> and <Tex>{"f"}</Tex> has one at <Tex>{"g(x)"}</Tex>,
          then <Tex>{"(f \\circ g)'(x) = f'(g(x)) \\, g'(x)"}</Tex>. With <Tex>{"u = g(x)"}</Tex> and{" "}
          <Tex>{"y = f(u)"}</Tex>, it reads <Tex>{"\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"u = g(x)"}</Tex>, and let <Tex>{"\\varphi(k) = \\frac{f(u + k) - f(u)}{k}"}</Tex> for{" "}
          <Tex>{"k \\ne 0"}</Tex> and <Tex>{"\\varphi(0) = f'(u)"}</Tex>. Then <Tex>{"\\varphi(k) \\to f'(u)"}</Tex> as{" "}
          <Tex>{"k \\to 0"}</Tex>, and <Tex>{"f(u + k) - f(u) = \\varphi(k) \\, k"}</Tex> for every <Tex>{"k"}</Tex>,
          zero included. Put <Tex>{"k = g(x + h) - g(x)"}</Tex>: then{" "}
          <Tex>{"\\frac{f(g(x + h)) - f(g(x))}{h} = \\varphi(k) \\cdot \\frac{g(x + h) - g(x)}{h}"}</Tex>. As{" "}
          <Tex>{"h \\to 0"}</Tex>, <Tex>{"k \\to 0"}</Tex> because <Tex>{"g"}</Tex> is continuous, so the first factor
          closes in on <Tex>{"f'(g(x))"}</Tex> and the second on <Tex>{"g'(x)"}</Tex>. Defining{" "}
          <Tex>{"\\varphi(0)"}</Tex> is what lets the proof through when <Tex>{"g(x + h) = g(x)"}</Tex>, where the
          quotient for <Tex>{"f"}</Tex> would divide by 0.
        </p>
      </Proof>
      <Interactive name="Rates along a chain">
        <p className="text-body text-ink-secondary">
          Choose a function and shrink the step. The readout splits the secant&rsquo;s slope into how fast the inside
          moves and how fast the outside moves with it; their product is the slope, and as the step shrinks the two
          rates close in on the two derivatives the chain rule multiplies.
        </p>
        <ChainGraph />
      </Interactive>
      <Example name="Three chains">
        <p>
          <Tex>{"\\frac{d}{dx} \\sin(x^2) = \\cos(x^2) \\cdot 2x"}</Tex>: the outer derivative, <Tex>{"\\cos"}</Tex>,
          taken at the inner value <Tex>{"x^2"}</Tex>, times the inner derivative. Likewise{" "}
          <Tex>{"\\frac{d}{dx} (3x + 1)^{10} = 10 (3x + 1)^9 \\cdot 3"}</Tex>, and{" "}
          <Tex>{"\\frac{d}{dx} e^{kx} = k e^{kx}"}</Tex> for any constant <Tex>{"k"}</Tex>, which is why exponential
          growth at rate <Tex>{"k"}</Tex> is written <Tex>{"e^{kt}"}</Tex>. A longer chain multiplies more factors:{" "}
          <Tex>{"\\frac{d}{dx} e^{\\sin(x^2)} = e^{\\sin(x^2)} \\cos(x^2) \\cdot 2x"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The usual slip is to stop at the outer derivative: <Tex>{"\\frac{d}{dx} \\sin(2x)"}</Tex> is{" "}
          <Tex>{"2\\cos(2x)"}</Tex>, not <Tex>{"\\cos(2x)"}</Tex>. The double-angle formula confirms it:{" "}
          <Tex>{"\\sin 2x = 2\\sin x\\cos x"}</Tex>, whose derivative by the product rule is{" "}
          <Tex>{"2\\cos^2 x - 2\\sin^2 x = 2\\cos 2x"}</Tex>. The other is to take the outer derivative at{" "}
          <Tex>{"x"}</Tex> instead of at the inner value: the derivative of <Tex>{"(x^2 + 1)^3"}</Tex> is{" "}
          <Tex>{"3(x^2 + 1)^2 \\cdot 2x"}</Tex>, never <Tex>{"3x^2 \\cdot 2x"}</Tex>.
        </p>
      </Gap>
      <Slot id="cr-chain" />

      <h2 className="text-h4">Exponentials and logarithms in chains</h2>
      <Principle name="Logarithms of functions">
        <p>
          With <Tex>{"\\ln"}</Tex> outside, <Tex>{"\\frac{d}{dx} \\ln g(x) = \\frac{g'(x)}{g(x)}"}</Tex> wherever{" "}
          <Tex>{"g(x) > 0"}</Tex>: the rate of change of <Tex>{"g"}</Tex> as a fraction of <Tex>{"g"}</Tex> itself, its
          relative rate. And any base is a power of <Tex>{"e"}</Tex>: <Tex>{"a^x = e^{x \\ln a}"}</Tex> and, for{" "}
          <Tex>{"x > 0"}</Tex>, <Tex>{"x^r = e^{r \\ln x}"}</Tex>. Through the chain rule these give the derivatives of{" "}
          <Tex>{"a^x"}</Tex> and of <Tex>{"x^r"}</Tex> for every real <Tex>{"r"}</Tex>, the power rule at last in full:
          the proof at the end of this lesson asks for both.
        </p>
      </Principle>
      <Check>
        <p>
          A sine that takes degrees is <Tex>{"s(x) = \\sin\\left(\\frac{\\pi x}{180}\\right)"}</Tex>: its{" "}
          <Tex>{"x"}</Tex> is an angle in degrees, and <Tex>{"\\frac{\\pi x}{180}"}</Tex> is the same angle in radians.
          What is <Tex>{"s'(x)"}</Tex>, and what factor would every derivative of sine and cosine carry if angles were
          measured in degrees?
        </p>
        <Answer>
          <p>
            By the chain rule, <Tex>{"s'(x) = \\frac{\\pi}{180} \\cos\\left(\\frac{\\pi x}{180}\\right)"}</Tex>. In
            degrees every derivative of sine or cosine carries the factor <Tex>{"\\frac{\\pi}{180}"}</Tex>; in radians
            the factor is 1, so the rules stay clean, which is why calculus measures angles in radians.
          </p>
        </Answer>
      </Check>
      <Slot id="cr-inverse" />

      <h2 className="text-h4">Implicit differentiation</h2>
      <p>
        The circle <Tex>{"x^2 + y^2 = 25"}</Tex> is not the graph of one function: above the axis{" "}
        <Tex>{"y = \\sqrt{25 - x^2}"}</Tex> and below it <Tex>{"y = -\\sqrt{25 - x^2}"}</Tex>. Near any point where it
        is not vertical, though, it is the graph of some function <Tex>{"y(x)"}</Tex>, and its slope can be found
        without solving for <Tex>{"y"}</Tex> at all.
      </p>
      <Principle name="Implicit differentiation">
        <p>
          Differentiate both sides of the equation with respect to <Tex>{"x"}</Tex>, treating <Tex>{"y"}</Tex> as a
          function of <Tex>{"x"}</Tex>: by the chain rule, <Tex>{"\\frac{d}{dx} y^2 = 2y \\frac{dy}{dx}"}</Tex>, and by
          the product rule <Tex>{"\\frac{d}{dx} (xy) = y + x \\frac{dy}{dx}"}</Tex>. Then solve for{" "}
          <Tex>{"\\frac{dy}{dx}"}</Tex>.
        </p>
      </Principle>
      <Example name="The circle">
        <p>
          From <Tex>{"x^2 + y^2 = 25"}</Tex>, <Tex>{"2x + 2y \\frac{dy}{dx} = 0"}</Tex>, so{" "}
          <Tex>{"\\frac{dy}{dx} = -\\frac{x}{y}"}</Tex> wherever <Tex>{"y \\ne 0"}</Tex>. The radius to{" "}
          <Tex>{"(x, y)"}</Tex> has slope <Tex>{"\\frac{y}{x}"}</Tex>, and the product of the two slopes is{" "}
          <Tex>{"-1"}</Tex>: the tangent to a circle is perpendicular to the radius, as geometry says. At{" "}
          <Tex>{"y = 0"}</Tex> the formula divides by 0, and there the tangent is vertical.
        </p>
      </Example>
      <Example name="A curve no formula untangles">
        <p>
          The curve <Tex>{"x^3 + y^3 = 6xy"}</Tex> passes through <Tex>{"(3, 3)"}</Tex>. Differentiating,{" "}
          <Tex>{"3x^2 + 3y^2 y' = 6y + 6x y'"}</Tex>, so <Tex>{"y' = \\frac{6y - 3x^2}{3y^2 - 6x}"}</Tex>, which is{" "}
          <Tex>{"\\frac{18 - 27}{27 - 18} = -1"}</Tex> at <Tex>{"(3, 3)"}</Tex>. Solving the cubic for <Tex>{"y"}</Tex>{" "}
          first would be far harder.
        </p>
      </Example>
      <Slot id="im-implicit" />

      <h2 className="text-h4">Inverse functions</h2>
      <Theorem name="The derivative of an inverse">
        <p>
          If <Tex>{"f"}</Tex> has an inverse <Tex>{"g"}</Tex> with a derivative at <Tex>{"y = f(x)"}</Tex>, and{" "}
          <Tex>{"f'(x) \\ne 0"}</Tex>, then <Tex>{"g'(y) = \\frac{1}{f'(x)}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"f(g(y)) = y"}</Tex> for every <Tex>{"y"}</Tex> near the point. Differentiate both sides with respect to{" "}
          <Tex>{"y"}</Tex>, by the chain rule: <Tex>{"f'(g(y)) \\, g'(y) = 1"}</Tex>. Since <Tex>{"g(y) = x"}</Tex> and{" "}
          <Tex>{"f'(x) \\ne 0"}</Tex>, dividing gives <Tex>{"g'(y) = \\frac{1}{f'(x)}"}</Tex>.
        </p>
      </Proof>
      <p>
        Reflecting a graph in the line <Tex>{"y = x"}</Tex> swaps rise and run, so every slope turns into its
        reciprocal. Where <Tex>{"f'(x) = 0"}</Tex> the reflected tangent is vertical and the inverse has no derivative,
        as the cube root, the inverse of <Tex>{"x^3"}</Tex>, has none at 0.
      </p>
      <Example name="arcsin">
        <p>
          <Tex>{"y = \\arcsin x"}</Tex> means <Tex>{"\\sin y = x"}</Tex> with{" "}
          <Tex>{"-\\frac{\\pi}{2} \\le y \\le \\frac{\\pi}{2}"}</Tex>. Differentiating,{" "}
          <Tex>{"\\cos y \\cdot y' = 1"}</Tex>, so <Tex>{"y' = \\frac{1}{\\cos y}"}</Tex>. On that range{" "}
          <Tex>{"\\cos y \\ge 0"}</Tex>, so <Tex>{"\\cos y = \\sqrt{1 - \\sin^2 y} = \\sqrt{1 - x^2}"}</Tex>, and{" "}
          <Tex>{"\\frac{d}{dx} \\arcsin x = \\frac{1}{\\sqrt{1 - x^2}}"}</Tex> for <Tex>{"-1 < x < 1"}</Tex>. The same
          steps give <Tex>{"\\frac{d}{dx} \\arctan x = \\frac{1}{1 + x^2}"}</Tex>, which the proof at the end asks for.
        </p>
      </Example>
      <Example name="Taking logarithms first">
        <p>
          <Tex>{"y = x^x"}</Tex> for <Tex>{"x > 0"}</Tex> is neither a power of <Tex>{"x"}</Tex> nor an exponential with
          a fixed base. Take logarithms: <Tex>{"\\ln y = x \\ln x"}</Tex>. Differentiating implicitly,{" "}
          <Tex>{"\\frac{y'}{y} = \\ln x + 1"}</Tex>, so <Tex>{"y' = x^x (\\ln x + 1)"}</Tex>. It is 0 at{" "}
          <Tex>{"x = \\frac{1}{e}"}</Tex>, where <Tex>{"x^x"}</Tex> is least.
        </p>
      </Example>
      <Check>
        <p>
          <Tex>{"\\sqrt{x}"}</Tex> is the inverse of <Tex>{"x^2"}</Tex> for <Tex>{"x \\ge 0"}</Tex>. Use the theorem to
          find its derivative at <Tex>{"y = 9"}</Tex>, and check it against the power rule.
        </p>
        <Answer>
          <p>
            <Tex>{"9 = 3^2"}</Tex> and the derivative of <Tex>{"x^2"}</Tex> at 3 is 6, so the slope of{" "}
            <Tex>{"\\sqrt{y}"}</Tex> at 9 is <Tex>{"\\frac{1}{6}"}</Tex>. The power rule gives{" "}
            <Tex>{"\\frac{1}{2\\sqrt{9}} = \\frac{1}{6}"}</Tex>, the same.
          </p>
        </Answer>
      </Check>
      <Slot id="im-inverse" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cr-prove" />

      <Next>
        <NextLesson id="calc-mvt">
          The mean value theorem: somewhere between two points the tangent is parallel to the chord. It is the bridge
          from a derivative at a point to what a function does over a whole interval, and it proves that a positive
          derivative means a rising function, and L&rsquo;Hôpital&rsquo;s rule for limits of the{" "}
          <Tex>{"\\tfrac{0}{0}"}</Tex> kind.
        </NextLesson>
        <p>
          <strong className="font-medium">Backpropagation.</strong> A network&rsquo;s loss is a long chain of functions
          of its weights; the chain rule, applied from the loss backwards, gives the derivative for every weight at
          once.
        </p>
        <p>
          <strong className="font-medium">Substitution.</strong> The chain rule run backwards is substitution, one of
          the main ways of finding areas under curves, in the lesson on techniques of integration.
        </p>
      </Next>
    </>
  );
}
