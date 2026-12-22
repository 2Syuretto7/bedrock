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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { FloatBits } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 1: the fields of a float, its special values, and rounding. */
export default function Body() {
  return (
    <>
      <p>
        You know that a float is nearly right. Training a model takes more float operations than there are grains of
        sand on a beach, so &quot;nearly&quot; needs a number. This lesson finds it, starting from the bits.
      </p>

      <h2 className="text-h4">Three fields</h2>
      <p>
        A float is scientific notation in base 2. The bits are split into three fields: a sign <Tex>{"s"}</Tex>, an
        exponent <Tex>{"E"}</Tex> and a fraction <Tex>{"f"}</Tex>. The standard that says so is IEEE 754, and nearly
        every chip follows it.
      </p>
      <Definition term="Floating-point number">
        <p>
          With <Tex>{"w"}</Tex> bits of exponent, the <em>bias</em> is <Tex>{"2^{w-1} - 1"}</Tex>. When the exponent
          field is neither all 0s nor all 1s, the float is <em>normal</em>, and its value is
        </p>
        <TexBlock>{"(-1)^s \\times 1.f \\times 2^{E - \\text{bias}}."}</TexBlock>
        <p>
          <Tex>{"1.f"}</Tex>, read in binary, is the <em>significand</em>. Its leading 1 is always there, so it is not
          stored. With <Tex>{"t"}</Tex> bits of fraction a float has <Tex>{"p = t + 1"}</Tex> significant bits.
        </p>
      </Definition>
      <Table
        label="The two common formats"
        columns={["Format", "Sign", "Exponent", "Fraction", "Bias"]}
        rows={[
          ["fp64, Python's float", "1", "11", "52", "1023"],
          ["fp32", "1", "8", "23", "127"],
        ]}
      />
      <Example name="−6.5 in fp64">
        <p>
          In binary 6.5 is <Tex>{"110.1"}</Tex>, which is <Tex>{"1.101 \\times 2^2"}</Tex>. So <Tex>{"s = 1"}</Tex>,{" "}
          <Tex>{"E = 2 + 1023 = 1025"}</Tex>, and the fraction is 101 followed by 49 zeros.
        </p>
      </Example>
      <TryIt id="fp-try-fields">
        <p>
          Run it to see the fields of five floats. Compare 1, 2 and 0.5: only the exponent changes. Then look for the
          pattern that repeats in 0.1, and at how it ends.
        </p>
      </TryIt>
      <Principle name="Two things the layout gives you">
        <p>
          The exponent sits above the fraction, so positive floats are in the same order as their bits read as whole
          numbers. Add 1 to the bits and you have the next float up.
        </p>
        <p>
          A significand of <Tex>{"p"}</Tex> bits holds every whole number up to <Tex>{"2^p"}</Tex>. After that the
          floats are 2 apart, then 4, and whole numbers start to go missing.
        </p>
      </Principle>
      <Interactive name="A float in eight bits">
        <p className="text-body text-ink-secondary">
          Flip the bits of a float small enough to see whole: one sign bit, four of exponent and three of fraction. Then
          press the buttons, which the next section explains.
        </p>
        <FloatBits />
      </Interactive>
      <Check>
        <p>
          An fp32 number has sign 0, exponent field 130 and a fraction that starts 01 and goes on with zeros. What is
          it?
        </p>
        <Answer>
          <p>
            The significand is <Tex>{"1.01"}</Tex> in binary, which is 1.25, and the power is{" "}
            <Tex>{"130 - 127 = 3"}</Tex>. So it is <Tex>{"1.25 \\times 8 = 10"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="fp-fields" />

      <h2 className="text-h4">Values that are not normal</h2>
      <p>The two exponent fields left out above, all 0s and all 1s, are kept for special values.</p>
      <Table
        label="The special values"
        columns={["Exponent", "Fraction", "Value"]}
        rows={[
          ["all 1s", "0", "Infinity, with a sign"],
          ["all 1s", "not 0", "NaN: not a number"],
          ["all 0s", "0", "Zero, with a sign"],
          [
            "all 0s",
            "not 0",
            <span key="s">
              Subnormal: <Tex>{"0.f \\times 2^{1 - \\text{bias}}"}</Tex>
            </span>,
          ],
        ]}
      />
      <p>
        A result too large for the format becomes infinity, and the chip carries on. Something that has no answer, such
        as <Tex>{"\\infty - \\infty"}</Tex>, <Tex>{"0 \\times \\infty"}</Tex> or <Tex>{"\\frac00"}</Tex>, becomes NaN.
      </p>
      <Principle name="NaN spreads">
        <p>
          Arithmetic with a NaN gives a NaN. So one NaN in a loss is in every gradient a moment later, and then in every
          weight. A NaN is not equal to anything, itself included, which gives a test for it: <Code>x != x</Code> is{" "}
          <Code>True</Code> only for a NaN.
        </p>
      </Principle>
      <Gap>
        <p>
          Python hides some of this. <Code>1.0 / 0.0</Code> stops with <Code>ZeroDivisionError</Code> and{" "}
          <Code>math.exp(1000)</Code> with <Code>OverflowError</Code>, though the chip would have given infinity. But{" "}
          <Code>1e308 * 10</Code> is <Code>inf</Code> without a word. Arrays on a GPU never stop: they give infinity and
          NaN every time.
        </p>
      </Gap>
      <p>
        Subnormals fill the gap round 0. The smallest normal fp64 number is <Tex>{"2^{-1022}"}</Tex>. Without subnormals
        the next number down would be 0, a drop far larger than the gap just above. With them, the last gap carries on
        evenly down to 0, at the price of fewer significant bits.
      </p>
      <Theorem name="A difference is 0 only for equal numbers">
        <p>
          If <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> are finite floats and <Tex>{"x \\ne y"}</Tex>, the computed{" "}
          <Tex>{"x - y"}</Tex> is not 0.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"\\eta"}</Tex> be the smallest subnormal. Every finite float is a whole multiple of{" "}
          <Tex>{"\\eta"}</Tex>, so <Tex>{"x - y"}</Tex> is one too. It is not 0, so <Tex>{"|x - y| \\ge \\eta"}</Tex>.
          Rounding to the nearest float never carries a number past a float, and <Tex>{"\\eta"}</Tex> is a float, so the
          rounded difference is at least <Tex>{"\\eta"}</Tex> in size.
        </p>
      </Proof>
      <p>
        So a program that checks <Code>x != y</Code> and then divides by <Code>x - y</Code> is safe from dividing by 0.
        On hardware that flushes subnormals to 0 for speed, as many GPU kernels do, it is not.
      </p>
      <Check>
        <p>
          A training loop keeps a running average of the loss. One loss came out as NaN, and every loss since has been
          ordinary. What does the average show now?
        </p>
        <Answer>
          <p>
            Still NaN. Each new average is worked out from the old one, and arithmetic with a NaN gives a NaN. It has to
            be started again.
          </p>
        </Answer>
      </Check>
      <Slot id="fp-special" />

      <h2 className="text-h4">Rounding</h2>
      <p>
        Between <Tex>{"2^e"}</Tex> and <Tex>{"2^{e+1}"}</Tex> the floats are evenly spaced. The gap doubles at each
        power of 2, so it always stays in proportion to the numbers themselves.
      </p>
      <Definition term="Unit in the last place, and machine epsilon">
        <p>
          For <Tex>{"2^e \\le |x| < 2^{e+1}"}</Tex> the gap is one <em>unit in the last place</em>,{" "}
          <Tex>{"\\operatorname{ulp}(x) = 2^{e - p + 1}"}</Tex>. <em>Machine epsilon</em> is the gap just above 1,{" "}
          <Tex>{"\\varepsilon = 2^{1 - p}"}</Tex>. Half of it is the <em>unit roundoff</em>, <Tex>{"u = 2^{-p}"}</Tex>.
        </p>
        <p>
          <Tex>{"\\operatorname{fl}(x)"}</Tex> is the float nearest to <Tex>{"x"}</Tex>. When two are as near, it is the
          one whose last bit is 0.
        </p>
      </Definition>
      <p>
        In fp64 <Tex>{"\\varepsilon = 2^{-52} \\approx 2.2 \\times 10^{-16}"}</Tex>, and in fp32{" "}
        <Tex>{"2^{-23} \\approx 1.2 \\times 10^{-7}"}</Tex>.
      </p>
      <Theorem name="Rounding makes a small relative error">
        <p>
          If <Tex>{"|x|"}</Tex> lies in the range of normal floats,{" "}
          <Tex>{"\\operatorname{fl}(x) = x(1 + \\delta)"}</Tex> for some <Tex>{"|\\delta| \\le u"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Say <Tex>{"2^e \\le |x| < 2^{e+1}"}</Tex>. The floats from <Tex>{"2^e"}</Tex> to <Tex>{"2^{e+1}"}</Tex>, both
          ends included, are <Tex>{"2^{e-p+1}"}</Tex> apart. The nearest is at most half a gap away:{" "}
          <Tex>{"|\\operatorname{fl}(x) - x| \\le 2^{e-p} = u\\,2^e \\le u|x|"}</Tex>. Divide by <Tex>{"|x|"}</Tex>.
        </p>
      </Proof>
      <Principle name="The model of one operation">
        <p>
          IEEE 754 asks <Tex>{"+, -, \\times, \\div"}</Tex> and the square root to give the exact result, rounded once.
          So for floats <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, short of overflow and underflow,
        </p>
        <TexBlock>{"\\operatorname{fl}(a \\circ b) = (a \\circ b)(1 + \\delta), \\quad |\\delta| \\le u."}</TexBlock>
        <p>
          One operation is as good as it could be. Trouble comes only from what many of them do together. A product of{" "}
          <Tex>{"n"}</Tex> floats is rounded <Tex>{"n - 1"}</Tex> times, so it is off by about <Tex>{"(n - 1)u"}</Tex>{" "}
          at most: multiplying is safe. Adding, the next lesson shows, is not always.
        </p>
      </Principle>
      <Example name="The order matters">
        <p>
          In fp64 <Tex>{"1 + u"}</Tex> lies halfway between 1 and <Tex>{"1 + \\varepsilon"}</Tex>. The last bit of 1 is
          0, so it rounds to 1. Hence <Tex>{"(1 + u) + u"}</Tex> is computed as 1. But <Tex>{"u + u"}</Tex> is exactly{" "}
          <Tex>{"\\varepsilon"}</Tex>, so <Tex>{"1 + (u + u)"}</Tex> is <Tex>{"1 + \\varepsilon"}</Tex>. Rounded
          addition is not associative.
        </p>
      </Example>
      <Gap>
        <p>
          Some books call <Tex>{"u"}</Tex> machine epsilon. Python&apos;s <Code>sys.float_info.epsilon</Code>, NumPy and
          this module mean the gap, <Tex>{"2^{-52}"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>How far apart are neighbouring fp32 numbers near 1000?</p>
        <Answer>
          <p>
            1000 lies between <Tex>{"2^9"}</Tex> and <Tex>{"2^{10}"}</Tex>, so the gap is{" "}
            <Tex>{"2^{9 - 23} = 2^{-14}"}</Tex>, about 0.00006.
          </p>
        </Answer>
      </Check>
      <Slot id="fp-rounding" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="fp-prove" />

      <Next>
        <NextLesson id="nm-error">
          One operation is off by one part in <Tex>{"2^{53}"}</Tex> at most. Yet a line of two or three of them can lose
          every digit. See where the digits go, and how to write the line so that they stay.
        </NextLesson>
        <p>
          <strong className="font-medium">Low precision.</strong> The same three fields, cut to 16 or 8 bits, decide how
          fast a model trains and which of its numbers are lost.
        </p>
        <p>
          <strong className="font-medium">Files that must agree to the bit.</strong> An arithmetic coder&apos;s two ends
          must round alike, or everything after the first difference is read wrongly. So real ones keep their interval
          in whole numbers, not floats.
        </p>
      </Next>
    </>
  );
}
