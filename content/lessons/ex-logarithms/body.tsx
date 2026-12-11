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
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { LogAxes, LogMirror } from "@/components/viz/lazy";

/** Exponents and logarithms, lesson 4: logarithms, their laws, and logarithmic scales. */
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

      <h2 className="text-h4">Logarithmic scales</h2>
      <p>
        A model&rsquo;s loss falls from 10 to 0.1 over its training, and on an ordinary graph the part that matters, the
        slow fall from 0.5 to 0.1, is squashed flat along the bottom. So training curves and scaling laws are drawn on a
        logarithmic scale, where every tenfold step gets the same room.
      </p>
      <Definition term="Logarithmic scale">
        <p>
          On a logarithmic scale, a number <Tex>{"x > 0"}</Tex> is placed at the distance <Tex>{"\\log_{10} x"}</Tex>{" "}
          along the axis. So 0.1, 1, 10, 100 and 1000 are evenly spaced, equal distances stand for equal factors, and a
          step along the axis multiplies rather than adds. Zero and the negative numbers have no place on it.
        </p>
      </Definition>
      <Example name="Reading between the marks">
        <p>
          Halfway between the marks 1 and 100 is the place 1, which stands for <Tex>{"10^1 = 10"}</Tex>, not 50.5. The
          mark for 20 sits at <Tex>{"\\log_{10} 20 \\approx 1.30"}</Tex>, almost a third of the way from 10 to 100, and
          the marks for 30, 40 and on to 90 bunch up towards 100, each closer to the next than the last.
        </p>
      </Example>
      <Slot id="ls-read" />
      <Theorem name="Power laws are straight on log axes">
        <p>
          Let <Tex>{"a > 0"}</Tex>. If <Tex>{"y = ax^k"}</Tex> for <Tex>{"x > 0"}</Tex>, then the points{" "}
          <Tex>{"(\\log_{10} x, \\log_{10} y)"}</Tex> lie on a straight line of gradient <Tex>{"k"}</Tex>, crossing the
          vertical axis at <Tex>{"\\log_{10} a"}</Tex>. Conversely, positive data whose points{" "}
          <Tex>{"(\\log_{10} x, \\log_{10} y)"}</Tex> lie on the line <Tex>{"Y = mX + c"}</Tex> follow the power law{" "}
          <Tex>{"y = 10^c x^m"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"X = \\log_{10} x"}</Tex> and <Tex>{"Y = \\log_{10} y"}</Tex>. By the product law and then the
          power law, <Tex>{"\\log (ax^k) = \\log a + \\log (x^k) = \\log a + k \\log x"}</Tex>, so every point satisfies{" "}
          <Tex>{"Y = kX + \\log a"}</Tex>, a straight line of gradient <Tex>{"k"}</Tex> through{" "}
          <Tex>{"(0, \\log a)"}</Tex>. Conversely, if <Tex>{"Y = mX + c"}</Tex>, then{" "}
          <Tex>{"y = 10^Y = 10^{mX + c} = 10^c \\left(10^X\\right)^m = 10^c x^m"}</Tex>. ∎
        </p>
      </Proof>
      <Example name="A power law from two points">
        <p>
          A model&rsquo;s error is 10 per cent after training on 100 examples and 1 per cent after 10,000, and its error
          against the number of examples is straight on log axes. In logarithms the points are <Tex>{"(2, 1)"}</Tex> and{" "}
          <Tex>{"(4, 0)"}</Tex>, so the gradient is <Tex>{"\\frac{0 - 1}{4 - 2} = -\\frac{1}{2}"}</Tex>, and the line is{" "}
          <Tex>{"\\log E = 2 - \\frac{1}{2} \\log n"}</Tex>. So{" "}
          <Tex>{"E = 10^2 n^{-1/2} = \\frac{100}{\\sqrt{n}}"}</Tex>, and a million examples would bring the error down
          to <Tex>{"\\frac{100}{1000} = 0.1"}</Tex> per cent.
        </p>
      </Example>
      <Slot id="ls-power" />
      <Gap>
        <p>
          A gradient on log axes is the change in <Tex>{"\\log y"}</Tex> over the change in <Tex>{"\\log x"}</Tex>,
          never in the numbers printed beside the marks. Read as numbers, <Tex>{"(100, 10)"}</Tex> and{" "}
          <Tex>{"(10{,}000, 1)"}</Tex> give <Tex>{"\\frac{1 - 10}{10{,}000 - 100}"}</Tex>, a tiny gradient that means
          nothing; their logarithms give <Tex>{"-\\frac{1}{2}"}</Tex>. And a straight line on a log scale never reaches
          0, however far it runs.
        </p>
      </Gap>
      <Principle name="Exponentials need a log scale up the side alone">
        <p>
          An exponential <Tex>{"y = ab^x"}</Tex> is straight when <Tex>{"\\log_{10} y"}</Tex> is plotted against{" "}
          <Tex>{"x"}</Tex> itself, since <Tex>{"\\log y = \\log a + x \\log b"}</Tex>: a line of gradient{" "}
          <Tex>{"\\log b"}</Tex>. So data that come out straight on log axes both ways follow a power law, and data that
          come out straight with a log scale up the side alone grow or decay exponentially.
        </p>
      </Principle>
      <Interactive name="Straighten a curve">
        <p className="text-body text-ink-secondary">
          Choose a power law or an exponential, set its power or its base, and change the axes. Each comes out straight
          on one kind of axes alone, and its gradient there is its power, or the logarithm of its base.
        </p>
        <LogAxes />
      </Interactive>
      <Slot id="ls-straight" />
      <Check>
        <p>
          On log axes both ways, a straight line of gradient 2 passes through the point <Tex>{"(1, 3)"}</Tex> as the
          marks read. What is <Tex>{"y"}</Tex> when <Tex>{"x = 10"}</Tex>?
        </p>
        <Answer>
          <p>
            300. A gradient of 2 on log axes makes <Tex>{"y = ax^2"}</Tex>, and the point gives{" "}
            <Tex>{"3 = a \\times 1^2"}</Tex>, so <Tex>{"a = 3"}</Tex> and <Tex>{"y = 3 \\times 10^2 = 300"}</Tex>. In
            logarithms, one tenfold step across lifts <Tex>{"\\log y"}</Tex> by 2, so <Tex>{"y"}</Tex> is multiplied by
            100.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="ex-log-equations">
          Equations with the unknown in the index, such as how long an investment takes to double, and the natural base{" "}
          <Tex>{"e"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Log-probabilities.</strong> A language model gives each next token a
          probability, and the chance of a whole sentence is the product of many small numbers. Training works with
          their logarithms instead, which add, and its loss, the cross-entropy, is the negative logarithm of the
          probability it gave the right token.
        </p>
        <p>
          <strong className="font-medium">Scaling laws.</strong> A language model&rsquo;s loss falls as a power law in
          its parameters, its data and its compute, so each comes out as a straight line on log axes both ways, and the
          gradient of the line says how much every tenfold increase buys. Labs fit those lines to small training runs to
          predict what a large one will reach before paying for it.
        </p>
      </Next>
    </>
  );
}
