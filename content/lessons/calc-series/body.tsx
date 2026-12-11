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
import { Tex, TexBlock } from "@/components/maths/tex";
import { PartialSums } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 14: infinite series, the tests for convergence, and power series. */
export default function Body() {
  return (
    <>
      <p>
        A geometric series with ratio between <Tex>{"-1"}</Tex> and 1 adds up to <Tex>{"\\frac{a}{1 - r}"}</Tex>, as
        sums to infinity showed long ago on the path. This lesson asks when any infinite sum makes sense, how to tell
        without a formula for it, and then builds functions as sums of powers: the Taylor polynomials, carried on
        forever.
      </p>

      <h2 className="text-h4">Series and their sums</h2>
      <Definition term="Series">
        <p>
          A <em>series</em> <Tex>{"\\sum_{n=1}^{\\infty} a_n"}</Tex> has <em>partial sums</em>{" "}
          <Tex>{"S_N = a_1 + a_2 + \\dots + a_N"}</Tex>. It <em>converges</em> to <Tex>{"S"}</Tex> if{" "}
          <Tex>{"S_N \\to S"}</Tex> as <Tex>{"N \\to \\infty"}</Tex>, and then <Tex>{"S"}</Tex> is its sum; otherwise it{" "}
          <em>diverges</em>. An infinite sum is a limit, never an addition carried out forever.
        </p>
      </Definition>
      <Principle name="The terms must shrink to 0">
        <p>
          If <Tex>{"\\sum a_n"}</Tex> converges, then <Tex>{"a_n = S_n - S_{n-1} \\to S - S = 0"}</Tex>. So a series
          whose terms do not tend to 0, such as <Tex>{"\\sum \\frac{n}{n + 1}"}</Tex>, diverges at once. The converse is
          false, and the most famous series of all shows it.
        </p>
      </Principle>
      <Example name="The harmonic series">
        <p>
          The terms of <Tex>{"\\sum \\frac{1}{n} = 1 + \\frac{1}{2} + \\frac{1}{3} + \\dots"}</Tex> tend to 0, yet the
          sum grows without bound. Group the terms:{" "}
          <Tex>{"\\frac{1}{3} + \\frac{1}{4} > \\frac{1}{4} + \\frac{1}{4} = \\frac{1}{2}"}</Tex>, and the four terms
          from <Tex>{"\\frac{1}{5}"}</Tex> to <Tex>{"\\frac{1}{8}"}</Tex> are each at least <Tex>{"\\frac{1}{8}"}</Tex>,
          so they too add to more than <Tex>{"\\frac{1}{2}"}</Tex>, and so on, block after block. So{" "}
          <Tex>{"S_{2^k} \\ge 1 + \\frac{k}{2}"}</Tex>, which passes every number, if very slowly: it takes more than 12
          000 terms to pass 10.
        </p>
      </Example>
      <Interactive name="Partial sums closing in, or not">
        <p className="text-body text-ink-secondary">
          Pick a series and how many terms to add. The dots are the first ten partial sums, and the dashed line is the
          sum where there is one. Some close in fast, the alternating one zigzags towards its sum, and the harmonic
          series keeps on climbing.
        </p>
        <PartialSums />
      </Interactive>
      <Slot id="st-sums" />

      <h2 className="text-h4">Tests for convergence</h2>
      <p>
        Few series have partial sums with a formula, so convergence is settled by comparing with series whose fate is
        known. For a series of terms that are never negative, the partial sums never decrease, so they converge exactly
        when they are bounded above.
      </p>
      <Theorem name="The comparison test">
        <p>
          Let <Tex>{"0 \\le a_n \\le b_n"}</Tex> for every <Tex>{"n"}</Tex>. If <Tex>{"\\sum b_n"}</Tex> converges, so
          does <Tex>{"\\sum a_n"}</Tex>. If <Tex>{"\\sum a_n"}</Tex> diverges, so does <Tex>{"\\sum b_n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The partial sums of <Tex>{"\\sum a_n"}</Tex> never decrease, and each is at most the matching partial sum of{" "}
          <Tex>{"\\sum b_n"}</Tex>, which is at most its sum. A sequence that never decreases and is bounded above
          converges, by the completeness of the real numbers. The second statement is the first turned round.
        </p>
      </Proof>
      <Theorem name="The integral test">
        <p>
          Let <Tex>{"f"}</Tex> be continuous, positive and decreasing on <Tex>{"[1, \\infty)"}</Tex>, with{" "}
          <Tex>{"a_n = f(n)"}</Tex>. Then <Tex>{"\\sum a_n"}</Tex> converges exactly when{" "}
          <Tex>{"\\int_1^{\\infty} f(x) \\, dx"}</Tex> does.
        </p>
      </Theorem>
      <Proof>
        <p>
          As <Tex>{"f"}</Tex> decreases, on <Tex>{"[n - 1, n]"}</Tex> it lies between <Tex>{"f(n) = a_n"}</Tex> and{" "}
          <Tex>{"a_{n-1}"}</Tex>, so by the bounds an integral obeys,{" "}
          <Tex>{"a_n \\le \\int_{n-1}^{n} f \\le a_{n-1}"}</Tex>. Adding these for <Tex>{"n = 2"}</Tex> to{" "}
          <Tex>{"N"}</Tex> gives <Tex>{"S_N - a_1 \\le \\int_1^N f \\le S_{N-1}"}</Tex>. If the integral converges, the
          left inequality bounds every <Tex>{"S_N"}</Tex> by <Tex>{"a_1 + \\int_1^{\\infty} f"}</Tex>, so the series
          converges. If it diverges, the right inequality makes the partial sums grow without bound.
        </p>
      </Proof>
      <Principle name="The yardsticks">
        <p>
          By the integral test and the powers of <Tex>{"x"}</Tex> in the previous lesson, the <em>p-series</em>{" "}
          <Tex>{"\\sum \\frac{1}{n^p}"}</Tex> converges exactly when <Tex>{"p > 1"}</Tex>:{" "}
          <Tex>{"\\sum \\frac{1}{n^2}"}</Tex> converges, to <Tex>{"\\frac{\\pi^2}{6}"}</Tex> as it happens, while{" "}
          <Tex>{"\\sum \\frac{1}{\\sqrt{n}}"}</Tex> diverges. With the geometric series, these are what other series are
          compared with.
        </p>
      </Principle>
      <Example name="The integral test, with substitution and parts">
        <p>
          For <Tex>{"\\sum \\frac{n}{n^2 + 1}"}</Tex>, take <Tex>{"f(x) = \\frac{x}{x^2 + 1}"}</Tex>, which is positive
          and continuous, and decreasing from 1 on, as <Tex>{"f'(x) = \\frac{1 - x^2}{(x^2 + 1)^2}"}</Tex>. The
          substitution <Tex>{"u = x^2 + 1"}</Tex> gives{" "}
          <Tex>{"\\int_1^b f = \\frac{1}{2} \\ln \\frac{b^2 + 1}{2}"}</Tex>, which grows without bound, so the series
          diverges. For <Tex>{"\\sum \\frac{\\ln n}{n^2}"}</Tex>, integration by parts with <Tex>{"u = \\ln x"}</Tex>{" "}
          gives <Tex>{"\\int_1^b \\frac{\\ln x}{x^2} \\, dx = 1 - \\frac{1 + \\ln b}{b}"}</Tex>, which tends to 1, so
          the integral converges. Here <Tex>{"f"}</Tex> decreases only from <Tex>{"\\sqrt{e}"}</Tex> on, which is
          enough: a first term or two cannot change whether a series converges, so the series converges too.
        </p>
      </Example>
      <Theorem name="The ratio test">
        <p>
          Let <Tex>{"a_n > 0"}</Tex> and <Tex>{"\\frac{a_{n+1}}{a_n} \\to L"}</Tex>. If <Tex>{"L < 1"}</Tex>, the series
          converges; if <Tex>{"L > 1"}</Tex>, it diverges; if <Tex>{"L = 1"}</Tex>, the test says nothing.
        </p>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"L < 1"}</Tex>, pick <Tex>{"r"}</Tex> with <Tex>{"L < r < 1"}</Tex>. From some <Tex>{"N"}</Tex> on,{" "}
          <Tex>{"a_{n+1} \\le r a_n"}</Tex>, so <Tex>{"a_{N+k} \\le a_N r^k"}</Tex>: the tail is at most a convergent
          geometric series, and the series converges by comparison. If <Tex>{"L > 1"}</Tex>, the terms eventually grow,
          so they do not tend to 0. Both <Tex>{"\\sum \\frac{1}{n}"}</Tex> and <Tex>{"\\sum \\frac{1}{n^2}"}</Tex> have{" "}
          <Tex>{"L = 1"}</Tex>, and one diverges while the other converges.
        </p>
      </Proof>
      <Example name="Gradient descent, summed">
        <p>
          On <Tex>{"f(x) = \\frac{a}{2} x^2"}</Tex>, each step of gradient descent multiplies <Tex>{"x"}</Tex> by{" "}
          <Tex>{"q = 1 - \\eta a"}</Tex>, so with <Tex>{"|q| < 1"}</Tex> the steps have lengths{" "}
          <Tex>{"|x_0| \\, \\eta a \\, |q|^k"}</Tex>, a geometric series. In all, the path covers{" "}
          <Tex>{"\\frac{|x_0| \\, \\eta a}{1 - |q|}"}</Tex>, which is <Tex>{"|x_0|"}</Tex> exactly when{" "}
          <Tex>{"0 < q < 1"}</Tex>, as the steps then never overshoot. The ratio test, with <Tex>{"L = |q|"}</Tex>, is
          the same fact as the condition for convergence that gradient descent obeys.
        </p>
      </Example>
      <Gap>
        <p>
          Terms that tend to 0 prove nothing. And a series with terms of both signs can converge without its sizes
          converging: <Tex>{"1 - \\frac{1}{2} + \\frac{1}{3} - \\dots"}</Tex> converges, to <Tex>{"\\ln 2"}</Tex>,
          although <Tex>{"\\sum \\frac{1}{n}"}</Tex> diverges. Such a sum depends on the order of its terms. When{" "}
          <Tex>{"\\sum |a_n|"}</Tex> converges, <Tex>{"\\sum a_n"}</Tex> does too, whatever the order.
        </p>
      </Gap>
      <Check>
        <p>
          Does <Tex>{"\\sum_{n=1}^{\\infty} \\frac{1}{\\sqrt{n} + n^2}"}</Tex> converge?
        </p>
        <Answer>
          <p>
            Yes. The bottom is more than <Tex>{"n^2"}</Tex>, so each term lies between 0 and{" "}
            <Tex>{"\\frac{1}{n^2}"}</Tex>, and <Tex>{"\\sum \\frac{1}{n^2}"}</Tex> converges, so by comparison this one
            does too.
          </p>
        </Answer>
      </Check>
      <Slot id="st-tests" />

      <h2 className="text-h4">Power series</h2>
      <Definition term="Power series">
        <p>
          A <em>power series</em> about <Tex>{"a"}</Tex> is <Tex>{"\\sum_{n=0}^{\\infty} c_n (x - a)^n"}</Tex>, a
          polynomial that never ends. For each <Tex>{"x"}</Tex> it is a series of numbers, which may or may not
          converge.
        </p>
      </Definition>
      <Theorem name="The radius of convergence">
        <p>
          For every power series there is an <Tex>{"R"}</Tex>, with <Tex>{"0 \\le R \\le \\infty"}</Tex>, such that the
          series converges when <Tex>{"|x - a| < R"}</Tex> and diverges when <Tex>{"|x - a| > R"}</Tex>. At{" "}
          <Tex>{"|x - a| = R"}</Tex> anything can happen. When <Tex>{"\\left|\\frac{c_n}{c_{n+1}}\\right|"}</Tex> has a
          limit, that limit is <Tex>{"R"}</Tex>, by the ratio test.
        </p>
      </Theorem>
      <Example name="Both ends of an interval">
        <p>
          For <Tex>{"\\sum_{n \\ge 1} \\frac{x^n}{n}"}</Tex>, the ratio of sizes is{" "}
          <Tex>{"\\frac{n}{n + 1} |x| \\to |x|"}</Tex>, so <Tex>{"R = 1"}</Tex>. At <Tex>{"x = 1"}</Tex> it is the
          harmonic series, which diverges; at <Tex>{"x = -1"}</Tex> it is minus the alternating harmonic series, which
          converges. So it converges on <Tex>{"[-1, 1)"}</Tex>.
        </p>
      </Example>
      <Principle name="Taylor series">
        <p>
          The Taylor series of <Tex>{"f"}</Tex> about 0 is <Tex>{"\\sum \\frac{f^{(n)}(0)}{n!} x^n"}</Tex>, and it
          equals <Tex>{"f(x)"}</Tex> wherever the remainder of Taylor&rsquo;s theorem tends to 0. For <Tex>{"e^x"}</Tex>{" "}
          the remainder is at most <Tex>{"e^{|x|} \\frac{|x|^{n+1}}{(n+1)!}"}</Tex>, which tends to 0 for every{" "}
          <Tex>{"x"}</Tex>, as the factorial outgrows every power. So, for every <Tex>{"x"}</Tex>,
        </p>
        <TexBlock>
          {
            "e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}, \\qquad \\sin x = \\sum_{k=0}^{\\infty} \\frac{(-1)^k x^{2k+1}}{(2k + 1)!},"
          }
        </TexBlock>
        <p>
          and for <Tex>{"-1 < x \\le 1"}</Tex>,{" "}
          <Tex>
            {
              "\\ln(1 + x) = \\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1} x^n}{n} = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\dots"
            }
          </Tex>
        </p>
      </Principle>
      <Gap>
        <p>
          A Taylor series can converge only near its centre, even where the function is perfectly smooth:{" "}
          <Tex>{"\\ln(1 + x)"}</Tex> is defined for every <Tex>{"x > -1"}</Tex>, but its series has radius 1, and at{" "}
          <Tex>{"x = 2"}</Tex> its terms grow without bound. And in floating point, a series is only as good as its last
          term is small: the series for <Tex>{"\\ln 2"}</Tex> needs a thousand terms for three digits.
        </p>
      </Gap>
      <TryIt id="se-try-sums">
        <p>
          Run it. Twenty terms of the series for <Tex>{"e^2"}</Tex> agree with <Tex>{"e^2"}</Tex> to within a millionth,
          as the factorials take over, while a thousand terms of the series for <Tex>{"\\ln 2"}</Tex> are still off in
          the fourth decimal place.
        </p>
      </TryIt>
      <Check>
        <p>
          For which <Tex>{"x"}</Tex> does <Tex>{"\\sum_{n=0}^{\\infty} (x - 1)^n"}</Tex> converge, and to what?
        </p>
        <Answer>
          <p>
            It is geometric with ratio <Tex>{"x - 1"}</Tex>, so it converges exactly when <Tex>{"|x - 1| < 1"}</Tex>,
            that is for <Tex>{"0 < x < 2"}</Tex>, to <Tex>{"\\frac{1}{1 - (x - 1)} = \\frac{1}{2 - x}"}</Tex>. Its
            radius is 1, about the centre 1.
          </p>
        </Answer>
      </Check>
      <Slot id="ps-series" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="se-prove" />

      <Next>
        <NextLesson id="sys-bits">
          Computer systems begins: integers as the hardware holds them, in a fixed number of bits, worked on a bit at a
          time.
        </NextLesson>
        <p>
          <strong className="font-medium">Probability.</strong> A distribution on the whole numbers is a series that
          adds to 1, and its mean is another series, which may diverge; generating functions turn distributions into
          power series.
        </p>
        <p>
          <strong className="font-medium">Numerical methods.</strong> Libraries work out <Tex>{"e^x"}</Tex>,{" "}
          <Tex>{"\\sin x"}</Tex> and <Tex>{"\\ln x"}</Tex> from a few terms of series like these, after shrinking{" "}
          <Tex>{"x"}</Tex> to where they converge fast.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Single-variable calculus ends in six written
          proofs that use the whole module: limits and continuity, derivatives, optimisation and gradient descent, the
          mean value theorem and Taylor&rsquo;s theorem, integrals and the fundamental theorem, and improper integrals
          and series.
        </p>
      </Next>
    </>
  );
}
