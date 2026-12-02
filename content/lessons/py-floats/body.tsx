import { Definition, Example, Gap, Picture, Table } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";
import { Tex } from "@/components/maths/tex";

/** Python 2, lesson 2: how floats store numbers, comparing them, and exact ints and fractions. */
export default function Body() {
  return (
    <>
      <p>Last time, you combined comparisons with and, or and not. Read this one carefully:</p>
      <Question id="fl-recall" hints={["not is done after the comparisons, and before or.", "and needs both sides to be True."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        In your first Python module, <Code>0.1 + 0.2</Code> came out as <Code>0.30000000000000004</Code>, and you were
        told never to expect floats to be exactly equal. Now you know comparisons, it is time to see why, what to do
        instead, and which types to reach for when an answer must be exact. Every model you train runs on floats, so
        this is not a curiosity: it is the ground the whole field stands on.
      </p>

      <h2 className="text-h4">How a float stores a number</h2>
      <p>
        Decimals use places worth tenths, hundredths and thousandths. Floats use binary, so their places after the
        point are worth halves, quarters, eighths and so on, each half the one before.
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
      <Definition term="Float">
        <p>
          A float stores a number as scientific notation in base 2: a whole number of 53 binary digits, times a power
          of 2. Fifty-three binary digits are worth about 16 significant decimal figures. A number that needs more is
          rounded to the nearest float, and the result is printed as the shortest decimal that rounds back to it.
        </p>
      </Definition>
      <TryIt id="fl-try-tenth">
        <p>Run it. The format .20f shows 20 decimal places: look at where 0.1 really is, and at 0.75.</p>
      </TryIt>
      <Question id="fl-sum" hints={["Is 0.1 stored exactly?", "Three slightly-off tenths need not land on the float nearest 0.3."]}>
        <p>What does this print?</p>
      </Question>
      <Question id="fl-which-exact" hints={["Write each as a fraction in simplest form.", "Which one has a power of 2 as its denominator?"]}>
        <p>Which of these decimals can a float hold exactly?</p>
      </Question>
      <p>
        Sixteen significant figures is plenty for most measurements, and it holds at any size: a float can be as large
        as about <Tex>{"10^{308}"}</Tex> or as small as about <Tex>{"10^{-308}"}</Tex>. But the figures run out at the
        far end. At <Tex>{"10^{16}"}</Tex>, the ones place is past the sixteenth figure, and it is lost.
      </p>
      <Question id="fl-figures" hints={["Are 0.5 and 0.25 exact in binary?", "How many significant figures does 10¹⁶ + 1 need?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Python prints very large and very small floats in the scientific notation of the estimation lesson, with{" "}
        <Code>e</Code> standing for &ldquo;times ten to the power&rdquo;: <Code>1.5e+20</Code> is{" "}
        <Tex>{"1.5 \\times 10^{20}"}</Tex>. You can type numbers that way too.
      </p>
      <Question id="fl-sci" hints={["e-05 means times 10 to the power −5.", "Work out 2.5 × 10⁻³ × 4 before deciding how it prints."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Comparing floats</h2>
      <p>
        Since tiny errors are normal, <Code>==</Code> on floats asks the wrong question. The right question is
        whether two floats are close enough. You can write that test yourself, as{" "}
        <Code>{"abs(a - b) < 1e-9"}</Code>, but a fixed gap like that is too strict for huge numbers and too loose for
        tiny ones. The <Code>math</Code> module has a better test.
      </p>
      <Definition term="math.isclose">
        <p>
          <Code>math.isclose(a, b)</Code> is True when a and b differ by at most a billionth of the larger of them: a
          relative tolerance, so it works at any size. Set your own with <Code>rel_tol</Code>, as in{" "}
          <Code>math.isclose(a, b, rel_tol=1e-6)</Code> for agreement to about six significant figures.
        </p>
      </Definition>
      <Question id="fl-isclose" hints={["What is 0.1 + 0.2 as a float?", "How far is it from 0.3?"]}>
        <p>What does this program print?</p>
      </Question>
      <Gap>
        <p>
          A relative tolerance breaks down at zero, because a billionth of zero is zero. To ask whether a float is
          close to 0, give an absolute tolerance instead: <Code>math.isclose(x, 0, abs_tol=1e-12)</Code>.
        </p>
      </Gap>

      <h2 className="text-h4">Numbers that stay exact</h2>
      <p>
        Sometimes a hair&apos;s error is not acceptable: money, counting, cryptography, or checking a mathematical
        claim. Python has exact types for these. The first you know already: an int is exact at any size, because
        Python gives it as many digits as it needs.
      </p>
      <Question id="fl-big" hints={["An int keeps every digit.", "How many significant figures does a float keep?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        The second is the <Code>Fraction</Code> type from the standard library&apos;s <Code>fractions</Code> module. It
        stores a numerator and a denominator as two ints, so its arithmetic is as exact as yours on paper. It lives
        inside a module, and a second way of importing brings just the one name you need:
      </p>
      <CodeBlock>{`from fractions import Fraction    # now Fraction works on its own

third = Fraction(1, 3)
print(third + third + third)        # 1`}</CodeBlock>
      <Question id="fl-fraction" hints={["Fractions add exactly, as on paper.", "A Fraction is always kept in simplest form."]}>
        <p>What does this program print?</p>
      </Question>
      <Example name="What a float really holds">
        <p>
          Give <Code>Fraction</Code> a float and it shows, exactly, the fraction the float stores. That is the honest
          answer to what <Code>0.1</Code> means to a computer.
        </p>
      </Example>
      <Question id="fl-true-value" hints={["What kinds of denominator can a float have?", "A float is a whole number times a power of 2."]}>
        <p>The denominator this prints is a very large number. What kind of number is it?</p>
      </Question>
      <Picture>
        <p>
          Floats are fast because the chip does their arithmetic directly, billions of times a second; fractions are
          slow because every step needs a gcd. So computing runs on floats, and machine learning often runs on shorter
          ones, 16 or even 8 bits in all instead of 64, and learns to live with the rounding. Money takes another
          route: banks count whole paise as ints, so there is nothing to round.
        </p>
      </Picture>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="fl-fix-balance">
        <p>
          The account balances, but the program says it does not. Fix the comparison so it prints{" "}
          <Code>Balanced: True</Code>, without changing <Code>debit</Code> or <Code>credit</Code>.
        </p>
      </CodeQuestion>
      <CodeQuestion id="fl-write-exact">
        <p>
          Set <Code>total</Code> to <Tex>{"\\tfrac{1}{3} + \\tfrac{1}{6} + \\tfrac{1}{4}"}</Tex> as an exact{" "}
          <Code>Fraction</Code>, then print it. It should print <Code>3/4</Code>.
        </p>
      </CodeQuestion>
      <CodeQuestion id="fl-write-agree">
        <p>
          Set <Code>agree</Code> to whether the two losses agree to a relative tolerance of one in a million, using{" "}
          <Code>math.isclose</Code>, then print <Code>Agree: True</Code> from it.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        You now know what a float is, why it drifts, and how to compare and avoid it. The numerical methods module
        will go much further, into how errors grow through a long calculation and why 16-bit training needs care. Next
        in maths: adding, multiplying and dividing fractions, and <Code>Fraction</Code> can check every answer.
      </p>
    </>
  );
}
