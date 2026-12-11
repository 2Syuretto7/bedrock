import { Answer, Check, Example, Gap, Interactive, Next, Principle, Proof, Theorem } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { MeanValue } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 6: Rolle's theorem, the mean value theorem, monotonic functions and L'Hôpital's rule. */
export default function Body() {
  return (
    <>
      <p>
        A car covers 120 kilometres in an hour and a half, an average of 80 kilometres an hour. However it sped up and
        slowed down, at some instant its speedometer read exactly 80. That everyday certainty is a theorem, and it is
        the tool that turns a derivative, a fact about single points, into facts about whole intervals.
      </p>

      <h2 className="text-h4">Rolle&rsquo;s theorem and the mean value theorem</h2>
      <Theorem name="Rolle's theorem">
        <p>
          If <Tex>{"f"}</Tex> is continuous on <Tex>{"[a, b]"}</Tex>, has a derivative at every point of{" "}
          <Tex>{"(a, b)"}</Tex>, and <Tex>{"f(a) = f(b)"}</Tex>, then <Tex>{"f'(c) = 0"}</Tex> for some <Tex>{"c"}</Tex>{" "}
          in <Tex>{"(a, b)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the extreme value theorem <Tex>{"f"}</Tex> takes a greatest and a least value on <Tex>{"[a, b]"}</Tex>. If
          both are taken only at the ends, they are equal, since <Tex>{"f(a) = f(b)"}</Tex>, so <Tex>{"f"}</Tex> is
          constant and <Tex>{"f'"}</Tex> is 0 everywhere inside. Otherwise one of them, say the greatest, is taken at
          some <Tex>{"c"}</Tex> inside. There <Tex>{"f(c + h) - f(c) \\le 0"}</Tex> for every small <Tex>{"h"}</Tex>, so
          the difference quotient is <Tex>{"\\le 0"}</Tex> for <Tex>{"h > 0"}</Tex> and <Tex>{"\\ge 0"}</Tex> for{" "}
          <Tex>{"h < 0"}</Tex>. Its limit, <Tex>{"f'(c)"}</Tex>, is then both <Tex>{"\\le 0"}</Tex> and{" "}
          <Tex>{"\\ge 0"}</Tex>: it is 0. A least value inside works the same way.
        </p>
      </Proof>
      <Theorem name="The mean value theorem">
        <p>
          If <Tex>{"f"}</Tex> is continuous on <Tex>{"[a, b]"}</Tex> and has a derivative at every point of{" "}
          <Tex>{"(a, b)"}</Tex>, then <Tex>{"f'(c) = \\frac{f(b) - f(a)}{b - a}"}</Tex> for some <Tex>{"c"}</Tex> in{" "}
          <Tex>{"(a, b)"}</Tex>: somewhere the tangent is parallel to the chord.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"m"}</Tex> be the chord&rsquo;s slope, and take the chord away from <Tex>{"f"}</Tex>:{" "}
          <Tex>{"g(x) = f(x) - f(a) - m(x - a)"}</Tex>. Then <Tex>{"g"}</Tex> is continuous on <Tex>{"[a, b]"}</Tex>{" "}
          with a derivative inside, and <Tex>{"g(a) = 0 = g(b)"}</Tex>. By Rolle&rsquo;s theorem{" "}
          <Tex>{"g'(c) = f'(c) - m = 0"}</Tex> for some <Tex>{"c"}</Tex> inside.
        </p>
      </Proof>
      <Interactive name="A tangent parallel to the chord">
        <p className="text-body text-ink-secondary">
          Choose a curve and slide the point along it. The dashed line is the chord across the interval, the solid one
          the tangent at the point; the rings mark where they are parallel. Try <Tex>{"|x|"}</Tex>, whose corner breaks
          the theorem&rsquo;s conditions.
        </p>
        <MeanValue />
      </Interactive>
      <Example name="Where it happens">
        <p>
          For <Tex>{"f(x) = x^2"}</Tex> on <Tex>{"[1, 3]"}</Tex>, the chord rises from 1 to 9 over 2, a slope of 4, and{" "}
          <Tex>{"f'(c) = 2c = 4"}</Tex> at <Tex>{"c = 2"}</Tex>. The theorem only says such a <Tex>{"c"}</Tex> exists;
          finding it is a separate matter, and it is rarely needed. What matters is the equation it gives:{" "}
          <Tex>{"f(b) - f(a) = f'(c)(b - a)"}</Tex>, a change over an interval written with one derivative.
        </p>
      </Example>
      <Gap>
        <p>
          Every condition counts. <Tex>{"|x|"}</Tex> on <Tex>{"[-1, 2]"}</Tex> is continuous, but its corner at 0 leaves
          its slope only <Tex>{"\\pm 1"}</Tex>, never the chord&rsquo;s <Tex>{"\\frac{1}{3}"}</Tex>. A function with a
          jump at an end, such as <Tex>{"f(x) = x"}</Tex> on <Tex>{"[0, 1)"}</Tex> with <Tex>{"f(1) = 0"}</Tex>, has{" "}
          <Tex>{"f(0) = f(1)"}</Tex> but slope 1 everywhere inside.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"f(2) = 7"}</Tex>, and <Tex>{"f'(x) \\le 3"}</Tex> for every <Tex>{"x"}</Tex>. How large can{" "}
          <Tex>{"f(6)"}</Tex> be?
        </p>
        <Answer>
          <p>
            <Tex>{"f(6) - f(2) = f'(c) \\cdot 4 \\le 12"}</Tex> for some <Tex>{"c"}</Tex>, so{" "}
            <Tex>{"f(6) \\le 19"}</Tex>, and the line <Tex>{"7 + 3(x - 2)"}</Tex> reaches it.
          </p>
        </Answer>
      </Check>
      <Slot id="mv-mvt" />

      <h2 className="text-h4">What a derivative says about a function</h2>
      <Theorem name="Rising and falling">
        <p>
          Suppose <Tex>{"f"}</Tex> has a derivative at every point of an interval <Tex>{"I"}</Tex>. If{" "}
          <Tex>{"f' > 0"}</Tex> on <Tex>{"I"}</Tex>, then <Tex>{"f"}</Tex> is increasing on <Tex>{"I"}</Tex>; if{" "}
          <Tex>{"f' < 0"}</Tex>, decreasing; and if <Tex>{"f' = 0"}</Tex>, constant.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take any <Tex>{"x_1 < x_2"}</Tex> in <Tex>{"I"}</Tex>. By the mean value theorem on <Tex>{"[x_1, x_2]"}</Tex>,{" "}
          <Tex>{"f(x_2) - f(x_1) = f'(c)(x_2 - x_1)"}</Tex> for some <Tex>{"c"}</Tex> between them, which is in{" "}
          <Tex>{"I"}</Tex>. The second factor is positive, so the change has the sign of <Tex>{"f'(c)"}</Tex>: positive,
          negative or 0 in the three cases.
        </p>
      </Proof>
      <Principle name="Same derivative, same function up to a constant">
        <p>
          If <Tex>{"f' = g'"}</Tex> on an interval, then <Tex>{"f - g"}</Tex> has derivative 0 there, so it is a
          constant: <Tex>{"f = g + C"}</Tex>. Every function with derivative <Tex>{"2x"}</Tex> on the real line is{" "}
          <Tex>{"x^2 + C"}</Tex> for some constant <Tex>{"C"}</Tex>, which is what will make integrals work.
        </p>
      </Principle>
      <Example name="Exactly one root">
        <p>
          <Tex>{"f(x) = x^3 + x - 1"}</Tex> has <Tex>{"f'(x) = 3x^2 + 1 > 0"}</Tex>, so it is increasing on the whole
          line and crosses 0 at most once. It is negative at 0 and positive at 1, so by the intermediate value theorem
          it crosses exactly once, between 0 and 1. Rising everywhere and changing sign pins down the number of roots.
        </p>
      </Example>
      <Gap>
        <p>
          <Tex>{"f' > 0"}</Tex> is enough, not needed: <Tex>{"x^3"}</Tex> is increasing although its derivative is 0 at
          0. And the theorem is about intervals. <Tex>{"\\frac{1}{x}"}</Tex> has a negative derivative at every point of
          its domain, yet <Tex>{"-1 < 1"}</Tex> while <Tex>{"\\frac{1}{-1} < \\frac{1}{1}"}</Tex>: its domain has a gap
          at 0, and the theorem says it decreases on each side of the gap separately.
        </p>
      </Gap>
      <Slot id="mo-monotonic" />

      <h2 className="text-h4">L&rsquo;Hôpital&rsquo;s rule</h2>
      <Theorem name="L'Hôpital's rule">
        <p>
          Suppose <Tex>{"f(x) \\to 0"}</Tex> and <Tex>{"g(x) \\to 0"}</Tex> as <Tex>{"x \\to a"}</Tex>, both have
          derivatives near <Tex>{"a"}</Tex>, <Tex>{"g' \\ne 0"}</Tex> near <Tex>{"a"}</Tex>, and{" "}
          <Tex>{"\\frac{f'(x)}{g'(x)} \\to L"}</Tex>. Then <Tex>{"\\frac{f(x)}{g(x)} \\to L"}</Tex>. The same holds when{" "}
          <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex> both grow without bound, and when <Tex>{"a"}</Tex> is{" "}
          <Tex>{"\\infty"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The case where <Tex>{"f(a) = g(a) = 0"}</Tex>, <Tex>{"f'"}</Tex> and <Tex>{"g'"}</Tex> are continuous at{" "}
          <Tex>{"a"}</Tex> and <Tex>{"g'(a) \\ne 0"}</Tex> shows why it works. For <Tex>{"x"}</Tex> near{" "}
          <Tex>{"a"}</Tex>,{" "}
          <Tex>
            {
              "\\frac{f(x)}{g(x)} = \\frac{f(x) - f(a)}{g(x) - g(a)} = \\frac{(f(x) - f(a))/(x - a)}{(g(x) - g(a))/(x - a)}"
            }
          </Tex>
          , and the two quotients close in on <Tex>{"f'(a)"}</Tex> and <Tex>{"g'(a)"}</Tex>. The general case uses a
          mean value theorem for two functions at once, Cauchy&rsquo;s, proved from Rolle&rsquo;s theorem the same way.
        </p>
      </Proof>
      <Example name="Twice">
        <p>
          <Tex>{"\\lim_{x \\to 0} \\frac{e^x - 1 - x}{x^2}"}</Tex> is <Tex>{"\\tfrac{0}{0}"}</Tex>. The derivatives give{" "}
          <Tex>{"\\frac{e^x - 1}{2x}"}</Tex>, still <Tex>{"\\tfrac{0}{0}"}</Tex>; again,{" "}
          <Tex>{"\\frac{e^x}{2} \\to \\frac{1}{2}"}</Tex>. So the limit is <Tex>{"\\frac{1}{2}"}</Tex>: near 0,{" "}
          <Tex>{"e^x"}</Tex> is <Tex>{"1 + x"}</Tex> plus about half of <Tex>{"x^2"}</Tex>.
        </p>
      </Example>
      <Example name="Rates of growth">
        <p>
          <Tex>{"\\frac{\\ln x}{x}"}</Tex> as <Tex>{"x \\to \\infty"}</Tex> is <Tex>{"\\tfrac{\\infty}{\\infty}"}</Tex>,
          and the derivatives give <Tex>{"\\frac{1/x}{1} \\to 0"}</Tex>: the logarithm grows more slowly than{" "}
          <Tex>{"x"}</Tex>. Other forms are first rewritten as a fraction: <Tex>{"x \\ln x = \\frac{\\ln x}{1/x}"}</Tex>{" "}
          as <Tex>{"x \\to 0^+"}</Tex>, and a power such as <Tex>{"\\left(1 + \\frac{1}{n}\\right)^n"}</Tex> through its
          logarithm, <Tex>{"n \\ln\\left(1 + \\frac{1}{n}\\right) \\to 1"}</Tex>, so the power tends to <Tex>{"e"}</Tex>
          .
        </p>
      </Example>
      <Gap>
        <p>
          The rule needs <Tex>{"\\tfrac{0}{0}"}</Tex> or <Tex>{"\\tfrac{\\infty}{\\infty}"}</Tex>. Applied to{" "}
          <Tex>{"\\frac{x + 1}{x + 2}"}</Tex> at 0, whose limit is plainly <Tex>{"\\frac{1}{2}"}</Tex>, it would give{" "}
          <Tex>{"\\frac{1}{1} = 1"}</Tex>, which is wrong. And it divides the derivatives, never differentiates the
          fraction by the quotient rule.
        </p>
      </Gap>
      <Check>
        <p>
          Find <Tex>{"\\lim_{x \\to 0} \\frac{\\tan x - x}{x^3}"}</Tex>, using{" "}
          <Tex>{"\\frac{d}{dx} \\tan x = \\frac{1}{\\cos^2 x} = 1 + \\tan^2 x"}</Tex>.
        </p>
        <Answer>
          <p>
            The derivatives give{" "}
            <Tex>{"\\frac{\\tan^2 x}{3x^2} = \\frac{1}{3}\\left(\\frac{\\tan x}{x}\\right)^2"}</Tex>, and{" "}
            <Tex>{"\\frac{\\tan x}{x} \\to 1"}</Tex>, so the limit is <Tex>{"\\frac{1}{3}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="lh-lhopital" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mv-prove" />

      <Next>
        <NextLesson id="calc-extrema">
          Where a function is largest or smallest: critical points, the tests that tell a maximum from a minimum, the
          way a graph bends, and optimisation problems, from fencing a field to fitting a line to data.
        </NextLesson>
        <p>
          <strong className="font-medium">Antiderivatives.</strong> Two functions with the same derivative differ by a
          constant, so an antiderivative is known up to one: the &ldquo;+ C&rdquo; of the lesson on the fundamental
          theorem of calculus.
        </p>
        <p>
          <strong className="font-medium">Taylor&rsquo;s theorem.</strong> The mean value theorem is its first case; the
          lesson on Taylor polynomials extends it to bound the error of any polynomial approximation.
        </p>
      </Next>
    </>
  );
}
