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
import { ClosingIn } from "@/components/viz/lazy";

/** Sequences and series, lesson 5: limits of sequences, and sums to infinity. */
export default function Body() {
  return (
    <>
      <p>
        Some sequences run off for ever: 1, 2, 4, 8 grows past any number you name. Others settle: 1, ½, ⅓, ¼ gets
        closer and closer to 0 without ever reaching it. Saying exactly what &ldquo;closer and closer&rdquo; means is
        the first step into calculus, and it answers an old puzzle along the way: how infinitely many numbers can add up
        to something finite.
      </p>

      <h2 className="text-h4">Closing in</h2>
      <Definition term="Limit of a sequence">
        <p>
          A sequence <Tex>{"u_n"}</Tex> tends to the limit <Tex>{"L"}</Tex> if, for every tolerance{" "}
          <Tex>{"\\varepsilon > 0"}</Tex>, however small, there is a point after which every term is within{" "}
          <Tex>{"\\varepsilon"}</Tex> of <Tex>{"L"}</Tex>: <Tex>{"|u_n - L| < \\varepsilon"}</Tex> for all{" "}
          <Tex>{"n"}</Tex> from then on. We write <Tex>{"u_n \\to L"}</Tex>. A sequence with no limit diverges.
        </p>
      </Definition>
      <Example name="One over n">
        <p>
          <Tex>{"\\tfrac{1}{n} \\to 0"}</Tex>. For a tolerance of 0.001, <Tex>{"\\tfrac{1}{n} < 0.001"}</Tex> once{" "}
          <Tex>{"n > 1000"}</Tex>, so every term from <Tex>{"n = 1001"}</Tex> on is within it. Any smaller tolerance
          needs a later start, and always has one: for <Tex>{"\\varepsilon"}</Tex>, start after{" "}
          <Tex>{"n = \\tfrac{1}{\\varepsilon}"}</Tex>.
        </p>
      </Example>
      <Principle name="Limits of formulas">
        <p>
          <Tex>{"\\tfrac{1}{n} \\to 0"}</Tex>, and <Tex>{"r^n \\to 0"}</Tex> whenever <Tex>{"-1 < r < 1"}</Tex>: each
          step multiplies the size by the same factor <Tex>{"|r| < 1"}</Tex>, so some fixed number of steps at least
          halves it, and halving again and again passes below any tolerance. Limits add, multiply and divide as the
          terms do, dividing only when the bottom&rsquo;s limit is not 0, so <Tex>{"3 + \\tfrac{2}{n} \\to 3"}</Tex>.
          For a fraction of two linear expressions, divide top and bottom by <Tex>{"n"}</Tex>:{" "}
          <Tex>{"\\dfrac{6n + 1}{2n - 5} = \\dfrac{6 + 1/n}{2 - 5/n} \\to \\dfrac{6}{2} = 3"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Inside the band">
        <p className="text-body text-ink-secondary">
          Choose a sequence and a tolerance, and see from which term on every term stays inside the band round its
          limit.
        </p>
        <ClosingIn />
      </Interactive>
      <Gap>
        <p>
          A limit is about every term from some point on, not about one term landing close. <Tex>{"(-1)^n"}</Tex> hits 1
          again and again, yet has no limit, as it keeps leaving to visit <Tex>{"-1"}</Tex>. And a sequence need never
          equal its limit: no term of <Tex>{"\\tfrac{1}{n}"}</Tex> is 0.
        </p>
      </Gap>
      <Slot id="lm-tend" />
      <Check>
        <p>
          Does <Tex>{"u_n = \\dfrac{(-1)^n}{n}"}</Tex> have a limit? Give it, or say why not.
        </p>
        <Answer>
          <p>
            Yes, 0. Its sign keeps flipping, but its distance from 0 is <Tex>{"\\tfrac{1}{n}"}</Tex>, which falls below
            any tolerance and stays below it.
          </p>
        </Answer>
      </Check>
      <Slot id="lm-n" />

      <h2 className="text-h4">Settling by a rule</h2>
      <Principle name="A limit stays put">
        <p>
          If the terms of <Tex>{"u_{n+1} = f(u_n)"}</Tex> tend to <Tex>{"L"}</Tex>, then both sides tend to the same
          value, so <Tex>{"L = f(L)"}</Tex>. Solving that equation finds the limit without working out a single term.
        </p>
      </Principle>
      <Example name="Half and five more">
        <p>
          From <Tex>{"u_1 = 0"}</Tex>, <Tex>{"u_{n+1} = \\tfrac{1}{2}u_n + 5"}</Tex> gives 0, 5, 7.5, 8.75, 9.375 and
          on. If it settles, its limit solves <Tex>{"L = \\tfrac{1}{2}L + 5"}</Tex>, so <Tex>{"L = 10"}</Tex>: each step
          halves the gap to 10.
        </p>
      </Example>
      <Gap>
        <p>
          <Tex>{"L = f(L)"}</Tex> finds only what a limit must be, if there is one. From <Tex>{"u_1 = 0"}</Tex>, the
          rule <Tex>{"u_{n+1} = 2u_n - 5"}</Tex> gives <Tex>{"L = 5"}</Tex>, yet its terms 0, <Tex>{"-5"}</Tex>,{" "}
          <Tex>{"-15"}</Tex>, <Tex>{"-35"}</Tex> run off for ever. Show that the terms do close in, as the gap halving
          to 10 does above, before trusting the <Tex>{"L"}</Tex> it gives. The step from both sides to{" "}
          <Tex>{"L = f(L)"}</Tex> is sound for rules built from adding, multiplying, dividing and roots.
        </p>
      </Gap>
      <Slot id="lm-fixed" />

      <h2 className="text-h4">Sums to infinity</h2>
      <Theorem name="Sum of an infinite geometric series">
        <p>
          If <Tex>{"-1 < r < 1"}</Tex>, the sums of <Tex>{"a + ar + ar^2 + \\cdots"}</Tex> tend to{" "}
          <Tex>{"S_\\infty = \\dfrac{a}{1 - r}"}</Tex>. For any other ratio, with <Tex>{"a \\neq 0"}</Tex>, they have no
          limit.
        </p>
      </Theorem>
      <Proof>
        <p>
          The sum of the first <Tex>{"n"}</Tex> terms is <Tex>{"S_n = \\dfrac{a(1 - r^n)}{1 - r}"}</Tex>, which is{" "}
          <Tex>{"\\dfrac{a}{1 - r} - \\dfrac{a}{1 - r}\\,r^n"}</Tex>. When <Tex>{"-1 < r < 1"}</Tex>,{" "}
          <Tex>{"r^n \\to 0"}</Tex>, so the second part tends to 0 and <Tex>{"S_n \\to \\dfrac{a}{1 - r}"}</Tex>. For
          other ratios the terms themselves do not shrink to 0, so adding each one moves the sum by at least{" "}
          <Tex>{"|a|"}</Tex>, and it cannot settle.
        </p>
      </Proof>
      <Example name="Three, one, a third">
        <p>
          <Tex>{"3 + 1 + \\tfrac{1}{3} + \\tfrac{1}{9} + \\cdots"}</Tex> has <Tex>{"a = 3"}</Tex> and{" "}
          <Tex>{"r = \\tfrac{1}{3}"}</Tex>, so it adds up to <Tex>{"\\dfrac{3}{1 - 1/3} = 4.5"}</Tex>: the sums 3, 4,
          4.33, 4.44 close in on it.
        </p>
      </Example>
      <Example name="A recurring decimal">
        <p>
          <Tex>{"0.135135\\ldots = \\tfrac{135}{1000} + \\tfrac{135}{1000^2} + \\cdots"}</Tex>, a geometric series with{" "}
          <Tex>{"a = \\tfrac{135}{1000}"}</Tex> and <Tex>{"r = \\tfrac{1}{1000}"}</Tex>. Its sum is{" "}
          <Tex>{"\\dfrac{135/1000}{999/1000} = \\tfrac{135}{999} = \\tfrac{5}{37}"}</Tex>, which is why a block of
          digits repeating gives that block over as many nines.
        </p>
      </Example>
      <Gap>
        <p>
          Check the ratio before using the formula. With <Tex>{"r = 2"}</Tex> it gives{" "}
          <Tex>{"1 + 2 + 4 + \\cdots = -1"}</Tex>, which is nonsense: the sums grow without limit, and the series has no
          sum.
        </p>
      </Gap>
      <Slot id="is-sum" />
      <Check>
        <p>
          Add <Tex>{"2 - 1 + \\tfrac{1}{2} - \\tfrac{1}{4} + \\cdots"}</Tex> for ever.
        </p>
        <Answer>
          <p>
            <Tex>{"a = 2"}</Tex> and <Tex>{"r = -\\tfrac{1}{2}"}</Tex>, so the sum is{" "}
            <Tex>{"\\dfrac{2}{1 + 1/2} = \\tfrac{4}{3}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="is-decimal" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lm-prove" />

      <Next>
        <NextLesson id="py-pytest">
          Back to Python, and tests that check answers automatically, including answers that are only close: a float sum
          compared with its limit to within a tolerance, exactly as a limit is defined.
        </NextLesson>
        <p>
          <strong className="font-medium">Counting and chance.</strong> The maths module after that counts arrangements
          and choices, and turns counts into probabilities; infinite geometric series come back when a game can go on
          for ever, such as tossing a coin until the first head.
        </p>
        <p>
          <strong className="font-medium">Convergence in training.</strong> A training run is said to converge when its
          loss settles: from some step on, it stays within a small tolerance of a value. Momentum in an optimiser keeps
          a running sum of past gradients weighted by <Tex>{"\\beta^t"}</Tex>, a geometric series whose sum to infinity,{" "}
          <Tex>{"\\tfrac{1}{1 - \\beta}"}</Tex>, sets how far each step can reach.
        </p>
      </Next>
    </>
  );
}
