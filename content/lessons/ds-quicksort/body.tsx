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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { PartitionSteps } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 4: quicksort, quickselect, and the lower bound for sorting. */
export default function Body() {
  return (
    <>
      <p>
        Merge sort splits a list without looking at it and does its work afterwards, merging, into a second list.
        Quicksort turns that round: it does its work first, splitting the list around one of its items so that
        everything smaller goes to the left and everything larger to the right, and then there is nothing left to
        combine. It sorts within the list itself, and in practice it is the fastest sort there is.
      </p>

      <h2 className="text-h4">Quicksort</h2>
      <Definition term="Partition">
        <p>
          To partition the part of a list from <Code>lo</Code> to <Code>hi</Code>, take its last item as the{" "}
          <em>pivot</em>. Walk <Code>j</Code> from <Code>lo</Code> to <Code>hi - 1</Code>, keeping every item less than
          the pivot in front of position <Code>i</Code>: when <Code>xs[j]</Code> is less, swap it to position{" "}
          <Code>i</Code> and move <Code>i</Code> on. Finally swap the pivot into position <Code>i</Code>. Everything to
          its left is less than it and everything to its right is at least it, so the pivot is in its final place. The
          part of <Tex>{"m"}</Tex> items costs <Tex>{"m - 1"}</Tex> comparisons.
        </p>
      </Definition>
      <CodeBlock>{`def partition(xs, lo, hi):
    pivot = xs[hi]
    i = lo
    for j in range(lo, hi):
        if xs[j] < pivot:
            xs[i], xs[j] = xs[j], xs[i]
            i += 1
    xs[i], xs[hi] = xs[hi], xs[i]
    return i


def quicksort(xs, lo, hi):
    if lo < hi:
        p = partition(xs, lo, hi)
        quicksort(xs, lo, p - 1)
        quicksort(xs, p + 1, hi)`}</CodeBlock>
      <p>
        <Code>quicksort(xs, 0, len(xs) - 1)</Code> sorts the whole list. Partitioning <Code>[5, 2, 8, 1, 6]</Code>{" "}
        around 6 moves 5, 2 and 1 to the front, then swaps 6 in after them: <Code>[5, 2, 1, 6, 8]</Code>, with 6 at
        position 3 for good. The two sides are sorted the same way, each on its own.
      </p>
      <Principle name="The loop's invariant">
        <p>
          Before each pass of the loop, every item from <Code>lo</Code> to <Code>i - 1</Code> is less than the pivot and
          every item from <Code>i</Code> to <Code>j - 1</Code> is at least it. A pass keeps that true, and when the loop
          ends <Code>j</Code> is <Code>hi</Code>, so the whole part is split, which is why the last swap puts the pivot
          exactly between the two.
        </p>
      </Principle>
      <Slot id="qk-partition" />

      <Theorem name="Quicksort's worst case">
        <p>
          With the last item as pivot, quicksort makes <Tex>{"\\frac{n(n-1)}{2}"}</Tex> comparisons on a list of{" "}
          <Tex>{"n"}</Tex> different items that is already sorted.
        </p>
      </Theorem>
      <Proof>
        <p>
          The last item of a sorted part is its largest, so every partition leaves all its other items to the left of
          the pivot and none to the right. The parts sorted have <Tex>{"n, n - 1, \\dots, 2"}</Tex> items, and a part of{" "}
          <Tex>{"m"}</Tex> costs <Tex>{"m - 1"}</Tex> comparisons:{" "}
          <Tex>{"(n - 1) + (n - 2) + \\cdots + 1 = \\frac{n(n-1)}{2}"}</Tex>.
        </p>
      </Proof>
      <p>
        That is as bad as insertion sort, on the input people sort most often. When every pivot splits its part in half,
        though, quicksort is merge sort&rsquo;s tree again: about <Tex>{"\\log_2 n"}</Tex> levels, each comparing about{" "}
        <Tex>{"n"}</Tex> items with their pivots, so about <Tex>{"n \\log_2 n"}</Tex> comparisons.
      </p>
      <Interactive name="Splitting around a pivot">
        <p className="text-body text-ink-secondary">
          Sort nine items one partition at a time. Try the sorted list with the last item as pivot and watch every split
          come out lopsided, then pick the middle item instead.
        </p>
        <PartitionSteps />
      </Interactive>
      <Principle name="Random pivots">
        <p>
          Swap a randomly chosen item of the part to its end before partitioning, and no input is bad any more: only bad
          luck is, and bad luck is rare. A pivot lands in the middle half of its part with chance a half, and such a
          pivot leaves at most three quarters of the part on either side, so an item meets a good split every other
          level or so and its part shrinks to nothing after about <Tex>{"2 \\log_{4/3} n"}</Tex> levels. On average
          quicksort with random pivots makes about <Tex>{"1.39 \\, n \\log_2 n"}</Tex> comparisons, whatever the input.
          It needs no second list and moves through memory in order, which is why it beats merge sort in practice; it is
          not stable.
        </p>
      </Principle>
      <TryIt id="qk-try-pivots">
        <p>
          Run it. Each line sorts an already sorted list, once with the last item as pivot and once with random ones.
          The last-item counts are exactly <Tex>{"\\frac{n(n-1)}{2}"}</Tex>; the random ones grow only a little faster
          than <Tex>{"n"}</Tex>.
        </p>
      </TryIt>
      <Gap>
        <p>
          Repeated items are the other trap. If every item is equal, none is less than the pivot, so every partition
          leaves all the rest on one side, and quicksort is back to <Tex>{"n^2"}</Tex> even with random pivots. The cure
          is a three-way partition: items less than the pivot, items equal to it, and items greater, with only the first
          and last groups sorted further. And a lopsided run recurses <Tex>{"n"}</Tex> calls deep, past Python&rsquo;s
          limit of about 1,000; recursing into the smaller side and looping on the larger keeps the depth to{" "}
          <Tex>{"\\log_2 n"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          Why does choosing the middle item of each part as pivot make an already sorted list one of the easiest inputs?
        </p>
        <Answer>
          <p>
            The middle item of a sorted part is its median, so every partition splits its part exactly in half, and the
            calls form a tree of about <Tex>{"\\log_2 n"}</Tex> levels: the best case.
          </p>
        </Answer>
      </Check>
      <Slot id="qk-cost" />

      <h2 className="text-h4">Selection</h2>
      <p>
        The median of a list, its 90th percentile, its ten smallest items: each asks for the item that would be at a
        given position if the list were sorted. Sorting answers it in about <Tex>{"n \\log_2 n"}</Tex> steps, but
        sorting puts every item in its place when only one is wanted.
      </p>
      <Definition term="Quickselect">
        <p>
          To find the item that would be at position <Code>k</Code> of the sorted list, counting from 0, partition. If
          the pivot lands at <Code>k</Code>, it is the answer. If it lands to the right of <Code>k</Code>, the answer is
          on the left, so search there; otherwise search the right. Only one side is ever searched again.
        </p>
      </Definition>
      <CodeBlock>{`def select(xs, k):
    lo, hi = 0, len(xs) - 1
    while True:
        p = partition(xs, lo, hi)
        if p == k:
            return xs[p]
        if k < p:
            hi = p - 1
        else:
            lo = p + 1`}</CodeBlock>
      <Principle name="Expected linear time">
        <p>
          If every pivot left at most three quarters of its part to be searched, the parts would have at most{" "}
          <Tex>{"n, \\frac{3}{4}n, (\\frac{3}{4})^2 n, \\dots"}</Tex> items, and the comparisons would add up to less
          than <Tex>{"n (1 + \\frac{3}{4} + (\\frac{3}{4})^2 + \\cdots) = 4n"}</Tex>. With random pivots that is what
          happens on average, so quickselect takes expected linear time: the median of a million items for a few million
          comparisons, against about twenty million to sort them. Its worst case, with every pivot at one end, is{" "}
          <Tex>{"n^2/2"}</Tex>, like quicksort&rsquo;s; a cleverer choice of pivot, the median of medians, makes even
          the worst case linear.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>k</Code> counts from 0 and from the smallest: the smallest is <Code>k = 0</Code>, the largest{" "}
          <Code>k = n - 1</Code>, and the third largest <Code>k = n - 3</Code>. A list of odd length <Tex>{"n"}</Tex>{" "}
          has its median at <Code>k = n // 2</Code>. And <Code>select</Code> rearranges the list it is given; pass a
          copy when the order matters. The loop always ends, since the part searched shrinks by at least the pivot each
          time and <Code>k</Code> is always inside it.
        </p>
      </Gap>
      <Check>
        <p>
          After quickselect returns the item for position <Code>k</Code>, what can you say about the items at positions{" "}
          <Code>0</Code> to <Code>k - 1</Code> of the list?
        </p>
        <Answer>
          <p>
            They are the <Code>k</Code> smallest items, in no particular order: every partition kept the items smaller
            than its pivot to its left, so the <Code>k</Code> smallest items finish left of position <Code>k</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="sel-select" />

      <h2 className="text-h4">The lower bound</h2>
      <p>
        Merge sort and heap sort take about <Tex>{"n \\log_2 n"}</Tex> comparisons on their worst inputs, and quicksort
        on average. No cleverness gets below that, so long as the sort learns about the items only by comparing them.
      </p>
      <Theorem name="No comparison sort beats log₂ n!">
        <p>
          Any sort that learns about its items only by comparing two of them makes at least{" "}
          <Tex>{"\\lceil \\log_2 n! \\rceil"}</Tex> comparisons on some input of <Tex>{"n"}</Tex> different items.
        </p>
      </Theorem>
      <Proof>
        <p>
          Draw the sort as a tree: the first comparison at the root, and below each comparison the two ways it can come
          out, each leading to the next comparison the sort makes, until a leaf, where it stops. The <Tex>{"n!"}</Tex>{" "}
          orders the items can arrive in each need different moves to put right, so they must end at different leaves,
          and the tree has at least <Tex>{"n!"}</Tex> leaves. A tree whose longest path has <Tex>{"h"}</Tex> comparisons
          has at most <Tex>{"2^h"}</Tex> leaves, so <Tex>{"2^h \\ge n!"}</Tex>, and <Tex>{"h \\ge \\log_2 n!"}</Tex>.
          Some input follows that longest path.
        </p>
      </Proof>
      <Table
        label="The fewest comparisons any sort needs on its worst input"
        columns={["n", "n!", "At least"]}
        rows={[
          ["3", "6", "3"],
          ["4", "24", "5"],
          ["8", "40,320", "16"],
          ["16", "about 2.1 × 10¹³", "45"],
          ["1,000", "about 4.0 × 10²⁵⁶⁷", "8,530"],
        ]}
      />
      <p>
        And <Tex>{"\\log_2 n!"}</Tex> is about <Tex>{"n \\log_2 n"}</Tex>: it is at most{" "}
        <Tex>{"\\log_2 n^n = n \\log_2 n"}</Tex>, and at least <Tex>{"\\frac{n}{2} \\log_2 \\frac{n}{2}"}</Tex>, as the
        proof at the end of this lesson shows. So merge sort is as good as any comparison sort can be, up to a constant
        factor.
      </p>
      <Principle name="Sorting without comparing">
        <p>
          The bound is about comparisons. A million ages from 0 to 120 sort in two passes with no comparisons at all:
          count how many there are of each age, then write each age out as many times as it was counted. Counting sort
          takes about <Tex>{"n + k"}</Tex> steps for whole numbers below <Tex>{"k"}</Tex>, and radix sort sorts longer
          keys a digit at a time the same way. They read the items themselves, not just which of two is smaller.
        </p>
      </Principle>
      <Gap>
        <p>
          The bound is on the worst input, not on every input: insertion sort makes only <Tex>{"n - 1"}</Tex>{" "}
          comparisons on a sorted list, and Timsort the same. And it counts comparisons, not steps: a sort can make few
          comparisons and still move items expensively.
        </p>
      </Gap>
      <Check>
        <p>A sort claims to put any 5 different items in order with at most 6 comparisons. Can it be right?</p>
        <Answer>
          <p>
            No. Six yes-or-no answers come out at most <Tex>{"2^6 = 64"}</Tex> ways, but 5 items can arrive in{" "}
            <Tex>{"5! = 120"}</Tex> orders, so two different orders would get the same answers and the same moves, and
            one of them would end unsorted.
          </p>
        </Answer>
      </Check>
      <Slot id="lb-bound" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="qk-prove" />

      <Next>
        <NextLesson id="ds-recurrences">
          Merge sort, quicksort at its best, binary search and quickselect all split a problem and solve the parts. One
          picture, the tree of calls, and one theorem, the master theorem, give the running time of every algorithm
          built that way.
        </NextLesson>
        <p>
          <strong className="font-medium">Priority queues.</strong> When only the few smallest items are wanted, over
          and over as new ones arrive, a heap gives each in about <Tex>{"\\log_2 n"}</Tex> steps.
        </p>
        <p>
          <strong className="font-medium">Statistics.</strong> Medians and percentiles are selection: the 99th
          percentile of a million response times is the item at about position 990,000 of the sorted list.
        </p>
      </Next>
    </>
  );
}
