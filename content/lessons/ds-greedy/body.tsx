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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { IntervalPicker } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 12: greedy algorithms, and exchange arguments that prove them right. */
export default function Body() {
  return (
    <>
      <p>
        Weighted graphs, the last lesson, ended with three algorithms that each take the choice that looks best at the
        moment and never go back on it: Dijkstra&rsquo;s nearest vertex, Prim&rsquo;s lightest edge out of the tree, and
        Kruskal&rsquo;s lightest edge that union&ndash;find says joins two separate groups. That habit has a name, and
        it is worth knowing when it can be trusted.
      </p>
      <Definition term="Greedy algorithm">
        <p>
          A greedy algorithm builds its answer one choice at a time, each time taking the choice that looks best by some
          simple rule, and never undoing a choice once made. It is usually fast, often one sort and one pass, but it is
          right only when its rule is, and many rules that sound right are not.
        </p>
      </Definition>

      <h2 className="text-h4">Scheduling meetings</h2>
      <p>
        One room, many meetings, each with a start and an end: keep as many meetings as possible with no two at once. A
        meeting may start the moment another ends. The rule that works is to take the meeting that <em>ends first</em>,
        then the one that ends first among those starting after it, and so on: it leaves the room free as early as
        possible for whatever comes next.
      </p>
      <CodeBlock>{`def most_meetings(meetings):  # a list of (start, end) pairs
    kept = []
    free_from = float("-inf")
    for start, end in sorted(meetings, key=lambda m: m[1]):
        if start >= free_from:
            kept.append((start, end))
            free_from = end
    return kept`}</CodeBlock>
      <p>
        Sorting takes time in proportion to <Tex>{"n \\log n"}</Tex> and the pass after it <Tex>{"n"}</Tex>. Other rules
        sound just as sensible: the meeting that starts first, or the shortest one, which uses the least of the room.
      </p>
      <Interactive name="Three rules for one room">
        <p className="text-body text-ink-secondary">
          Run each rule on the same six meetings. Earliest start grabs a long meeting that blocks the room all morning,
          and shortest first takes a short meeting that straddles two others; only earliest finish keeps four.
        </p>
        <IntervalPicker />
      </Interactive>
      <Check>
        <p>
          The meetings are 0 to 10, 1 to 2 and 3 to 4. How many does earliest start keep, and how many does earliest
          finish keep?
        </p>
        <Answer>
          <p>
            Earliest start keeps 0 to 10 and then nothing else fits: one meeting. Earliest finish keeps 1 to 2 and 3 to
            4, and drops 0 to 10: two.
          </p>
        </Answer>
      </Check>
      <Slot id="gr-intervals" />

      <Principle name="More greedy rules that work">
        <p>
          <strong className="font-medium">The fewest rooms.</strong> To hold every meeting in as few rooms as possible,
          take the meetings by start time and put each in a room that has come free, opening a new room only when none
          has. It uses as many rooms as the most meetings that are ever going on at one moment, and no plan can use
          fewer.
        </p>
        <p>
          <strong className="font-medium">Change in coins.</strong> With coins of 1, 2, 5, 10, 20 and 50, giving the
          largest coin that fits, again and again, uses the fewest coins: 87 is 50, 20, 10, 5 and 2.
        </p>
        <p>
          <strong className="font-medium">A knapsack that takes fractions.</strong> To carry the most value in a bag
          that holds a set weight, when any part of an item can be taken, as with rice or gold dust, take items in order
          of value per kilogram, highest first, and as much of the last as fits.
        </p>
        <p>
          <strong className="font-medium">Best fit.</strong> To pack parcels into vans, put each parcel in the van with
          the least space left that still holds it. A balanced search tree of the vans&rsquo; free space finds that van
          as the successor of the parcel&rsquo;s size, so each parcel takes time in proportion to <Tex>{"\\log n"}</Tex>{" "}
          rather than a scan of every van. Best fit is quick and usually good, but not always the fewest vans.
        </p>
      </Principle>
      <Gap>
        <p>
          Greedy change fails with coins of 1, 3 and 4: for 6 it gives 4, 1 and 1, three coins, where 3 and 3 are two.
          And a knapsack of whole items defeats value per kilogram: a bag for 8 kg, an item of 5 kg worth 10 and two of
          4 kg worth 7 each. The 5 kg item has the best value per kilogram, and once it is in, nothing else fits: 10,
          where the two 4 kg items make 14. A greedy rule that sounds right still needs a proof.
        </p>
      </Gap>
      <TryIt id="gr-try-coins">
        <p>
          Run it. It compares greedy change with the fewest coins, found by breadth-first search over amounts, for every
          amount below 100 and three sets of coins.
        </p>
      </TryIt>
      <Slot id="gr-more" />

      <h2 className="text-h4">Exchange arguments</h2>
      <Principle name="The shape of an exchange argument">
        <p>
          Take any best answer. If it does not make the greedy choice, change it so that it does, and show that the
          change makes it no worse. Then some best answer begins with the greedy choice. What is left is a smaller
          problem of the same kind, which the algorithm meets the same way, so by induction the whole greedy answer is
          as good as any.
        </p>
      </Principle>
      <Theorem name="Earliest finish keeps the most meetings">
        <p>Taking the meeting that ends first, again and again, keeps as many meetings as any choice that fits.</p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"g"}</Tex> be the meeting that ends first, and <Tex>{"O"}</Tex> a largest set of meetings with no
          two at once. Let <Tex>{"o"}</Tex> be the meeting of <Tex>{"O"}</Tex> that ends first. Every other meeting of{" "}
          <Tex>{"O"}</Tex> starts once <Tex>{"o"}</Tex> has ended, so once <Tex>{"g"}</Tex> has ended, since{" "}
          <Tex>{"g"}</Tex> ends no later. So swapping <Tex>{"o"}</Tex> for <Tex>{"g"}</Tex> clashes with nothing, and
          gives a set as large as <Tex>{"O"}</Tex> that contains <Tex>{"g"}</Tex>. The rest of it is a set of meetings
          starting after <Tex>{"g"}</Tex> ends, and the algorithm goes on to choose from exactly those, so by induction
          on the number of meetings it keeps as many of them as any choice does.
        </p>
      </Proof>
      <Example name="Trading a little at a time">
        <p>
          Why value per kilogram fills a knapsack that takes fractions: suppose a best filling carries less than it
          could of the item <Tex>{"h"}</Tex> with the highest value per kilogram, and some of another item{" "}
          <Tex>{"l"}</Tex>. Trade a little weight <Tex>{"x"}</Tex> of <Tex>{"l"}</Tex> for the same weight of{" "}
          <Tex>{"h"}</Tex>: the weight is unchanged and the value changes by <Tex>{"x(v_h - v_l)"}</Tex>, where{" "}
          <Tex>{"v"}</Tex> is value per kilogram, which is not negative. Trading until no more is possible turns the
          best filling into the greedy one without losing value.
        </p>
      </Example>
      <Principle name="Exchanging neighbours">
        <p>
          When the answer is an order, such as the order to run jobs in, compare two jobs next to each other. Swapping
          them changes only what happens to those two; everything before them and everything after is untouched. If
          swapping any neighbouring pair that breaks the greedy rule never makes the order worse, the greedy order is
          best, because any order can be turned into it one swap of neighbours at a time.
        </p>
      </Principle>
      <Slot id="ex-swap" />

      <Principle name="When greedy fails, show it">
        <p>
          To show a greedy rule is wrong, one input where it loses is enough: a counterexample. Search small inputs
          first: coins of 1, 3 and 4 fail at 6, and a knapsack of three items is enough to defeat value per kilogram. A
          proof that seems to work for a rule with a counterexample has a gap, usually in the step that claims a swap
          makes nothing worse.
        </p>
      </Principle>
      <Check>
        <p>Does greedy change give the fewest coins for 11 with coins of 1, 5, 6 and 9?</p>
        <Answer>
          <p>
            No. It gives 9, 1 and 1, three coins, but 5 and 6 make 11 with two. Coins of 1, 5, 6 and 9 are not a set for
            which the largest coin first is safe.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-counter" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gr-prove" />

      <Next>
        <NextLesson id="calc-limits">
          Single-variable calculus starts here: limits, which say exactly what a function&rsquo;s values close in on.
        </NextLesson>
        <p>
          <strong className="font-medium">Dynamic programming.</strong> When no greedy choice is safe, as with coins of
          1, 3 and 4, dynamic programming tries every choice but works out each smaller problem only once, keeping the
          answers in a table.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Data structures and algorithms ends in six
          programs that use the whole module: searching, sorting, a scheduler, a maze, a search tree and a network.
        </p>
        <p>
          <strong className="font-medium">Compression.</strong> Huffman coding builds the shortest code for a text by
          joining the two rarest symbols again and again, a greedy algorithm with a heap, proved by an exchange
          argument. It sits inside ZIP files, JPEG and MP3.
        </p>
        <p>
          <strong className="font-medium">Scheduling machines.</strong> Running the shortest job first minimises the
          average wait, and running the job whose deadline is soonest first minimises the worst lateness; both are
          proved by exchanging neighbours.
        </p>
      </Next>
    </>
  );
}
