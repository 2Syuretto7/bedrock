import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { FractionSum } from "@/components/viz/lazy";

const CELL = { width: 48, height: 80 };

/** A unit square cut into 5 columns and 3 rows, with 4 columns of 2 rows shaded: 2/3 of 4/5. */
function AreaModel() {
  const columns = 5;
  const rows = 3;
  const cells = Array.from({ length: rows * columns }, (_, i) => ({ r: Math.floor(i / columns), c: i % columns }));
  return (
    <svg
      viewBox={`0 0 ${columns * CELL.width + 2} ${rows * CELL.height + 2}`}
      role="img"
      aria-label="A square cut into 5 columns and 3 rows, 15 equal cells. A block 4 columns wide and 2 rows tall is shaded: 8 of the 15 cells."
      className="w-full max-w-[240px] text-ink-faint"
    >
      <rect x={1} y={1} width={4 * CELL.width} height={2 * CELL.height} className="fill-current text-link" />
      {cells.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={1 + c * CELL.width}
          y={1 + r * CELL.height}
          width={CELL.width}
          height={CELL.height}
          stroke="currentColor"
          fill="none"
        />
      ))}
    </svg>
  );
}

/** Fractions, ratios and percentages, lesson 2: adding, subtracting, multiplying and dividing fractions. */
export default function Body() {
  return (
    <>
      <p>
        Probabilities are fractions, and working with them means adding them, multiplying them and dividing one by
        another. Each of the four operations has a short rule. The rules are easy to remember and easy to mix up, so
        this lesson shows why each one works: then you can rebuild it whenever you forget.
      </p>

      <h2 className="text-h4">Adding and subtracting</h2>
      <p>
        You can add things only when they are the same kind: 3 apples and 2 apples are 5 apples, but 3 apples and 2
        pears are not 5 of anything. With fractions, the denominator is the kind. Thirds and quarters are pieces of
        different sizes, so first rename both as pieces of one size, over a common denominator. Then add the numbers of
        pieces.
      </p>
      <Definition term="Adding fractions">
        <TexBlock>{"\\frac{a}{n} + \\frac{b}{n} = \\frac{a + b}{n}"}</TexBlock>
        <p>
          Rename the fractions over a common denominator, best the lcm of their denominators, then add or subtract the
          numerators and keep the denominator. Simplify at the end.
        </p>
      </Definition>
      <Example name="A half and a third">
        <TexBlock>{"\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}"}</TexBlock>
      </Example>
      <Check>
        <p>
          Work out <Tex>{"\\tfrac{3}{4} - \\tfrac{1}{6}"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"\\tfrac{7}{12}"}</Tex>. The lcm of 4 and 6 is 12, so{" "}
            <Tex>{"\\tfrac{3}{4} - \\tfrac{1}{6} = \\tfrac{9}{12} - \\tfrac{2}{12} = \\tfrac{7}{12}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Interactive name="Common denominator">
        <p className="text-body text-ink-secondary">
          Choose two fractions. Both are cut again into pieces of one size, and then the pieces simply add.
        </p>
        <FractionSum />
      </Interactive>
      <Slot id="fa-add" />
      <Gap>
        <p>
          The most common mistake in all of school mathematics is adding the tops and adding the bottoms. A quick size
          check catches it every time.
        </p>
      </Gap>
      <Slot id="fa-wrong" />
      <p>
        A mixed number is a sum already: <Tex>{"2\\tfrac{1}{2}"}</Tex> means <Tex>{"2 + \\tfrac{1}{2}"}</Tex>, which is{" "}
        <Tex>{"\\tfrac{5}{2}"}</Tex>. Turning mixed numbers into single fractions first keeps the arithmetic simple.
      </p>
      <Slot id="fa-mixed" />

      <h2 className="text-h4">Multiplying</h2>
      <p>
        Multiplying fractions needs no common denominator. Multiply the numerators, and multiply the denominators. To
        see why, picture <Tex>{"\\tfrac{2}{3} \\times \\tfrac{4}{5}"}</Tex> as two thirds of four fifths of a square.
      </p>
      <Picture>
        <AreaModel />
        <p>
          Cut the square into fifths across and take 4 of them. Cut it into thirds down and take 2. The shaded block is
          two thirds of four fifths. The cuts make <Tex>{"3 \\times 5 = 15"}</Tex> equal cells, and the block holds{" "}
          <Tex>{"2 \\times 4 = 8"}</Tex> of them. So the answer is <Tex>{"\\tfrac{8}{15}"}</Tex>: the denominators
          multiply to count the cells, and the numerators multiply to count the shaded ones.
        </p>
      </Picture>
      <Definition term="Multiplying fractions">
        <TexBlock>{"\\frac{a}{b} \\times \\frac{c}{d} = \\frac{a \\times c}{b \\times d}"}</TexBlock>
        <p>
          A fraction <em>of</em> an amount means the fraction times it. Cancel common factors between any numerator and
          any denominator before multiplying, and the numbers stay small.
        </p>
      </Definition>
      <Slot id="fa-multiply" />

      <h2 className="text-h4">Dividing</h2>
      <p>
        Two numbers whose product is 1 are <em>reciprocals</em>: <Tex>{"\\tfrac{5}{8}"}</Tex> and{" "}
        <Tex>{"\\tfrac{8}{5}"}</Tex>, or 4 and <Tex>{"\\tfrac{1}{4}"}</Tex>. Turning a fraction upside down gives its
        reciprocal, because <Tex>{"\\tfrac{c}{d} \\times \\tfrac{d}{c} = \\tfrac{cd}{dc} = 1"}</Tex>.
      </p>
      <Theorem name="Dividing by a fraction">
        <p>To divide by a fraction, multiply by its reciprocal:</p>
        <TexBlock>{"\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}"}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          A division keeps its answer when both numbers are multiplied by the same thing, just as{" "}
          <Tex>{"6 \\div 2 = 60 \\div 20"}</Tex>. Multiply both by <Tex>{"\\tfrac{d}{c}"}</Tex>, and the number you
          divide by becomes 1:
        </p>
        <TexBlock>
          {
            "\\frac{a}{b} \\div \\frac{c}{d} = \\left(\\frac{a}{b} \\times \\frac{d}{c}\\right) \\div \\left(\\frac{c}{d} \\times \\frac{d}{c}\\right) = \\left(\\frac{a}{b} \\times \\frac{d}{c}\\right) \\div 1"
          }
        </TexBlock>
        <p>Dividing by 1 changes nothing, and what is left is the rule.</p>
      </Proof>
      <Slot id="fa-divide" />
      <p>
        Division asks how many of one thing fit into another. How many halves are there in 3? Six, and indeed{" "}
        <Tex>{"3 \\div \\tfrac{1}{2} = 3 \\times 2 = 6"}</Tex>. Dividing by a number less than 1 gives a bigger answer,
        which surprises people until they read it this way.
      </p>
      <Check>
        <p>
          A ribbon <Tex>{"2\\tfrac{1}{2}"}</Tex> metres long is cut into pieces a quarter of a metre long. Write the
          number of pieces as a division, and work it out.
        </p>
        <Answer>
          <p>
            10 pieces. <Tex>{"2\\tfrac{1}{2} \\div \\tfrac{1}{4} = \\tfrac{5}{2} \\times 4 = 10"}</Tex>: four quarters
            in each whole metre, and two more in the half.
          </p>
        </Answer>
      </Check>
      <Slot id="fa-how-many" />

      <h2 className="text-h4">Check with Python</h2>
      <p>
        Python&rsquo;s <Code>Fraction</Code>, from Values and types, does all four operations exactly, so it is a
        perfect way to check your working. Floats do them only approximately.
      </p>
      <Slot id="fa-python" />

      <Next>
        <NextLesson id="num-decimals">Fractions written as decimals, and why some of them never end.</NextLesson>
        <p>
          <strong className="font-medium">Algebra.</strong> You can now do arithmetic with fractions as readily as with
          whole numbers. The same rules come back in algebra, where the numbers become letters.
        </p>
        <p>
          <strong className="font-medium">Probability.</strong> In probability, &ldquo;and&rdquo; multiplies chances,
          and every rule here is used on them.
        </p>
      </Next>
    </>
  );
}
