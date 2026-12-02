import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

/** A small area diagram for the distributive law, drawn in hairlines. */
function AreaPicture() {
  return (
    <svg viewBox="0 0 320 150" role="img" aria-label="A rectangle 4 high and 7 plus 3 wide, split into a 4 by 7 part and a 4 by 3 part" className="w-full max-w-[420px] text-ink-faint">
      <rect x="20" y="20" width="196" height="100" fill="none" stroke="currentColor" />
      <rect x="216" y="20" width="84" height="100" fill="none" stroke="currentColor" />
      <g className="fill-current font-mono text-mono-label">
        <text x="118" y="14" textAnchor="middle">7</text>
        <text x="258" y="14" textAnchor="middle">3</text>
        <text x="10" y="74" textAnchor="middle">4</text>
      </g>
      <g className="fill-current text-ink font-mono text-small">
        <text x="118" y="75" textAnchor="middle">4 × 7</text>
        <text x="258" y="75" textAnchor="middle">4 × 3</text>
      </g>
      <text x="160" y="142" textAnchor="middle" className="fill-current font-mono text-mono-label">
        4 × (7 + 3) = 4 × 7 + 4 × 3
      </text>
    </svg>
  );
}

/** Maths 1, lesson 3: the laws of arithmetic, order of operations, and a first proof. */
export default function Body() {
  return (
    <>
      <p>Last time, subtraction became adding the opposite. Keep that in mind for one quick sum.</p>
      <Question id="laws-recall" hints={["Subtracting a negative adds its opposite."]}>
        <p>
          Work out <Tex>{"-3 - (-8)"}</Tex>.
        </p>
      </Question>
      <p>
        Two puzzles for today. First, someone works out <Tex>{"47 \\times 99"}</Tex> in their head in a couple of
        seconds. How? Second, last lesson left a promise: the pattern said a negative times a negative is positive, but
        a pattern is not a proof. Both come from the same small set of rules.
      </p>

      <h2 className="text-h4">Three laws</h2>
      <p>
        Arithmetic is not a pile of separate facts. Almost everything you know about calculating follows from a few laws
        that hold for every number, and that is why a computer, or a person, can calculate in any order that is
        convenient and still get the same answer.
      </p>
      <Definition term="The laws of arithmetic">
        <p>
          For all numbers <Tex>{"a"}</Tex>, <Tex>{"b"}</Tex> and <Tex>{"c"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &\\text{Commutative:} && a + b = b + a, \\quad ab = ba \\\\ &\\text{Associative:} && (a + b) + c = a + (b + c), \\quad (ab)c = a(bc) \\\\ &\\text{Distributive:} && a(b + c) = ab + ac \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <p>
        The first two say that order and grouping do not matter for adding, or for multiplying. The third ties the two
        operations together, and it does most of the work.
      </p>
      <Picture>
        <AreaPicture />
        <p>
          A rectangle 4 high and 7 + 3 wide has area <Tex>{"4 \\times 10 = 40"}</Tex>. Cut it into two pieces, 4 by 7
          and 4 by 3, and the areas, 28 and 12, add to the same 40. That is the distributive law, and it is the reason
          long multiplication works: you split a number into its place values and multiply each part.
        </p>
      </Picture>
      <Example name="Mental arithmetic">
        <p>
          <Tex>{"47 \\times 99 = 47 \\times (100 - 1) = 4700 - 47 = 4653"}</Tex>. The distributive law works with
          subtraction too, because subtracting is adding the opposite.
        </p>
        <p>
          <Tex>{"25 \\times 36 = 25 \\times (4 \\times 9) = (25 \\times 4) \\times 9 = 100 \\times 9 = 900"}</Tex>. The
          associative law let us regroup to make a hundred.
        </p>
      </Example>
      <Question id="laws-99" hints={["Write 99 as 100 − 1.", "Multiply 47 by each part, then subtract."]}>
        <p>
          Work out <Tex>{"47 \\times 99"}</Tex> without long multiplication.
        </p>
      </Question>
      <Question id="laws-25" hints={["Which number makes 100 with 25?", "Split 36 into a product that contains it."]}>
        <p>
          Work out <Tex>{"25 \\times 36"}</Tex> in your head.
        </p>
      </Question>
      <p>
        The same law works with letters standing for numbers, which is the whole of algebra in one move. Multiplying out
        a bracket is called <em>expanding</em>: <Tex>{"2(x + 5) = 2x + 10"}</Tex>.
      </p>
      <Question id="laws-expand" hints={["Multiply each term inside the bracket by 3.", "Keep the minus sign with the 5."]}>
        <p>
          Expand <Tex>{"3(2a - 5)"}</Tex>. Leave no brackets in your answer.
        </p>
      </Question>

      <h2 className="text-h4">Zero, one and opposites</h2>
      <p>
        Three more facts complete the toolkit. Adding 0 changes nothing, and multiplying by 1 changes nothing:{" "}
        <Tex>{"a + 0 = a"}</Tex> and <Tex>{"a \\times 1 = a"}</Tex>. And every number has an opposite that adds with it
        to 0: <Tex>{"a + (-a) = 0"}</Tex>. Only one number does that, since if <Tex>{"a + x = 0"}</Tex>, adding{" "}
        <Tex>{"-a"}</Tex> to both sides gives <Tex>{"x = -a"}</Tex>.
      </p>
      <p>
        You might think <Tex>{"a \\times 0 = 0"}</Tex> needs to be added to the list. It does not: it follows from the
        others. Since <Tex>{"0 = 0 + 0"}</Tex>, the distributive law gives
      </p>
      <TexBlock>{"a \\times 0 = a \\times (0 + 0) = a \\times 0 + a \\times 0."}</TexBlock>
      <p>
        So the number <Tex>{"a \\times 0"}</Tex> is unchanged when <Tex>{"a \\times 0"}</Tex> is added to it. Add its
        opposite to both sides, and <Tex>{"0 = a \\times 0"}</Tex>. That is a proof: each step follows from a law, and
        nothing was taken on trust.
      </p>

      <h2 className="text-h4">Why a minus times a minus is a plus</h2>
      <p>Now the promise. We prove that <Tex>{"(-1) \\times (-1) = 1"}</Tex>, using only the laws above.</p>
      <Definition term="Proof">
        <TexBlock>
          {
            "\\begin{aligned} 0 &= (-1) \\times 0 && \\text{zero times anything is zero} \\\\ &= (-1) \\times \\big(1 + (-1)\\big) && \\text{since } 1 + (-1) = 0 \\\\ &= (-1) \\times 1 + (-1) \\times (-1) && \\text{distributive law} \\\\ &= -1 + (-1) \\times (-1) && \\text{multiplying by 1} \\end{aligned}"
          }
        </TexBlock>
        <p>
          So <Tex>{"(-1) \\times (-1)"}</Tex> is a number that adds to <Tex>{"-1"}</Tex> to make 0. The only such number
          is the opposite of <Tex>{"-1"}</Tex>, which is 1. So <Tex>{"(-1) \\times (-1) = 1"}</Tex>.
        </p>
      </Definition>
      <p>
        Look at what this says. If you wanted a minus times a minus to be negative, you would have to give up the
        distributive law, and with it long multiplication, expanding brackets and nearly all of algebra. Nobody chose
        the sign rule. The laws chose it. The same argument with any numbers in place of 1 shows that{" "}
        <Tex>{"(-a)(-b) = ab"}</Tex>.
      </p>
      <Question id="laws-which-law" hints={["Compare the line before with the line after.", "A product of one number with a sum became a sum of two products."]}>
        <p>
          In the proof, which law takes the second line, <Tex>{"(-1) \\times \\big(1 + (-1)\\big)"}</Tex>, to the third?
        </p>
      </Question>

      <h2 className="text-h4">Order of operations</h2>
      <p>
        The laws are facts about numbers. The order of operations is different: it is an agreement about how to read
        what is written, so that <Tex>{"2 + 3 \\times 4"}</Tex> has one meaning. In India it is taught as BODMAS:
        brackets, then orders (powers), then division and multiplication from the left, then addition and subtraction
        from the left.
      </p>
      <p>
        Why multiplication before addition, and not the other way round? Because then a sum of products needs no
        brackets, and sums of products are what we write most: <Tex>{"3x^2 + 2x + 1"}</Tex> would otherwise be{" "}
        <Tex>{"(3(x^2)) + (2x) + 1"}</Tex>. And powers before a minus sign, so that <Tex>{"-x^2"}</Tex> means{" "}
        <Tex>{"-(x^2)"}</Tex>, which keeps <Tex>{"-x^2 + 1"}</Tex> reading as you would expect. Python follows the same
        agreement, as you saw.
      </p>
      <Question id="laws-order" hints={["Do the power first, then the multiplication and division.", "Finish with addition and subtraction from the left."]}>
        <p>
          Work out <Tex>{"8 - 2 \\times 3 + 4^2 \\div 2"}</Tex>.
        </p>
      </Question>
      <Question id="laws-squares" hints={["In −3², does the minus or the power come first?", "In (−3)², the bracket makes the whole of −3 the base."]}>
        <p>
          Work out <Tex>{"-3^2 + (-3)^2"}</Tex>.
        </p>
      </Question>

      <h2 className="text-h4">Where it breaks</h2>
      <Gap>
        <p>
          Subtraction, division and powers obey neither the commutative nor the associative law.{" "}
          <Tex>{"(8 - 4) - 2 = 2"}</Tex>, but <Tex>{"8 - (4 - 2) = 6"}</Tex>. This is why the reading order matters for
          them, and why <Code>2 ** 3 ** 2</Code> needed a rule about which side goes first.
        </p>
      </Gap>
      <Question id="laws-associative" hints={["Test each with 8, 4 and 2, grouped both ways.", "Only one gives the same answer both ways."]}>
        <p>Which of these operations is associative for all numbers?</p>
      </Question>
      <Question id="laws-python" hints={["- and / are worked out from the left.", "** is worked out from the right."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        One last surprise, and it matters a great deal in machine learning. The laws hold for numbers, but floats are
        not quite numbers: each result is rounded to about 16 digits. So adding floats in a different order can give a
        slightly different answer.
      </p>
      <TryIt id="laws-try-float">
        <p>Same three numbers, grouped two ways. Run it.</p>
      </TryIt>
      <p>
        A GPU adds up millions of numbers in parallel, in an order that can change from run to run, which is one reason
        two training runs with identical settings can drift apart. The numerical methods module returns to this.
      </p>

      <h2 className="text-h4">What this opens</h2>
      <p>
        These laws are the rules of algebra, which you will use to rearrange every formula from here to the transformer.
        Later, matrices will obey the associative and distributive laws but not the commutative one, and that single
        missing law shapes how neural networks are computed. And the proof above is your first: a chain of steps, each
        justified by something already known. Next in Python: text, and how to print numbers exactly as you want them.
      </p>
    </>
  );
}
