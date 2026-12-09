import {
  Answer,
  Check,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Proof,
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { LongDivision } from "@/components/viz/lazy";

const SEVENTHS = [
  { divide: "10", digit: "1", remainder: "3" },
  { divide: "30", digit: "4", remainder: "2" },
  { divide: "20", digit: "2", remainder: "6" },
  { divide: "60", digit: "8", remainder: "4" },
  { divide: "40", digit: "5", remainder: "5" },
  { divide: "50", digit: "7", remainder: "1" },
];

/** Fractions, ratios and percentages, lesson 3: fractions as decimals, terminating and recurring, and back again. */
export default function Body() {
  return (
    <>
      <p>
        Fractions and decimals are two ways of writing the same numbers. Fractions are better for exact work; decimals
        are better for comparing sizes at a glance and for anything a computer measures. Moving between them is everyday
        work, and it hides a surprise: some fractions turn into decimals that never end. Which ones, and why, is the
        heart of this lesson, and the same reason explains why 0.1 troubles a float.
      </p>

      <h2 className="text-h4">From one to the other</h2>
      <p>
        A fraction is a division, so to turn it into a decimal, divide. Long division carries on past the point: bring
        down a 0 each time and keep going until the remainder is 0.
      </p>
      <Example name="Three eighths">
        <p>
          3 ÷ 8: 30 ÷ 8 is 3 remainder 6; 60 ÷ 8 is 7 remainder 4; 40 ÷ 8 is 5 remainder 0. So{" "}
          <Tex>{"\\tfrac{3}{8} = 0.375"}</Tex>. A quicker route when it works: find an equivalent fraction over a power
          of ten. <Tex>{"\\tfrac{3}{8} = \\tfrac{3 \\times 125}{8 \\times 125} = \\tfrac{375}{1000}"}</Tex>.
        </p>
      </Example>
      <Check>
        <p>
          Write <Tex>{"\\tfrac{3}{20}"}</Tex> as a decimal, by the quicker route.
        </p>
        <Answer>
          <p>
            0.15. Multiply the top and the bottom by 5 to reach a power of ten:{" "}
            <Tex>{"\\tfrac{3}{20} = \\tfrac{15}{100}"}</Tex>, which is 15 hundredths.
          </p>
        </Answer>
      </Check>
      <Slot id="de-to-decimal" />
      <p>
        The other way is place value read aloud. 0.36 is 36 hundredths, so it is <Tex>{"\\tfrac{36}{100}"}</Tex>, and
        then you simplify.
      </p>
      <Slot id="de-to-fraction" />

      <h2 className="text-h4">Stopping or repeating</h2>
      <p>Divide 1 by 7 and watch the remainders. Each step divides the last remainder, times ten, by 7.</p>
      <Table
        label="Long division of 1 by 7"
        columns={["Divide", "Digit", "Remainder"]}
        rows={SEVENTHS.map((step) => [<Tex key="d">{`${step.divide} \\div 7`}</Tex>, step.digit, step.remainder])}
      />
      <p>
        After six steps the remainder is 1 again, which is where it started, so from here everything repeats:{" "}
        <Tex>{"\\tfrac{1}{7} = 0.142857142857\\ldots"}</Tex>. A bar over the block that repeats says this briefly:{" "}
        <Tex>{"0.\\overline{142857}"}</Tex>.
      </p>
      <Theorem name="Stop or repeat">
        <p>
          The decimal of every fraction either <em>terminates</em>, stopping after some number of places, or{" "}
          <em>recurs</em>, repeating one block of digits for ever.
        </p>
      </Theorem>
      <Proof>
        <p>
          Dividing by n can only leave the remainders 0 to n − 1. If a remainder is ever 0, the division stops, and so
          does the decimal. If not, there are only n − 1 remainders to choose from, so within n steps one must come
          back. Each step depends only on the remainder before it, so from then on the steps, and the digits, repeat. So
          every fraction is a decimal that stops or repeats; none wanders for ever.
        </p>
      </Proof>
      <Interactive name="Long division">
        <p className="text-body text-ink-secondary">
          Divide one whole number by another and watch the remainders. When one comes back, the digits repeat; when one
          is 0, the decimal stops.
        </p>
        <LongDivision />
      </Interactive>
      <Slot id="de-period" />
      <p>
        Which fractions stop? A terminating decimal is a whole number of tenths, hundredths or thousandths, so it is a
        fraction over a power of ten. And <Tex>{"10^k = 2^k \\times 5^k"}</Tex> has no primes but 2 and 5. Unique
        factorisation does the rest.
      </p>
      <Theorem name="When a decimal stops">
        <p>
          A fraction in simplest form has a terminating decimal exactly when its denominator has no prime factors other
          than 2 and 5. Any other prime in the denominator makes it recur.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"\\tfrac{a}{b}"}</Tex> in simplest form. If its decimal stops after <Tex>{"k"}</Tex> places, it is
          a whole number of <Tex>{"10^k"}</Tex>ths, <Tex>{"\\tfrac{a}{b} = \\tfrac{m}{10^k}"}</Tex>, so{" "}
          <Tex>{"a \\times 10^k = m \\times b"}</Tex>. Every prime of <Tex>{"b"}</Tex> divides the left side, and none
          divides <Tex>{"a"}</Tex>, since the fraction is in simplest form, so each divides <Tex>{"10^k"}</Tex>: each is
          2 or 5.
        </p>
        <p>
          The other way, if <Tex>{"b = 2^i \\times 5^j"}</Tex>, multiply the top and the bottom by enough 2s or 5s to
          make the two powers equal. The denominator becomes a power of ten, and a whole number of tenths, hundredths or
          thousandths stops.
        </p>
      </Proof>
      <Slot id="de-which-stops" />
      <Gap>
        <p>
          The rule needs the simplest form. A prime that cancels does not count, so simplify before you look at the
          denominator.
        </p>
      </Gap>
      <Check>
        <p>
          Without dividing, which of <Tex>{"\\tfrac{7}{40}"}</Tex>, <Tex>{"\\tfrac{5}{12}"}</Tex> and{" "}
          <Tex>{"\\tfrac{9}{75}"}</Tex> have terminating decimals?
        </p>
        <Answer>
          <p>
            <Tex>{"\\tfrac{7}{40}"}</Tex> and <Tex>{"\\tfrac{9}{75}"}</Tex>. <Tex>{"40 = 2^3 \\times 5"}</Tex>, so the
            first stops, at 0.175. <Tex>{"12 = 2^2 \\times 3"}</Tex>, and the 3 makes the second recur.{" "}
            <Tex>{"\\tfrac{9}{75}"}</Tex> is not in simplest form: it is <Tex>{"\\tfrac{3}{25}"}</Tex>, and{" "}
            <Tex>{"25 = 5^2"}</Tex>, so it stops, at 0.12.
          </p>
        </Answer>
      </Check>
      <Slot id="de-simplest" />

      <h2 className="text-h4">Back to a fraction</h2>
      <p>
        A recurring decimal is always a fraction, and a neat trick finds which one. Shift the decimal by the length of
        its block, so the endless tails line up, then subtract to cancel them.
      </p>
      <Example name="Zero point three recurring">
        <TexBlock>
          {
            "\\begin{aligned} x &= 0.333\\ldots \\\\ 10x &= 3.333\\ldots \\\\ 10x - x &= 3 \\\\ 9x &= 3, \\text{ so } x = \\tfrac{3}{9} = \\tfrac{1}{3} \\end{aligned}"
          }
        </TexBlock>
      </Example>
      <Slot id="de-back" />
      <p>
        When the repeating starts later, shift twice: once to bring the repeating part to the point, and once more by
        its block. The two numbers then share a tail.
      </p>
      <Slot id="de-back-late" />

      <h2 className="text-h4">Other bases</h2>
      <Picture>
        <p>
          Nothing here is special to ten. In any base, a fraction in simplest form stops exactly when every prime of its
          denominator divides the base. Ten is 2 × 5, so tenths, fifths and eighths stop in decimal. Two has only the
          prime 2, so in binary only halves, quarters, eighths and so on stop. That is why <Tex>{"\\tfrac{1}{10}"}</Tex>
          , which ends neatly in decimal, recurs for ever in binary, and why a float can only round it.
        </p>
      </Picture>
      <Slot id="de-binary" />

      <Next>
        <NextLesson id="num-ratios">
          Ratios, which compare one amount with another, and proportion, which scales anything from a recipe to a
          training run.
        </NextLesson>
        <p>
          <strong className="font-medium">Sequences and series.</strong> You can now move freely between fractions and
          decimals and say, before dividing, whether a decimal will end. The trick of shifting and subtracting comes
          back in sequences and series, where it sums infinitely many terms.
        </p>
      </Next>
    </>
  );
}
