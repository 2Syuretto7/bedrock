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
import { OrderMaker } from "@/components/viz/lazy";

/** Counting and chance, lesson 2: factorials and permutations. */
export default function Body() {
  return (
    <>
      <p>
        In how many orders can five people stand in a queue? Each order is a string of choices, so the product rule
        counts them, but with a twist: once someone is placed, they cannot be placed again, so every choice has one
        option fewer than the last.
      </p>

      <h2 className="text-h4">Everything in order</h2>
      <Definition term="Factorial">
        <p>
          For a whole number <Tex>{"n \\ge 1"}</Tex>,{" "}
          <Tex>{"n! = n \\times (n - 1) \\times \\cdots \\times 2 \\times 1"}</Tex>, read &ldquo;<Tex>{"n"}</Tex>{" "}
          factorial&rdquo;. So <Tex>{"5! = 120"}</Tex>. And <Tex>{"0! = 1"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Arranging n things">
        <p>
          <Tex>{"n"}</Tex> different things can be put in order in <Tex>{"n!"}</Tex> ways.
        </p>
      </Theorem>
      <Proof>
        <p>
          Fill the places one at a time. The first can take any of the <Tex>{"n"}</Tex> things. Whichever went first,
          the second can take any of the <Tex>{"n - 1"}</Tex> left, the third any of the <Tex>{"n - 2"}</Tex> left, and
          the last whatever single thing remains. By the product rule there are{" "}
          <Tex>{"n \\times (n - 1) \\times \\cdots \\times 1 = n!"}</Tex> orders.
        </p>
      </Proof>
      <Example name="A queue and a deck">
        <p>
          Five people make <Tex>{"5! = 120"}</Tex> queues. A deck of 52 cards can be shuffled into{" "}
          <Tex>{"52! \\approx 8.07 \\times 10^{67}"}</Tex> orders, so every well-shuffled deck is almost surely in an
          order no deck has ever been in.
        </p>
      </Example>
      <Principle name="Each factorial from the last">
        <p>
          <Tex>{"n! = n \\times (n - 1)!"}</Tex>, which makes ratios quick:{" "}
          <Tex>{"\\dfrac{9!}{7!} = 9 \\times 8 = 72"}</Tex>. Setting <Tex>{"0! = 1"}</Tex> keeps the rule true at{" "}
          <Tex>{"n = 1"}</Tex>, as <Tex>{"1! = 1 \\times 0!"}</Tex>, and agrees with counting: there is exactly one way
          to put nothing in order.
        </p>
      </Principle>
      <Example name="Zeros at the end of 200!">
        <p>
          Every zero at the end of a number is a factor <Tex>{"10 = 2 \\times 5"}</Tex>. In <Tex>{"200!"}</Tex> the even
          numbers bring far more 2s than the multiples of 5 bring 5s, so the 5s decide. Of the numbers 1 to 200, 40 are
          multiples of 5; 8 of those are multiples of 25 and bring a second 5, and 1, which is 125, brings a third. So{" "}
          <Tex>{"200!"}</Tex> ends in <Tex>{"40 + 8 + 1 = 49"}</Tex> zeros.
        </p>
      </Example>
      <Slot id="ca-factorial" />

      <h2 className="text-h4">Filling some of the places</h2>
      <Theorem name="Permutations">
        <p>
          The first <Tex>{"k"}</Tex> places can be filled in order from <Tex>{"n"}</Tex> different things in{" "}
          <Tex>{"n \\times (n - 1) \\times \\cdots \\times (n - k + 1) = \\dfrac{n!}{(n - k)!}"}</Tex> ways.
        </p>
      </Theorem>
      <Proof>
        <p>
          The product rule gives the <Tex>{"k"}</Tex> factors, one fewer each time. Multiplying them by{" "}
          <Tex>{"(n - k)!"}</Tex>, the rest of the factors down to 1, makes <Tex>{"n!"}</Tex>, so their product is{" "}
          <Tex>{"\\dfrac{n!}{(n - k)!}"}</Tex>.
        </p>
      </Proof>
      <Interactive name="Filling the places">
        <p className="text-body text-ink-secondary">
          Choose how many letters there are and how many places to fill, and watch the count build one factor at a time
          beside the arrangements themselves.
        </p>
        <OrderMaker />
      </Interactive>
      <Example name="Medals">
        <p>
          Gold, silver and bronze among 8 runners: <Tex>{"8 \\times 7 \\times 6 = \\dfrac{8!}{5!} = 336"}</Tex> ways.
          The order matters, as gold to Ana and silver to Ben is not the same result as the other way round.
        </p>
      </Example>
      <Gap>
        <p>
          Use a permutation only when order matters. Three medals are an order; a team of three is not, and counting it
          with <Tex>{"8 \\times 7 \\times 6"}</Tex> counts every team six times, once for each order of its members.
          Choosing without order comes next lesson.
        </p>
      </Gap>
      <Slot id="ca-perm" />
      <Example name="Two who stand together">
        <p>
          Five people queue, and Ana and Ben insist on standing next to each other. Tie them into one block: four things
          to order, <Tex>{"4! = 24"}</Tex>, and the block itself either way round, so <Tex>{"2 \\times 24 = 48"}</Tex>.
          Every queue has them together or apart, so the queues with them apart are <Tex>{"120 - 48 = 72"}</Tex>.
        </p>
      </Example>
      <Slot id="ca-block" />

      <h2 className="text-h4">When some things are alike</h2>
      <Principle name="Dividing out the look-alikes">
        <p>
          If <Tex>{"n"}</Tex> things include <Tex>{"a"}</Tex> that are alike, <Tex>{"b"}</Tex> alike of another kind,
          and so on, they can be put in <Tex>{"\\dfrac{n!}{a!\\,b!\\cdots}"}</Tex> different-looking orders. Label the
          alike things to make them different, and there are <Tex>{"n!"}</Tex> orders. Each order you can see comes from{" "}
          <Tex>{"a!"}</Tex> labelled ones that differ only in the order of the first kind, times <Tex>{"b!"}</Tex> for
          the second, and so on.
        </p>
      </Principle>
      <Example name="LEVEL">
        <p>
          LEVEL has two Ls and two Es among its five letters, so it has{" "}
          <Tex>{"\\dfrac{5!}{2!\\,2!} = \\dfrac{120}{4} = 30"}</Tex> different arrangements.
        </p>
      </Example>
      <Slot id="ca-alike" />
      <Check>
        <p>Write the six letters of BANANA in a row, in any order. How many different rows can you get?</p>
        <Answer>
          <p>
            Six letters with three As and two Ns: <Tex>{"\\dfrac{6!}{3!\\,2!} = \\dfrac{720}{12} = 60"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ca-prove" />

      <Next>
        <NextLesson id="cnt-choose">
          A team of <Tex>{"k"}</Tex> from <Tex>{"n"}</Tex> is a permutation with the order thrown away: divide by the{" "}
          <Tex>{"k!"}</Tex> orders of each team. That gives the numbers of Pascal&rsquo;s triangle.
        </NextLesson>
        <p>
          <strong className="font-medium">Order in a model.</strong> Attention, the heart of a transformer, has no sense
          of order of its own: shuffle the tokens, and without a signal of position each token&rsquo;s result is just
          what it was, moved along with it, so the model cannot tell which of the <Tex>{"n!"}</Tex> orders it was given.
          That is why models add the position of each token to what attention sees.
        </p>
      </Next>
    </>
  );
}
