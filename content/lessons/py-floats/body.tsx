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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { FloatInspector } from "@/components/viz/lazy";

/** Values and types, lesson 2: how floats store numbers, comparing them, and exact ints and fractions. */
export default function Body() {
  return (
    <>
      <p>
        In your first Python module, <Code>0.1 + 0.2</Code> came out as <Code>0.30000000000000004</Code>, and you were
        told never to expect floats to be exactly equal. Now you know comparisons, it is time to see why, what to do
        instead, and which types to reach for when an answer must be exact. Every model you train runs on floats, so
        this is not a curiosity: it is the ground the whole field stands on.
      </p>

      <h2 className="text-h4">How a float stores a number</h2>
      <p>
        Decimals use places worth tenths, hundredths and thousandths. Floats use binary, so their places after the point
        are worth halves, quarters, eighths and so on, each half the one before.
      </p>
      <Table
        label="Binary places after the point"
        columns={["Binary", "Means", "Value"]}
        rows={[
          [<Code key="b">0.1</Code>, <Tex key="m">{"\\tfrac{1}{2}"}</Tex>, "0.5"],
          [<Code key="b">0.01</Code>, <Tex key="m">{"\\tfrac{1}{4}"}</Tex>, "0.25"],
          [<Code key="b">0.11</Code>, <Tex key="m">{"\\tfrac{1}{2} + \\tfrac{1}{4}"}</Tex>, "0.75"],
          [<Code key="b">0.001</Code>, <Tex key="m">{"\\tfrac{1}{8}"}</Tex>, "0.125"],
        ]}
      />
      <p>
        So a fraction whose denominator is a power of 2 has a finite binary form, and is stored exactly. A tenth is not
        like that: <Tex>{"\\tfrac{1}{10}"}</Tex> has a 5 in its denominator, and no sum of halves, quarters and eighths
        ever makes it exactly. Its binary digits go on for ever, <Code>0.000110011001100...</Code>, just as{" "}
        <Tex>{"\\tfrac{1}{3}"}</Tex> is 0.333... in decimal. Something has to give.
      </p>
      <Theorem name="A tenth in binary">
        <p>
          <Tex>{"\\tfrac{1}{10}"}</Tex> has no finite binary form.
        </p>
      </Theorem>
      <Proof>
        <p>
          A binary form with <Tex>{"n"}</Tex> places after the point is a whole number of <Tex>{"\\tfrac{1}{2^n}"}</Tex>
          s, say <Tex>{"\\tfrac{k}{2^n}"}</Tex>. If <Tex>{"\\tfrac{1}{10} = \\tfrac{k}{2^n}"}</Tex>, then{" "}
          <Tex>{"2^n = 10k"}</Tex>, so 5 divides <Tex>{"2^n"}</Tex>. But the only prime factor of <Tex>{"2^n"}</Tex> is
          2, and a number has only one prime factorisation, so 5 does not divide it. So no finite binary form equals{" "}
          <Tex>{"\\tfrac{1}{10}"}</Tex>.
        </p>
      </Proof>
      <Check>
        <p>Which of 0.875, 0.4 and 0.0625 can a float store exactly?</p>
        <Answer>
          <p>
            0.875 and 0.0625. As fractions in simplest form they are <Tex>{"\\tfrac{7}{8}"}</Tex> and{" "}
            <Tex>{"\\tfrac{1}{16}"}</Tex>, with powers of 2 below. 0.4 is <Tex>{"\\tfrac{2}{5}"}</Tex>, and the 5 makes
            its binary digits go on for ever.
          </p>
        </Answer>
      </Check>
      <Definition term="Float">
        <p>
          A float stores a number as scientific notation in base 2: a whole number of 53 binary digits, times a power of
          2. Fifty-three binary digits are worth about 16 significant decimal figures. A number that needs more is
          rounded to the nearest float, and the result is printed as the shortest decimal that rounds back to it.
        </p>
      </Definition>
      <TryIt id="fl-try-tenth">
        <p>Run it. The format .20f shows 20 decimal places: look at where 0.1 really is, and at 0.75.</p>
      </TryIt>
      <Interactive name="What a float holds">
        <p className="text-body text-ink-secondary">
          Add two tenths and look at what is really stored. Find the sums that land exactly, and the ones that miss.
        </p>
        <FloatInspector />
      </Interactive>
      <Slot id="fl-sum" />
      <p>
        Sixteen significant figures is plenty for most measurements, and it holds at any size: a float can be as large
        as about <Tex>{"10^{308}"}</Tex> or as small as about <Tex>{"10^{-308}"}</Tex>. But the figures run out at the
        far end. At <Tex>{"10^{16}"}</Tex>, the ones place is past the sixteenth figure, and it is lost.
      </p>
      <Slot id="fl-figures" />
      <p>
        Python prints very large and very small floats in the scientific notation of the estimation lesson, with{" "}
        <Code>e</Code> standing for &ldquo;times ten to the power&rdquo;: <Code>1.5e+20</Code> is{" "}
        <Tex>{"1.5 \\times 10^{20}"}</Tex>. You can type numbers that way too.
      </p>
      <Slot id="fl-sci" />

      <h2 className="text-h4">Comparing floats</h2>
      <p>
        Since tiny errors are normal, <Code>==</Code> on floats asks the wrong question. The right question is whether
        two floats are close enough. You can write that test yourself, as <Code>{"abs(a - b) < 1e-9"}</Code>, but a
        fixed gap like that is too strict for huge numbers and too loose for tiny ones. The <Code>math</Code> module has
        a better test.
      </p>
      <Definition term="math.isclose">
        <p>
          <Code>math.isclose(a, b)</Code> is True when a and b differ by at most a billionth of the larger of them: a
          relative tolerance, so it works at any size. Set your own with <Code>rel_tol</Code>, as in{" "}
          <Code>math.isclose(a, b, rel_tol=1e-6)</Code> for agreement to about six significant figures.
        </p>
      </Definition>
      <Check>
        <p>What does this program print?</p>
        <CodeBlock>{`import math

print(math.isclose(1e10, 1e10 + 1))
print(abs(1e10 - (1e10 + 1)) < 1e-9)`}</CodeBlock>
        <Answer>
          <p>
            <Code>True</Code>, then <Code>False</Code>. The two numbers differ by 1, which is a ten-billionth of their
            size, so they agree well within <Code>isclose</Code>&apos;s billionth. The fixed gap of <Code>1e-9</Code>{" "}
            asks them to agree to nine places after the point, which numbers this size cannot do.
          </p>
        </Answer>
      </Check>
      <Slot id="fl-isclose" />
      <Gap>
        <p>
          A relative tolerance breaks down at zero, because a billionth of zero is zero. To ask whether a float is close
          to 0, give an absolute tolerance instead: <Code>math.isclose(x, 0, abs_tol=1e-12)</Code>.
        </p>
      </Gap>

      <h2 className="text-h4">Numbers that stay exact</h2>
      <p>
        Sometimes a hair&apos;s error is not acceptable: money, counting, cryptography, or checking a mathematical
        claim. Python has exact types for these. The first you know already: an int is exact at any size, because Python
        gives it as many digits as it needs.
      </p>
      <Slot id="fl-big" />
      <p>
        The second is the <Code>Fraction</Code> type from the standard library&apos;s <Code>fractions</Code> module. It
        stores a numerator and a denominator as two ints, so its arithmetic is as exact as yours on paper. It lives
        inside a module, and a second way of importing brings just the one name you need:
      </p>
      <CodeBlock>{`from fractions import Fraction    # now Fraction works on its own

third = Fraction(1, 3)
print(third + third + third)        # 1`}</CodeBlock>
      <Slot id="fl-fraction" />
      <Example name="What a float really holds">
        <p>
          Give <Code>Fraction</Code> a float and it shows, exactly, the fraction the float stores. That is the honest
          answer to what <Code>0.1</Code> means to a computer.
        </p>
      </Example>
      <Slot id="fl-true-value" />
      <Picture>
        <p>
          Floats are fast because the chip does their arithmetic directly, billions of times a second; fractions are
          slow because every step needs a gcd. So computing runs on floats, and machine learning often runs on shorter
          ones, 16 or even 8 bits in all instead of 64, and learns to live with the rounding. Money takes another route:
          banks count whole paise as ints, so there is nothing to round.
        </p>
      </Picture>

      <h2 className="text-h4">Write it</h2>
      <Slot id="fl-fix-balance" />

      <Next>
        <NextLesson id="py-indexing">
          A string is a sequence of characters, each at a numbered position: pick out one, cut out a piece, or read the
          text backwards.
        </NextLesson>
        <p>
          <strong className="font-medium">Numerical methods.</strong> You now know what a float is, why it drifts, and
          how to compare and avoid it. The numerical methods module goes much further, into how errors grow through a
          long calculation and why 16-bit training needs care.
        </p>
      </Next>
    </>
  );
}
