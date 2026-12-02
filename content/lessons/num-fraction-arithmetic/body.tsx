import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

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

/** Maths 2, lesson 2: adding, subtracting, multiplying and dividing fractions. */
export default function Body() {
  return (
    <>
      <p>Last time, the lowest common multiple lined fractions up for comparing. Find one more:</p>
      <Question id="fa-recall" hints={["Factorise 15 and 20 into primes.", "Take each prime at its highest power."]}>
        <p>
          What is <Tex>{"\\operatorname{lcm}(15, 20)"}</Tex>?
        </p>
      </Question>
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
      <Question id="fa-add" hints={["The lcm of 3 and 4 is 12.", "Rename both over 12, then add the numerators."]}>
        <p>
          Work out <Tex>{"\\tfrac{2}{3} + \\tfrac{3}{4}"}</Tex>. Give it as a fraction in simplest form.
        </p>
      </Question>
      <Question id="fa-subtract" hints={["The lcm of 6 and 10 is 30.", "Simplify the answer at the end."]}>
        <p>
          Work out <Tex>{"\\tfrac{5}{6} - \\tfrac{7}{10}"}</Tex>.
        </p>
      </Question>
      <Gap>
        <p>
          The most common mistake in all of school mathematics is adding the tops and adding the bottoms. A quick size
          check catches it every time.
        </p>
      </Gap>
      <Question id="fa-wrong" hints={["Is 2/5 more or less than 1/2?", "What must happen to 1/2 when you add something positive to it?"]}>
        <p>
          A student writes <Tex>{"\\tfrac{1}{2} + \\tfrac{1}{3} = \\tfrac{2}{5}"}</Tex>. Which reason proves the answer
          is wrong?
        </p>
      </Question>
      <p>
        A mixed number is a sum already: <Tex>{"2\\tfrac{1}{2}"}</Tex> means <Tex>{"2 + \\tfrac{1}{2}"}</Tex>, which is{" "}
        <Tex>{"\\tfrac{5}{2}"}</Tex>. Turning mixed numbers into single fractions first keeps the arithmetic simple.
      </p>
      <Question id="fa-mixed" hints={["2 and 1/2 is 5/2. Turn 1 and 2/3 into thirds.", "Then add over a denominator of 6."]}>
        <p>
          Work out <Tex>{"2\\tfrac{1}{2} + 1\\tfrac{2}{3}"}</Tex>. Give it as a single fraction in simplest form.
        </p>
      </Question>
      <Question id="fa-negative" hints={["Rename both over 12.", "3 − 8 is below zero."]}>
        <p>
          Work out <Tex>{"\\tfrac{1}{4} - \\tfrac{2}{3}"}</Tex>.
        </p>
      </Question>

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
      <Question id="fa-multiply" hints={["Cancel 4 with 8, and 3 with 9.", "Then multiply what is left straight across."]}>
        <p>
          Work out <Tex>{"\\tfrac{4}{9} \\times \\tfrac{3}{8}"}</Tex>.
        </p>
      </Question>
      <Question id="fa-of" hints={["Find one fifth of 240 first.", "Then take three of them."]}>
        <p>
          A dataset has 240 images, and <Tex>{"\\tfrac{3}{5}"}</Tex> of them are photographs. How many photographs is
          that?
        </p>
      </Question>

      <h2 className="text-h4">Dividing</h2>
      <p>
        Two numbers whose product is 1 are <em>reciprocals</em>: <Tex>{"\\tfrac{5}{8}"}</Tex> and{" "}
        <Tex>{"\\tfrac{8}{5}"}</Tex>, or 4 and <Tex>{"\\tfrac{1}{4}"}</Tex>. Turning a fraction upside down gives its
        reciprocal, because <Tex>{"\\tfrac{c}{d} \\times \\tfrac{d}{c} = \\tfrac{cd}{dc} = 1"}</Tex>.
      </p>
      <Definition term="Dividing by a fraction">
        <TexBlock>{"\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}"}</TexBlock>
        <p>To divide by a fraction, multiply by its reciprocal.</p>
      </Definition>
      <Example name="Why it works">
        <p>
          A division keeps its answer when both numbers are multiplied by the same thing, just as{" "}
          <Tex>{"6 \\div 2 = 60 \\div 20"}</Tex>. Multiply both by <Tex>{"\\tfrac{d}{c}"}</Tex>, and the number you
          divide by becomes 1:
        </p>
        <TexBlock>{"\\frac{a}{b} \\div \\frac{c}{d} = \\left(\\frac{a}{b} \\times \\frac{d}{c}\\right) \\div \\left(\\frac{c}{d} \\times \\frac{d}{c}\\right) = \\left(\\frac{a}{b} \\times \\frac{d}{c}\\right) \\div 1"}</TexBlock>
        <p>Dividing by 1 changes nothing, and what is left is the rule.</p>
      </Example>
      <Question id="fa-divide" hints={["Turn 5/8 upside down.", "Multiply, then simplify."]}>
        <p>
          Work out <Tex>{"\\tfrac{3}{4} \\div \\tfrac{5}{8}"}</Tex>.
        </p>
      </Question>
      <p>
        Division asks how many of one thing fit into another. How many halves are there in 3? Six, and indeed{" "}
        <Tex>{"3 \\div \\tfrac{1}{2} = 3 \\times 2 = 6"}</Tex>. Dividing by a number less than 1 gives a bigger answer,
        which surprises people until they read it this way.
      </p>
      <Question id="fa-how-many" hints={["How many 3/8 are there in 6?", "6 ÷ 3/8 = 6 × 8/3."]}>
        <p>
          A lab has 6 litres of a solution. How many bottles of <Tex>{"\\tfrac{3}{8}"}</Tex> of a litre can it fill?
        </p>
      </Question>

      <h2 className="text-h4">Check with Python</h2>
      <p>
        <Code>Fraction</Code> from the last Python lesson does all four operations exactly, so it is a perfect way to
        check your working. Floats do them only approximately.
      </p>
      <Question id="fa-python" hints={["The first two lines are the sums you worked out by hand.", "The last line works with floats."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">What this opens</h2>
      <p>
        You can now do arithmetic with fractions as readily as with whole numbers. The same rules come back in algebra,
        where the numbers become letters, and in probability, where &ldquo;and&rdquo; multiplies chances. Next in
        Python: text again, taken apart one character at a time.
      </p>
    </>
  );
}
