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
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { ExponentialExplorer } from "@/components/viz/lazy";

/** Exponents and logarithms, lesson 3: exponential functions, their graphs, and growth and decay models. */
export default function Body() {
  return (
    <>
      <p>
        Money at compound interest, a colony of bacteria and a learning rate cut by the same fraction every epoch all
        change in the same way: by the same factor at every step, rather than by the same amount. Fractional indices
        gave <Tex>{"b^x"}</Tex> a meaning for every fraction <Tex>{"x"}</Tex>, so the index can now be the variable of a
        function, and that function is the shape of all growth and decay of this kind.
      </p>

      <h2 className="text-h4">The exponential function</h2>
      <Definition term="Exponential function">
        <p>
          For a base <Tex>{"b > 0"}</Tex> with <Tex>{"b \\neq 1"}</Tex>, the exponential function is{" "}
          <Tex>{"f(x) = b^x"}</Tex>. Its value is always positive, and <Tex>{"f(0) = b^0 = 1"}</Tex>, so its graph
          crosses the y-axis at 1 and never touches the x-axis: the x-axis is an asymptote, a line the graph comes ever
          closer to without meeting it.
        </p>
      </Definition>
      <Principle name="Growth and decay">
        <p>
          Each step of 1 in <Tex>{"x"}</Tex> multiplies <Tex>{"b^x"}</Tex> by <Tex>{"b"}</Tex>, since{" "}
          <Tex>{"b^{x+1} = b^x \\times b"}</Tex>. So when <Tex>{"b > 1"}</Tex> the function grows, faster and faster,
          and when <Tex>{"0 < b < 1"}</Tex> it decays towards 0. And because{" "}
          <Tex>{"\\left(\\frac{1}{b}\\right)^x = b^{-x}"}</Tex>, the graph of <Tex>{"(\\frac{1}{2})^x"}</Tex> is the
          graph of <Tex>{"2^x"}</Tex> reflected in the y-axis. Since <Tex>{"b^x"}</Tex> only grows or only decays, each
          value comes from one <Tex>{"x"}</Tex>: if <Tex>{"b^p = b^q"}</Tex> then <Tex>{"p = q"}</Tex>.
        </p>
      </Principle>
      <Example name="A table of powers of 2">
        <p>
          From <Tex>{"x = -2"}</Tex> to <Tex>{"x = 3"}</Tex>, the values of <Tex>{"2^x"}</Tex> are{" "}
          <Tex>{"\\frac{1}{4}, \\frac{1}{2}, 1, 2, 4, 8"}</Tex>: each double the one before. Between them, the values at
          fractions fill the gaps, such as <Tex>{"2^{1/2} = \\sqrt{2} \\approx 1.41"}</Tex>, so the graph is one smooth
          curve. The values of <Tex>{"(\\frac{1}{2})^x"}</Tex> at <Tex>{"x = 2, 1, 0, -1, -2, -3"}</Tex> are the same
          six numbers: each value of <Tex>{"2^x"}</Tex> turns up at the opposite <Tex>{"x"}</Tex>.
        </p>
      </Example>
      <Slot id="eg-values" />
      <Principle name="Moving the graph">
        <p>
          The rules for moving any graph hold here too. <Tex>{"y = b^{x-h} + k"}</Tex> is the graph of{" "}
          <Tex>{"y = b^x"}</Tex> moved <Tex>{"h"}</Tex> to the right and <Tex>{"k"}</Tex> up: the point{" "}
          <Tex>{"(0, 1)"}</Tex> moves to <Tex>{"(h, 1 + k)"}</Tex>, and the asymptote moves to the line{" "}
          <Tex>{"y = k"}</Tex>. Putting <Tex>{"-x"}</Tex> in place of <Tex>{"x"}</Tex> reflects it in the y-axis.
        </p>
      </Principle>
      <Interactive name="Move the curve">
        <p className="text-body text-ink-secondary">
          Choose a base, move the curve across and up, and reflect it. Watch the asymptote move with it, and see a
          growing curve turn into a decaying one when it is reflected.
        </p>
        <ExponentialExplorer />
      </Interactive>
      <Slot id="eg-graph" />
      <Gap>
        <p>
          <Tex>{"2^x"}</Tex> is not <Tex>{"x^2"}</Tex>. In <Tex>{"x^2"}</Tex> the variable is the base; in{" "}
          <Tex>{"2^x"}</Tex> it is the index. At <Tex>{"x = 10"}</Tex>, <Tex>{"x^2 = 100"}</Tex> while{" "}
          <Tex>{"2^x = 1024"}</Tex>, and in the end an exponential function with <Tex>{"b > 1"}</Tex> overtakes every
          power of <Tex>{"x"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          Which is larger when <Tex>{"x = 20"}</Tex>: <Tex>{"x^4"}</Tex> or <Tex>{"2^x"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"2^{20} = 1{,}048{,}576"}</Tex>, while <Tex>{"20^4 = 160{,}000"}</Tex>, so <Tex>{"2^x"}</Tex> is
            larger, by more than six times.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Growth and decay models</h2>
      <Definition term="Exponential model">
        <p>
          A quantity that is multiplied by the same factor <Tex>{"b"}</Tex> in every unit of time follows
        </p>
        <TexBlock>{"A = A_0 \\times b^t,"}</TexBlock>
        <p>
          where <Tex>{"A_0"}</Tex> is its value when <Tex>{"t = 0"}</Tex> and <Tex>{"b"}</Tex> is the growth factor.
          Growth of <Tex>{"r"}</Tex> per cent in each unit gives <Tex>{"b = 1 + \\frac{r}{100}"}</Tex>, and a fall of{" "}
          <Tex>{"r"}</Tex> per cent gives <Tex>{"b = 1 - \\frac{r}{100}"}</Tex>.
        </p>
      </Definition>
      <Example name="A colony that doubles">
        <p>
          A colony of 500 bacteria doubles every hour, so <Tex>{"A = 500 \\times 2^t"}</Tex> with <Tex>{"t"}</Tex> in
          hours. After 3 hours there are <Tex>{"500 \\times 8 = 4000"}</Tex>. The model has a meaning between the hours
          too: after half an hour there are <Tex>{"500 \\times 2^{1/2} \\approx 707"}</Tex>.
        </p>
      </Example>
      <Slot id="gm-model" />
      <Theorem name="Equal times, equal factors">
        <p>
          In the model <Tex>{"A(t) = A_0 b^t"}</Tex>, the factor by which <Tex>{"A"}</Tex> changes over any stretch of
          time <Tex>{"s"}</Tex> is <Tex>{"b^s"}</Tex>, whenever the stretch begins:{" "}
          <Tex>{"A(t + s) = A(t) \\times b^s"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the law for multiplying powers,{" "}
          <Tex>{"A(t + s) = A_0 b^{t+s} = A_0 b^t \\times b^s = A(t) \\times b^s"}</Tex>. The factor <Tex>{"b^s"}</Tex>{" "}
          does not depend on <Tex>{"t"}</Tex>. ∎
        </p>
      </Proof>
      <Definition term="Doubling time and half-life">
        <p>
          So a quantity that doubles once doubles again in every stretch of the same length, its doubling time{" "}
          <Tex>{"d"}</Tex>, and then <Tex>{"A = A_0 \\times 2^{t/d}"}</Tex>. A quantity that halves in a time{" "}
          <Tex>{"h"}</Tex>, its half-life, follows <Tex>{"A = A_0 \\times (\\frac{1}{2})^{t/h}"}</Tex>.
        </p>
      </Definition>
      <Example name="Carbon dating">
        <p>
          Carbon-14 has a half-life of about 5,730 years. After 17,190 years, three half-lives, a sample has{" "}
          <Tex>{"(\\frac{1}{2})^3 = \\frac{1}{8}"}</Tex> of its carbon-14 left, which is how the age of old wood and
          bone is read.
        </p>
      </Example>
      <Slot id="gm-half-life" />
      <Check>
        <p>A town&rsquo;s population falls by 25 per cent a year. Has it halved after two years?</p>
        <Answer>
          <p>
            No. <Tex>{"0.75^2 = 0.5625"}</Tex>, so just over 56 per cent is left, a fall of about 44 per cent, not 50,
            because the second fall is 25 per cent of a smaller number.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          <strong className="font-medium">Dictionaries.</strong> Next in Python, values looked up by a key, such as a
          count for each word, instead of by a position.
        </p>
        <p>
          <strong className="font-medium">Logarithms.</strong> Next in maths, the question the other way round: how many
          doublings make a thousand? A logarithm undoes an exponential function.
        </p>
        <p>
          <strong className="font-medium">Decay in training.</strong> Optimisers such as Adam keep a running average of
          the gradients in which a gradient from <Tex>{"k"}</Tex> steps ago counts with weight proportional to{" "}
          <Tex>{"0.9^k"}</Tex>, an exponential decay, and many learning-rate schedules shrink the rate by a fixed factor
          every so many steps.
        </p>
      </Next>
    </>
  );
}
