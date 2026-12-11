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
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { SubstitutionAreas } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 13: substitution, integration by parts, and improper integrals. */
export default function Body() {
  return (
    <>
      <p>
        The previous lesson turned an integral into one subtraction, once an antiderivative is known. The table gives
        antiderivatives of powers, <Tex>{"\\frac{1}{x}"}</Tex>, <Tex>{"e^x"}</Tex>, <Tex>{"\\sin"}</Tex> and{" "}
        <Tex>{"\\cos"}</Tex>, but not of <Tex>{"x e^x"}</Tex> or <Tex>{"x \\cos(x^2)"}</Tex>. Two techniques reach a
        great many more, each a rule for derivatives run backwards. Then the ends themselves are pushed out to
        infinity.
      </p>

      <h2 className="text-h4">Substitution</h2>
      <Theorem name="Integration by substitution">
        <p>
          Let <Tex>{"g"}</Tex> have a continuous derivative on <Tex>{"[a, b]"}</Tex>, and let <Tex>{"f"}</Tex> be
          continuous on an interval holding every value of <Tex>{"g"}</Tex> there. Then{" "}
          <Tex>{"\\int_a^b f(g(x)) \\, g'(x) \\, dx = \\int_{g(a)}^{g(b)} f(u) \\, du"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"F"}</Tex> be an antiderivative of <Tex>{"f"}</Tex>, which exists by the fundamental theorem. By
          the chain rule, <Tex>{"F(g(x))"}</Tex> has derivative <Tex>{"f(g(x)) \\, g'(x)"}</Tex>, so by the fundamental
          theorem the left side is <Tex>{"F(g(b)) - F(g(a))"}</Tex>. So is the right side, with <Tex>{"F"}</Tex> taken
          at its ends <Tex>{"g(b)"}</Tex> and <Tex>{"g(a)"}</Tex>.
        </p>
      </Proof>
      <Principle name="How to substitute">
        <p>
          Look for a function inside another whose derivative also stands as a factor. Name the inside{" "}
          <Tex>{"u = g(x)"}</Tex>, write <Tex>{"du = g'(x) \\, dx"}</Tex>, and replace every <Tex>{"x"}</Tex>, the{" "}
          <Tex>{"dx"}</Tex> and both ends, so that nothing in <Tex>{"x"}</Tex> is left. A constant factor that is
          missing can be put in and divided out again.
        </p>
      </Principle>
      <Example name="A power inside a power">
        <p>
          In <Tex>{"\\int_0^1 x (x^2 + 1)^3 \\, dx"}</Tex>, put <Tex>{"u = x^2 + 1"}</Tex>, so{" "}
          <Tex>{"du = 2x \\, dx"}</Tex> and <Tex>{"x \\, dx = \\frac{1}{2} du"}</Tex>; the ends 0 and 1 become 1 and 2.
          The integral is{" "}
          <Tex>{"\\frac{1}{2} \\int_1^2 u^3 \\, du = \\frac{1}{2} \\cdot \\frac{2^4 - 1^4}{4} = \\frac{15}{8}"}</Tex>.
        </p>
      </Example>
      <Interactive name="One integral, two areas">
        <p className="text-body text-ink-secondary">
          Pick an integral and a number of rectangles. On the left is its area in <Tex>{"x"}</Tex>; on the right, after
          the substitution, an area in <Tex>{"u"}</Tex> with the new ends. The two regions look nothing alike, yet their
          sums close in on the same number.
        </p>
        <SubstitutionAreas />
      </Interactive>
      <Gap>
        <p>
          Change the ends along with everything else, or change back to <Tex>{"x"}</Tex> before putting the old ends
          in; mixing the two is the commonest slip. And the derivative of the inside must really be there:{" "}
          <Tex>{"u = x^2"}</Tex> does nothing for <Tex>{"\\int e^{x^2} \\, dx"}</Tex>, which has no{" "}
          <Tex>{"x"}</Tex> to make <Tex>{"du"}</Tex> from, and indeed has no antiderivative made of familiar functions
          at all.
        </p>
      </Gap>
      <Slot id="su-rules" />

      <h2 className="text-h4">Integration by parts</h2>
      <Theorem name="Integration by parts">
        <p>
          Let <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> have continuous derivatives on <Tex>{"[a, b]"}</Tex>. Then{" "}
          <Tex>{"\\int_a^b u \\, v' \\, dx = \\left[u v\\right]_a^b - \\int_a^b u' \\, v \\, dx"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the product rule, <Tex>{"(uv)' = u'v + uv'"}</Tex>, and every term is continuous. Integrate both sides
          from <Tex>{"a"}</Tex> to <Tex>{"b"}</Tex>: by the fundamental theorem the left side gives{" "}
          <Tex>{"\\left[uv\\right]_a^b"}</Tex>, and the right side splits into{" "}
          <Tex>{"\\int_a^b u'v \\, dx + \\int_a^b uv' \\, dx"}</Tex>. Rearranging gives the rule.
        </p>
      </Proof>
      <Principle name="Choosing u">
        <p>
          The rule trades <Tex>{"\\int u v'"}</Tex> for <Tex>{"\\int u' v"}</Tex>, so it pays when <Tex>{"u"}</Tex>{" "}
          gets simpler on being differentiated and <Tex>{"v'"}</Tex> is no worse on being integrated. A power of{" "}
          <Tex>{"x"}</Tex> makes a good <Tex>{"u"}</Tex>, as each round lowers it by one, against <Tex>{"e^x"}</Tex>,{" "}
          <Tex>{"\\sin x"}</Tex> or <Tex>{"\\cos x"}</Tex> as <Tex>{"v'"}</Tex>. A logarithm is the exception that goes
          the other way: take <Tex>{"u = \\ln x"}</Tex>, whose derivative <Tex>{"\\frac{1}{x}"}</Tex> is simpler,
          even when <Tex>{"v'"}</Tex> is just 1.
        </p>
      </Principle>
      <Example name="A line times a sine">
        <p>
          For <Tex>{"\\int_0^{\\pi} x \\sin x \\, dx"}</Tex>, take <Tex>{"u = x"}</Tex> and{" "}
          <Tex>{"v' = \\sin x"}</Tex>, so <Tex>{"u' = 1"}</Tex> and <Tex>{"v = -\\cos x"}</Tex>. The integral is{" "}
          <Tex>{"\\left[-x \\cos x\\right]_0^{\\pi} + \\int_0^{\\pi} \\cos x \\, dx = \\pi + 0 = \\pi"}</Tex>. The
          other choice, <Tex>{"u = \\sin x"}</Tex> and <Tex>{"v' = x"}</Tex>, leaves{" "}
          <Tex>{"\\int \\frac{x^2}{2} \\cos x \\, dx"}</Tex>, which is worse.
        </p>
      </Example>
      <Check>
        <p>
          What is <Tex>{"\\int_1^e \\ln x \\, dx"}</Tex>?
        </p>
        <Answer>
          <p>
            Take <Tex>{"u = \\ln x"}</Tex> and <Tex>{"v' = 1"}</Tex>, so <Tex>{"u' = \\frac{1}{x}"}</Tex> and{" "}
            <Tex>{"v = x"}</Tex>:{" "}
            <Tex>{"\\left[x \\ln x\\right]_1^e - \\int_1^e 1 \\, dx = (e - 0) - (e - 1) = 1"}</Tex>. So{" "}
            <Tex>{"x \\ln x - x"}</Tex> is an antiderivative of <Tex>{"\\ln x"}</Tex>, which the table lacked.
          </p>
        </Answer>
      </Check>
      <Slot id="bp-rules" />

      <h2 className="text-h4">Improper integrals</h2>
      <Definition term="Improper integral">
        <p>
          For <Tex>{"f"}</Tex> continuous on <Tex>{"[a, \\infty)"}</Tex>,{" "}
          <Tex>{"\\int_a^{\\infty} f(x) \\, dx = \\lim_{R \\to \\infty} \\int_a^R f(x) \\, dx"}</Tex>. The integral{" "}
          <em>converges</em> if the limit exists and is finite, and <em>diverges</em> otherwise. In the same way, when{" "}
          <Tex>{"f"}</Tex> grows without bound at <Tex>{"a"}</Tex>,{" "}
          <Tex>{"\\int_a^b f(x) \\, dx = \\lim_{\\varepsilon \\to 0^+} \\int_{a + \\varepsilon}^b f(x) \\, dx"}</Tex>.
        </p>
      </Definition>
      <Example name="Two tails">
        <p>
          <Tex>{"\\int_1^R \\frac{1}{x^2} \\, dx = 1 - \\frac{1}{R}"}</Tex>, which tends to 1: the region under{" "}
          <Tex>{"\\frac{1}{x^2}"}</Tex> is infinitely long, yet has area 1. But{" "}
          <Tex>{"\\int_1^R \\frac{1}{x} \\, dx = \\ln R"}</Tex>, which grows without bound, if slowly, so{" "}
          <Tex>{"\\int_1^{\\infty} \\frac{1}{x} \\, dx"}</Tex> diverges.
        </p>
      </Example>
      <Principle name="Powers of x">
        <p>
          <Tex>{"\\int_1^{\\infty} \\frac{1}{x^p} \\, dx"}</Tex> converges exactly when <Tex>{"p > 1"}</Tex>, to{" "}
          <Tex>{"\\frac{1}{p - 1}"}</Tex>, as <Tex>{"\\frac{R^{1-p} - 1}{1 - p}"}</Tex> has a limit only then. Near 0
          it is the other way round: <Tex>{"\\int_0^1 \\frac{1}{x^p} \\, dx"}</Tex> converges exactly when{" "}
          <Tex>{"p < 1"}</Tex>, to <Tex>{"\\frac{1}{1 - p}"}</Tex>.
        </p>
      </Principle>
      <TryIt id="tq-try-tails">
        <p>
          Run it. Up to 10, 100 and 1000, the area under <Tex>{"\\frac{1}{x^2}"}</Tex> settles towards 1, while the
          area under <Tex>{"\\frac{1}{x}"}</Tex> keeps climbing by <Tex>{"\\ln 10"}</Tex> each time.
        </p>
      </TryIt>
      <Theorem name="Comparison">
        <p>
          Let <Tex>{"0 \\le f(x) \\le g(x)"}</Tex> for every <Tex>{"x \\ge a"}</Tex>, with both continuous. If{" "}
          <Tex>{"\\int_a^{\\infty} g"}</Tex> converges, so does <Tex>{"\\int_a^{\\infty} f"}</Tex>, and it is no larger.
          If <Tex>{"\\int_a^{\\infty} f"}</Tex> diverges, so does <Tex>{"\\int_a^{\\infty} g"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          As <Tex>{"f \\ge 0"}</Tex>, <Tex>{"I(R) = \\int_a^R f"}</Tex> never decreases as <Tex>{"R"}</Tex> grows, and
          by the bounds an integral obeys,{" "}
          <Tex>{"I(R) \\le \\int_a^R g \\le \\int_a^{\\infty} g"}</Tex>. A function that never decreases and is bounded
          above has a limit at infinity, by the completeness of the real numbers, so <Tex>{"I(R)"}</Tex> converges, to
          at most <Tex>{"\\int_a^{\\infty} g"}</Tex>. The second statement is the first turned round: if{" "}
          <Tex>{"\\int_a^{\\infty} g"}</Tex> converged, so would <Tex>{"\\int_a^{\\infty} f"}</Tex>.
        </p>
      </Proof>
      <Example name="A tail with no formula">
        <p>
          <Tex>{"e^{-x^2}"}</Tex> has no antiderivative made of familiar functions, but for <Tex>{"x \\ge 1"}</Tex>,{" "}
          <Tex>{"x^2 \\ge x"}</Tex> and so <Tex>{"0 \\le e^{-x^2} \\le e^{-x}"}</Tex>. As{" "}
          <Tex>{"\\int_1^{\\infty} e^{-x} \\, dx = e^{-1}"}</Tex>, the tail of the bell curve converges, to less than{" "}
          <Tex>{"0.37"}</Tex>; it is about 0.14.
        </p>
      </Example>
      <Check>
        <p>
          Does <Tex>{"\\int_1^{\\infty} \\frac{1}{\\sqrt{x} + x^2} \\, dx"}</Tex> converge?
        </p>
        <Answer>
          <p>
            Yes. For <Tex>{"x \\ge 1"}</Tex> the bottom is more than <Tex>{"x^2"}</Tex>, so the function lies between
            0 and <Tex>{"\\frac{1}{x^2}"}</Tex>, whose integral from 1 converges, to 1. By comparison the integral
            converges, to less than 1, though it has no simple formula.
          </p>
        </Answer>
      </Check>
      <Slot id="im-rules" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tq-prove" />

      <Next>
        <NextLesson id="calc-series">
          Infinite series: adding up infinitely many numbers, as a limit of partial sums. The integral test compares a
          sum with exactly the improper integrals here, and power series give eˣ, sin x and ln(1 + x) as sums of
          powers.
        </NextLesson>
        <p>
          <strong className="font-medium">Probability.</strong> A density must have total area 1 over the whole line,
          an improper integral, and a mean or a variance is an improper integral that may diverge, as it does for a
          distribution with heavy enough tails.
        </p>
        <p>
          <strong className="font-medium">Transforms.</strong> The Laplace and Fourier transforms are improper
          integrals of a function times an exponential, worked out by parts, and they turn differential equations and
          convolutions into algebra.
        </p>
      </Next>
    </>
  );
}
