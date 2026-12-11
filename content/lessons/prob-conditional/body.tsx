import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { DiceGiven } from "@/components/viz/lazy";

/** Counting and chance, lesson 5: conditional probability and independence. */
export default function Body() {
  return (
    <>
      <p>
        Two dice are thrown out of sight, and a friend tells you the first one shows a 6. A total of at least 10 had a
        chance of <Tex>{"\\frac{6}{36}"}</Tex>, but now only six throws are possible, (6, 1) to (6, 6), and three of
        them, (6, 4), (6, 5) and (6, 6), total 10 or more. Knowing something changes the chances, and this lesson is
        about how.
      </p>

      <h2 className="text-h4">Knowing that B happened</h2>
      <Definition term="Conditional probability">
        <p>
          For events <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> with <Tex>{"P(B) > 0"}</Tex>, the probability of{" "}
          <Tex>{"A"}</Tex> given <Tex>{"B"}</Tex> is <Tex>{"P(A \\mid B) = \\dfrac{P(A \\text{ and } B)}{P(B)}"}</Tex>.
          With equally likely outcomes it is <Tex>{"\\dfrac{|A \\text{ and } B|}{|B|}"}</Tex>: the outcomes in{" "}
          <Tex>{"B"}</Tex> become the whole sample space, still equally likely, and <Tex>{"A"}</Tex> is counted among
          them.
        </p>
      </Definition>
      <Example name="The first die is a 6">
        <p>
          With <Tex>{"A"}</Tex> a total of at least 10 and <Tex>{"B"}</Tex> a 6 on the first die,{" "}
          <Tex>{"P(A \\mid B) = \\frac{3/36}{6/36} = \\frac{3}{6} = \\frac{1}{2}"}</Tex>, three times the{" "}
          <Tex>{"\\frac{1}{6}"}</Tex> it was with nothing known.
        </p>
      </Example>
      <Interactive name="Told that B happened">
        <p className="text-body text-ink-secondary">
          Pick an event A and the event B you are told has happened, and see which throws are left and how many of them
          are in A.
        </p>
        <DiceGiven />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"P(A \\mid B)"}</Tex> and <Tex>{"P(B \\mid A)"}</Tex> are different questions. Every throw totalling 12
          has a 6 on the first die, so <Tex>{"P(\\text{first is } 6 \\mid \\text{total } 12) = 1"}</Tex>, but only one
          throw in six with a 6 first totals 12, so{" "}
          <Tex>{"P(\\text{total } 12 \\mid \\text{first is } 6) = \\frac{1}{6}"}</Tex>. Mixing the two up is among the
          commonest mistakes in reasoning about evidence.
        </p>
      </Gap>
      <Slot id="cd-given" />
      <Principle name="The multiplication rule">
        <p>
          Multiplying the definition through by <Tex>{"P(B)"}</Tex> gives{" "}
          <Tex>{"P(A \\text{ and } B) = P(B) \\times P(A \\mid B)"}</Tex>: for both to happen, <Tex>{"B"}</Tex> must
          happen, and then <Tex>{"A"}</Tex> must happen given that it has. Two cards dealt without being put back are
          both aces with probability <Tex>{"\\frac{4}{52} \\times \\frac{3}{51} = \\frac{1}{221}"}</Tex>, as after one
          ace only 3 aces are left among 51 cards.
        </p>
      </Principle>
      <Example name="A tree of chances">
        <p>
          Machine X makes 60 per cent of a factory&rsquo;s bolts, and 2 per cent of them are faulty; machine Y makes the
          other 40 per cent, and 5 per cent of those are faulty. Draw a branch for each machine and, from each, a branch
          for faulty or not, each marked with its chance given the branch before it. Multiply along a branch to reach
          its end: a bolt is from Y and faulty with probability <Tex>{"0.4 \\times 0.05 = 0.02"}</Tex>, and from X and
          faulty with probability <Tex>{"0.6 \\times 0.02 = 0.012"}</Tex>. A tree can have more stages, each chance
          given everything before it, and the chance of an end is still the product along its branch: three hearts dealt
          in a row have chance <Tex>{"\\frac{13}{52} \\times \\frac{12}{51} \\times \\frac{11}{50}"}</Tex>. Adding the
          ends of a tree, and turning its chances round, come in Reversing a condition: Bayes&rsquo; theorem.
        </p>
      </Example>
      <Slot id="cd-multiply" />

      <h2 className="text-h4">Independent events</h2>
      <Definition term="Independent events">
        <p>
          Events <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are independent when{" "}
          <Tex>{"P(A \\text{ and } B) = P(A) \\times P(B)"}</Tex>. When <Tex>{"P(B) > 0"}</Tex> this is the same as{" "}
          <Tex>{"P(A \\mid B) = P(A)"}</Tex>: knowing that <Tex>{"B"}</Tex> happened leaves the chance of{" "}
          <Tex>{"A"}</Tex> as it was.
        </p>
      </Definition>
      <Example name="Dice that do not talk to each other">
        <p>
          An even number on the first die and a 6 on the second happen together in 3 of the 36 throws, and{" "}
          <Tex>{"\\frac{3}{36} = \\frac{1}{2} \\times \\frac{1}{6}"}</Tex>, so they are independent. A double and a
          total of 7 are not: they never happen together, yet each has a chance of <Tex>{"\\frac{1}{6}"}</Tex>, and{" "}
          <Tex>{"0 \\ne \\frac{1}{36}"}</Tex>.
        </p>
      </Example>
      <Principle name="Repeated trials">
        <p>
          Separate throws of a die, tosses of a coin or spins of a spinner are independent, so the chance of a whole run
          of results is the product of their chances. A die thrown <Tex>{"n"}</Tex> times shows no six with probability{" "}
          <Tex>{"\\left(\\frac{5}{6}\\right)^n"}</Tex>, which tends to 0 as <Tex>{"n"}</Tex> grows: throw long enough
          and a six is all but certain. A fair coin tossed <Tex>{"n"}</Tex> times gives each of its <Tex>{"2^n"}</Tex>{" "}
          runs of heads and tails with the same chance, so exactly <Tex>{"k"}</Tex> heads has probability{" "}
          <Tex>{"\\binom{n}{k} \\big/ 2^n"}</Tex>: row <Tex>{"n"}</Tex> of Pascal&rsquo;s triangle, shared out over{" "}
          <Tex>{"2^n"}</Tex>. A trial with any chance of success, not only a half, is the next lesson&rsquo;s subject.
        </p>
      </Principle>
      <Example name="Waiting for a six">
        <p>
          The first six comes on throw <Tex>{"n"}</Tex> when the first <Tex>{"n - 1"}</Tex> throws miss and throw{" "}
          <Tex>{"n"}</Tex> hits: <Tex>{"\\left(\\frac{5}{6}\\right)^{n-1} \\times \\frac{1}{6}"}</Tex>. These chances,
          for <Tex>{"n = 1, 2, 3"}</Tex> and on, form a geometric series with first term <Tex>{"\\frac{1}{6}"}</Tex> and
          ratio <Tex>{"\\frac{5}{6}"}</Tex>, whose sum is <Tex>{"\\dfrac{1/6}{1 - 5/6} = 1"}</Tex>: the six is sure to
          come in the end.
        </p>
      </Example>
      <Gap>
        <p>
          Independent is not the same as &ldquo;cannot both happen&rdquo;; the two are close to opposites. And a run of
          results does not change the next one: after five heads in a row a fair coin has no memory, and the next toss
          is still a head with probability <Tex>{"\\frac{1}{2}"}</Tex>.
        </p>
      </Gap>
      <Slot id="cd-independent" />
      <Check>
        <p>
          Two fair dice are thrown. Are the events &ldquo;the first die shows an even number&rdquo; and &ldquo;the total
          is 7&rdquo; independent?
        </p>
        <Answer>
          <p>
            Yes. The first is <Tex>{"\\frac{1}{2}"}</Tex> and the second <Tex>{"\\frac{6}{36} = \\frac{1}{6}"}</Tex>.
            Both happen in 3 of the 36 throws, (2, 5), (4, 3) and (6, 1), and{" "}
            <Tex>{"\\frac{3}{36} = \\frac{1}{12} = \\frac{1}{2} \\times \\frac{1}{6}"}</Tex>. Whatever the first die
            shows, exactly one face of the second makes the total 7, so knowing the first changes nothing.
          </p>
        </Answer>
      </Check>
      <Slot id="cd-prove" />

      <Next>
        <NextLesson id="prob-trials">
          Repeated trials and expected value: the chance of exactly k successes in n independent trials, whatever the
          chance of each, and the long-run average of a game or a count.
        </NextLesson>
        <p>
          <strong className="font-medium">Conditional chance in a model.</strong> A language model writes a sentence one
          token at a time, each chosen given all the tokens before it. The chance of the whole sentence is the
          multiplication rule applied again and again: the chance of the first token, times the chance of the second
          given the first, and so on to the end.
        </p>
      </Next>
    </>
  );
}
