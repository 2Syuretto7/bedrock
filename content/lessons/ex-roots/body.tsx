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
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { RootSteps } from "@/components/viz/lazy";

/** Exponents and logarithms, lesson 2: square and cube roots, surds, and fractional indices. */
export default function Body() {
  return (
    <>
      <p>
        A standard deviation is a square root, and a transformer divides each attention score by the square root of the
        number of entries in the vectors it compares. Roots undo powers. Most of them are not whole numbers, so this
        lesson shows how to keep them exact, and then how the laws of indices give them a place among the powers, as
        indices such as <Tex>{"\\frac{1}{2}"}</Tex>.
      </p>

      <h2 className="text-h4">Roots</h2>
      <Definition term="Square root and cube root">
        <p>
          For <Tex>{"a \\geq 0"}</Tex>, the square root <Tex>{"\\sqrt{a}"}</Tex> is the number, 0 or more, whose square
          is <Tex>{"a"}</Tex>. The cube root <Tex>{"\\sqrt[3]{a}"}</Tex> is the number whose cube is <Tex>{"a"}</Tex>,
          and it exists for every <Tex>{"a"}</Tex>, negative or not. In the same way, the <Tex>{"n"}</Tex>th root{" "}
          <Tex>{"\\sqrt[n]{a}"}</Tex> is the number whose <Tex>{"n"}</Tex>th power is <Tex>{"a"}</Tex>, taken to be 0 or
          more when <Tex>{"n"}</Tex> is even.
        </p>
      </Definition>
      <Example name="Reading roots">
        <p>
          <Tex>{"\\sqrt{49} = 7"}</Tex>, since <Tex>{"7^2 = 49"}</Tex>. Both 7 and <Tex>{"-7"}</Tex> square to 49, but
          the sign <Tex>{"\\sqrt{\\phantom{a}}"}</Tex> always means the one that is 0 or more. A cube root can be
          negative: <Tex>{"\\sqrt[3]{-27} = -3"}</Tex>, since <Tex>{"(-3)^3 = -27"}</Tex>. And{" "}
          <Tex>{"\\sqrt[4]{81} = 3"}</Tex>, since <Tex>{"3^4 = 81"}</Tex>.
        </p>
      </Example>
      <Principle name="Roots keep the order">
        <p>
          For numbers 0 or more, the larger number has the larger square, and so the larger square root:{" "}
          <Tex>{"\\sqrt{10}"}</Tex> lies between 3 and 4, since <Tex>{"3^2 = 9"}</Tex> and <Tex>{"4^2 = 16"}</Tex>. So
          two positive numbers can be compared by comparing their squares.
        </p>
      </Principle>
      <Slot id="rt-square" />

      <h2 className="text-h4">Surds</h2>
      <Theorem name="The root of a product">
        <p>
          For any numbers <Tex>{"a, b \\geq 0"}</Tex>, <Tex>{"\\sqrt{ab} = \\sqrt{a}\\,\\sqrt{b}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\sqrt{a}"}</Tex> and <Tex>{"\\sqrt{b}"}</Tex> are each 0 or more, so their product is too. Its square
          is <Tex>{"(\\sqrt{a}\\,\\sqrt{b})^2 = (\\sqrt{a})^2 (\\sqrt{b})^2 = ab"}</Tex>, because the order of factors
          in a product does not matter. So <Tex>{"\\sqrt{a}\\,\\sqrt{b}"}</Tex> is a number, 0 or more, whose square is{" "}
          <Tex>{"ab"}</Tex>, and there is only one such number: <Tex>{"\\sqrt{ab}"}</Tex>. ∎
        </p>
      </Proof>
      <Definition term="Surd">
        <p>
          A root that is not a whole number or a fraction, such as <Tex>{"\\sqrt{2}"}</Tex>, is a surd. Its decimal
          never ends or repeats, so a surd is kept exactly, as a root. It is in its simplest form when the number under
          the root has no square factor but 1 left in it: take the largest square factor out, by the theorem.
        </p>
      </Definition>
      <Example name="Simplifying and adding surds">
        <p>
          <Tex>{"\\sqrt{50} = \\sqrt{25}\\,\\sqrt{2} = 5\\sqrt{2}"}</Tex>, and{" "}
          <Tex>{"\\sqrt{18} = \\sqrt{9}\\,\\sqrt{2} = 3\\sqrt{2}"}</Tex>. Surds of the same root add like like terms:
        </p>
        <TexBlock>{"\\sqrt{50} + \\sqrt{18} = 5\\sqrt{2} + 3\\sqrt{2} = 8\\sqrt{2}."}</TexBlock>
        <p>
          Breaking the number into primes finds the square factors: <Tex>{"180 = 2^2 \\times 3^2 \\times 5"}</Tex>, so{" "}
          <Tex>{"\\sqrt{180} = 2 \\times 3 \\times \\sqrt{5} = 6\\sqrt{5}"}</Tex>.
        </p>
      </Example>
      <Slot id="rt-surds" />
      <Gap>
        <p>
          A root does not split over a sum. <Tex>{"\\sqrt{a + b}"}</Tex> is not <Tex>{"\\sqrt{a} + \\sqrt{b}"}</Tex>:{" "}
          <Tex>{"\\sqrt{1 + 1} = \\sqrt{2}"}</Tex>, which is about 1.41, not 2. The theorem is about products only.
        </p>
      </Gap>
      <Slot id="rt-multiply" />
      <Check>
        <p>
          Is <Tex>{"\\sqrt{3} \\times \\sqrt{12}"}</Tex> a whole number? Work it out without a calculator.
        </p>
        <Answer>
          <p>
            Yes. By the theorem it is <Tex>{"\\sqrt{36} = 6"}</Tex>. Two surds can multiply to a whole number when their
            product under the root is a square.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Fractional indices</h2>
      <Principle name="The laws decide what a fractional index means">
        <p>
          If the laws of indices are to keep holding, then{" "}
          <Tex>{"(a^{1/2})^2 = a^{\\frac{1}{2} \\times 2} = a^1 = a"}</Tex>. So <Tex>{"a^{1/2}"}</Tex> must be a number
          whose square is <Tex>{"a"}</Tex>, and for <Tex>{"a > 0"}</Tex> it is taken to be <Tex>{"\\sqrt{a}"}</Tex>. In
          the same way <Tex>{"a^{1/n} = \\sqrt[n]{a}"}</Tex>, and a top above 1 raises that root to a power:
        </p>
        <TexBlock>{"a^{m/n} = \\left(\\sqrt[n]{a}\\right)^m, \\quad a > 0."}</TexBlock>
        <p>
          The bottom of the index takes a root and the top raises it to a power. A minus sign in front still makes a
          reciprocal.
        </p>
      </Principle>
      <Interactive name="Split the index">
        <p className="text-body text-ink-secondary">
          Choose a base and the two parts of an index. The strip climbs from index 0 to index 1 in equal steps, and
          every step multiplies by the same number, the root; then the top of the index raises that root to its power.
        </p>
        <RootSteps />
      </Interactive>
      <Example name="Root first, then the power">
        <p>
          <Tex>{"8^{2/3} = (\\sqrt[3]{8})^2 = 2^2 = 4"}</Tex>. Taking the root first keeps the numbers small: the other
          order, <Tex>{"\\sqrt[3]{8^2} = \\sqrt[3]{64}"}</Tex>, gives the same 4 the long way. And{" "}
          <Tex>{"25^{-3/2} = \\frac{1}{(\\sqrt{25})^3} = \\frac{1}{125}"}</Tex>.
        </p>
      </Example>
      <Slot id="fr-unit" />
      <Slot id="fr-general" />
      <Gap>
        <p>
          A negative index makes a reciprocal, never a negative number: <Tex>{"9^{-1/2} = \\frac{1}{3}"}</Tex>, not{" "}
          <Tex>{"-3"}</Tex>. And a fractional index is not a fraction of the base: <Tex>{"9^{1/2}"}</Tex> is 3, not 4.5.
        </p>
      </Gap>
      <Slot id="fr-negative" />
      <Check>
        <p>
          What is <Tex>{"1000^{2/3}"}</Tex>?
        </p>
        <Answer>
          <p>
            100. The cube root of 1000 is 10, since <Tex>{"10^3 = 1000"}</Tex>, and <Tex>{"10^2 = 100"}</Tex>.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          <strong className="font-medium">Words and comprehensions.</strong> Next in Python, text cut into a list of
          words and joined back, and new lists built from old ones in a single line.
        </p>
        <p>
          <strong className="font-medium">Exponential growth and decay.</strong> Next in maths, the index becomes the
          variable: <Tex>{"2^x"}</Tex> is defined for every <Tex>{"x"}</Tex> now, fractions included, and its graph is
          the shape of growth and decay.
        </p>
        <p>
          <strong className="font-medium">Scaling by a square root.</strong> Attention divides its scores by{" "}
          <Tex>{"\\sqrt{d}"}</Tex>, where <Tex>{"d"}</Tex> is the number of entries in each vector it compares, and many
          learning-rate schedules shrink as <Tex>{"t^{-1/2}"}</Tex>. Both keep numbers in a range where training stays
          steady.
        </p>
      </Next>
    </>
  );
}
