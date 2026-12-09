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
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { ExpandGrid } from "@/components/viz/lazy";

/** Algebra, lesson 2: expanding brackets, the difference of two squares, and factorising. */
export default function Body() {
  return (
    <>
      <p>
        Work out <Tex>{"51 \\times 49"}</Tex> without writing anything down. Most people start a long multiplication in
        their head and lose track. With one fact from this lesson it is <Tex>{"2500 - 1 = 2499"}</Tex>, and the same
        fact sits under a great deal of later mathematics. Brackets are where algebra starts to do real work.
      </p>

      <h2 className="text-h4">One bracket</h2>
      <p>
        You met the distributive law with numbers: <Tex>{"a(b + c) = ab + ac"}</Tex>. It holds for every number, so it
        holds for expressions, and using it to remove a bracket is called <em>expanding</em>. The number outside
        multiplies every term inside.
      </p>
      <TexBlock>{"4(3x - 5) = 4 \\times 3x - 4 \\times 5 = 12x - 20."}</TexBlock>
      <p>
        A negative number outside changes the sign of every term inside, since a negative times a negative is positive:
      </p>
      <TexBlock>{"-2(5x - 4) = -10x + 8."}</TexBlock>
      <Gap>
        <p>
          The number outside multiplies every term, not just the first. <Tex>{"2(x + 5)"}</Tex> is{" "}
          <Tex>{"2x + 10"}</Tex>, never <Tex>{"2x + 5"}</Tex>: at <Tex>{"x = 1"}</Tex> the bracket is{" "}
          <Tex>{"2 \\times 6 = 12"}</Tex>, and only <Tex>{"2x + 10"}</Tex> gives 12.
        </p>
      </Gap>
      <Slot id="br-single" />
      <p>
        Expand each bracket, then collect like terms. Watch a minus in front of a bracket: it multiplies every term by{" "}
        <Tex>{"-1"}</Tex>.
      </p>
      <TexBlock>{"3(x + 4) - 2(x - 1) = 3x + 12 - 2x + 2 = x + 14."}</TexBlock>
      <Slot id="br-simplify" />

      <h2 className="text-h4">Two brackets</h2>
      <p>
        To expand <Tex>{"(x + 3)(x + 5)"}</Tex>, treat the first bracket as one number and use the distributive law
        twice:
      </p>
      <TexBlock>{"(x + 3)(x + 5) = (x + 3)x + (x + 3)5 = x^2 + 3x + 5x + 15 = x^2 + 8x + 15."}</TexBlock>
      <Principle name="Every term times every term">
        <p>
          Expanding two brackets multiplies each term of the first by each term of the second, then adds the products.
          Two terms times two terms gives four products, and the two in the middle are usually like terms.
        </p>
      </Principle>
      <p>
        The picture is a rectangle. Its sides are <Tex>{"x + 3"}</Tex> and <Tex>{"x + 5"}</Tex>, and cutting it along
        those lengths gives four pieces whose areas are the four products.
      </p>
      <Interactive name="Expand as area">
        <p className="text-body text-ink-secondary">
          Change the numbers in the brackets and see the four pieces, and the expansion they add up to. A value for x
          checks that the brackets and the expansion agree.
        </p>
        <ExpandGrid />
      </Interactive>
      <Slot id="br-double" />
      <p>
        A bracket squared is two equal brackets multiplied: <Tex>{"(x + a)^2 = (x + a)(x + a) = x^2 + 2ax + a^2"}</Tex>.
      </p>
      <Gap>
        <p>
          <Tex>{"(x + a)^2"}</Tex> is not <Tex>{"x^2 + a^2"}</Tex>. Test it: with <Tex>{"x = 1"}</Tex> and{" "}
          <Tex>{"a = 1"}</Tex>, <Tex>{"(1 + 1)^2 = 4"}</Tex> but <Tex>{"1^2 + 1^2 = 2"}</Tex>. The middle term{" "}
          <Tex>{"2ax"}</Tex>, the two strips in the picture, is what goes missing.
        </p>
      </Gap>
      <Slot id="br-square" />

      <h2 className="text-h4">The difference of two squares</h2>
      <p>When the two brackets differ only in a sign, the middle terms cancel, and that is worth stating once.</p>
      <Theorem name="The difference of two squares">
        <p>
          For all numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, <Tex>{"(a + b)(a - b) = a^2 - b^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>Multiply every term of the first bracket by every term of the second:</p>
        <TexBlock>{"(a + b)(a - b) = a^2 - ab + ba - b^2."}</TexBlock>
        <p>
          Since <Tex>{"ba = ab"}</Tex>, the middle terms <Tex>{"-ab"}</Tex> and <Tex>{"ab"}</Tex> add to 0, leaving{" "}
          <Tex>{"a^2 - b^2"}</Tex>.
        </p>
      </Proof>
      <Example name="Mental arithmetic">
        <p>
          <Tex>{"51 \\times 49 = (50 + 1)(50 - 1) = 50^2 - 1^2 = 2499"}</Tex>, and{" "}
          <Tex>{"62 \\times 58 = (60 + 2)(60 - 2) = 3600 - 4 = 3596"}</Tex>. Any two numbers the same distance either
          side of a round number multiply this way.
        </p>
      </Example>
      <Check>
        <p>
          Work out <Tex>{"998 \\times 1002"}</Tex> in your head.
        </p>
        <Answer>
          <p>
            <Tex>{"999{,}996"}</Tex>. The two numbers are 2 either side of 1000, so the product is{" "}
            <Tex>{"1000^2 - 2^2 = 1{,}000{,}000 - 4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="br-special" />

      <h2 className="text-h4">Factorising</h2>
      <p>
        Expanding turns a product into a sum. Going back, from a sum to a product, is called factorising, and it is the
        distributive law read from right to left: <Tex>{"ab + ac = a(b + c)"}</Tex>.
      </p>
      <Definition term="Factorising">
        <p>
          To <em>factorise</em> an expression is to write it as a product. To factorise <em>fully</em> by taking out a
          common factor, take out the highest common factor of all the terms, numbers and letters both, so that the
          terms left in the bracket have no common factor but 1.
        </p>
      </Definition>
      <Example name="Taking out the highest common factor">
        <p>
          In <Tex>{"12x^2 + 18x"}</Tex>, the highest common factor of 12 and 18 is 6, and both terms contain at least
          one <Tex>{"x"}</Tex>, so the highest common factor is <Tex>{"6x"}</Tex>. Divide each term by it:{" "}
          <Tex>{"12x^2 + 18x = 6x(2x + 3)"}</Tex>. Taking out only <Tex>{"2x"}</Tex> gives <Tex>{"2x(6x + 9)"}</Tex>,
          which is true but not fully factorised, since 3 still divides both terms left inside.
        </p>
      </Example>
      <p>
        You can always check a factorisation by expanding it again: <Tex>{"6x(2x + 3) = 12x^2 + 18x"}</Tex>. The
        difference of two squares factorises too, read backwards: <Tex>{"x^2 - 25 = (x + 5)(x - 5)"}</Tex>.
      </p>
      <Check>
        <p>
          Factorise <Tex>{"14ab - 21b"}</Tex> fully.
        </p>
        <Answer>
          <p>
            <Tex>{"7b(2a - 3)"}</Tex>. The highest common factor of 14 and 21 is 7, and both terms contain{" "}
            <Tex>{"b"}</Tex> but only one contains <Tex>{"a"}</Tex>. Expanding gives back <Tex>{"14ab - 21b"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="br-factor" />

      <h2 className="text-h4">Factorising proves things</h2>
      <p>
        A factor of 2 shows a number is even, and a factor of 5 that it is a multiple of 5. So writing an expression as
        a product is often the last step of a proof about whole numbers.
      </p>
      <Example name="The product of neighbours">
        <p>
          For every whole number <Tex>{"n"}</Tex>, <Tex>{"n^2 + n = n(n + 1)"}</Tex>, the product of two consecutive
          whole numbers. One of any two consecutive whole numbers is even, so their product is even, and{" "}
          <Tex>{"n^2 + n"}</Tex> is always even. Try <Tex>{"n = 7"}</Tex>: <Tex>{"49 + 7 = 56 = 7 \\times 8"}</Tex>.
        </p>
      </Example>
      <Slot id="br-proof" />

      <h2 className="text-h4">Checking with a loop</h2>
      <p>
        Python cannot prove an identity, but it can check one at many values in a moment, which catches most slips. A{" "}
        <em>while</em> loop that runs through values and prints both sides makes a mismatch stand out at once.
      </p>
      <Slot id="br-python" />

      <Next>
        <NextLesson id="alg-equations">
          Many equations come with brackets, and the first move in solving them is to expand. After that, collecting
          like terms and doing the same to both sides finishes the job.
        </NextLesson>
        <p>
          <strong className="font-medium">Quadratics, in Functions and graphs.</strong> Expanding two brackets gives an
          expression with an <Tex>{"x^2"}</Tex> term. Factorising one back into two brackets is how you find where its
          graph crosses the axis, and the difference of two squares is the first case of it.
        </p>
      </Next>
    </>
  );
}
