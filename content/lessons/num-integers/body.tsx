import { Definition, Example, Gap, Interactive, Picture } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";
import { NumberLine } from "@/components/viz/number-line";

/** Maths 1, lesson 2: the integers, the number line, absolute value and signs. */
export default function Body() {
  return (
    <>
      <p>
        Last time, digits took their meaning from their places, in base ten and in base two. One question first, to
        bring it back.
      </p>
      <Question id="int-recall" hints={["Write the place values 8, 4, 2, 1 above the bits.", "Add the places that hold a 1."]}>
        <p>
          What is <Tex>{"1011_2"}</Tex> in decimal?
        </p>
      </Question>
      <p>
        Every number so far has counted something: sticks, seconds, bit patterns. Today&apos;s numbers do not count
        anything. A temperature of minus five degrees is not a pile of minus five things, and yet you know exactly what
        it means. Here is the puzzle that runs through the lesson: everyone learns that a minus times a minus is a plus,
        and almost nobody is told why. By the end you will see that it is not a rule anyone chose. It is forced.
      </p>

      <h2 className="text-h4">Numbers as positions</h2>
      <p>
        Draw a line, mark a point and call it 0. Mark equal steps to the right and number them 1, 2, 3 and so on. Now do
        the same to the left, and number those steps <Tex>{"-1, -2, -3"}</Tex>. Every whole number, positive, negative
        or zero, now has a place, and that is all a negative number is: a position on the other side of zero.
      </p>
      <Definition term="The integers">
        <p>
          The integers are the whole numbers together with their negatives and zero:{" "}
          <Tex>{"\\ldots, -3, -2, -1, 0, 1, 2, 3, \\ldots"}</Tex> Mathematicians write the set of them as{" "}
          <Tex>{"\\mathbb{Z}"}</Tex>, from the German Zahlen, numbers. For each integer <Tex>{"a"}</Tex>, its{" "}
          <em>opposite</em> <Tex>{"-a"}</Tex> sits the same distance from 0 on the other side, so{" "}
          <Tex>{"a + (-a) = 0"}</Tex>.
        </p>
      </Definition>
      <p>
        Left of means smaller. <Tex>{"-5 < -2"}</Tex>, because <Tex>{"-5"}</Tex> is further left, even though 5 is
        bigger than 2. A debt of five thousand rupees leaves you poorer than a debt of two thousand.
      </p>

      <h2 className="text-h4">Adding is moving</h2>
      <p>
        A number can also be a move. Adding a positive number moves you right along the line; adding a negative number
        moves you left. So <Tex>{"-3 + 5"}</Tex> means start at <Tex>{"-3"}</Tex> and move 5 to the right, and you land
        on 2.
      </p>
      <Interactive name="Number line">
        <p className="text-body text-ink-secondary">
          Choose where to start and how far to move. Watch what a negative move does, and check the sums below before
          you answer them.
        </p>
        <NumberLine start={-3} step={5} />
      </Interactive>
      <Question id="int-add" hints={["Start at −7 and move right.", "How many steps reach 0, and how many are left after that?"]}>
        <p>
          Work out <Tex>{"-7 + 12"}</Tex>.
        </p>
      </Question>
      <p>
        Subtraction needs no new idea. Taking away 8 is the same as moving 8 to the left, which is what adding{" "}
        <Tex>{"-8"}</Tex> does. So subtracting a number is adding its opposite:
      </p>
      <TexBlock>{"a - b = a + (-b)."}</TexBlock>
      <p>
        That one line handles every case, including the one people find strange. Subtracting a negative number adds its
        opposite, which is positive: <Tex>{"5 - (-2) = 5 + 2 = 7"}</Tex>. If you owe someone 2,000 rupees and they
        cancel the debt, a negative is taken away, and you are 2,000 better off.
      </p>
      <Question id="int-subtract" hints={["Rewrite it as 3 + (−8).", "Start at 3 and move 8 to the left."]}>
        <p>
          Work out <Tex>{"3 - 8"}</Tex>.
        </p>
      </Question>
      <Question id="int-subtract-negative" hints={["Subtracting a number is adding its opposite.", "What is the opposite of −9?"]}>
        <p>
          Work out <Tex>{"-4 - (-9)"}</Tex>.
        </p>
      </Question>

      <h2 className="text-h4">Distance</h2>
      <p>
        How far is a number from zero, ignoring which side it is on? That is its <em>absolute value</em>, written
        between two bars: <Tex>{"|-7| = 7"}</Tex> and <Tex>{"|7| = 7"}</Tex>. More useful still, the distance between
        any two numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> is <Tex>{"|a - b|"}</Tex>, the size of the move from one
        to the other, whichever way it goes.
      </p>
      <Definition term="Absolute value">
        <TexBlock>{"|a| = \\begin{cases} a & \\text{if } a \\ge 0, \\\\ -a & \\text{if } a < 0. \\end{cases}"}</TexBlock>
        <p>
          For a negative <Tex>{"a"}</Tex>, the opposite <Tex>{"-a"}</Tex> is positive, so <Tex>{"|a|"}</Tex> is never
          negative.
        </p>
      </Definition>
      <Example name="Error">
        <p>
          A model predicts a temperature of 31 degrees and the truth is 34. The error is <Tex>{"31 - 34 = -3"}</Tex>{" "}
          and its size is <Tex>{"|-3| = 3"}</Tex>. Averaging these sizes over many predictions gives the mean absolute
          error, one of the first ways you will measure a model.
        </p>
      </Example>
      <Question id="int-distance" hints={["The distance is |a − b|.", "Or count: from −6 to 0, then from 0 to 9."]}>
        <p>How far apart are −6 and 9 on the number line?</p>
      </Question>

      <h2 className="text-h4">Multiplying with negatives</h2>
      <p>
        Multiplying by a whole number is repeated adding, so <Tex>{"3 \\times (-2)"}</Tex> is three moves of{" "}
        <Tex>{"-2"}</Tex>: <Tex>{"(-2) + (-2) + (-2) = -6"}</Tex>. A positive times a negative is negative.
      </p>
      <p>
        But what could <Tex>{"(-2) \\times (-3)"}</Tex> mean? You cannot add something minus three times. So watch the
        pattern instead, as the second number steps down by one:
      </p>
      <Picture>
        <TexBlock>
          {
            "\\begin{aligned} (-2) \\times 2 &= -4 \\\\ (-2) \\times 1 &= -2 \\\\ (-2) \\times 0 &= 0 \\\\ (-2) \\times (-1) &= \\;? \\\\ (-2) \\times (-2) &= \\;? \\end{aligned}"
          }
        </TexBlock>
        <p>
          Each time the second number drops by 1, the answer goes up by 2. If the pattern carries on past zero, and
          there is no reason for it to break there, the next answers must be 2 and then 4. So a negative times a
          negative is positive.
        </p>
      </Picture>
      <p>
        A pattern is a strong hint, not a proof. In the next maths lesson you will prove it in three lines from the
        rules arithmetic already obeys, and see that any other answer would break those rules. Until then, take it on
        trust: the product of two numbers with the same sign is positive, and with different signs is negative.
      </p>
      <Question id="int-times" hints={["Do the signs match?", "Multiply the sizes, 3 × 4, then decide the sign."]}>
        <p>
          Work out <Tex>{"(-3) \\times (-4)"}</Tex>.
        </p>
      </Question>
      <Question id="int-cube" hints={["Multiply the first two factors, then the result by the third.", "Count the negative factors."]}>
        <p>
          Work out <Tex>{"(-2)^3"}</Tex>.
        </p>
      </Question>

      <h2 className="text-h4">Where it breaks</h2>
      <Gap>
        <p>
          Subtraction is not like addition. <Tex>{"3 + 5 = 5 + 3"}</Tex>, but <Tex>{"3 - 5 = -2"}</Tex> while{" "}
          <Tex>{"5 - 3 = 2"}</Tex>. The order matters: swapping gives the opposite. And absolute value does not split
          over subtraction or addition as you might hope. A quick test with small numbers, including a negative one,
          catches most wrong rules.
        </p>
      </Gap>
      <Question id="int-always" hints={["Try a = 1 and b = 2 in each.", "Only one survives every test."]}>
        <p>
          Which of these is true for every pair of integers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>?
        </p>
      </Question>

      <h2 className="text-h4">In Python</h2>
      <p>
        Python writes negative numbers with a minus sign, as you would. <Code>abs(x)</Code> gives the absolute value. One
        detail matters for later: <Code>{"//"}</Code> always rounds <em>down</em>, towards the left of the number line, so
        for negative numbers it rounds away from zero. The lesson on division with remainders explains why that is the
        right choice.
      </p>
      <Question id="int-python" hints={["abs gives the distance from zero.", "Rounding down means moving left on the number line."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Signed numbers are everywhere in machine learning: a model&apos;s weights are positive and negative, and
        training nudges each one left or right along its own number line, by a step whose sign says which way reduces
        the error. Distance, <Tex>{"|a - b|"}</Tex>, grows into the length of a vector and the loss functions that
        measure how wrong a model is. Next in Python: names for values, so a program can remember and update them.
      </p>
    </>
  );
}
