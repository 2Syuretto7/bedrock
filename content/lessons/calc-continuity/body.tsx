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
import { EpsilonDelta } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 2: the ε–δ definition, continuity, and the two theorems on closed intervals. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson said that <Tex>{"f(x)"}</Tex> tends to <Tex>{"L"}</Tex> when it is &ldquo;as close as you
        like&rdquo; to <Tex>{"L"}</Tex> for every <Tex>{"x"}</Tex> &ldquo;close enough&rdquo; to <Tex>{"a"}</Tex>. That
        is good enough to work limits out, but not to prove anything about them: how close is close enough? This lesson
        turns the two phrases into two numbers, <Tex>{"\\varepsilon"}</Tex> and <Tex>{"\\delta"}</Tex>, and then uses
        limits to say what it means for a graph to have no breaks.
      </p>

      <h2 className="text-h4">The ε–δ definition</h2>
      <Definition term="Limit, exactly">
        <p>
          <Tex>{"\\lim_{x \\to a} f(x) = L"}</Tex> means: for every <Tex>{"\\varepsilon > 0"}</Tex> there is a{" "}
          <Tex>{"\\delta > 0"}</Tex> such that <Tex>{"0 < |x - a| < \\delta"}</Tex> implies{" "}
          <Tex>{"|f(x) - L| < \\varepsilon"}</Tex>. Here <Tex>{"\\varepsilon"}</Tex> is how close you want{" "}
          <Tex>{"f(x)"}</Tex> to be to <Tex>{"L"}</Tex>, and <Tex>{"\\delta"}</Tex> is how close to <Tex>{"a"}</Tex>{" "}
          that needs <Tex>{"x"}</Tex> to be. The condition <Tex>{"0 < |x - a|"}</Tex> leaves <Tex>{"a"}</Tex> itself
          out.
        </p>
      </Definition>
      <Example name="ε and δ for a line">
        <p>
          <Tex>{"\\lim_{x \\to 4} (3x - 5) = 7"}</Tex>. Given <Tex>{"\\varepsilon > 0"}</Tex>, the gap is{" "}
          <Tex>{"|(3x - 5) - 7| = 3|x - 4|"}</Tex>, which is below <Tex>{"\\varepsilon"}</Tex> whenever{" "}
          <Tex>{"|x - 4| < \\tfrac{\\varepsilon}{3}"}</Tex>. So <Tex>{"\\delta = \\tfrac{\\varepsilon}{3}"}</Tex> works
          for every <Tex>{"\\varepsilon"}</Tex>. A proof of a limit is a recipe of this kind: a <Tex>{"\\delta"}</Tex>{" "}
          for each <Tex>{"\\varepsilon"}</Tex>, and a reason it works.
        </p>
      </Example>
      <Interactive name="An ε band and a δ window">
        <p className="text-body text-ink-secondary">
          Choose a limit and an <Tex>{"\\varepsilon"}</Tex>. The shaded band holds the values within{" "}
          <Tex>{"\\varepsilon"}</Tex> of the limit, and the dashed lines mark the widest window round <Tex>{"a"}</Tex>{" "}
          inside which the graph stays in the band. Shrink <Tex>{"\\varepsilon"}</Tex> and watch <Tex>{"\\delta"}</Tex>{" "}
          follow, then try the last one, which has no limit.
        </p>
        <EpsilonDelta />
      </Interactive>
      <Principle name="Finding δ for a curve">
        <p>
          For <Tex>{"\\lim_{x \\to 3} x^2 = 9"}</Tex>, the gap is <Tex>{"|x^2 - 9| = |x - 3| \\, |x + 3|"}</Tex>, and{" "}
          <Tex>{"|x + 3|"}</Tex> changes with <Tex>{"x"}</Tex>. Tame it first: ask that <Tex>{"\\delta \\le 1"}</Tex>,
          so <Tex>{"2 < x < 4"}</Tex> and <Tex>{"|x + 3| < 7"}</Tex>. Then <Tex>{"|x^2 - 9| < 7|x - 3|"}</Tex>, which is
          below <Tex>{"\\varepsilon"}</Tex> once <Tex>{"|x - 3| < \\tfrac{\\varepsilon}{7}"}</Tex>. So{" "}
          <Tex>{"\\delta = \\min\\left(1, \\tfrac{\\varepsilon}{7}\\right)"}</Tex> works: the first part keeps the bound
          true, the second makes the gap small.
        </p>
      </Principle>
      <Gap>
        <p>
          The order of the quantifiers is the whole point. <Tex>{"\\varepsilon"}</Tex> is chosen first, by a sceptic;{" "}
          <Tex>{"\\delta"}</Tex> answers it, and may depend on <Tex>{"\\varepsilon"}</Tex> and <Tex>{"a"}</Tex>, but
          never on <Tex>{"x"}</Tex>, which comes last. &ldquo;Take{" "}
          <Tex>{"\\delta = \\tfrac{\\varepsilon}{|x + 3|}"}</Tex>
          &rdquo; is no proof: there is no one <Tex>{"\\delta"}</Tex> in it, only a different one for every{" "}
          <Tex>{"x"}</Tex>.
        </p>
      </Gap>
      <Slot id="ed-delta" />
      <Check>
        <p>
          Use the definition to show that <Tex>{"\\lim_{x \\to a} c = c"}</Tex> for a constant <Tex>{"c"}</Tex>, and
          that <Tex>{"\\lim_{x \\to a} x = a"}</Tex>. Which <Tex>{"\\delta"}</Tex> works in each?
        </p>
        <Answer>
          <p>
            For the constant, <Tex>{"|c - c| = 0 < \\varepsilon"}</Tex> for every <Tex>{"x"}</Tex>, so any{" "}
            <Tex>{"\\delta"}</Tex> works, say 1. For <Tex>{"x"}</Tex> itself, the gap <Tex>{"|x - a|"}</Tex> is below{" "}
            <Tex>{"\\varepsilon"}</Tex> as soon as it is below <Tex>{"\\delta"}</Tex>, so{" "}
            <Tex>{"\\delta = \\varepsilon"}</Tex> works. With the limit laws, which are proved the same way, these two
            give the limit of every polynomial.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Continuity</h2>
      <Definition term="Continuous">
        <p>
          <Tex>{"f"}</Tex> is continuous at <Tex>{"a"}</Tex> if <Tex>{"f(a)"}</Tex> is defined and{" "}
          <Tex>{"\\lim_{x \\to a} f(x) = f(a)"}</Tex>: the value is what the nearby values close in on. In ε and δ: for
          every <Tex>{"\\varepsilon > 0"}</Tex> there is a <Tex>{"\\delta > 0"}</Tex> with{" "}
          <Tex>{"|f(x) - f(a)| < \\varepsilon"}</Tex> whenever <Tex>{"|x - a| < \\delta"}</Tex>. It is continuous on an
          interval if it is continuous at every point of it; at an end of a closed interval, the limit from inside is
          enough. A graph you can draw without lifting the pen is the picture.
        </p>
      </Definition>
      <Example name="Three ways to fail">
        <p>
          A hole: <Tex>{"\\tfrac{x^2 - 1}{x - 1}"}</Tex> at 1, where the limit exists but there is no value; give{" "}
          <Tex>{"f(1)"}</Tex> the value 2 and the hole is filled, so it is called removable. A jump:{" "}
          <Tex>{"\\lfloor x \\rfloor"}</Tex>, the floor of <Tex>{"x"}</Tex>, at every whole number, where the one-sided
          limits differ. A blow-up: <Tex>{"\\tfrac{1}{x}"}</Tex> at 0, where the values grow without bound.
        </p>
      </Example>
      <Principle name="Building continuous functions">
        <p>
          Polynomials, <Tex>{"e^x"}</Tex>, <Tex>{"\\sin x"}</Tex> and <Tex>{"\\cos x"}</Tex> are continuous everywhere,
          and <Tex>{"\\sqrt{x}"}</Tex> and <Tex>{"\\ln x"}</Tex> wherever they are defined. By the limit laws, sums and
          products of continuous functions are continuous, and so is a quotient wherever its bottom is not 0. A
          composition <Tex>{"f(g(x))"}</Tex> of continuous functions is continuous too, so a limit can be taken inside a
          continuous function: <Tex>{"\\lim_{x \\to 0} e^{\\sin x / x} = e^{1} = e"}</Tex>.
        </p>
      </Principle>
      <Slot id="ct-continuity" />

      <h2 className="text-h4">The intermediate value theorem</h2>
      <Theorem name="Intermediate value theorem">
        <p>
          If <Tex>{"f"}</Tex> is continuous on <Tex>{"[a, b]"}</Tex> and <Tex>{"y"}</Tex> lies between{" "}
          <Tex>{"f(a)"}</Tex> and <Tex>{"f(b)"}</Tex>, then <Tex>{"f(c) = y"}</Tex> for some <Tex>{"c"}</Tex> in{" "}
          <Tex>{"[a, b]"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"f(a) \\le y \\le f(b)"}</Tex>; the other order is the same with the sides swapped. Halve{" "}
          <Tex>{"[a, b]"}</Tex> at its midpoint <Tex>{"m"}</Tex>, and keep <Tex>{"[a, m]"}</Tex> if{" "}
          <Tex>{"f(m) \\ge y"}</Tex>, otherwise <Tex>{"[m, b]"}</Tex>, so that the kept interval still has{" "}
          <Tex>{"f \\le y"}</Tex> at its left end and <Tex>{"f \\ge y"}</Tex> at its right. Repeating gives intervals,
          each inside the one before, half as long each time. The real numbers have no gaps, so they close in on a
          single point <Tex>{"c"}</Tex>, which both sequences of ends tend to. By continuity <Tex>{"f"}</Tex> at the
          left ends tends to <Tex>{"f(c)"}</Tex>, and those values are all <Tex>{"\\le y"}</Tex>, so{" "}
          <Tex>{"f(c) \\le y"}</Tex>; the right ends give <Tex>{"f(c) \\ge y"}</Tex>. So <Tex>{"f(c) = y"}</Tex>.
        </p>
      </Proof>
      <Principle name="Bisection">
        <p>
          The proof is a method. To solve <Tex>{"f(x) = 0"}</Tex> for a continuous <Tex>{"f"}</Tex>, start from two
          points where <Tex>{"f"}</Tex> has opposite signs, so a root lies between them. Look at the midpoint, and keep
          whichever half still has opposite signs at its ends. Each step halves the interval the root is pinned to: from
          a length of 1, ten steps pin it within <Tex>{"\\tfrac{1}{1024}"}</Tex>, and fifty within{" "}
          <Tex>{"10^{-15}"}</Tex>, close to the finest difference floating point can tell near 1. It is binary search on
          the real line.
        </p>
      </Principle>
      <Gap>
        <p>
          The theorem needs continuity on the whole interval. <Tex>{"\\tfrac{1}{x}"}</Tex> is −1 at −1 and 1 at 1, yet
          it is never 0; it blows up on either side of 0, where it has no value, and passes from negative to positive
          without ever meeting 0. And it promises a root, not one root: a sign change can hide three.
        </p>
      </Gap>
      <Slot id="ct-ivt" />
      <Check>
        <p>
          A walker climbs a hill from 6 am to 6 pm one day, and comes down by the same path from 6 am to 6 pm the next.
          Must there be a time of day at which the walker is at the same spot on both days?
        </p>
        <Answer>
          <p>
            Yes. Let <Tex>{"d(t)"}</Tex> be the walker&rsquo;s distance along the path from the foot at time{" "}
            <Tex>{"t"}</Tex> on the first day, minus the same distance at time <Tex>{"t"}</Tex> on the second. It is
            continuous, negative at 6 am (the foot against the top) and positive at 6 pm (the top against the foot), so
            by the intermediate value theorem it is 0 at some time between: the same distance along the same path, so
            the same spot. Heights alone would not do, since a path that dips can pass the same height in two places.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The extreme value theorem</h2>
      <Theorem name="Extreme value theorem">
        <p>
          If <Tex>{"f"}</Tex> is continuous on a closed interval <Tex>{"[a, b]"}</Tex>, then it has a greatest and a
          least value there: there are <Tex>{"c"}</Tex> and <Tex>{"d"}</Tex> in <Tex>{"[a, b]"}</Tex> with{" "}
          <Tex>{"f(d) \\le f(x) \\le f(c)"}</Tex> for every <Tex>{"x"}</Tex> in <Tex>{"[a, b]"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          First, <Tex>{"f"}</Tex> is bounded. If not, halve <Tex>{"[a, b]"}</Tex> again and again, each time keeping a
          half on which <Tex>{"f"}</Tex> is unbounded. The halves close in on a point <Tex>{"p"}</Tex>, and near{" "}
          <Tex>{"p"}</Tex> continuity keeps <Tex>{"f"}</Tex> within 1 of <Tex>{"f(p)"}</Tex>, so the small halves near{" "}
          <Tex>{"p"}</Tex> cannot be unbounded after all. Next, let <Tex>{"M"}</Tex> be the least number at or above
          every value of <Tex>{"f"}</Tex>, which exists as the real numbers have no gaps. If <Tex>{"f"}</Tex> never
          reached <Tex>{"M"}</Tex>, then <Tex>{"g(x) = \\tfrac{1}{M - f(x)}"}</Tex> would be continuous on{" "}
          <Tex>{"[a, b]"}</Tex>, so bounded by the first step, say by <Tex>{"K > 0"}</Tex>. Then{" "}
          <Tex>{"f(x) \\le M - \\tfrac{1}{K}"}</Tex> for every <Tex>{"x"}</Tex>, and <Tex>{"M"}</Tex> was not the least
          such number. So <Tex>{"f(c) = M"}</Tex> for some <Tex>{"c"}</Tex>. The least value is the greatest value of{" "}
          <Tex>{"-f"}</Tex>.
        </p>
      </Proof>
      <Example name="Every condition is needed">
        <p>
          On the open end of <Tex>{"(0, 1]"}</Tex>, <Tex>{"\\tfrac{1}{x}"}</Tex> grows without bound: no greatest value.
          On <Tex>{"[0, 1)"}</Tex>, <Tex>{"x"}</Tex> creeps up to 1 and never takes it. On the unbounded{" "}
          <Tex>{"[0, \\infty)"}</Tex>, <Tex>{"\\tfrac{x}{1 + x}"}</Tex> does the same. And on <Tex>{"[0, 2]"}</Tex>, the
          function that is <Tex>{"x"}</Tex> below 1 and 0 from 1 on has a jump, and again comes as close to 1 as you
          like without reaching it.
        </p>
      </Example>
      <p>
        The theorem says a greatest value exists, not where. Without derivatives the hunt is by hand: on{" "}
        <Tex>{"[-1, 4]"}</Tex>, <Tex>{"(x - 1)^2"}</Tex> is least, 0, at its vertex, and greatest, 9, at the end further
        from it. The lesson on maxima and minima gives the general method, and it stands on this theorem.
      </p>
      <Slot id="ev-evt" />
      <Check>
        <p>
          A continuous function on <Tex>{"[0, 1]"}</Tex> takes only whole-number values. What can you say about it?
        </p>
        <Answer>
          <p>
            It is constant. If it took two different whole numbers, the intermediate value theorem would make it take
            every number between them, including some that are not whole.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ed-prove" />

      <Next>
        <NextLesson id="calc-derivatives">
          The slope of a curve at a point, as the limit of the slopes of lines through two points of it that close in on
          each other, and where that limit fails to exist.
        </NextLesson>
        <p>
          <strong className="font-medium">Maxima and minima.</strong> The extreme value theorem promises a greatest
          value on a closed interval, and derivatives find it: it sits at an end or where the slope is 0.
        </p>
        <p>
          <strong className="font-medium">Integrals.</strong> Later in this module, the area under a curve as the limit
          of sums of thinner and thinner rectangles, and why continuity makes that limit exist.
        </p>
      </Next>
    </>
  );
}
