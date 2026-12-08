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
} from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { NumberLine } from "@/components/viz/lazy";
import { Slot } from "@/components/lesson/slot";

/** Arithmetic and number sense, lesson 2: the integers, the number line, absolute value and signs. */
export default function Body() {
  return (
    <>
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
      <Slot id="int-add" />
      <p>
        Subtraction needs no new idea. Taking away 8 is the same as moving 8 to the left, which is what adding{" "}
        <Tex>{"-8"}</Tex> does. So subtracting a number is adding its opposite.
      </p>
      <Principle name="Subtracting is adding the opposite">
        <p>
          For all integers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>,
        </p>
        <TexBlock>{"a - b = a + (-b)."}</TexBlock>
      </Principle>
      <p>
        That one line handles every case, including the one people find strange. Subtracting a negative number adds its
        opposite, which is positive: <Tex>{"5 - (-2) = 5 + 2 = 7"}</Tex>. If you owe someone 2,000 rupees and they
        cancel the debt, a negative is taken away, and you are 2,000 better off.
      </p>
      <Check>
        <p>
          At 6 am the temperature is <Tex>{"-4"}</Tex> degrees. By noon it is 7 degrees. Write the rise as a
          subtraction, and work it out.
        </p>
        <Answer>
          <p>
            <Tex>{"7 - (-4) = 7 + 4 = 11"}</Tex>, so it rose by 11 degrees: 4 degrees to get up to 0, then 7 more.
          </p>
        </Answer>
      </Check>
      <Slot id="int-subtract" />

      <h2 className="text-h4">Distance</h2>
      <p>
        How far is a number from zero, ignoring which side it is on? That is its <em>absolute value</em>, written
        between two bars: <Tex>{"|{-7}| = 7"}</Tex> and <Tex>{"|7| = 7"}</Tex>. More useful still, the distance between
        any two numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> is <Tex>{"|a - b|"}</Tex>, the size of the move from one
        to the other, whichever way it goes.
      </p>
      <Definition term="Absolute value">
        <TexBlock>
          {"|a| = \\begin{cases} a & \\text{if } a \\ge 0, \\\\ -a & \\text{if } a < 0. \\end{cases}"}
        </TexBlock>
        <p>
          For a negative <Tex>{"a"}</Tex>, the opposite <Tex>{"-a"}</Tex> is positive, so <Tex>{"|a|"}</Tex> is never
          negative.
        </p>
      </Definition>
      <Example name="Error">
        <p>
          A model predicts a temperature of 31 degrees and the truth is 34. The error is <Tex>{"31 - 34 = -3"}</Tex> and
          its size is <Tex>{"|{-3}| = 3"}</Tex>. Averaging these sizes over many predictions gives the mean absolute
          error, one of the first ways you will measure a model.
        </p>
      </Example>
      <Check>
        <p>
          Which integers are exactly 3 away from <Tex>{"-1"}</Tex> on the number line?
        </p>
        <Answer>
          <p>
            <Tex>{"-4"}</Tex> and 2, one on each side: <Tex>{"|{-4 - (-1)}| = |{-3}| = 3"}</Tex> and{" "}
            <Tex>{"|2 - (-1)| = |3| = 3"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="int-distance" />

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
      <Slot id="int-times" />

      <h2 className="text-h4">Where it breaks</h2>
      <Gap>
        <p>
          Subtraction is not like addition. <Tex>{"3 + 5 = 5 + 3"}</Tex>, but <Tex>{"3 - 5 = -2"}</Tex> while{" "}
          <Tex>{"5 - 3 = 2"}</Tex>. The order matters: swapping gives the opposite. And absolute value does not split
          over subtraction or addition as you might hope. A quick test with small numbers, including a negative one,
          catches most wrong rules.
        </p>
      </Gap>
      <Slot id="int-always" />

      <h2 className="text-h4">In Python</h2>
      <p>
        Python writes negative numbers with a minus sign, as you would. <Code>abs(x)</Code> gives the absolute value.
        One detail matters for later: <Code>{"//"}</Code> always rounds <em>down</em>, towards the left of the number
        line, so for negative numbers it rounds away from zero. The lesson on division with remainders explains why that
        is the right choice.
      </p>
      <Slot id="int-python" />

      <Next>
        <p>
          <strong className="font-medium">Variables.</strong> Next in Python: names for values, so a program can
          remember and update them.
        </p>
        <p>
          <strong className="font-medium">The laws of arithmetic.</strong> The next maths lesson proves that a minus
          times a minus is a plus, from the rules arithmetic already obeys.
        </p>
        <p>
          <strong className="font-medium">Training a model.</strong> A model&apos;s weights are positive and negative,
          and training nudges each one left or right along its own number line, by a step whose sign says which way
          reduces the error.
        </p>
        <p>
          <strong className="font-medium">Vectors and loss.</strong> Distance, <Tex>{"|a - b|"}</Tex>, grows into the
          length of a vector and the loss functions that measure how wrong a model is.
        </p>
      </Next>
    </>
  );
}
