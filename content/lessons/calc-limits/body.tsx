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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { SqueezePlot } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 1: limits of functions, limits at infinity, and the squeeze theorem. */
export default function Body() {
  return (
    <>
      <p>
        A car&rsquo;s speed at one instant is a strange thing: speed is distance over time, and in one instant it covers
        no distance in no time, and <Tex>{"\\tfrac{0}{0}"}</Tex> is no number. Calculus answers by looking at what the
        average speed over shorter and shorter times closes in on. That closing in is a limit. Sequences and series
        asked what a sequence&rsquo;s terms close in on as <Tex>{"n"}</Tex> grows; this lesson asks what a
        function&rsquo;s values close in on as its input closes in on a point, or grows without end.
      </p>

      <h2 className="text-h4">Limits of functions</h2>
      <Definition term="Limit of a function">
        <p>
          <Tex>{"\\lim_{x \\to a} f(x) = L"}</Tex>, said &ldquo;<Tex>{"f(x)"}</Tex> tends to <Tex>{"L"}</Tex> as{" "}
          <Tex>{"x"}</Tex> tends to <Tex>{"a"}</Tex>&rdquo;, means that <Tex>{"f(x)"}</Tex> is as close to{" "}
          <Tex>{"L"}</Tex> as you like for every <Tex>{"x"}</Tex> close enough to <Tex>{"a"}</Tex>, other than{" "}
          <Tex>{"a"}</Tex> itself. The value <Tex>{"f(a)"}</Tex>, if there is one, plays no part. The next lesson makes
          &ldquo;as close as you like&rdquo; exact.
        </p>
        <p>
          The order of the quantifiers is the one For all and there exists warned about: <Tex>{"\\varepsilon"}</Tex>{" "}
          comes first and <Tex>{"\\delta"}</Tex> is chosen after it, so <Tex>{"\\delta"}</Tex> may depend on{" "}
          <Tex>{"\\varepsilon"}</Tex>. One <Tex>{"\\delta"}</Tex> for every <Tex>{"\\varepsilon"}</Tex> at once would be
          a far stronger claim, and almost never true.
        </p>
      </Definition>
      <Example name="A hole">
        <p>
          <Tex>{"f(x) = \\dfrac{x^2 - 1}{x - 1}"}</Tex> has no value at 1, where it is <Tex>{"\\tfrac{0}{0}"}</Tex>.
          Everywhere else <Tex>{"x^2 - 1 = (x - 1)(x + 1)"}</Tex>, and the <Tex>{"x - 1"}</Tex> cancels, so{" "}
          <Tex>{"f(x) = x + 1"}</Tex>. At 0.9, 0.99 and 0.999 it is 1.9, 1.99 and 1.999; at 1.1 and 1.01 it is 2.1 and
          2.01. So <Tex>{"\\lim_{x \\to 1} f(x) = 2"}</Tex>, though <Tex>{"f(1)"}</Tex> does not exist: the graph is the
          line <Tex>{"y = x + 1"}</Tex> with one point missing.
        </p>
      </Example>
      <Principle name="The limit laws">
        <p>
          If <Tex>{"f(x) \\to L"}</Tex> and <Tex>{"g(x) \\to M"}</Tex> as <Tex>{"x \\to a"}</Tex>, then{" "}
          <Tex>{"f(x) + g(x) \\to L + M"}</Tex>, <Tex>{"c f(x) \\to cL"}</Tex>, <Tex>{"f(x) \\, g(x) \\to LM"}</Tex>,
          and <Tex>{"\\tfrac{f(x)}{g(x)} \\to \\tfrac{L}{M}"}</Tex> provided <Tex>{"M \\ne 0"}</Tex>. Since{" "}
          <Tex>{"x \\to a"}</Tex> and a constant tends to itself, a polynomial&rsquo;s limit at <Tex>{"a"}</Tex> is its
          value there, and so is a fraction of polynomials&rsquo; wherever its bottom is not 0. When the laws give{" "}
          <Tex>{"\\tfrac{0}{0}"}</Tex>, the question is still open: a polynomial that is 0 at <Tex>{"a"}</Tex> has the
          factor <Tex>{"x - a"}</Tex>, by the factor theorem, so factorise, cancel the factor that vanishes at{" "}
          <Tex>{"a"}</Tex>, and try again.
        </p>
      </Principle>
      <Check>
        <p>
          What is <Tex>{"\\lim_{x \\to 0} \\dfrac{\\sqrt{1 + x} - 1}{x}"}</Tex>? The laws give{" "}
          <Tex>{"\\tfrac{0}{0}"}</Tex>, and there is nothing to factorise.
        </p>
        <Answer>
          <p>
            Multiply top and bottom by <Tex>{"\\sqrt{1 + x} + 1"}</Tex>: the top becomes <Tex>{"(1 + x) - 1 = x"}</Tex>,
            which cancels, leaving <Tex>{"\\dfrac{1}{\\sqrt{1 + x} + 1} \\to \\dfrac{1}{2}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="lm-limits" />

      <Definition term="One-sided limits">
        <p>
          <Tex>{"\\lim_{x \\to a^+} f(x)"}</Tex> lets <Tex>{"x"}</Tex> close in from above <Tex>{"a"}</Tex> only, and{" "}
          <Tex>{"\\lim_{x \\to a^-} f(x)"}</Tex> from below. The limit exists exactly when both one-sided limits exist
          and are equal. <Tex>{"\\tfrac{|x|}{x}"}</Tex> is 1 for every positive <Tex>{"x"}</Tex> and −1 for every
          negative one, so its one-sided limits at 0 are 1 and −1, and it has no limit there.
        </p>
      </Definition>
      <Example name="A function in two pieces">
        <p>
          Let <Tex>{"g(x) = x^2"}</Tex> for <Tex>{"x < 2"}</Tex> and <Tex>{"g(x) = 3x - 1"}</Tex> for{" "}
          <Tex>{"x \\ge 2"}</Tex>. From below, <Tex>{"g"}</Tex> follows <Tex>{"x^2"}</Tex> and tends to 4; from above it
          follows <Tex>{"3x - 1"}</Tex> and tends to 5. The one-sided limits differ, so{" "}
          <Tex>{"\\lim_{x \\to 2} g(x)"}</Tex> does not exist, though <Tex>{"g(2) = 5"}</Tex> does. Change the second
          piece to <Tex>{"3x - 2"}</Tex> and both sides tend to 4: the limit is 4.
        </p>
      </Example>
      <Slot id="lm-sides" />

      <h2 className="text-h4">Limits at infinity, and infinite limits</h2>
      <Principle name="Limits at infinity">
        <p>
          <Tex>{"\\lim_{x \\to \\infty} f(x) = L"}</Tex> means <Tex>{"f(x)"}</Tex> is as close to <Tex>{"L"}</Tex> as
          you like for every <Tex>{"x"}</Tex> far enough out, as for a sequence; the line <Tex>{"y = L"}</Tex> is then a{" "}
          <em>horizontal asymptote</em>. For a fraction of polynomials, divide top and bottom by the highest power of{" "}
          <Tex>{"x"}</Tex> below: <Tex>{"\\dfrac{4x^3 + x}{2x^3 - 7} = \\dfrac{4 + 1/x^2}{2 - 7/x^3} \\to 2"}</Tex>. A
          lower power on top gives 0, and a higher one grows without bound.
        </p>
      </Principle>
      <Definition term="Infinite limits">
        <p>
          <Tex>{"\\lim_{x \\to a^+} f(x) = \\infty"}</Tex> means <Tex>{"f(x)"}</Tex> is larger than any number you name
          for every <Tex>{"x"}</Tex> close enough above <Tex>{"a"}</Tex>, and likewise for <Tex>{"-\\infty"}</Tex> and
          from below. The line <Tex>{"x = a"}</Tex> is then a <em>vertical asymptote</em>.{" "}
          <Tex>{"\\tfrac{1}{x - 2}"}</Tex> tends to <Tex>{"\\infty"}</Tex> as <Tex>{"x \\to 2^+"}</Tex> and to{" "}
          <Tex>{"-\\infty"}</Tex> as <Tex>{"x \\to 2^-"}</Tex>: a small bottom of either sign makes a large fraction of
          that sign.
        </p>
      </Definition>
      <Gap>
        <p>
          <Tex>{"\\infty"}</Tex> is not a number, and the limit laws are for numbers. A limit of{" "}
          <Tex>{"\\infty - \\infty"}</Tex>, <Tex>{"\\tfrac{\\infty}{\\infty}"}</Tex> or <Tex>{"0 \\cdot \\infty"}</Tex>{" "}
          could be anything: <Tex>{"x^2 - x"}</Tex> grows without bound, <Tex>{"(x + 1) - x"}</Tex> tends to 1, and{" "}
          <Tex>{"\\sqrt{x^2 + 6x} - x"}</Tex> tends to 3, though each is a large number minus a large number.
        </p>
      </Gap>
      <Slot id="li-infinity" />

      <Principle name="Rates of growth">
        <p>
          As <Tex>{"x \\to \\infty"}</Tex>, every logarithm loses to every positive power, and every power loses to
          every exponential with a base above 1: for every <Tex>{"p > 0"}</Tex> and every <Tex>{"n"}</Tex>,{" "}
          <Tex>{"\\dfrac{\\ln x}{x^p} \\to 0"}</Tex> and <Tex>{"\\dfrac{x^n}{e^x} \\to 0"}</Tex>. So in a sum, the
          fastest-growing term decides the limit: <Tex>{"\\dfrac{2^x + x^{10}}{3 \\cdot 2^x} \\to \\tfrac{1}{3}"}</Tex>.
          A later lesson proves these with L&rsquo;H&ocirc;pital&rsquo;s rule. They are why an algorithm that takes{" "}
          <Tex>{"2^n"}</Tex> steps is hopeless and one that takes <Tex>{"n^3"}</Tex> merely slow.
        </p>
      </Principle>
      <Table
        label="Who wins, x large"
        columns={["x", "ln x", "√x", "x³", "eˣ"]}
        rows={[
          ["10", "2.30", "3.16", "1,000", "22,026"],
          ["100", "4.61", "10", "1,000,000", "2.7 × 10⁴³"],
          ["1,000", "6.91", "31.6", "10⁹", "2.0 × 10⁴³⁴"],
        ]}
      />
      <TryIt id="lm-try-race">
        <p>
          Run it. <Tex>{"\\tfrac{\\ln x}{x}"}</Tex> shrinks slowly and <Tex>{"\\tfrac{x^3}{e^x}"}</Tex> collapses,
          though at <Tex>{"x = 5"}</Tex> the cube is still most of the exponential.
        </p>
      </TryIt>
      <Slot id="li-growth" />

      <h2 className="text-h4">The squeeze theorem</h2>
      <Theorem name="The squeeze theorem">
        <p>
          If <Tex>{"g(x) \\le f(x) \\le h(x)"}</Tex> for every <Tex>{"x"}</Tex> near <Tex>{"a"}</Tex>, other than{" "}
          <Tex>{"a"}</Tex> itself, and <Tex>{"g(x) \\to L"}</Tex> and <Tex>{"h(x) \\to L"}</Tex> as{" "}
          <Tex>{"x \\to a"}</Tex>, then <Tex>{"f(x) \\to L"}</Tex> too. The same holds as <Tex>{"x \\to \\infty"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Choose how close to <Tex>{"L"}</Tex> you want, say within a distance <Tex>{"\\varepsilon"}</Tex>. For every{" "}
          <Tex>{"x"}</Tex> close enough to <Tex>{"a"}</Tex>, both <Tex>{"g(x)"}</Tex> and <Tex>{"h(x)"}</Tex> are that
          close: <Tex>{"L - \\varepsilon < g(x)"}</Tex> and <Tex>{"h(x) < L + \\varepsilon"}</Tex>. Then{" "}
          <Tex>{"L - \\varepsilon < g(x) \\le f(x) \\le h(x) < L + \\varepsilon"}</Tex>, so <Tex>{"f(x)"}</Tex> is
          within <Tex>{"\\varepsilon"}</Tex> of <Tex>{"L"}</Tex> as well, for every such <Tex>{"x"}</Tex>.
        </p>
      </Proof>
      <Example name="A wiggle that dies down">
        <p>
          <Tex>{"x^2 \\sin\\tfrac{1}{x}"}</Tex> wiggles infinitely often near 0, and <Tex>{"\\sin\\tfrac{1}{x}"}</Tex>{" "}
          has no limit there, so the product law cannot be used. But <Tex>{"-1 \\le \\sin\\tfrac{1}{x} \\le 1"}</Tex>,
          so <Tex>{"-x^2 \\le x^2 \\sin\\tfrac{1}{x} \\le x^2"}</Tex>, and both bounds tend to 0. So does the wiggle.
          Far out, <Tex>{"\\tfrac{\\sin x}{x}"}</Tex> lies between <Tex>{"-\\tfrac{1}{x}"}</Tex> and{" "}
          <Tex>{"\\tfrac{1}{x}"}</Tex>, and tends to 0 as <Tex>{"x \\to \\infty"}</Tex>.
        </p>
      </Example>
      <Theorem name="sin x / x">
        <p>
          With <Tex>{"x"}</Tex> in radians, <Tex>{"\\lim_{x \\to 0} \\dfrac{\\sin x}{x} = 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"0 < x < \\tfrac{\\pi}{2}"}</Tex>, the unit circle shows three areas in order: the triangle under
          the chord, <Tex>{"\\tfrac{1}{2}\\sin x"}</Tex>; the sector, <Tex>{"\\tfrac{x}{2}"}</Tex>; and the triangle out
          to the tangent line, <Tex>{"\\tfrac{1}{2}\\tan x"}</Tex>. So <Tex>{"\\sin x < x < \\tan x"}</Tex>. Dividing by{" "}
          <Tex>{"\\sin x > 0"}</Tex> and turning each side over, <Tex>{"\\cos x < \\tfrac{\\sin x}{x} < 1"}</Tex>. Both{" "}
          <Tex>{"\\sin x"}</Tex> and <Tex>{"x"}</Tex> change sign with <Tex>{"x"}</Tex>, so the same holds for{" "}
          <Tex>{"-\\tfrac{\\pi}{2} < x < 0"}</Tex>. As <Tex>{"x \\to 0"}</Tex>, <Tex>{"\\cos x \\to 1"}</Tex>, and{" "}
          <Tex>{"\\tfrac{\\sin x}{x}"}</Tex>, caught between <Tex>{"\\cos x"}</Tex> and 1, is squeezed to 1 too.
        </p>
      </Proof>
      <p>
        From it come others. <Tex>{"\\tfrac{\\sin 3x}{x} = 3 \\cdot \\tfrac{\\sin 3x}{3x} \\to 3"}</Tex>, by putting{" "}
        <Tex>{"t = 3x"}</Tex>, which tends to 0 with <Tex>{"x"}</Tex>. And{" "}
        <Tex>{"\\tfrac{1 - \\cos x}{x^2} = \\tfrac{2\\sin^2(x/2)}{x^2} \\to \\tfrac{1}{2}"}</Tex>.
      </p>
      <Interactive name="Squeezed between two curves">
        <p className="text-body text-ink-secondary">
          Choose a function caught between two others, and zoom in on the point. The two bounds close in on the same
          value, and the function between them has nowhere else to go, however it wiggles.
        </p>
        <SqueezePlot />
      </Interactive>
      <Gap>
        <p>
          A computer can mislead you about a limit. Putting smaller and smaller <Tex>{"x"}</Tex> into{" "}
          <Tex>{"\\tfrac{1 - \\cos x}{x^2}"}</Tex> gives values near 0.5, until rounding takes over: in Python,{" "}
          <Code>math.cos(1e-8)</Code> is exactly <Code>1.0</Code>, and the fraction comes out as <Code>0.0</Code>. A
          table of values suggests a limit; algebra and the squeeze prove one.
        </p>
      </Gap>
      <Slot id="sq-squeeze" />
      <Check>
        <p>
          Is <Tex>{"\\lim_{x \\to \\infty} \\dfrac{x + \\cos x}{x}"}</Tex> equal to 1? The top wobbles for ever.
        </p>
        <Answer>
          <p>
            Yes. The fraction is <Tex>{"1 + \\tfrac{\\cos x}{x}"}</Tex>, and <Tex>{"\\tfrac{\\cos x}{x}"}</Tex> lies
            between <Tex>{"-\\tfrac{1}{x}"}</Tex> and <Tex>{"\\tfrac{1}{x}"}</Tex> for <Tex>{"x > 0"}</Tex>, both of
            which tend to 0. The wobble stays the same size while the whole grows, so it stops mattering.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lm-prove" />

      <Next>
        <NextLesson id="calc-continuity">
          &ldquo;As close as you like&rdquo; made exact by the ε–δ definition, then continuity, and the two theorems
          that make continuous functions on a closed interval behave: the intermediate value theorem and the extreme
          value theorem.
        </NextLesson>
        <p>
          <strong className="font-medium">The derivative.</strong> The slope of a curve at a point is a limit of the{" "}
          <Tex>{"\\tfrac{0}{0}"}</Tex> kind, and <Tex>{"\\tfrac{\\sin x}{x} \\to 1"}</Tex> is exactly what makes the
          derivative of <Tex>{"\\sin x"}</Tex> come out as <Tex>{"\\cos x"}</Tex>.
        </p>
      </Next>
    </>
  );
}
