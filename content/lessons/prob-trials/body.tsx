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
import { Tex } from "@/components/maths/tex";
import { BinomialBars } from "@/components/viz/lazy";

/** Counting and chance, lesson 6: exactly k successes in n trials, and expected value. */
export default function Body() {
  return (
    <>
      <p>
        A basketball player scores 70 per cent of their free throws and takes five. How likely is she to score exactly
        three? And how many does she score on average, over many evenings of five throws? The first question needs the
        counting of Choosing and the multiplying of independent chances together; the second needs a new idea, the
        expected value.
      </p>

      <h2 className="text-h4">Exactly k successes</h2>
      <Definition term="Independent trials">
        <p>
          A run of <Tex>{"n"}</Tex> independent trials is the same experiment done <Tex>{"n"}</Tex> times, each time
          ending in success with the same chance <Tex>{"p"}</Tex> and in failure with chance <Tex>{"1 - p"}</Tex>, and
          no trial changing the chances of another. A coin tossed again and again is one, with success a head and{" "}
          <Tex>{"p = \\frac{1}{2}"}</Tex>; so are the five free throws, if the player neither tires nor warms up.
        </p>
      </Definition>
      <Theorem name="The binomial probabilities">
        <p>
          In <Tex>{"n"}</Tex> independent trials with chance <Tex>{"p"}</Tex> of success each, the chance of exactly{" "}
          <Tex>{"k"}</Tex> successes, for <Tex>{"k = 0, 1, \\ldots, n"}</Tex>, is{" "}
          <Tex>{"\\dbinom{n}{k} p^k (1 - p)^{n-k}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write each run as a string of S for success and F for failure, such as SFSSF. A run with <Tex>{"k"}</Tex>{" "}
          successes and <Tex>{"n - k"}</Tex> failures, in a given order, has chance <Tex>{"p^k (1 - p)^{n-k}"}</Tex>, as
          the trials are independent and their chances multiply. The runs with exactly <Tex>{"k"}</Tex> successes are
          fixed by choosing which <Tex>{"k"}</Tex> of the <Tex>{"n"}</Tex> places hold an S, so there are{" "}
          <Tex>{"\\binom{n}{k}"}</Tex> of them. No two of them can both happen, so their chances add:{" "}
          <Tex>{"\\binom{n}{k}"}</Tex> equal chances of <Tex>{"p^k (1 - p)^{n-k}"}</Tex> each. ∎
        </p>
      </Proof>
      <Example name="Three free throws of five">
        <p>
          With <Tex>{"n = 5"}</Tex>, <Tex>{"p = 0.7"}</Tex> and <Tex>{"k = 3"}</Tex>: one order, such as SSSFF, has
          chance <Tex>{"0.7^3 \\times 0.3^2 = 0.343 \\times 0.09 = 0.03087"}</Tex>, and there are{" "}
          <Tex>{"\\binom{5}{3} = 10"}</Tex> orders, so the chance of exactly three is{" "}
          <Tex>{"10 \\times 0.03087 = 0.3087"}</Tex>, a little under one evening in three.
        </p>
      </Example>
      <Interactive name="Successes in n trials">
        <p className="text-body text-ink-secondary">
          Set the number of trials and the chance of success, and see the chance of every number of successes at once;
          pick a count to see its chance worked out.
        </p>
        <BinomialBars />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"p^k (1 - p)^{n-k}"}</Tex> on its own is the chance of one order only; leaving out the{" "}
          <Tex>{"\\binom{n}{k}"}</Tex> is the commonest slip. And the theorem needs the same chance on every trial,
          independent of the others: cards dealt without being put back are not independent trials, since each card
          changes what is left.
        </p>
      </Gap>
      <Slot id="bt-exactly" />

      <h2 className="text-h4">At least and at most</h2>
      <Principle name="Adding the bars">
        <p>
          Exactly 0, exactly 1, and so on to exactly <Tex>{"n"}</Tex> successes cannot happen together, and one of them
          always happens, so their chances add up to 1, and the chance of a range of counts is the sum of their bars. At
          most 2 successes is <Tex>{"P(0) + P(1) + P(2)"}</Tex>; at least 3 is the rest,{" "}
          <Tex>{"1 - P(0) - P(1) - P(2)"}</Tex>. At least one success is everything but none:{" "}
          <Tex>{"1 - (1 - p)^n"}</Tex>.
        </p>
      </Principle>
      <Example name="At least one six">
        <p>
          A die thrown 10 times shows at least one six with probability{" "}
          <Tex>{"1 - \\left(\\frac{5}{6}\\right)^{10} \\approx 1 - 0.162 = 0.838"}</Tex>. For the chance to pass 0.99,{" "}
          <Tex>{"\\left(\\frac{5}{6}\\right)^n"}</Tex> must fall below 0.01, which by logarithms needs{" "}
          <Tex>{"n > \\frac{\\log 0.01}{\\log (5/6)} \\approx 25.3"}</Tex>: 26 throws.
        </p>
      </Example>
      <Check>
        <p>
          A spinner lands on red with chance 0.2 and is spun 3 times. Which is likelier: no red at all, or exactly one
          red?
        </p>
        <Answer>
          <p>
            No red. Its chance is <Tex>{"0.8^3 = 0.512"}</Tex>, against{" "}
            <Tex>{"\\binom{3}{1} \\times 0.2 \\times 0.8^2 = 3 \\times 0.128 = 0.384"}</Tex> for exactly one.
          </p>
        </Answer>
      </Check>
      <Slot id="bt-cumulative" />

      <h2 className="text-h4">Expected value</h2>
      <Definition term="Expected value">
        <p>
          A quantity <Tex>{"X"}</Tex> that an experiment decides, such as a prize or a count, taking the values{" "}
          <Tex>{"x"}</Tex> with chances <Tex>{"P(X = x)"}</Tex>, has the expected value{" "}
          <Tex>{"E(X) = \\sum_x x \\, P(X = x)"}</Tex>: each value weighted by its chance. Repeat the experiment many
          times and the average of the values comes as close to <Tex>{"E(X)"}</Tex> as you like, with ever greater
          certainty.
        </p>
      </Definition>
      <Example name="A raffle">
        <p>
          200 tickets are sold at ₹50 each, for one prize of ₹5,000 and two of ₹1,000. A ticket wins ₹5,000 with chance{" "}
          <Tex>{"\\frac{1}{200}"}</Tex>, ₹1,000 with chance <Tex>{"\\frac{2}{200}"}</Tex>, and nothing otherwise, so its
          expected prize is <Tex>{"5000 \\times \\frac{1}{200} + 1000 \\times \\frac{2}{200} + 0 = 25 + 10 = 35"}</Tex>{" "}
          rupees. A ticket costs ₹50, so each one loses ₹15 on average: the ₹3,000 left over from the ₹10,000 taken goes
          to whoever runs it. A game is fair when the expected gain, prize less stake, is 0.
        </p>
      </Example>
      <Gap>
        <p>
          The expected value need not be a value <Tex>{"X"}</Tex> can take: no single ticket wins ₹35. It is an average
          over many repeats, not a prediction of one.
        </p>
      </Gap>
      <Slot id="ev-mean" />
      <Principle name="Adding over outcomes">
        <p>
          Group the outcomes of the experiment by the value <Tex>{"X"}</Tex> takes on them, and the definition becomes a
          sum over outcomes: <Tex>{"E(X) = \\sum_s X(s) \\, P(s)"}</Tex>, each outcome <Tex>{"s"}</Tex> weighted by its
          own chance, as the outcomes on which <Tex>{"X = x"}</Tex> have chances adding to <Tex>{"P(X = x)"}</Tex>.
        </p>
      </Principle>
      <Theorem name="Expected values add">
        <p>
          For any two quantities <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> decided by the same experiment,{" "}
          <Tex>{"E(X + Y) = E(X) + E(Y)"}</Tex>, whether or not they are independent.
        </p>
      </Theorem>
      <Proof>
        <p>
          Adding over outcomes,{" "}
          <Tex>{"E(X + Y) = \\sum_s (X(s) + Y(s)) P(s) = \\sum_s X(s) P(s) + \\sum_s Y(s) P(s) = E(X) + E(Y)"}</Tex>, as
          a sum of sums splits into two. ∎
        </p>
      </Proof>
      <Principle name="Scaling and shifting">
        <p>
          For numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, <Tex>{"E(aX + b) = aE(X) + b"}</Tex>: doubling every prize
          doubles the average prize, and adding ₹5 to every prize adds ₹5 to it.
        </p>
      </Principle>
      <Theorem name="Expected successes">
        <p>
          In <Tex>{"n"}</Tex> independent trials with chance <Tex>{"p"}</Tex> each, the expected number of successes is{" "}
          <Tex>{"np"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"X_i"}</Tex> be 1 if trial <Tex>{"i"}</Tex> succeeds and 0 if it fails, so{" "}
          <Tex>{"E(X_i) = 1 \\times p + 0 \\times (1 - p) = p"}</Tex>. The number of successes is{" "}
          <Tex>{"X_1 + X_2 + \\cdots + X_n"}</Tex>, as each success adds 1, and expected values add, so its expected
          value is <Tex>{"p + p + \\cdots + p = np"}</Tex>. ∎
        </p>
      </Proof>
      <Example name="Guessing a test">
        <p>
          Guessing all 20 questions of a test with four choices each, the expected number right is{" "}
          <Tex>{"20 \\times \\frac{1}{4} = 5"}</Tex>. Working it out from the binomial probabilities,{" "}
          <Tex>{"\\sum_k k \\binom{20}{k} 0.25^k 0.75^{20-k}"}</Tex>, gives 5 too, after far more work.
        </p>
      </Example>
      <Check>
        <p>
          You may pay ₹4 to toss two fair coins, and win ₹10 if both land heads. Is the game in your favour, on average?
        </p>
        <Answer>
          <p>
            No. Both heads has chance <Tex>{"\\frac{1}{4}"}</Tex>, so the expected prize is{" "}
            <Tex>{"10 \\times \\frac{1}{4} = 2.5"}</Tex> rupees against a stake of 4: you lose ₹1.50 a game on average.
          </p>
        </Answer>
      </Check>
      <Slot id="ev-linear" />
      <Slot id="tr-prove" />

      <Next>
        <NextLesson id="prob-bayes">
          Reversing a condition: Bayes&rsquo; theorem. Told that a test came back positive, how likely is the condition
          it tests for? The answer turns the chance of the evidence given the cause round into the chance of the cause
          given the evidence, and finds the chance of the evidence first by adding over every cause.
        </NextLesson>
        <p>
          <strong className="font-medium">Expected loss.</strong> A model is trained to make its expected loss as small
          as it can: the average, over all the examples it might meet, of how far its answers are from the right ones.
          Training estimates that expected value from a sample and nudges the model to lower it.
        </p>
        <p>
          <strong className="font-medium">Counting right answers.</strong> A model answering <Tex>{"n"}</Tex> questions
          of an evaluation, each right with chance <Tex>{"p"}</Tex>, gets a binomial number of them right. The expected
          score is <Tex>{"np"}</Tex>, and the binomial probabilities say how far a single run of the evaluation can
          stray from it by chance.
        </p>
      </Next>
    </>
  );
}
