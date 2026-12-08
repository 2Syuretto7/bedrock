import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { LogMirror } from "@/components/viz/lazy";

/** Exponents and logarithms, lesson 4: logarithms and their laws. */
export default function Body() {
  return (
    <>
      <p>
        How many times must 1 be doubled to pass a million? Twenty, since <Tex>{"2^{20}"}</Tex> is just over a million.
        That question asks for an index rather than a value, and the answer is a logarithm. Logarithms count the bits a
        number needs, measure sound in decibels, and turn the product of a model&rsquo;s many small probabilities into a
        sum it can work with.
      </p>

      <h2 className="text-h4">What a logarithm is</h2>
      <Definition term="Logarithm">
        <p>
          For a base <Tex>{"b > 0"}</Tex> with <Tex>{"b \\neq 1"}</Tex>, and a number <Tex>{"x > 0"}</Tex>, the
          logarithm <Tex>{"\\log_b x"}</Tex> is the index <Tex>{"y"}</Tex> for which <Tex>{"b^y = x"}</Tex>:
        </p>
        <TexBlock>{"\\log_b x = y \\quad \\text{means} \\quad b^y = x."}</TexBlock>
        <p>
          So <Tex>{"\\log_2 8 = 3"}</Tex>, since <Tex>{"2^3 = 8"}</Tex>, and <Tex>{"\\log_{10} 1000 = 3"}</Tex>.
        </p>
      </Definition>
      <Example name="Reading logarithms">
        <p>
          <Tex>{"\\log_2 32 = 5"}</Tex>, as <Tex>{"2^5 = 32"}</Tex>. <Tex>{"\\log_{10} 0.01 = -2"}</Tex>, as{" "}
          <Tex>{"10^{-2} = 0.01"}</Tex>. <Tex>{"\\log_5 1 = 0"}</Tex> and <Tex>{"\\log_5 5 = 1"}</Tex>, as for every
          base. And <Tex>{"\\log_{25} 5 = \\frac{1}{2}"}</Tex>, as <Tex>{"25^{1/2} = 5"}</Tex>.
        </p>
      </Example>
      <Slot id="lg-value" />
      <Principle name="A logarithm undoes a power">
        <p>
          <Tex>{"\\log_b"}</Tex> is the inverse function of <Tex>{"b^x"}</Tex>: <Tex>{"\\log_b (b^y) = y"}</Tex> for
          every <Tex>{"y"}</Tex>, and <Tex>{"b^{\\log_b x} = x"}</Tex> for every <Tex>{"x > 0"}</Tex>. So the graph of{" "}
          <Tex>{"y = \\log_b x"}</Tex> is the graph of <Tex>{"y = b^x"}</Tex> reflected in the line <Tex>{"y = x"}</Tex>
          .
        </p>
      </Principle>
      <Interactive name="Mirror the curve">
        <p className="text-body text-ink-secondary">
          Choose a base and move a point along <Tex>{"y = b^x"}</Tex>. Its mirror image in the line <Tex>{"y = x"}</Tex>{" "}
          lies on <Tex>{"y = \\log_b x"}</Tex>, with its two coordinates swapped.
        </p>
        <LogMirror />
      </Interactive>
      <Slot id="lg-inverse" />
      <Gap>
        <p>
          Only a positive number has a logarithm, because <Tex>{"b^y"}</Tex> is positive for every <Tex>{"y"}</Tex>:{" "}
          <Tex>{"\\log_2 0"}</Tex> and <Tex>{"\\log_2 (-4)"}</Tex> have no value. And <Tex>{"\\log_2 8"}</Tex> is not{" "}
          <Tex>{"8 \\div 2"}</Tex>: it is the index 3.
        </p>
      </Gap>
      <Check>
        <p>
          Between which two whole numbers does <Tex>{"\\log_{10} 52{,}000"}</Tex> lie?
        </p>
        <Answer>
          <p>
            4 and 5, since <Tex>{"10^4 = 10{,}000"}</Tex> and <Tex>{"10^5 = 100{,}000"}</Tex>, and 52,000 lies between
            them. A whole number with five digits has a logarithm to base 10 from 4 up to, but not including, 5.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The laws of logarithms</h2>
      <Theorem name="The logarithm of a product">
        <p>
          For <Tex>{"x, y > 0"}</Tex>, <Tex>{"\\log_b (xy) = \\log_b x + \\log_b y"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"p = \\log_b x"}</Tex> and <Tex>{"q = \\log_b y"}</Tex>, so <Tex>{"x = b^p"}</Tex> and{" "}
          <Tex>{"y = b^q"}</Tex>. By the law for multiplying powers, <Tex>{"xy = b^p b^q = b^{p+q}"}</Tex>. So the index
          of <Tex>{"b"}</Tex> that gives <Tex>{"xy"}</Tex> is <Tex>{"p + q"}</Tex>, which says{" "}
          <Tex>{"\\log_b (xy) = p + q = \\log_b x + \\log_b y"}</Tex>. ∎
        </p>
      </Proof>
      <Principle name="Quotients and powers">
        <p>
          In the same way, each law of indices gives a law of logarithms. For <Tex>{"x, y > 0"}</Tex>:
        </p>
        <TexBlock>{"\\log_b \\frac{x}{y} = \\log_b x - \\log_b y, \\qquad \\log_b (x^k) = k \\log_b x."}</TexBlock>
      </Principle>
      <Example name="Using the laws">
        <p>
          <Tex>{"\\log_4 2 + \\log_4 32 = \\log_4 64 = 3"}</Tex>, though neither logarithm on the left is a whole
          number. <Tex>{"\\log_7 98 - \\log_7 2 = \\log_7 49 = 2"}</Tex>. And{" "}
          <Tex>{"\\log_2 (4^{10}) = 10 \\log_2 4 = 20"}</Tex>.
        </p>
      </Example>
      <Slot id="ll-combine" />
      <Principle name="Changing the base">
        <p>
          A calculator&rsquo;s log key works to base 10 alone, as Python&rsquo;s <Code>math.log10</Code> does, and{" "}
          <Code>math.log2</Code> works to base 2. Any other base is found from one of them: for <Tex>{"x > 0"}</Tex> and
          any base <Tex>{"c"}</Tex>,
        </p>
        <TexBlock>{"\\log_b x = \\frac{\\log_c x}{\\log_c b}."}</TexBlock>
        <p>
          It comes from the power law: taking <Tex>{"\\log_c"}</Tex> of both sides of <Tex>{"b^{\\log_b x} = x"}</Tex>{" "}
          gives <Tex>{"\\log_b x \\times \\log_c b = \\log_c x"}</Tex>.
        </p>
      </Principle>
      <Example name="Bits for a decimal digit">
        <p>
          <Tex>{"\\log_2 10 = \\frac{\\log_{10} 10}{\\log_{10} 2} \\approx \\frac{1}{0.301} \\approx 3.32"}</Tex>. So
          each decimal digit of a number needs about 3.32 bits, and a 9-digit number needs about 30.
        </p>
      </Example>
      <Slot id="ll-change" />
      <Gap>
        <p>
          There is no law for the logarithm of a sum. <Tex>{"\\log_{10} (2 + 8) = 1"}</Tex>, but{" "}
          <Tex>{"\\log_{10} 2 + \\log_{10} 8 = \\log_{10} 16"}</Tex>, which is about 1.2. Adding logarithms multiplies
          the numbers inside them.
        </p>
      </Gap>
      <Check>
        <p>
          What is <Tex>{"\\log_8 4 + \\log_8 16"}</Tex>?
        </p>
        <Answer>
          <p>
            2. By the product law it is <Tex>{"\\log_8 64"}</Tex>, and <Tex>{"8^2 = 64"}</Tex>.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          <strong className="font-medium">Tuples and nested data.</strong> Next in Python, fixed pairs of values and
          lists and dictionaries inside one another.
        </p>
        <p>
          <strong className="font-medium">Solving with logarithms.</strong> Next in maths, equations with the unknown in
          the index, such as how long an investment takes to double, and the natural base <Tex>{"e"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Log-probabilities.</strong> A language model gives each next token a
          probability, and the chance of a whole sentence is the product of many small numbers. Training works with
          their logarithms instead, which add, and its loss, the cross-entropy, is the negative logarithm of the
          probability it gave the right token.
        </p>
      </Next>
    </>
  );
}
