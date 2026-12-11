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
import { BayesSquare } from "@/components/viz/lazy";

/** Counting and chance, lesson 7: the law of total probability, and Bayes' theorem. */
export default function Body() {
  return (
    <>
      <p>
        A test for a rare condition comes back positive, and the test finds the condition in 99 of every 100 people who
        have it. Does the person tested have it with probability 0.99? Usually far less, and often less than one in ten.
        This lesson shows why, in two steps: first finding the chance of the evidence by adding over every way it can
        come about, then turning the condition round.
      </p>

      <h2 className="text-h4">Adding over the cases</h2>
      <Definition term="Cases that split the outcomes">
        <p>
          Events <Tex>{"B_1, B_2, \\ldots, B_m"}</Tex> split the outcomes when every outcome is in exactly one of them:
          no two can happen together, and one of them always happens. An event <Tex>{"B"}</Tex> and its complement, not{" "}
          <Tex>{"B"}</Tex>, are the simplest split; the machine that made a bolt, or the bag a ball came from, are
          others.
        </p>
      </Definition>
      <Theorem name="The law of total probability">
        <p>
          If <Tex>{"B_1, \\ldots, B_m"}</Tex> split the outcomes and each has <Tex>{"P(B_i) > 0"}</Tex>, then for any
          event <Tex>{"A"}</Tex>,{" "}
          <Tex>{"P(A) = P(A \\mid B_1)P(B_1) + P(A \\mid B_2)P(B_2) + \\cdots + P(A \\mid B_m)P(B_m)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each outcome of <Tex>{"A"}</Tex> is in exactly one of the cases, so <Tex>{"A"}</Tex> is split into the events{" "}
          <Tex>{"A \\text{ and } B_1"}</Tex>, …, <Tex>{"A \\text{ and } B_m"}</Tex>, no two of which can happen
          together. Chances of events that cannot happen together add, by the rule for either or both used one event at
          a time, so <Tex>{"P(A) = P(A \\text{ and } B_1) + \\cdots + P(A \\text{ and } B_m)"}</Tex>. By the
          multiplication rule each <Tex>{"P(A \\text{ and } B_i)"}</Tex> is <Tex>{"P(A \\mid B_i)P(B_i)"}</Tex>. ∎
        </p>
      </Proof>
      <Example name="Bolts from two machines">
        <p>
          Machine X makes 60 per cent of a factory&rsquo;s bolts, and 2 per cent of them are faulty; machine Y makes the
          other 40 per cent, and 5 per cent of those are faulty. The two machines split the bolts, so{" "}
          <Tex>{"P(\\text{faulty}) = 0.02 \\times 0.6 + 0.05 \\times 0.4 = 0.012 + 0.02 = 0.032"}</Tex>. On a tree, that
          is multiplying along each branch that ends in a faulty bolt and adding the ends.
        </p>
      </Example>
      <Gap>
        <p>
          Each case&rsquo;s chance must be weighted by how likely the case is: 0.02 + 0.05 = 0.07 is not the chance of a
          faulty bolt. And the cases must split the outcomes, with no overlap and nothing left out, or some outcomes are
          counted twice and others not at all.
        </p>
      </Gap>
      <Slot id="tp-cases" />

      <h2 className="text-h4">Turning a condition round</h2>
      <Theorem name="Bayes' theorem">
        <p>
          For events <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> with <Tex>{"P(A) > 0"}</Tex> and <Tex>{"P(B) > 0"}</Tex>,{" "}
          <Tex>{"P(B \\mid A) = \\dfrac{P(A \\mid B)\\,P(B)}{P(A)}"}</Tex>, where, adding over the cases{" "}
          <Tex>{"B"}</Tex> and not <Tex>{"B"}</Tex>,{" "}
          <Tex>{"P(A) = P(A \\mid B)P(B) + P(A \\mid \\text{not } B)P(\\text{not } B)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The multiplication rule, used each way round, gives <Tex>{"P(A \\text{ and } B) = P(A \\mid B)\\,P(B)"}</Tex>{" "}
          and <Tex>{"P(A \\text{ and } B) = P(B \\mid A)\\,P(A)"}</Tex>, as <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> is the
          same event as <Tex>{"B"}</Tex> and <Tex>{"A"}</Tex>. So{" "}
          <Tex>{"P(B \\mid A)\\,P(A) = P(A \\mid B)\\,P(B)"}</Tex>, and dividing by <Tex>{"P(A)"}</Tex>, which is not 0,
          gives the theorem. The bottom line is the law of total probability with the two cases <Tex>{"B"}</Tex> and not{" "}
          <Tex>{"B"}</Tex>, both of positive chance unless <Tex>{"P(B) = 1"}</Tex>, when{" "}
          <Tex>{"P(A) = P(A \\mid B)"}</Tex> directly. ∎
        </p>
      </Proof>
      <Principle name="Prior, likelihood and posterior">
        <p>
          Read <Tex>{"B"}</Tex> as a cause and <Tex>{"A"}</Tex> as the evidence. <Tex>{"P(B)"}</Tex> is the prior, the
          chance of the cause before the evidence is seen; <Tex>{"P(A \\mid B)"}</Tex> is the likelihood, how readily
          the cause produces the evidence; and <Tex>{"P(B \\mid A)"}</Tex> is the posterior, the chance of the cause
          once the evidence is in. The posterior is the cause&rsquo;s share of all the ways the evidence can come about.
        </p>
      </Principle>
      <Example name="Which machine made a faulty bolt">
        <p>
          With the machines above, a faulty bolt came from Y with probability{" "}
          <Tex>
            {
              "P(\\text{Y} \\mid \\text{faulty}) = \\dfrac{0.05 \\times 0.4}{0.032} = \\dfrac{0.02}{0.032} = \\dfrac{5}{8}"
            }
          </Tex>
          . Y makes fewer bolts than X, but most of the faulty ones, so the evidence of a fault moves the chance of Y
          from a prior of 0.4 to a posterior of 0.625.
        </p>
      </Example>
      <Interactive name="Evidence as an area">
        <p className="text-body text-ink-secondary">
          Set the prior and the two chances of the evidence, and see the evidence as an area, split between the cause
          and everything else.
        </p>
        <BayesSquare />
      </Interactive>
      <Slot id="by-reverse" />

      <h2 className="text-h4">Why base rates matter</h2>
      <Example name="A rare condition">
        <p>
          1 person in 1,000 has a condition. A test is positive for 99 per cent of those who have it and for 2 per cent
          of those who do not. Picture 100,000 people: 100 have the condition and 99 of them test positive; 99,900 do
          not, and 1,998 of them test positive. Of the <Tex>{"99 + 1998 = 2097"}</Tex> positive tests, only 99 come from
          the condition, so <Tex>{"P(\\text{condition} \\mid \\text{positive}) = \\frac{99}{2097} \\approx 0.047"}</Tex>
          . The test is good, but the condition is so rare that the healthy people&rsquo;s few false alarms outnumber
          the true ones.
        </p>
      </Example>
      <Gap>
        <p>
          Ignoring the prior, the base rate, is the commonest slip in reasoning about evidence: it reads{" "}
          <Tex>{"P(\\text{positive} \\mid \\text{condition}) = 0.99"}</Tex> as if it were{" "}
          <Tex>{"P(\\text{condition} \\mid \\text{positive})"}</Tex>. The two are different numbers, here 0.99 and about
          0.05, and Bayes&rsquo; theorem is the bridge between them.
        </p>
      </Gap>
      <Principle name="More evidence">
        <p>
          A second piece of evidence updates the posterior again: today&rsquo;s posterior is tomorrow&rsquo;s prior.
          When the second test&rsquo;s chances of a positive, for those with the condition and for those without, are
          the same whatever the first test said, two positives in a row are one piece of evidence whose likelihoods
          multiply, <Tex>{"0.99^2"}</Tex> with the condition and <Tex>{"0.02^2"}</Tex> without, just as runs of
          independent trials do.
        </p>
      </Principle>
      <Check>
        <p>
          40 per cent of the email a filter sees is spam. The word &ldquo;prize&rdquo; appears in 10 per cent of spam
          and 1 per cent of other email. An email contains &ldquo;prize&rdquo;. Is it more or less likely than not to be
          spam, and by how much?
        </p>
        <Answer>
          <p>
            Far more likely. <Tex>{"P(\\text{prize}) = 0.1 \\times 0.4 + 0.01 \\times 0.6 = 0.04 + 0.006 = 0.046"}</Tex>
            , so <Tex>{"P(\\text{spam} \\mid \\text{prize}) = \\frac{0.04}{0.046} = \\frac{20}{23} \\approx 0.87"}</Tex>
            , up from a prior of 0.4.
          </p>
        </Answer>
      </Check>
      <Slot id="by-base" />
      <Slot id="by-prove" />

      <Next>
        <NextLesson id="py-shell">
          Back to Python, at a real terminal: the shell, where you move between folders and make, read, copy and delete
          files by typing commands.
        </NextLesson>
        <p>
          <strong className="font-medium">Logic and first proofs.</strong> The proofs so far have been written in words.
          The maths module after that looks at how arguments are built: statements, &ldquo;and&rdquo;, &ldquo;or&rdquo;,
          &ldquo;not&rdquo; and &ldquo;if&rdquo;, and when a conclusion really follows from what came before.
        </p>
        <p>
          <strong className="font-medium">Updating on evidence.</strong> A spam filter that weighs the words of an
          email, a model that weighs a prior belief against new data, and a classifier that reports how likely each
          label is given its input all rest on Bayes&rsquo; theorem: the chance of a cause given the evidence, from the
          chance of the evidence given each cause.
        </p>
      </Next>
    </>
  );
}
