import { Answer, Check, Example, Gap, Interactive, Next, Principle, Proof, Theorem } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { ChoiceGrid } from "@/components/viz/lazy";

/** Counting and chance, lesson 1: the product rule and the sum rule. */
export default function Body() {
  return (
    <>
      <p>
        How many four-digit PINs are there? Listing them would take hours, and listing is where mistakes creep in. Most
        counting is done without listing anything, by seeing how the things to be counted are built, choice by choice.
        Two rules do almost all of it.
      </p>

      <h2 className="text-h4">One choice after another</h2>
      <Principle name="The product rule">
        <p>
          If a first choice can be made in <Tex>{"a"}</Tex> ways and then, however it was made, a second in{" "}
          <Tex>{"b"}</Tex> ways, the two together can be made in <Tex>{"a \\times b"}</Tex> ways. The same holds for any
          number of choices in a row: multiply. In particular, <Tex>{"k"}</Tex> choices, each from the same{" "}
          <Tex>{"n"}</Tex> options with repeats allowed, can be made in <Tex>{"n^k"}</Tex> ways.
        </p>
      </Principle>
      <Example name="PINs and outfits">
        <p>
          A four-digit PIN is four choices from the ten digits, so there are <Tex>{"10^4 = 10\\,000"}</Tex>, from 0000
          to 9999. Three shirts, four pairs of trousers and two pairs of shoes make{" "}
          <Tex>{"3 \\times 4 \\times 2 = 24"}</Tex> outfits.
        </p>
      </Example>
      <Interactive name="Rows of outfits">
        <p className="text-body text-ink-secondary">
          Choose how many shirts and pairs of trousers there are, and whether you pick one of each or just one thing.
          Watch the grid of outfits grow a row at a time.
        </p>
        <ChoiceGrid />
      </Interactive>
      <Gap>
        <p>
          &ldquo;However the first was made&rdquo; matters. A four-digit number from 1000 to 9999 cannot start with 0,
          so it is <Tex>{"9 \\times 10 \\times 10 \\times 10 = 9000"}</Tex>, not <Tex>{"10^4"}</Tex>. And with no digit
          repeated, the second digit has 9 choices whichever the first was: the choices left change, but their number
          does not, so the rule still applies. When a choice is restricted, make it first.
        </p>
      </Gap>
      <Slot id="cp-product" />
      <Theorem name="Subsets">
        <p>
          A set of <Tex>{"n"}</Tex> things has <Tex>{"2^n"}</Tex> subsets, the empty set and the whole set included.
        </p>
      </Theorem>
      <Proof>
        <p>
          A subset is made by deciding, for each of the <Tex>{"n"}</Tex> things in turn, whether it is in or out: two
          ways each time, whatever was decided before. Each list of decisions gives a different subset, and every subset
          comes from one list. By the product rule there are <Tex>{"2 \\times 2 \\times \\cdots \\times 2 = 2^n"}</Tex>{" "}
          lists, so <Tex>{"2^n"}</Tex> subsets.
        </p>
      </Proof>
      <Slot id="cp-codes" />

      <h2 className="text-h4">Cases that cannot overlap</h2>
      <Principle name="The sum rule">
        <p>
          If the things to be counted split into cases, and nothing is in two cases at once, the count is the sum of the
          cases&rsquo; counts. Passwords of one, two or three letters from A to Z, letters repeating allowed, are{" "}
          <Tex>{"26 + 26^2 + 26^3 = 18\\,278"}</Tex>, as a password has exactly one length.
        </p>
      </Principle>
      <Example name="Counting what is left out">
        <p>
          Every PIN either has a 7 in it or has none, never both, so the PINs with at least one 7 are all PINs less
          those with no 7. A PIN with no 7 is four choices from nine digits:{" "}
          <Tex>{"10^4 - 9^4 = 10\\,000 - 6561 = 3439"}</Tex>. Counting &ldquo;at least one&rdquo; directly would need a
          case for one 7, two 7s, three and four.
        </p>
      </Example>
      <Gap>
        <p>
          Cases that overlap are counted twice. The numbers from 1 to 20 divisible by 2 or by 5 are not{" "}
          <Tex>{"10 + 4"}</Tex>: 10 and 20 are in both lists. Split them so they cannot overlap, as divisible by 2, or
          divisible by 5 and odd: <Tex>{"10 + 2 = 12"}</Tex>. This module comes back to overlaps when it turns counts
          into chances.
        </p>
      </Gap>
      <Slot id="cp-sum" />
      <Check>
        <p>
          A bank refuses two kinds of four-digit PIN as too easy to guess: the same digit four times, such as 3333, and
          four digits climbing by one, such as 4567. How many PINs does it allow?
        </p>
        <Answer>
          <p>
            There are 10 PINs of one digit repeated and 7 that climb, 0123 up to 6789. No PIN is both, so the sum rule
            gives <Tex>{"10 + 7 = 17"}</Tex> refused, and <Tex>{"10\\,000 - 17 = 9983"}</Tex> allowed.
          </p>
        </Answer>
      </Check>
      <Slot id="cp-complement" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cp-prove" />

      <Next>
        <NextLesson id="cnt-arrange">
          Choices that use things up, such as putting people in a queue, are the product rule with one fewer option each
          time, <Tex>{"n \\times (n - 1) \\times \\cdots"}</Tex>: factorials.
        </NextLesson>
        <p>
          <strong className="font-medium">Choosing and chance.</strong> Counting a group chosen without order, and then
          dividing one count by another to get a probability, both rest on these two rules.
        </p>
        <p>
          <strong className="font-medium">Sequences of tokens.</strong> A language model that writes from a vocabulary
          of 50,000 tokens could write <Tex>{"50\\,000^L"}</Tex> sequences of length <Tex>{"L"}</Tex>, a number past any
          list, which is why a model has to learn which few are likely rather than check them all.
        </p>
      </Next>
    </>
  );
}
