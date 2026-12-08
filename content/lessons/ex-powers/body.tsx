import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { PowerLadder } from "@/components/viz/lazy";

/** Exponents and logarithms, lesson 1: powers, the laws of indices, and zero and negative indices. */
export default function Body() {
  return (
    <>
      <p>
        A kilobyte of memory is ten 2s multiplied together, 1,024 bytes, and a large model has about{" "}
        <Tex>{"7 \\times 10^{9}"}</Tex> numbers in it. Writing a product of many equal factors out in full is slow and
        easy to miscount. A power says how many factors there are, and a few laws let you combine powers without ever
        writing the factors out.
      </p>

      <h2 className="text-h4">Powers</h2>
      <Definition term="Power">
        <p>
          For a whole number <Tex>{"n \\geq 1"}</Tex>, the power <Tex>{"a^n"}</Tex> is the product of <Tex>{"n"}</Tex>{" "}
          factors each equal to <Tex>{"a"}</Tex>:
        </p>
        <TexBlock>{"a^n = \\underbrace{a \\times a \\times \\cdots \\times a}_{n \\text{ factors}}."}</TexBlock>
        <p>
          <Tex>{"a"}</Tex> is the base and <Tex>{"n"}</Tex> the index, or exponent. So <Tex>{"a^1 = a"}</Tex>, and a
          kilobyte is <Tex>{"2^{10} = 1024"}</Tex> bytes.
        </p>
      </Definition>
      <Example name="Reading powers">
        <p>
          <Tex>{"3^4 = 3 \\times 3 \\times 3 \\times 3 = 81"}</Tex>, and <Tex>{"(-2)^3 = -8"}</Tex>, since three
          negative factors make a negative product. A power is worked out before a minus sign in front of it, so{" "}
          <Tex>{"-5^2"}</Tex> means <Tex>{"-(5^2) = -25"}</Tex>, while <Tex>{"(-5)^2 = 25"}</Tex>.
        </p>
      </Example>

      <h2 className="text-h4">The laws of indices</h2>
      <Theorem name="Multiplying powers adds the indices">
        <p>
          For any number <Tex>{"a"}</Tex> and whole numbers <Tex>{"m, n \\geq 1"}</Tex>,{" "}
          <Tex>{"a^m \\times a^n = a^{m+n}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"a^m"}</Tex> is a product of <Tex>{"m"}</Tex> factors of <Tex>{"a"}</Tex>, and <Tex>{"a^n"}</Tex> a
          product of <Tex>{"n"}</Tex> more. Multiplied together they make one product of <Tex>{"m + n"}</Tex> factors,
          each equal to <Tex>{"a"}</Tex>, which by the definition is <Tex>{"a^{m+n}"}</Tex>.
        </p>
      </Proof>
      <Slot id="ix-multiply" />
      <Principle name="Dividing and raising">
        <p>
          The same counting of factors gives the other laws. Dividing <Tex>{"a^m"}</Tex> by <Tex>{"a^n"}</Tex>, with{" "}
          <Tex>{"a \\neq 0"}</Tex> and <Tex>{"m > n"}</Tex>, cancels <Tex>{"n"}</Tex> factors from the top and leaves{" "}
          <Tex>{"m - n"}</Tex>. A power of a power is <Tex>{"n"}</Tex> groups of <Tex>{"m"}</Tex> factors. And a product
          raised to a power can be split, since its factors can be taken in any order:
        </p>
        <TexBlock>{"\\frac{a^m}{a^n} = a^{m-n}, \\qquad (a^m)^n = a^{mn}, \\qquad (ab)^n = a^n b^n."}</TexBlock>
      </Principle>
      <Example name="With numbers and with letters">
        <p>
          <Tex>{"2^3 \\times 2^4 = 2^7 = 128"}</Tex>, <Tex>{"5^6 \\div 5^4 = 5^2 = 25"}</Tex> and{" "}
          <Tex>{"(3^2)^3 = 3^6 = 729"}</Tex>. With letters it is the same counting:{" "}
          <Tex>{"\\frac{x^5 \\times x^2}{x^3} = \\frac{x^7}{x^3} = x^4"}</Tex>. And{" "}
          <Tex>{"2^5 \\times 5^5 = (2 \\times 5)^5 = 10^5"}</Tex>, which is 100,000.
        </p>
      </Example>
      <Slot id="ix-divide" />
      <Gap>
        <p>
          The laws need one base. <Tex>{"2^3 \\times 3^2"}</Tex> is <Tex>{"8 \\times 9 = 72"}</Tex>, not{" "}
          <Tex>{"6^5"}</Tex>, so rewrite powers in a common base first: <Tex>{"4^3 = (2^2)^3 = 2^6"}</Tex>. And there is
          no law for adding: <Tex>{"2^3 + 2^3 = 16 = 2^4"}</Tex>, not <Tex>{"2^6"}</Tex>.
        </p>
      </Gap>
      <Slot id="ix-power" />
      <Check>
        <p>
          Without working out any power, which is larger: <Tex>{"2^{30}"}</Tex> or <Tex>{"8^{9}"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"2^{30}"}</Tex>. Write both in base 2: <Tex>{"8^9 = (2^3)^9 = 2^{27}"}</Tex>, and{" "}
            <Tex>{"2^{30}"}</Tex> has three more factors of 2, so it is 8 times as large.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Zero and negative indices</h2>
      <Principle name="Let the law decide">
        <p>
          So far an index counts factors, so it is at least 1. To give <Tex>{"a^0"}</Tex> and <Tex>{"a^{-n}"}</Tex> a
          meaning, choose the one that keeps the law <Tex>{"a^m \\div a^n = a^{m-n}"}</Tex> true. With{" "}
          <Tex>{"m = n"}</Tex>, the left side is <Tex>{"a^n \\div a^n = 1"}</Tex>, so <Tex>{"a^0"}</Tex> must be 1. With{" "}
          <Tex>{"m = 0"}</Tex>, the left side is <Tex>{"1 \\div a^n"}</Tex>, so <Tex>{"a^{-n}"}</Tex> must be{" "}
          <Tex>{"\\frac{1}{a^n}"}</Tex>.
        </p>
      </Principle>
      <Definition term="Zero and negative indices">
        <p>
          For any <Tex>{"a \\neq 0"}</Tex> and whole number <Tex>{"n \\geq 1"}</Tex>,
        </p>
        <TexBlock>{"a^0 = 1 \\qquad \\text{and} \\qquad a^{-n} = \\frac{1}{a^n}."}</TexBlock>
        <p>With these, every law of indices holds for every integer index, positive, zero or negative.</p>
      </Definition>
      <Example name="Negative powers">
        <p>
          <Tex>{"2^{-3} = \\frac{1}{8} = 0.125"}</Tex>, <Tex>{"10^{-2} = 0.01"}</Tex> and{" "}
          <Tex>{"\\left(\\frac{1}{2}\\right)^{-2} = \\frac{1}{1/4} = 4"}</Tex>. A whole calculation follows the laws as
          before: <Tex>{"3^{-2} \\times 3^5 = 3^{3} = 27"}</Tex>.
        </p>
      </Example>
      <Interactive name="Climb the ladder of powers">
        <p className="text-body text-ink-secondary">
          Each rung is a power of the base, and each step up multiplies by the base, so each step down divides by it,
          past 1 to the zero and negative powers. Choose two powers and multiply or divide them, and watch the result
          land as many rungs away from the first as the second index says.
        </p>
        <PowerLadder />
      </Interactive>
      <Slot id="ix-zero" />
      <Picture>
        <p>
          Read the powers of 2 as a ladder: 16, 8, 4, 2, 1, and each step down halves. Carry on past 1 and the halving
          goes on: <Tex>{"\\frac{1}{2}, \\frac{1}{4}, \\frac{1}{8}"}</Tex>. Those are <Tex>{"2^{-1}"}</Tex>,{" "}
          <Tex>{"2^{-2}"}</Tex> and <Tex>{"2^{-3}"}</Tex>, and the rung for <Tex>{"2^0"}</Tex> is 1, between them.
        </p>
      </Picture>
      <Gap>
        <p>
          A negative index makes a reciprocal, not a negative number: <Tex>{"2^{-3}"}</Tex> is{" "}
          <Tex>{"\\frac{1}{8}"}</Tex>, not <Tex>{"-8"}</Tex> or <Tex>{"-6"}</Tex>. Every power of a positive base is
          positive.
        </p>
      </Gap>
      <Slot id="ix-negative" />
      <Check>
        <p>
          A virus particle is about <Tex>{"10^{-7}"}</Tex> metres across, and a grain of sand about{" "}
          <Tex>{"10^{-3}"}</Tex> metres. How many virus particles, side by side, span a grain of sand?
        </p>
        <Answer>
          <p>
            <Tex>{"10^{-3} \\div 10^{-7} = 10^{-3 - (-7)} = 10^{4}"}</Tex>, so about ten thousand.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          <strong className="font-medium">Changing a list.</strong> Next in Python, lists that change where they stand,
          and two names that share one list.
        </p>
        <p>
          <strong className="font-medium">Roots and fractional powers.</strong> Next in maths, the index{" "}
          <Tex>{"\\frac{1}{2}"}</Tex>: the laws decide that <Tex>{"a^{1/2}"}</Tex> is the square root of{" "}
          <Tex>{"a"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Floating point.</strong> A computer stores a number such as 0.375 as a whole
          number times a power of 2, <Tex>{"3 \\times 2^{-3}"}</Tex>, and the range of the index decides how large and
          how small its numbers can be.
        </p>
      </Next>
    </>
  );
}
