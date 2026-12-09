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
import { DiceUnion } from "@/components/viz/lazy";

/** Counting and chance, lesson 4: probability by counting equally likely outcomes. */
export default function Body() {
  return (
    <>
      <p>
        A fair die is as likely to land on any face as on any other. That symmetry is what lets a chance be measured by
        counting: an even number is three faces of the six, so it comes up half the time in the long run. Everything in
        this lesson rests on outcomes that are equally likely, and on counting them.
      </p>

      <h2 className="text-h4">Counting the outcomes</h2>
      <Definition term="Outcomes and events">
        <p>
          An experiment, such as throwing a die, has a set of possible outcomes, called its sample space{" "}
          <Tex>{"S"}</Tex>. An event is a set of outcomes, a subset of <Tex>{"S"}</Tex>: &ldquo;an even number&rdquo; is
          the event <Tex>{"\\{2, 4, 6\\}"}</Tex>. An event happens when the outcome is in it.
        </p>
      </Definition>
      <Principle name="Equally likely outcomes">
        <p>
          When every outcome in a finite sample space is as likely as every other, the probability of an event{" "}
          <Tex>{"A"}</Tex> is <Tex>{"P(A) = \\dfrac{|A|}{|S|}"}</Tex>, the number of outcomes in <Tex>{"A"}</Tex> over
          the number in <Tex>{"S"}</Tex>. So <Tex>{"0 \\le P(A) \\le 1"}</Tex>: an event with no outcomes in it has
          probability 0, and the event <Tex>{"S"}</Tex> itself, which always happens, has probability 1.
        </p>
      </Principle>
      <Example name="Two dice">
        <p>
          Throw a red die and a blue die. The 36 pairs (red, blue), from (1, 1) to (6, 6), are equally likely. A total
          of 7 comes from (1, 6), (2, 5), (3, 4), (4, 3), (5, 2) and (6, 1), so{" "}
          <Tex>{"P(\\text{total } 7) = \\frac{6}{36} = \\frac{1}{6}"}</Tex>. A total of 2 comes only from (1, 1), so its
          probability is <Tex>{"\\frac{1}{36}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The outcomes must be equally likely before they are counted. The totals of two dice, 2 to 12, are eleven
          outcomes, but a total of 2 does not come up one time in eleven: it needs a double one, while a 7 can be made
          six ways. Count the throws, not the totals. In the same way, two coins can show no heads, one or two, yet one
          head, made by HT or TH, is twice as likely as two.
        </p>
      </Gap>
      <Slot id="ch-equal" />
      <Example name="Drawing without looking">
        <p>
          A drawer holds 5 black socks and 3 white ones, and two are taken out without looking, so every pair of the 8
          socks is equally likely. There are <Tex>{"\\binom{8}{2} = 28"}</Tex> pairs, and{" "}
          <Tex>{"\\binom{5}{2} = 10"}</Tex> of them are both black:{" "}
          <Tex>{"P(\\text{both black}) = \\frac{10}{28} = \\frac{5}{14}"}</Tex>. Count the same kind of thing above and
          below the line: here, pairs with no order over pairs with no order.
        </p>
      </Example>
      <Slot id="ch-count" />
      <Principle name="The complement rule">
        <p>
          The event &ldquo;not <Tex>{"A"}</Tex>&rdquo; happens exactly when <Tex>{"A"}</Tex> does not, and{" "}
          <Tex>{"P(\\text{not } A) = 1 - P(A)"}</Tex>. It turns a question about &ldquo;at least one&rdquo;, which has
          many cases, into a question about &ldquo;none&rdquo;, which has one.
        </p>
      </Principle>
      <Example name="At least one six">
        <p>
          A die thrown four times has <Tex>{"6^4 = 1296"}</Tex> equally likely results, and <Tex>{"5^4 = 625"}</Tex> of
          them have no six. So <Tex>{"P(\\text{at least one six}) = 1 - \\frac{625}{1296} = \\frac{671}{1296}"}</Tex>, a
          little over a half.
        </p>
      </Example>
      <Slot id="ch-not" />

      <h2 className="text-h4">Either or both</h2>
      <Theorem name="Adding chances">
        <p>
          For any events <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex>,{" "}
          <Tex>{"P(A \\text{ or } B) = P(A) + P(B) - P(A \\text{ and } B)"}</Tex>, where &ldquo;<Tex>{"A"}</Tex> or{" "}
          <Tex>{"B"}</Tex>&rdquo; means that at least one of them happens. When <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex>{" "}
          cannot both happen, the last term is 0 and the chances simply add.
        </p>
      </Theorem>
      <Proof>
        <p>
          Adding <Tex>{"|A|"}</Tex> and <Tex>{"|B|"}</Tex> counts an outcome that is in both twice and every other
          outcome in either once. Taking away <Tex>{"|A \\text{ and } B|"}</Tex> leaves each counted once, so{" "}
          <Tex>{"|A \\text{ or } B| = |A| + |B| - |A \\text{ and } B|"}</Tex>. Dividing through by <Tex>{"|S|"}</Tex>{" "}
          gives the rule for probabilities.
        </p>
      </Proof>
      <Interactive name="Two events on two dice">
        <p className="text-body text-ink-secondary">
          Pick two events on a throw of two dice and see which of the 36 throws are in each, in both, and in either.
        </p>
        <DiceUnion />
      </Interactive>
      <Example name="A total of 7, or a six">
        <p>
          Six throws total 7 and eleven have at least one six, and two throws, (1, 6) and (6, 1), do both. So{" "}
          <Tex>{"P(\\text{total 7 or a six}) = \\frac{6 + 11 - 2}{36} = \\frac{15}{36} = \\frac{5}{12}"}</Tex>, not{" "}
          <Tex>{"\\frac{17}{36}"}</Tex>.
        </p>
      </Example>
      <Slot id="ch-union" />
      <Check>
        <p>One card is dealt from a well shuffled pack. What is the chance that it is a king or a heart?</p>
        <Answer>
          <p>
            There are 4 kings and 13 hearts, and one card, the king of hearts, is both:{" "}
            <Tex>{"\\frac{4 + 13 - 1}{52} = \\frac{16}{52} = \\frac{4}{13}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ch-prove" />

      <Next>
        <NextLesson id="prob-conditional">
          Learning that one event has happened leaves fewer outcomes possible, and changes the chances of the others:
          the chance of <Tex>{"A"}</Tex> given <Tex>{"B"}</Tex>. Events whose chances it leaves alone are independent.
        </NextLesson>
        <p>
          <strong className="font-medium">Chance in a model.</strong> A language model, at every step, gives each token
          in its vocabulary a probability of coming next. Like the chances here, each is between 0 and 1, and over the
          whole vocabulary, a sample space of tens of thousands of tokens, they add up to 1.
        </p>
      </Next>
    </>
  );
}
