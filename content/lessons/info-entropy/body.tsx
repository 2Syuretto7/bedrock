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
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { EntropyBars } from "@/components/viz/lazy";

/** Information theory, lesson 1: surprise in bits, and entropy as its average. */
export default function Body() {
  return (
    <>
      <p>
        &ldquo;The sun rose today&rdquo; tells you nothing. &ldquo;It snowed in Chennai today&rdquo; tells you a great
        deal. In 1948 Claude Shannon turned that difference into a number, and with it found the limits of compression
        and of noisy lines. The same number is what a language model is trained to make small.
      </p>

      <h2 className="text-h4">Surprise</h2>
      <Definition term="Surprise">
        <p>
          The <em>surprise</em> of an event with chance <Tex>{"p > 0"}</Tex>, also called its <em>information</em>, is{" "}
          <Tex>{"\\log_2\\frac1p = -\\log_2 p"}</Tex>, measured in <em>bits</em>.
        </p>
      </Definition>
      <p>
        One bit is the surprise of a fair coin landing heads. A certain event has none, and the rarer the event the
        larger its surprise. In this module <Tex>{"\\log"}</Tex> with no base means <Tex>{"\\log_2"}</Tex>.
      </p>
      <p>
        Why a logarithm? Two pieces of news that have nothing to do with each other should be worth the sum of what each
        is worth.
      </p>
      <Theorem name="Independent surprises add">
        <p>
          If <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are independent, with chances <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>{" "}
          that are not 0, the surprise of both happening is the surprise of <Tex>{"A"}</Tex> plus the surprise of{" "}
          <Tex>{"B"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Independence gives <Tex>{"P(A \\cap B) = pq"}</Tex>, and{" "}
          <Tex>{"\\log\\frac{1}{pq} = \\log\\frac1p + \\log\\frac1q"}</Tex> by the law of logarithms for products.
        </p>
      </Proof>
      <p>
        It works the other way too. Any measure of surprise that depends only on the chance, grows as the chance falls,
        and adds over independent events must be a logarithm. All that is left to choose is the base, which is the unit.
      </p>
      <Example name="A playing card">
        <p>
          Draw a card from a full pack of 52. Its suit is worth <Tex>{"\\log 4 = 2"}</Tex> bits and its rank{" "}
          <Tex>{"\\log 13 \\approx 3.70"}</Tex>. Suit and rank are independent, so the card is worth{" "}
          <Tex>{"5.70 \\approx \\log 52"}</Tex>.
        </p>
      </Example>
      <Principle name="Bits are questions">
        <p>
          A yes-or-no question that splits the chances in half is worth one bit, whichever way it is answered. So{" "}
          <Tex>{"k"}</Tex> such questions, as in a binary search, find one thing among <Tex>{"2^k"}</Tex> equally likely
          ones. Twenty are enough for a million.
        </p>
      </Principle>
      <Definition term="Nat">
        <p>
          With the natural logarithm the unit is the <em>nat</em>: a surprise of <Tex>{"\\ln\\frac1p"}</Tex> nats. As{" "}
          <Tex>{"\\ln x = \\ln 2 \\cdot \\log_2 x"}</Tex>, one bit is <Tex>{"\\ln 2 \\approx 0.693"}</Tex> nats, and one
          nat is about 1.443 bits.
        </p>
      </Definition>
      <p>
        Nats make derivatives tidy, so machine learning libraries report their losses in nats. Compression counts bits.
        Always ask which one a number is in.
      </p>
      <Gap>
        <p>
          Surprise measures how unlikely a message was, and nothing else. It does not measure whether the message is
          true, useful or important: a string of coin tosses holds more information, in this sense, than a sentence of
          the same length.
        </p>
      </Gap>
      <Check>
        <p>
          A PIN has four digits, each equally likely. What is the surprise of the first digit, and of the whole PIN?
        </p>
        <Answer>
          <p>
            <Tex>{"\\log 10 \\approx 3.32"}</Tex> bits for one digit. The digits are independent, so the PIN is worth{" "}
            <Tex>{"4 \\times 3.32 \\approx 13.29"}</Tex> bits, which is <Tex>{"\\log 10000"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="en-surprise" />

      <h2 className="text-h4">Entropy</h2>
      <p>
        Before a random variable is seen, you do not know which surprise is coming. You do know how likely each one is,
        so you can take the average.
      </p>
      <Definition term="Entropy">
        <p>
          The <em>entropy</em> of a random variable <Tex>{"X"}</Tex> that takes the value <Tex>{"x"}</Tex> with chance{" "}
          <Tex>{"p(x)"}</Tex> is its expected surprise,
        </p>
        <TexBlock>
          {"\\begin{aligned} H(X) &= \\sum_x p(x)\\log\\frac{1}{p(x)} \\\\ &= -\\sum_x p(x)\\log p(x). \\end{aligned}"}
        </TexBlock>
        <p>
          A value with chance 0 adds 0, since <Tex>{"p\\log\\frac1p \\to 0"}</Tex> as <Tex>{"p \\to 0"}</Tex>.
        </p>
      </Definition>
      <Example name="Four outcomes">
        <p>
          With chances <Tex>{"\\frac12, \\frac14, \\frac18, \\frac18"}</Tex> the surprises are 1, 2, 3 and 3 bits. So{" "}
          <Tex>{"H = \\frac12 + \\frac24 + \\frac38 + \\frac38 = 1.75"}</Tex> bits. Four equally likely outcomes have 2
          bits each time, so <Tex>{"H = 2"}</Tex>.
        </p>
      </Example>
      <Interactive name="Entropy as an area">
        <p className="text-body text-ink-secondary">
          Each block is as wide as an outcome&apos;s chance and as tall as its surprise, so its area is its share of the
          entropy. Make one outcome a favourite, then make one very rare, and watch which changes the average more.
        </p>
        <EntropyBars />
      </Interactive>
      <p>With two outcomes there is only one chance to choose, and the entropy gets a name of its own.</p>
      <Definition term="Binary entropy">
        <p>
          A coin that lands heads with chance <Tex>{"p"}</Tex> has entropy
        </p>
        <TexBlock>{"h(p) = p\\log\\frac1p + (1 - p)\\log\\frac{1}{1 - p}."}</TexBlock>
        <p>
          It is 0 at <Tex>{"p = 0"}</Tex> and <Tex>{"p = 1"}</Tex>, and highest at <Tex>{"h(\\frac12) = 1"}</Tex>. It
          falls slowly at first: <Tex>{"h(0.3) \\approx 0.88"}</Tex>, and even <Tex>{"h(0.11) \\approx 0.5"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The bounds on entropy">
        <p>
          If <Tex>{"X"}</Tex> has <Tex>{"n"}</Tex> possible values, then <Tex>{"0 \\le H(X) \\le \\log n"}</Tex>. It is
          0 exactly when one value is certain, and <Tex>{"\\log n"}</Tex> exactly when all are equally likely.
        </p>
      </Theorem>
      <Proof>
        <p>
          Every term <Tex>{"p\\log\\frac1p"}</Tex> is at least 0, and is 0 only for <Tex>{"p = 0"}</Tex> or{" "}
          <Tex>{"p = 1"}</Tex>. That gives the lower bound.
        </p>
        <p>
          For the upper one, use <Tex>{"\\ln x \\le x - 1"}</Tex>, with equality only at <Tex>{"x = 1"}</Tex>. It holds
          because <Tex>{"x - 1 - \\ln x"}</Tex> has derivative <Tex>{"1 - \\frac1x"}</Tex>, so its least value is the 0
          it takes at 1. Now sum over the values with <Tex>{"p(x) > 0"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &H(X) - \\log n \\\\ &\\quad= \\sum_x p(x)\\log\\frac{1}{n\\,p(x)} \\\\ &\\quad\\le \\frac{1}{\\ln 2}\\sum_x p(x)\\left(\\frac{1}{n\\,p(x)} - 1\\right). \\end{aligned}"
          }
        </TexBlock>
        <p>
          The last sum is <Tex>{"\\frac kn - 1"}</Tex>, where <Tex>{"k"}</Tex> is the number of values with a chance
          above 0. As <Tex>{"k \\le n"}</Tex>, it is at most 0. Equality needs <Tex>{"n\\,p(x) = 1"}</Tex> for every{" "}
          <Tex>{"x"}</Tex>.
        </p>
      </Proof>
      <p>
        You have met this maximum before, found with a Lagrange multiplier. The proof here needs only one inequality,{" "}
        <Tex>{"\\ln x \\le x - 1"}</Tex>, and most of this module rests on it.
      </p>
      <Principle name="What entropy counts">
        <p>
          Entropy is the average number of well-chosen yes-or-no questions it takes to find out <Tex>{"X"}</Tex>. In the
          example, ask first whether it is the outcome of chance <Tex>{"\\frac12"}</Tex>, then the one of{" "}
          <Tex>{"\\frac14"}</Tex>, then one of the last two. That takes 1, 2, 3 or 3 questions, 1.75 on average.
        </p>
      </Principle>
      <Gap>
        <p>
          Entropy sees the chances and never the values. A fair coin worth 1 or 2 rupees and one worth nothing or a
          crore both have 1 bit, however different their variances.
        </p>
      </Gap>
      <Check>
        <p>Which has more entropy: one throw of a fair die, or two tosses of a fair coin?</p>
        <Answer>
          <p>
            The die: <Tex>{"\\log 6 \\approx 2.58"}</Tex> bits against <Tex>{"\\log 4 = 2"}</Tex>. Both are uniform, so
            only the number of outcomes matters.
          </p>
        </Answer>
      </Check>
      <Slot id="en-entropy" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="en-prove" />

      <Next>
        <NextLesson id="info-joint">
          Take two random variables at once. Learn one and ask how much of the other is left to find out, and see why
          extra knowledge never hurts on average.
        </NextLesson>
        <p>
          <strong className="font-medium">Compression.</strong> A file of independent symbols cannot be squeezed below
          its entropy, and can be brought as near to it as you like. This module proves both halves.
        </p>
        <p>
          <strong className="font-medium">Sampling from a model.</strong> A language model gives a distribution over the
          next token. Its entropy says how unsure the model is, and raising the temperature raises it.
        </p>
      </Next>
    </>
  );
}
