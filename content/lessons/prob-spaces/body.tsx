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
import { InclusionGrid } from "@/components/viz/lazy";

/** Probability, lesson 1: sample spaces, events and the axioms, and what follows from them. */
export default function Body() {
  return (
    <>
      <p>
        Counting equally likely outcomes measures the chance of a throw of dice. It cannot measure the chance that a
        coin tossed until it lands heads needs an even number of tosses, since there are infinitely many outcomes, nor
        the chance that a point picked at random from <Tex>{"[0, 1]"}</Tex> lands in <Tex>{"[0.2, 0.5]"}</Tex>, since
        each single point has chance 0. Kolmogorov put all of probability on three axioms. Every rule met so far, and
        every one in this module, follows from them.
      </p>

      <h2 className="text-h4">Sample spaces, events and the axioms</h2>
      <Definition term="Sample space and events">
        <p>
          The <em>sample space</em> <Tex>{"\\Omega"}</Tex> is the set of every outcome an experiment can have. An{" "}
          <em>event</em> is a set of outcomes, <Tex>{"A \\subseteq \\Omega"}</Tex>, and it happens when the outcome is
          in it. So <Tex>{"A \\cup B"}</Tex> is &ldquo;A or B&rdquo;, <Tex>{"A \\cap B"}</Tex> is &ldquo;A and B&rdquo;,{" "}
          <Tex>{"A^c = \\Omega \\setminus A"}</Tex> is &ldquo;not A&rdquo;, and <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex>{" "}
          are <em>disjoint</em> when <Tex>{"A \\cap B = \\emptyset"}</Tex>: they cannot both happen. The events form a
          collection that holds <Tex>{"\\Omega"}</Tex> and is closed under complements and countable unions; when{" "}
          <Tex>{"\\Omega"}</Tex> is finite or countable, every subset is an event.
        </p>
      </Definition>
      <Definition term="Probability">
        <p>
          A <em>probability</em> <Tex>{"P"}</Tex> gives each event a number, with
        </p>
        <TexBlock>
          {
            "\\text{(1) } P(A) \\ge 0, \\qquad \\text{(2) } P(\\Omega) = 1, \\qquad \\text{(3) } P\\Big(\\bigcup_{i=1}^{\\infty} A_i\\Big) = \\sum_{i=1}^{\\infty} P(A_i)"
          }
        </TexBlock>
        <p>
          for every sequence of pairwise disjoint events <Tex>{"A_1, A_2, \\dots"}</Tex>. Axiom (3) is{" "}
          <em>countable additivity</em>. The sample space, its events and <Tex>{"P"}</Tex> together are a{" "}
          <em>probability space</em>.
        </p>
      </Definition>
      <Theorem name="The empty event, and finitely many events">
        <p>
          <Tex>{"P(\\emptyset) = 0"}</Tex>, and for pairwise disjoint <Tex>{"A_1, \\dots, A_n"}</Tex>,{" "}
          <Tex>{"P(A_1 \\cup \\dots \\cup A_n) = P(A_1) + \\dots + P(A_n)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The sequence <Tex>{"\\emptyset, \\emptyset, \\dots"}</Tex> is pairwise disjoint with union{" "}
          <Tex>{"\\emptyset"}</Tex>, so by (3), <Tex>{"P(\\emptyset) = \\sum_{i \\ge 1} P(\\emptyset)"}</Tex>. A number
          that is not negative and equals the sum of infinitely many copies of itself is 0. For the second part, extend{" "}
          <Tex>{"A_1, \\dots, A_n"}</Tex> by <Tex>{"A_i = \\emptyset"}</Tex> for <Tex>{"i > n"}</Tex>: the sequence is
          still pairwise disjoint, with the same union, and the extra terms add 0.
        </p>
      </Proof>
      <Example name="Equally likely outcomes">
        <p>
          On a finite <Tex>{"\\Omega"}</Tex>, <Tex>{"P(A) = |A|/|\\Omega|"}</Tex> is a probability: counts are never
          negative, <Tex>{"|\\Omega|/|\\Omega| = 1"}</Tex>, and the count of a disjoint union is the sum of the counts.
          The rule from counting is one probability space among many. A loaded die is another: any weights{" "}
          <Tex>{"p_1, \\dots, p_6 \\ge 0"}</Tex> adding up to 1, with <Tex>{"P(A) = \\sum_{k \\in A} p_k"}</Tex>.
        </p>
      </Example>
      <Example name="Waiting for a head">
        <p>
          Toss a fair coin until it lands heads. The outcomes are the numbers of tosses,{" "}
          <Tex>{"\\Omega = \\{1, 2, 3, \\dots\\}"}</Tex>, with <Tex>{"P(\\{k\\}) = 2^{-k}"}</Tex>: the first{" "}
          <Tex>{"k - 1"}</Tex> tosses tails and the last heads. These add up to 1, a geometric series, and by countable
          additivity the chance of an even number of tosses is
        </p>
        <TexBlock>
          {
            "P(\\{2, 4, 6, \\dots\\}) = \\tfrac14 + \\tfrac1{16} + \\tfrac1{64} + \\cdots = \\frac{1/4}{1 - 1/4} = \\frac13."
          }
        </TexBlock>
      </Example>
      <Example name="A point in an interval">
        <p>
          Pick a point of <Tex>{"\\Omega = [0, 1]"}</Tex> uniformly: <Tex>{"P([a, b]) = b - a"}</Tex>. A single point
          lies in intervals as short as you like, so <Tex>{"P(\\{x\\}) = 0"}</Tex> for every <Tex>{"x"}</Tex>, and by
          countable additivity every countable set, the rationals among them, has probability 0. Yet{" "}
          <Tex>{"[0, 1]"}</Tex> is the union of its points: additivity reaches countable unions and no further, and the
          points of an interval cannot be listed in a sequence.
        </p>
      </Example>
      <Gap>
        <p>
          Probability 0 does not mean impossible: the point picked lands somewhere, and wherever it lands had chance 0.
          And the axioms add the probabilities of <em>disjoint</em> events only; for events that overlap, the rules
          below are needed.
        </p>
      </Gap>
      <Check>
        <p>
          A die is loaded so that the chance of each face is proportional to its number: face 3 is three times as likely
          as face 1. What is the chance of an even face?
        </p>
        <Answer>
          <p>
            The chances are <Tex>{"k/21"}</Tex>, since <Tex>{"1 + 2 + \\dots + 6 = 21"}</Tex> and they must add up to 1.
            So <Tex>{"P(\\text{even}) = (2 + 4 + 6)/21 = 4/7"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ps-axioms" />

      <h2 className="text-h4">What follows from the axioms</h2>
      <Theorem name="Complements and smaller events">
        <p>
          <Tex>{"P(A^c) = 1 - P(A)"}</Tex>. If <Tex>{"A \\subseteq B"}</Tex>, then{" "}
          <Tex>{"P(B \\setminus A) = P(B) - P(A)"}</Tex>, so <Tex>{"P(A) \\le P(B)"}</Tex>, and every probability is at
          most 1.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"A"}</Tex> and <Tex>{"A^c"}</Tex> are disjoint with union <Tex>{"\\Omega"}</Tex>, so{" "}
          <Tex>{"P(A) + P(A^c) = 1"}</Tex>. If <Tex>{"A \\subseteq B"}</Tex>, then <Tex>{"B"}</Tex> is the disjoint
          union of <Tex>{"A"}</Tex> and <Tex>{"B \\setminus A"}</Tex>, so <Tex>{"P(B) = P(A) + P(B \\setminus A)"}</Tex>
          , and <Tex>{"P(B \\setminus A) \\ge 0"}</Tex> gives <Tex>{"P(A) \\le P(B)"}</Tex>. Taking{" "}
          <Tex>{"B = \\Omega"}</Tex> gives <Tex>{"P(A) \\le 1"}</Tex>.
        </p>
      </Proof>
      <Theorem name="A union of two">
        <TexBlock>{"P(A \\cup B) = P(A) + P(B) - P(A \\cap B)."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"A \\cup B"}</Tex> is the disjoint union of <Tex>{"A"}</Tex> and <Tex>{"B \\setminus A"}</Tex>, and{" "}
          <Tex>{"B"}</Tex> is the disjoint union of <Tex>{"A \\cap B"}</Tex> and <Tex>{"B \\setminus A"}</Tex>. So{" "}
          <Tex>{"P(A \\cup B) = P(A) + P(B \\setminus A)"}</Tex> and{" "}
          <Tex>{"P(B \\setminus A) = P(B) - P(A \\cap B)"}</Tex>.
        </p>
      </Proof>
      <Principle name="Inclusion–exclusion">
        <p>
          For any events <Tex>{"A_1, \\dots, A_n"}</Tex>,
        </p>
        <TexBlock>
          {
            "P\\Big(\\bigcup_{i=1}^{n} A_i\\Big) = \\sum_{i} P(A_i) - \\sum_{i < j} P(A_i \\cap A_j) + \\sum_{i < j < k} P(A_i \\cap A_j \\cap A_k) - \\dots + (-1)^{n+1} P(A_1 \\cap \\dots \\cap A_n)."
          }
        </TexBlock>
        <p>
          An outcome in exactly <Tex>{"m \\ge 1"}</Tex> of the events is counted{" "}
          <Tex>{"\\binom{m}{1} - \\binom{m}{2} + \\dots \\pm \\binom{m}{m} = 1 - (1 - 1)^m = 1"}</Tex> time on the
          right, by the binomial theorem, and an outcome in none is not counted at all. For three events it reads{" "}
          <Tex>
            {
              "P(A \\cup B \\cup C) = P(A) + P(B) + P(C) - P(A \\cap B) - P(A \\cap C) - P(B \\cap C) + P(A \\cap B \\cap C)"
            }
          </Tex>
          .
        </p>
      </Principle>
      <Example name="Letters in the wrong envelopes">
        <p>
          <Tex>{"n"}</Tex> letters go at random into their <Tex>{"n"}</Tex> envelopes, one to each. Let{" "}
          <Tex>{"A_i"}</Tex> be the event that letter <Tex>{"i"}</Tex> reaches its own envelope. Any <Tex>{"k"}</Tex> of
          them all happen in <Tex>{"(n - k)!"}</Tex> of the <Tex>{"n!"}</Tex> orders, and there are{" "}
          <Tex>{"\\binom{n}{k}"}</Tex> ways to choose the <Tex>{"k"}</Tex>, so the terms of size <Tex>{"k"}</Tex> add up
          to <Tex>{"\\binom{n}{k}(n - k)!/n! = 1/k!"}</Tex>. The chance that some letter is in its own envelope is
        </p>
        <TexBlock>
          {
            "1 - \\frac{1}{2!} + \\frac{1}{3!} - \\dots \\pm \\frac{1}{n!} \\;\\longrightarrow\\; 1 - e^{-1} \\approx 0.632,"
          }
        </TexBlock>
        <p>which hardly changes between ten letters and a million.</p>
      </Example>
      <Theorem name="The union bound">
        <p>
          For any events <Tex>{"A_1, A_2, \\dots"}</Tex>, finitely or countably many,{" "}
          <Tex>{"P\\big(\\bigcup_i A_i\\big) \\le \\sum_i P(A_i)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"B_1 = A_1"}</Tex> and <Tex>{"B_i = A_i \\setminus (A_1 \\cup \\dots \\cup A_{i-1})"}</Tex>: the
          part of <Tex>{"A_i"}</Tex> not in an earlier event. The <Tex>{"B_i"}</Tex> are pairwise disjoint, have the
          same union as the <Tex>{"A_i"}</Tex>, since an outcome in some <Tex>{"A_i"}</Tex> lies in the{" "}
          <Tex>{"B_i"}</Tex> of the first of them, and <Tex>{"B_i \\subseteq A_i"}</Tex>. So{" "}
          <Tex>{"P(\\bigcup A_i) = \\sum P(B_i) \\le \\sum P(A_i)"}</Tex>, by countable additivity and then
          monotonicity.
        </p>
      </Proof>
      <p>
        The union bound needs nothing about how the events overlap, which is why it is everywhere in machine learning:
        if each of 1,000 safety checks fails with chance at most <Tex>{"10^{-5}"}</Tex>, then some check fails with
        chance at most <Tex>{"10^{-2}"}</Tex>, however the failures are linked. It is close when the events are rare and
        seldom overlap, and useless once the sum passes 1.
      </p>
      <Interactive name="Inclusion–exclusion grid">
        <p className="text-body text-ink-secondary">
          Choose three events on a throw of two dice, and add up inclusion–exclusion term by term: the singles, then the
          pairs taken away, then the triple put back. Compare the union counted directly, and the union bound.
        </p>
        <InclusionGrid />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"P(A \\cup B) = P(A) + P(B)"}</Tex> holds only when <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are disjoint.
          Disjoint is not independent: two disjoint events that can each happen are never independent, since once one
          happens the other cannot.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"P(A) = 0.7"}</Tex> and <Tex>{"P(B) = 0.6"}</Tex>. What are the smallest and the largest that{" "}
          <Tex>{"P(A \\cap B)"}</Tex> can be?
        </p>
        <Answer>
          <p>
            <Tex>{"P(A \\cap B) = 0.7 + 0.6 - P(A \\cup B)"}</Tex>, and <Tex>{"P(A \\cup B) \\le 1"}</Tex>, so{" "}
            <Tex>{"P(A \\cap B) \\ge 0.3"}</Tex>. And <Tex>{"A \\cap B \\subseteq B"}</Tex>, so it is at most{" "}
            <Tex>{"0.6"}</Tex>, reached when <Tex>{"B \\subseteq A"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ps-consequences" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ps-prove" />

      <Next>
        <NextLesson id="prob-discrete">
          Numbers measured on the outcome, such as the total of the dice or the number of tosses, are random variables.
          Their probabilities are summed up by a mass function and a CDF, and four families, Bernoulli, binomial,
          geometric and Poisson, cover most counts.
        </NextLesson>
        <p>
          <strong className="font-medium">Continuous probability.</strong> On an interval, probabilities come from
          integrating a density, and countable additivity is what lets a probability be a limit: of the chances of
          shorter and shorter intervals, or of more and more trials.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> The union bound is how a guarantee for one model is
          made to hold for every model in a family at once, the first step of every generalisation bound, and how
          failure chances of many independent checks are added up.
        </p>
      </Next>
    </>
  );
}
