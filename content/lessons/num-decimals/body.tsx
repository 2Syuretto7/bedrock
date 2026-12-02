import { Definition, Example, Gap, Picture, Table } from "@/components/lesson/blocks";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

const SEVENTHS = [
  { divide: "10", digit: "1", remainder: "3" },
  { divide: "30", digit: "4", remainder: "2" },
  { divide: "20", digit: "2", remainder: "6" },
  { divide: "60", digit: "8", remainder: "4" },
  { divide: "40", digit: "5", remainder: "5" },
  { divide: "50", digit: "7", remainder: "1" },
];

/** Maths 2, lesson 3: fractions as decimals, terminating and recurring, and back again. */
export default function Body() {
  return (
    <>
      <p>Last time, you divided by a fraction by multiplying by its reciprocal. Once more:</p>
      <Question id="de-recall" hints={["Turn 9/10 upside down.", "Multiply, then simplify."]}>
        <p>
          Work out <Tex>{"\\tfrac{3}{4} \\div \\tfrac{9}{10}"}</Tex>.
        </p>
      </Question>
      <p>
        Fractions and decimals are two ways of writing the same numbers. Fractions are better for exact work; decimals
        are better for comparing sizes at a glance and for anything a computer measures. Moving between them is
        everyday work, and it hides a surprise: some fractions turn into decimals that never end. Which ones, and why,
        is the heart of this lesson, and the same reason explains why 0.1 troubles a float.
      </p>

      <h2 className="text-h4">From one to the other</h2>
      <p>
        A fraction is a division, so to turn it into a decimal, divide. Long division carries on past the point:
        bring down a 0 each time and keep going until the remainder is 0.
      </p>
      <Example name="Three eighths">
        <p>
          3 ÷ 8: 30 ÷ 8 is 3 remainder 6; 60 ÷ 8 is 7 remainder 4; 40 ÷ 8 is 5 remainder 0. So{" "}
          <Tex>{"\\tfrac{3}{8} = 0.375"}</Tex>. A quicker route when it works: find an equivalent fraction over a power of
          ten. <Tex>{"\\tfrac{3}{8} = \\tfrac{3 \\times 125}{8 \\times 125} = \\tfrac{375}{1000}"}</Tex>.
        </p>
      </Example>
      <Question id="de-to-decimal" hints={["Divide 7 by 8.", "Or multiply top and bottom by 125."]}>
        <p>
          Write <Tex>{"\\tfrac{7}{8}"}</Tex> as a decimal.
        </p>
      </Question>
      <p>
        The other way is place value read aloud. 0.36 is 36 hundredths, so it is <Tex>{"\\tfrac{36}{100}"}</Tex>, and then
        you simplify.
      </p>
      <Question id="de-to-fraction" hints={["0.36 is 36 hundredths.", "Divide top and bottom by their gcd."]}>
        <p>Write 0.36 as a fraction in simplest form.</p>
      </Question>
      <Question id="de-round" hints={["Divide 2 by 7 to four decimal places.", "Look at the fourth digit to decide."]}>
        <p>
          Write <Tex>{"\\tfrac{2}{7}"}</Tex> as a decimal rounded to 3 decimal places.
        </p>
      </Question>

      <h2 className="text-h4">Stopping or repeating</h2>
      <p>
        Divide 1 by 7 and watch the remainders. Each step divides the last remainder, times ten, by 7.
      </p>
      <Table
        label="Long division of 1 by 7"
        columns={["Divide", "Digit", "Remainder"]}
        rows={SEVENTHS.map((step) => [
          <Tex key="d">{`${step.divide} \\div 7`}</Tex>,
          step.digit,
          step.remainder,
        ])}
      />
      <p>
        After six steps the remainder is 1 again, which is where it started, so from here everything repeats:{" "}
        <Tex>{"\\tfrac{1}{7} = 0.142857142857\\ldots"}</Tex>. A bar over the block that repeats says this briefly:{" "}
        <Tex>{"0.\\overline{142857}"}</Tex>.
      </p>
      <Definition term="Terminating and recurring decimals">
        <p>
          Dividing by n can only leave the remainders 0 to n − 1. If a remainder is ever 0, the decimal{" "}
          <em>terminates</em>. If not, some remainder must come back within n steps, and from then on the digits{" "}
          <em>recur</em> in a repeating block. So every fraction is a decimal that stops or repeats; none wanders for
          ever.
        </p>
      </Definition>
      <Question id="de-period" hints={["Follow the remainders in the table.", "When does the remainder return to 1?"]}>
        <p>
          How many digits are in the repeating block of <Tex>{"\\tfrac{1}{7}"}</Tex>?
        </p>
      </Question>
      <Question id="de-digit" hints={["The block 142857 has 6 digits.", "Work out 20 mod 6 to find the place within a block."]}>
        <p>
          What is the 20th digit after the point in <Tex>{"\\tfrac{1}{7}"}</Tex>?
        </p>
      </Question>
      <p>
        Which fractions stop? A terminating decimal is a whole number of tenths, hundredths or thousandths, so it is
        a fraction over a power of ten. And <Tex>{"10^k = 2^k \\times 5^k"}</Tex> has no primes but 2 and 5. Unique
        factorisation does the rest.
      </p>
      <Definition term="When a decimal stops">
        <p>
          A fraction in simplest form has a terminating decimal exactly when its denominator has no prime factors
          other than 2 and 5. Any other prime in the denominator makes it recur.
        </p>
      </Definition>
      <Question id="de-which-stops" hints={["Factorise each denominator.", "Look for any prime other than 2 and 5."]}>
        <p>Which of these fractions has a terminating decimal?</p>
      </Question>
      <Gap>
        <p>
          The rule needs the simplest form. A prime that cancels does not count, so simplify before you look at the
          denominator.
        </p>
      </Gap>
      <Question id="de-simplest" hints={["Do 21 and 56 share a factor?", "Simplify, then factorise the denominator."]}>
        <p>
          Does <Tex>{"\\tfrac{21}{56}"}</Tex> have a terminating decimal?
        </p>
      </Question>

      <h2 className="text-h4">Back to a fraction</h2>
      <p>
        A recurring decimal is always a fraction, and a neat trick finds which one. Shift the decimal by the length of
        its block, so the endless tails line up, then subtract to cancel them.
      </p>
      <Example name="Zero point three recurring">
        <TexBlock>{"\\begin{aligned} x &= 0.333\\ldots \\\\ 10x &= 3.333\\ldots \\\\ 10x - x &= 3 \\\\ 9x &= 3, \\text{ so } x = \\tfrac{3}{9} = \\tfrac{1}{3} \\end{aligned}"}</TexBlock>
      </Example>
      <Question id="de-back" hints={["The block has 2 digits, so multiply by 100.", "Subtract x from 100x."]}>
        <p>
          Write <Tex>{"0.\\overline{36} = 0.363636\\ldots"}</Tex> as a fraction in simplest form.
        </p>
      </Question>
      <p>
        When the repeating starts later, shift twice: once to bring the repeating part to the point, and once more by
        its block. The two numbers then share a tail.
      </p>
      <Question id="de-back-late" hints={["Compare 10x = 1.666... and 100x = 16.666...", "Subtract them: what is 90x?"]}>
        <p>
          Write <Tex>{"0.1\\overline{6} = 0.1666\\ldots"}</Tex> as a fraction in simplest form.
        </p>
      </Question>
      <Question id="de-nines" hints={["Let x = 0.999... and work out 10x − x.", "What number is between 0.999... and 1?"]}>
        <p>
          Apply the trick to <Tex>{"0.\\overline{9} = 0.999\\ldots"}</Tex>. What is it?
        </p>
      </Question>

      <h2 className="text-h4">Other bases</h2>
      <Picture>
        <p>
          Nothing here is special to ten. In any base, a fraction in simplest form stops exactly when every prime of
          its denominator divides the base. Ten is 2 × 5, so tenths, fifths and eighths stop in decimal. Two has only
          the prime 2, so in binary only halves, quarters, eighths and so on stop. That is why{" "}
          <Tex>{"\\tfrac{1}{10}"}</Tex>, which ends neatly in decimal, recurs for ever in binary, and why a float can
          only round it.
        </p>
      </Picture>
      <Question id="de-binary" hints={["Which prime divides 2?", "Factorise each denominator."]}>
        <p>Which of these fractions has a binary form that stops?</p>
      </Question>

      <h2 className="text-h4">What this opens</h2>
      <p>
        You can now move freely between fractions and decimals and say, before dividing, whether a decimal will end.
        The trick of shifting and subtracting comes back in sequences and series, where it sums infinitely many terms.
        Next in Python: the tools that strings carry with them.
      </p>
    </>
  );
}
