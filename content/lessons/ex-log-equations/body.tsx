import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { CompoundToE } from "@/components/viz/lazy";

/** Exponents and logarithms, lesson 5: exponential equations, and e and the natural logarithm. */
export default function Body() {
  return (
    <>
      <p>
        How many years until money at 7 per cent a year doubles? How many training steps until a learning rate cut by 1
        per cent a step falls to a tenth of where it began? Each asks for an unknown index, and logarithms find it. Then
        a number appears that every exponential function can be written with: <Tex>{"e"}</Tex>.
      </p>

      <h2 className="text-h4">An unknown in the index</h2>
      <Principle name="Take logarithms of both sides">
        <p>
          When both sides are powers of one base, match the indices: <Tex>{"4^x = 32"}</Tex> is{" "}
          <Tex>{"2^{2x} = 2^5"}</Tex>, so <Tex>{"x = \\frac{5}{2}"}</Tex>. Otherwise, for <Tex>{"b^x = c"}</Tex> with{" "}
          <Tex>{"c > 0"}</Tex>, take the logarithm of both sides to any base; the power law brings the <Tex>{"x"}</Tex>{" "}
          down as a factor:
        </p>
        <TexBlock>{"x \\log b = \\log c, \\qquad x = \\frac{\\log c}{\\log b}."}</TexBlock>
      </Principle>
      <Example name="A doubling time">
        <p>
          ₹1,000 grows at 7 per cent a year, so after <Tex>{"t"}</Tex> years it is <Tex>{"1000 \\times 1.07^t"}</Tex>.
          It doubles when <Tex>{"1000 \\times 1.07^t = 2000"}</Tex>. Divide by 1000 first, to get{" "}
          <Tex>{"1.07^t = 2"}</Tex>, then take logarithms to base 10:
        </p>
        <TexBlock>
          {"t = \\frac{\\log 2}{\\log 1.07} \\approx \\frac{0.3010}{0.0294} \\approx 10.2 \\text{ years}."}
        </TexBlock>
        <p>
          The starting sum cancels, so every sum at 7 per cent doubles in about 10.2 years: a doubling time like those
          of Exponential growth and decay, now found by calculation rather than by trial.
        </p>
      </Example>
      <Slot id="ee-solve" />
      <Gap>
        <p>
          Divide out a number in front before taking logarithms. <Tex>{"3 \\times 2^x = 24"}</Tex> gives{" "}
          <Tex>{"2^x = 8"}</Tex> and <Tex>{"x = 3"}</Tex>. The power law does not reach the 3:{" "}
          <Tex>{"\\log (3 \\times 2^x)"}</Tex> is <Tex>{"\\log 3 + x \\log 2"}</Tex>, not <Tex>{"x \\log 6"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>After how many halvings is 1 first below 0.001?</p>
        <Answer>
          <p>
            10. Solving <Tex>{"0.5^n = 0.001"}</Tex> gives{" "}
            <Tex>{"n = \\frac{\\log 0.001}{\\log 0.5} \\approx 9.97"}</Tex>, so 9 halvings are not quite enough and 10
            are, as <Tex>{"0.5^n"}</Tex> only falls as <Tex>{"n"}</Tex> grows. Indeed <Tex>{"2^{10} = 1024"}</Tex>, just
            over a thousand.
          </p>
        </Answer>
      </Check>
      <Slot id="ee-model" />

      <h2 className="text-h4">The natural base</h2>
      <Definition term="The number e">
        <p>
          Money at 100 per cent a year, with the interest added <Tex>{"n"}</Tex> times a year at{" "}
          <Tex>{"\\frac{1}{n}"}</Tex> of the rate each time, grows by the factor{" "}
          <Tex>{"\\left(1 + \\frac{1}{n}\\right)^n"}</Tex> in a year. As <Tex>{"n"}</Tex> grows, this settles on a
          number called <Tex>{"e"}</Tex>:
        </p>
        <TexBlock>{"e = 2.71828\\ldots"}</TexBlock>
        <p>
          Like <Tex>{"\\sqrt{2}"}</Tex>, its decimal never ends or repeats.
        </p>
      </Definition>
      <Interactive name="Add the interest more often">
        <p className="text-body text-ink-secondary">
          Choose how often the interest is added. Each bar shows what 1 grows to in the year; the bars grow, but more
          and more slowly, and none passes e.
        </p>
        <CompoundToE />
      </Interactive>
      <Definition term="Natural logarithm">
        <p>
          The logarithm to base <Tex>{"e"}</Tex> is the natural logarithm, written <Tex>{"\\ln x"}</Tex>. So{" "}
          <Tex>{"\\ln (e^x) = x"}</Tex>, <Tex>{"e^{\\ln x} = x"}</Tex> for <Tex>{"x > 0"}</Tex>, and{" "}
          <Tex>{"\\ln 1 = 0"}</Tex>. It obeys every law of logarithms. A quantity that grows continuously, as if its
          interest were added at every instant, at a rate <Tex>{"r"}</Tex> a year, follows <Tex>{"A = A_0 e^{rt}"}</Tex>
          .
        </p>
      </Definition>
      <Example name="Continuous growth">
        <p>
          A population grows continuously at 9 per cent a year, so <Tex>{"A = A_0 e^{0.09t}"}</Tex>. It doubles when{" "}
          <Tex>{"e^{0.09t} = 2"}</Tex>, that is when <Tex>{"0.09t = \\ln 2"}</Tex>, so{" "}
          <Tex>{"t = \\frac{\\ln 2}{0.09} \\approx \\frac{0.693}{0.09} \\approx 7.7"}</Tex> years.
        </p>
        <p>
          Plotted with a logarithmic scale up the side, the population is a straight line, as every exponential is. With{" "}
          <Tex>{"\\ln A"}</Tex> up the side in place of <Tex>{"\\log_{10} A"}</Tex>, its gradient is the rate itself,
          0.09, since <Tex>{"\\ln A = \\ln A_0 + 0.09t"}</Tex>.
        </p>
      </Example>
      <Slot id="ne-value" />
      <Gap>
        <p>
          In Python, and in most mathematics after school, a logarithm with no base means <Tex>{"\\ln"}</Tex>; on a
          calculator&rsquo;s log key, and in the working earlier in this lesson, it means base 10.{" "}
          <Code>math.log(100)</Code> is about 4.605, the natural logarithm; <Code>math.log10(100)</Code> is 2.
        </p>
      </Gap>
      <Slot id="ne-model" />
      <Check>
        <p>
          What is <Tex>{"\\ln (e^{1.5} \\times e^{2})"}</Tex>?
        </p>
        <Answer>
          <p>
            3.5. The product is <Tex>{"e^{3.5}"}</Tex>, and <Tex>{"\\ln"}</Tex> undoes the power. Or by the product law,{" "}
            <Tex>{"\\ln e^{1.5} + \\ln e^{2} = 1.5 + 2"}</Tex>.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="py-files">
          Back to Python: reading data from files, and handling the errors that come with it.
        </NextLesson>
        <p>
          <strong className="font-medium">Geometry and trigonometry.</strong> The maths module after that: angles,
          triangles and circles, and the sine and cosine that turn an angle into a length.
        </p>
        <p>
          <strong className="font-medium">Softmax and the loss.</strong> A classifier turns its scores{" "}
          <Tex>{"z_i"}</Tex> into probabilities with softmax, <Tex>{"e^{z_i}"}</Tex> divided by the sum of every{" "}
          <Tex>{"e^{z_j}"}</Tex>, and is trained to make <Tex>{"-\\ln p"}</Tex> small, where <Tex>{"p"}</Tex> is the
          probability it gave the right answer. Both rest on <Tex>{"e"}</Tex> and <Tex>{"\\ln"}</Tex>.
        </p>
      </Next>
    </>
  );
}
