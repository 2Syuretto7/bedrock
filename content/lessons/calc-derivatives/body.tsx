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
import { Tex } from "@/components/maths/tex";
import { SecantTangent } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 3: the derivative, where it fails, and the derivative as a function. */
export default function Body() {
  return (
    <>
      <p>
        A car&rsquo;s speedometer reads 60 at one instant. Over an hour it might have covered 60 kilometres, but the
        reading means something sharper: how fast the distance is growing at that very moment, over no interval at all.
        An average over an interval is a slope between two points; the speed at an instant is a slope at one point, and
        the limits of the last two lessons are what make it exact.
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
      <p>
        This is a limit in the last lesson&rsquo;s exact sense, with <Tex>{"h"}</Tex> as the variable: for every{" "}
        <Tex>{"\\varepsilon > 0"}</Tex> there is a <Tex>{"\\delta > 0"}</Tex> such that every secant with{" "}
        <Tex>{"0 < |h| < \\delta"}</Tex> has a slope within <Tex>{"\\varepsilon"}</Tex> of <Tex>{"f'(a)"}</Tex>. The
        value at <Tex>{"h = 0"}</Tex> itself, <Tex>{"\\tfrac{0}{0}"}</Tex>, never enters.
      </p>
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
      <Example name="1/x at 3">
        <p>
          A fraction is worked over one denominator before the <Tex>{"h"}</Tex> can cancel. For{" "}
          <Tex>{"f(x) = \\frac{1}{x}"}</Tex> at 3,{" "}
          <Tex>{"\\frac{1}{3 + h} - \\frac{1}{3} = \\frac{3 - (3 + h)}{3(3 + h)} = \\frac{-h}{3(3 + h)}"}</Tex>, so the
          quotient is <Tex>{"\\frac{-1}{3(3 + h)}"}</Tex>, which tends to <Tex>{"-\\frac{1}{9}"}</Tex>. The tangent at 3
          falls a ninth for every step to the right.
        </p>
      </Example>
      <Slot id="dv-tangent" />

      <h2 className="text-h4">Where a derivative fails</h2>
      <Example name="A corner">
        <p>
          For <Tex>{"|x|"}</Tex> at 0 the difference quotient is <Tex>{"\\frac{|h|}{h}"}</Tex>: 1 for every{" "}
          <Tex>{"h > 0"}</Tex> and <Tex>{"-1"}</Tex> for every <Tex>{"h < 0"}</Tex>. The two one-sided limits, the right
          and left derivatives, differ, so there is no limit and no derivative: the graph has a corner, and no single
          line touches it there.
        </p>
      </Example>
      <Example name="A vertical tangent">
        <p>
          A curve can also fail by turning vertical. For the cube root, the quotient at 0 is{" "}
          <Tex>{"\\frac{h^{1/3}}{h} = h^{-2/3}"}</Tex>, which grows without bound as <Tex>{"h \\to 0"}</Tex> from either
          side. The secants stand up ever more steeply, and an infinite slope is not a number, so there is no
          derivative.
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
        So a jump or a hole rules a derivative out at once. The converse fails: <Tex>{"|x|"}</Tex> is continuous at 0
        with no derivative there. Continuity says the graph has no break; a derivative says more, that close up it looks
        like a straight line.
      </p>
      <Example name="Two pieces that join smoothly">
        <p>
          Take <Tex>{"f(x) = 0"}</Tex> for <Tex>{"x \\le 0"}</Tex> and <Tex>{"f(x) = x^3"}</Tex> for{" "}
          <Tex>{"x > 0"}</Tex>. From the left the quotient at 0 is <Tex>{"\\frac{0}{h} = 0"}</Tex>; from the right it is{" "}
          <Tex>{"\\frac{h^3}{h} = h^2"}</Tex>, which tends to 0. The one-sided derivatives agree, so{" "}
          <Tex>{"f'(0) = 0"}</Tex>: the pieces meet without a corner. Had the right piece been <Tex>{"x"}</Tex>, the
          right derivative would be 1 and the join a corner.
        </p>
      </Example>
      <Gap>
        <p>
          A formula for <Tex>{"f'"}</Tex> that works on either side does not settle the join. Each piece&rsquo;s slope
          at the join counts only if the pieces meet there: a function with a jump has no derivative at the jump, even
          when the two pieces have the same slope.
        </p>
      </Gap>
      <Slot id="dv-where" />

      <h2 className="text-h4">The derivative as a function</h2>
      <Definition term="The derivative as a function">
        <p>
          Working the limit out at every <Tex>{"x"}</Tex> at once gives a new function, <Tex>{"f'"}</Tex>, the slope of{" "}
          <Tex>{"f"}</Tex> at each point. For <Tex>{"f(x) = x^2"}</Tex>,{" "}
          <Tex>{"\\frac{(x + h)^2 - x^2}{h} = 2x + h"}</Tex>, so <Tex>{"f'(x) = 2x"}</Tex>. If <Tex>{"y = f(x)"}</Tex>{" "}
          it is also written <Tex>{"\\frac{dy}{dx}"}</Tex>, a small change in <Tex>{"y"}</Tex> over a small change in{" "}
          <Tex>{"x"}</Tex>, and <Tex>{"\\frac{d}{dx}"}</Tex> on its own means &ldquo;the derivative of&rdquo;:{" "}
          <Tex>{"\\frac{d}{dx} x^2 = 2x"}</Tex>.
        </p>
      </Definition>
      <Example name="Every cubic">
        <p>
          For <Tex>{"f(x) = ax^3 + bx^2 + cx + d"}</Tex>, expanding <Tex>{"f(x + h)"}</Tex> and taking{" "}
          <Tex>{"f(x)"}</Tex> away leaves <Tex>{"a(3x^2 h + 3x h^2 + h^3) + b(2xh + h^2) + ch"}</Tex>, and dividing by{" "}
          <Tex>{"h"}</Tex> gives <Tex>{"3ax^2 + 2bx + c + (3ax + b)h + ah^2"}</Tex>. As <Tex>{"h \\to 0"}</Tex> the
          terms with <Tex>{"h"}</Tex> vanish: <Tex>{"f'(x) = 3ax^2 + 2bx + c"}</Tex>, a quadratic. With{" "}
          <Tex>{"a = 0"}</Tex> this covers every quadratic, <Tex>{"\\frac{d}{dx}(bx^2 + cx + d) = 2bx + c"}</Tex>, and
          with <Tex>{"a = b = 0"}</Tex> every line, whose slope is its gradient everywhere. The constant{" "}
          <Tex>{"d"}</Tex> drops out: shifting a graph up changes no slope.
        </p>
      </Example>
      <Definition term="Higher derivatives">
        <p>
          The derivative of <Tex>{"f'"}</Tex> is the second derivative, <Tex>{"f''"}</Tex>, also written{" "}
          <Tex>{"\\frac{d^2y}{dx^2}"}</Tex>; then come <Tex>{"f'''"}</Tex> and, in general, the <Tex>{"n"}</Tex>th
          derivative <Tex>{"f^{(n)}"}</Tex>. Where <Tex>{"f'"}</Tex> is a rate, how fast <Tex>{"f"}</Tex> changes,{" "}
          <Tex>{"f''"}</Tex> is a rate of a rate: how fast the slope itself is changing.
        </p>
      </Definition>
      <Example name="Position, velocity, acceleration">
        <p>
          A particle is at <Tex>{"s(t) = t^3 - 3t"}</Tex> metres after <Tex>{"t"}</Tex> seconds. Its velocity is{" "}
          <Tex>{"v(t) = s'(t) = 3t^2 - 3"}</Tex> metres per second, and its acceleration{" "}
          <Tex>{"a(t) = v'(t) = s''(t) = 6t"}</Tex> metres per second per second. At <Tex>{"t = 1"}</Tex> it is
          momentarily at rest, <Tex>{"v(1) = 0"}</Tex>, yet accelerating at 6: its velocity is 0 but changing, so it
          does not stay at rest.
        </p>
      </Example>
      <Principle name="A second difference">
        <p>
          Just as a secant slope estimates <Tex>{"f'"}</Tex>, a difference of two secant slopes estimates{" "}
          <Tex>{"f''"}</Tex>: the slope just right of <Tex>{"x"}</Tex> minus the slope just left of it, over{" "}
          <Tex>{"h"}</Tex>, is <Tex>{"\\frac{f(x + h) - 2f(x) + f(x - h)}{h^2}"}</Tex>, and it closes in on{" "}
          <Tex>{"f''(x)"}</Tex> as <Tex>{"h \\to 0"}</Tex> wherever <Tex>{"f''"}</Tex> is continuous. In floating point
          it fails sooner than a first difference does, since it divides by <Tex>{"h^2"}</Tex>: with{" "}
          <Tex>{"h = 10^{-8}"}</Tex> that is <Tex>{"10^{-16}"}</Tex>, and rounding in <Tex>{"f"}</Tex>&rsquo;s last
          digit is blown up past any use.
        </p>
      </Principle>
      <Check>
        <p>
          The third derivative of a cubic <Tex>{"ax^3 + bx^2 + cx + d"}</Tex> is a constant. Which one, and what is its
          fourth derivative?
        </p>
        <Answer>
          <p>
            <Tex>{"f' = 3ax^2 + 2bx + c"}</Tex>, then <Tex>{"f'' = 6ax + 2b"}</Tex>, a line with slope <Tex>{"6a"}</Tex>
            , so <Tex>{"f''' = 6a"}</Tex>, a constant, and the fourth derivative is 0.
          </p>
        </Answer>
      </Check>
      <Slot id="hd-higher" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dv-prove" />

      <Next>
        <NextLesson id="calc-rules">
          The power rule for every power, sums and constant multiples, products and quotients, and the derivatives of{" "}
          <Tex>{"e^x"}</Tex>, <Tex>{"\\ln x"}</Tex>, <Tex>{"\\sin x"}</Tex> and <Tex>{"\\cos x"}</Tex>, each proved once
          from the definition, so that no derivative has to be worked out from a limit again.
        </NextLesson>
        <p>
          <strong className="font-medium">The shape of a graph.</strong> The sign of <Tex>{"f'"}</Tex> says where a
          graph rises and falls, and the sign of <Tex>{"f''"}</Tex> which way it bends: the lessons on the mean value
          theorem and on maxima and minima prove both and put them to work.
        </p>
      </Next>
    </>
  );
}
