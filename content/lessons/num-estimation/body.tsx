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
  WideTable,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { SigFigs } from "@/components/viz/lazy";

function PrefixRow({
  prefix,
  symbol,
  power,
  example,
}: {
  prefix: string;
  symbol: string;
  power: string;
  example: string;
}) {
  return (
    <tr className="border-b border-hairline last:border-b-0">
      <td className="py-2 pr-4 text-small text-ink">{prefix}</td>
      <td className="py-2 pr-4 font-mono text-small text-ink">{symbol}</td>
      <td className="py-2 pr-4 text-small text-ink">
        <Tex>{power}</Tex>
      </td>
      <td className="py-2 text-small text-ink-secondary">{example}</td>
    </tr>
  );
}

/** Arithmetic and number sense, lesson 6: rounding, scientific notation and estimation. */
export default function Body() {
  return (
    <>
      <p>
        An open model has 7 billion parameters, each stored in 2 bytes, and your GPU has 24 GB of memory. Will it fit?
        An engineer at a frontier lab answers that in their head in about five seconds, and the habit behind it, of
        knowing roughly how big a number should be before working it out, catches more mistakes than any test. This
        lesson gives you the tools.
      </p>

      <h2 className="text-h4">Rounding with purpose</h2>
      <p>
        Rounding throws away detail you do not need. You have rounded to <em>decimal places</em>, counting digits after
        the point: 3.14159 to 2 decimal places is 3.14. Often the better question is how many digits are worth keeping
        at all, whatever the size of the number.
      </p>
      <Definition term="Significant figures">
        <p>
          The <em>significant figures</em> of a number are its digits from the first one that is not zero. To round to n
          significant figures, keep n of them and look at the next digit: 5 or more rounds up, less than 5 rounds down.
          Zeros fill the places that are left, so the number keeps its size.
        </p>
      </Definition>
      <Example name="Two significant figures">
        <p>
          45,720 becomes 46,000: keep 4 and 5, the next digit 7 rounds the 5 up, and zeros hold the places. 0.004572
          becomes 0.0046: the zeros at the front are not significant, they only place the 4.
        </p>
      </Example>
      <Check>
        <p>The radius of the Earth is about 6,371 km. Round it to 1 significant figure, and then to 2.</p>
        <Answer>
          <p>
            6,000 km to 1 significant figure: keep the 6, and the next digit, 3, rounds down. 6,400 km to 2: keep 6 and
            3, and the next digit, 7, rounds the 3 up to 4.
          </p>
        </Answer>
      </Check>
      <Interactive name="Significant figures">
        <p className="text-body text-ink-secondary">
          Choose a number and how many significant figures to keep. Watch which zeros count, and which digit decides.
        </p>
        <SigFigs />
      </Interactive>
      <Slot id="est-sigfig" />

      <h2 className="text-h4">Scientific notation</h2>
      <p>
        Numbers in computing and science run from the size of an atom to the number of operations in a training run, and
        writing them out in full hides the one thing that matters most: how big they are. Scientific notation puts that
        up front.
      </p>
      <Definition term="Scientific notation">
        <p>
          A number in scientific notation is written <Tex>{"a \\times 10^{n}"}</Tex>, with <Tex>{"1 \\le a < 10"}</Tex>{" "}
          and <Tex>{"n"}</Tex> a whole number. A negative <Tex>{"n"}</Tex> means dividing by ten that many times:{" "}
          <Tex>{"10^{-3} = 0.001"}</Tex>.
        </p>
      </Definition>
      <p>
        So 7 billion is <Tex>{"7 \\times 10^{9}"}</Tex>, and a learning rate of 0.0003 is{" "}
        <Tex>{"3 \\times 10^{-4}"}</Tex>, which training logs print as <Code>3.0e-04</Code>. The power <Tex>{"n"}</Tex>{" "}
        says how many places the point has moved, the same place value idea as in the first maths lesson, seen from
        further away.
      </p>
      <Slot id="est-exponent" />
      <p>
        Multiplying is where the notation shines. By the commutative and associative laws you can multiply the numbers
        and the powers of ten separately, and multiplying powers of ten adds their exponents.
      </p>
      <Theorem name="Multiplying powers of ten">
        <p>
          For whole numbers <Tex>{"m"}</Tex> and <Tex>{"n"}</Tex>, <Tex>{"10^{m} \\times 10^{n} = 10^{m + n}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"10^{m}"}</Tex> is <Tex>{"m"}</Tex> tens multiplied together, and <Tex>{"10^{n}"}</Tex> is{" "}
          <Tex>{"n"}</Tex> tens. By the associative law, multiplying the two products is the same as multiplying all{" "}
          <Tex>{"m + n"}</Tex> tens together, which is <Tex>{"10^{m + n}"}</Tex>. So{" "}
          <Tex>{"10^{4} \\times 10^{5}"}</Tex> is four tens times five tens, nine tens in all.
        </p>
      </Proof>
      <p>So the numbers and the powers can be multiplied apart:</p>
      <TexBlock>
        {
          "(2 \\times 10^{4}) \\times (3 \\times 10^{5}) = (2 \\times 3) \\times (10^{4} \\times 10^{5}) = 6 \\times 10^{9}."
        }
      </TexBlock>
      <Slot id="est-product" />
      <p>The prefixes on units are powers of ten with names, and the four big ones are worth knowing by heart:</p>
      <WideTable label="Prefixes">
        <table className="w-full min-w-[440px] border-y border-hairline text-left">
          <thead>
            <tr className="border-b border-hairline">
              {["Prefix", "Symbol", "Means", "For example"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <PrefixRow prefix="kilo" symbol="k" power="10^{3}" example="a kilobyte of text" />
            <PrefixRow prefix="mega" symbol="M" power="10^{6}" example="a photo, a few MB" />
            <PrefixRow prefix="giga" symbol="G" power="10^{9}" example="GPU memory, in GB" />
            <PrefixRow prefix="tera" symbol="T" power="10^{12}" example="a training dataset, in TB" />
          </tbody>
        </table>
      </WideTable>
      <Slot id="est-gpu" />
      <p>
        Python understands the notation too: <Code>7e9</Code> is <Tex>{"7 \\times 10^{9}"}</Tex>, always a float, and
        the format <Code>.1e</Code> prints one. Built-in <Code>round</Code> takes a negative number of digits to round
        to tens, hundreds or thousands.
      </p>
      <Slot id="est-python" />

      <h2 className="text-h4">Orders of magnitude</h2>
      <p>
        The <em>order of magnitude</em> of a number is, roughly, its power of ten. To estimate, round every number to
        one significant figure, so the arithmetic is easy, and keep track of the powers of ten.
      </p>
      <Example name="A product in your head">
        <p>
          <Tex>{"4872 \\times 312 \\approx 5000 \\times 300 = 1{,}500{,}000"}</Tex>. The exact answer is 1,520,064. The
          estimate took seconds, and it is enough to catch a calculator answer of 152,006, which someone somewhere has
          typed in by mistake.
        </p>
      </Example>
      <Check>
        <p>
          Estimate <Tex>{"38 \\times 2150 \\times 0.49"}</Tex> by rounding each number to one significant figure.
        </p>
        <Answer>
          <p>
            <Tex>{"40 \\times 2000 \\times 0.5 = 40{,}000"}</Tex>. The exact answer is 40,033, so the estimate is off by
            less than a tenth of one per cent: two of the roundings went up and one went down, and they nearly
            cancelled.
          </p>
        </Answer>
      </Check>
      <Slot id="est-year" />
      <p>
        Powers of two have their own shortcut, the most useful estimate in computing:{" "}
        <Tex>{"2^{10} = 1024 \\approx 10^{3}"}</Tex>. So <Tex>{"2^{20} \\approx 10^{6}"}</Tex>,{" "}
        <Tex>{"2^{30} \\approx 10^{9}"}</Tex>, and a 32-bit number, with <Tex>{"2^{32} = 4 \\times 2^{30}"}</Tex> bit
        patterns, can take about 4 billion values. That is why a 32-bit computer could address only about 4 GB of
        memory.
      </p>
      <Slot id="est-prime" />
      <Picture>
        <p>
          A number near <Tex>{"10^{300}"}</Tex> has about 300 digits. For comparison, there are thought to be about{" "}
          <Tex>{"10^{80}"}</Tex> atoms in the observable universe. Searching for the factors of such a number by trying
          divisors is hopeless, which is exactly what keeps the key safe.
        </p>
      </Picture>

      <h2 className="text-h4">How wrong is an estimate?</h2>
      <p>
        An estimate is only useful if you know how far off it might be. The <em>absolute error</em> is the distance
        between the estimate and the true value, <Tex>{"|\\text{estimate} - \\text{true}|"}</Tex>, with the absolute
        value because only the size of the miss matters. The <em>relative error</em> divides that by the size of the
        true value, which makes misses on numbers of very different sizes comparable.
      </p>
      <TexBlock>{"\\text{relative error} = \\frac{|\\text{estimate} - \\text{true}|}{|\\text{true}|}"}</TexBlock>
      <p>
        The product above was off by 20,064, which sounds like a lot until you divide: about 0.013, or 1.3 per cent.
      </p>
      <Slot id="est-error" />
      <Gap>
        <p>
          Rounding many numbers on the way can let errors add up, and an estimate built from ten rough steps can be off
          by much more than any one of them. For a quick check that is fine: an order of magnitude is what you want. For
          an answer someone will rely on, compute it exactly, then check it against the estimate.
        </p>
      </Gap>

      <Next>
        <p>
          That completes Arithmetic and number sense. You can now work with whole numbers, negatives, the laws of
          arithmetic, remainders, primes and powers of ten, and prove things about them.
        </p>
        <NextLesson id="py-booleans">
          Back to Python, with values that answer a question: True and False, the comparisons that give them, and{" "}
          <Code>and</Code>, <Code>or</Code> and <Code>not</Code>.
        </NextLesson>
        <p>
          <strong className="font-medium">Fractions, ratios and percentages.</strong> The next maths module moves from
          whole numbers to fractions, ratios and percentages, the language of every probability you will ever meet.
        </p>
        <p>
          <strong className="font-medium">Sizing a model.</strong> Estimation becomes a daily tool from here: sizing a
          dataset, the memory a model needs, the compute a training run costs.
        </p>
      </Next>
    </>
  );
}
