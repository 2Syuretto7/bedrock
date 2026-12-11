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
import { HeapTree } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 8: heaps, and priority queues at work. */
export default function Body() {
  return (
    <>
      <p>
        A stack hands back the newest item and a queue the oldest. Often neither is wanted: an emergency ward treats the
        most urgent patient first, and a route planner extends the cheapest path found so far, whatever order they
        arrived in. That needs a <em>priority queue</em>, which hands back the smallest item while new ones keep
        arriving.
      </p>

      <h2 className="text-h4">Heaps</h2>
      <p>
        A sorted list makes taking the smallest quick but adding an item slow, since every larger item has to move; an
        unsorted list is the other way round. A heap does both in about <Tex>{"\\log_2 n"}</Tex> steps.
      </p>
      <Definition term="Heap">
        <p>
          A heap is a list <Code>h</Code> in which every item is at most its children, where the children of position{" "}
          <Code>i</Code> are positions <Code>2 * i + 1</Code> and <Code>2 * i + 2</Code>, and its parent is{" "}
          <Code>(i - 1) // 2</Code>. Drawn as a tree filled level by level, left to right, every parent is at most its
          children, so the smallest item is at the root, <Code>h[0]</Code>.
        </p>
      </Definition>
      <Theorem name="A heap's height">
        <p>
          A heap of <Tex>{"n \\ge 1"}</Tex> items has <Tex>{"\\lfloor \\log_2 n \\rfloor + 1"}</Tex> levels, so a path
          from the root to a leaf has <Tex>{"\\lfloor \\log_2 n \\rfloor"}</Tex> steps.
        </p>
      </Theorem>
      <Proof>
        <p>
          Level <Tex>{"d"}</Tex> holds up to <Tex>{"2^d"}</Tex> items, and every level but the last is full. If the last
          level is level <Tex>{"h"}</Tex>, the full levels above it hold{" "}
          <Tex>{"1 + 2 + \\cdots + 2^{h-1} = 2^h - 1"}</Tex> items and level <Tex>{"h"}</Tex> holds from 1 to{" "}
          <Tex>{"2^h"}</Tex>, so <Tex>{"2^h \\le n \\le 2^{h+1} - 1"}</Tex>. Taking logarithms,{" "}
          <Tex>{"h \\le \\log_2 n < h + 1"}</Tex>, so <Tex>{"h = \\lfloor \\log_2 n \\rfloor"}</Tex>.
        </p>
      </Proof>
      <Slot id="hp-shape" />

      <Principle name="Push and pop">
        <p>
          To push, put the new item at the end of the list, then swap it with its parent for as long as it is smaller.
          To pop, take the root, move the last item into its place, then swap it with its smaller child for as long as
          it is larger. Each walks one path between the root and a leaf, so each makes at most{" "}
          <Tex>{"\\lfloor \\log_2 n \\rfloor"}</Tex> swaps: about 20 for a million items.
        </p>
      </Principle>
      <Interactive name="A heap as a tree and a list">
        <p className="text-body text-ink-secondary">
          Push seven numbers one at a time and watch each swap up past larger parents, in the tree and in the list at
          once. Then pop them all: each pop takes the root, and they come out smallest first.
        </p>
        <HeapTree />
      </Interactive>
      <Slot id="hp-ops" />

      <Example name="Python's heapq">
        <p>
          The <Code>heapq</Code> module keeps a heap in an ordinary list: <Code>heapq.heappush(h, v)</Code>,{" "}
          <Code>heapq.heappop(h)</Code>, and <Code>heapq.heapify(xs)</Code>, which turns a whole list into a heap in
          about <Tex>{"n"}</Tex> steps. For a priority queue, push tuples: <Code>(priority, task)</Code> compares by
          priority first. It is a min-heap only; to pop the largest first, push the negatives.
        </p>
      </Example>
      <TryIt id="hp-try-tasks">
        <p>
          Run it. The list printed while tasks wait is a heap, not a sorted list, yet the tasks still come out most
          urgent first, and the late arrival with priority 0 jumps the queue.
        </p>
      </TryIt>
      <Gap>
        <p>
          A heap is not a sorted list. Only <Code>h[0]</Code> is sure to be the smallest; the second smallest is at
          position 1 or 2, and the largest is at one of the leaves. Printing a heap shows a jumble that nonetheless pops
          in order. And two tuples with equal priorities are compared by their next item, which fails if those cannot be
          compared, such as two dictionaries: put a counter second, <Code>(priority, n, task)</Code>, to break ties.
        </p>
      </Gap>
      <Check>
        <p>Where in a heap of 7 different numbers can the largest one be?</p>
        <Answer>
          <p>
            Only at a leaf, positions 3 to 6: an item with a child is smaller than that child, so it cannot be the
            largest.
          </p>
        </Answer>
      </Check>
      <Slot id="hp-heapq" />

      <h2 className="text-h4">Priority queues at work</h2>
      <Principle name="The k smallest in one pass">
        <p>
          To find the <Tex>{"k"}</Tex> smallest of <Tex>{"n"}</Tex> items arriving one at a time, keep the{" "}
          <Tex>{"k"}</Tex> smallest seen so far in a heap with the <em>largest</em> of them at the root. Each new item
          need only beat that one: if it is smaller, it replaces the root and sinks to its place. That costs about{" "}
          <Tex>{"\\log_2 k"}</Tex> swaps an item, <Tex>{"n \\log_2 k"}</Tex> in all, and the heap never holds more than{" "}
          <Tex>{"k"}</Tex> items, so the stream can be far too large to keep. <Code>heapq.nsmallest(k, xs)</Code> works
          this way.
        </p>
      </Principle>
      <CodeBlock>{`import heapq


def smallest(k, stream):
    kept = []  # the k smallest so far, negated, so the largest is at the root
    for x in stream:
        if len(kept) < k:
            heapq.heappush(kept, -x)
        elif x < -kept[0]:
            heapq.heapreplace(kept, -x)
    return sorted(-v for v in kept)`}</CodeBlock>
      <p>
        Sorting everything costs about <Tex>{"n \\log_2 n"}</Tex>, and quickselect about <Tex>{"n"}</Tex> but needs the
        whole list at once. For the ten slowest of a billion requests streaming past, the heap of ten is the only one of
        the three that fits.
      </p>
      <Slot id="topk-smallest" />

      <Example name="Merging sorted lists">
        <p>
          To merge <Tex>{"k"}</Tex> sorted lists, put the first item of each in a heap as a tuple{" "}
          <Code>(value, which list, position)</Code>. Pop the smallest, and push the next item from the same list. The
          heap never holds more than <Tex>{"k"}</Tex> items, so merging <Tex>{"N"}</Tex> items in all costs about{" "}
          <Tex>{"N \\log_2 k"}</Tex>. <Code>heapq.merge</Code> does exactly this, and it is how databases sort data too
          large for memory: sort pieces that fit, write each to disk, then merge them all in one pass.
        </p>
      </Example>
      <Slot id="topk-merge" />

      <Principle name="Building a heap in linear time">
        <p>
          Pushing <Tex>{"n"}</Tex> items one by one can make about <Tex>{"n \\log_2 n"}</Tex> swaps.{" "}
          <Code>heapify</Code> does better by working from the bottom: it sinks each parent into place, the last parent
          first and the root last. An item sinks at most as many levels as there are below it, and most items have few
          below them: half the items are leaves and sink not at all, a quarter sink at most one level, an eighth at most
          two. Added up a level at a time, as in a recursion tree, that is at most{" "}
          <Tex>{"n(\\frac{1}{4} + \\frac{2}{8} + \\frac{3}{16} + \\cdots) = n"}</Tex> swaps: linear.
        </p>
      </Principle>
      <Principle name="Heap sort">
        <p>
          Heapify the list, then pop every item: they come out in order, after at most{" "}
          <Tex>{"\\lfloor \\log_2 n \\rfloor"}</Tex> swaps each, so about <Tex>{"n \\log_2 n"}</Tex> in all, the same
          growth as merge sort and, by the lower bound for sorting, the best any comparison sort can do. Heap sort can
          do it within the one list, with no second list for merging, but it is not stable.
        </p>
      </Principle>
      <Gap>
        <p>
          The heap of the <Tex>{"k"}</Tex> smallest has the largest at its root, not the smallest: the question for each
          new item is whether it beats the worst of those kept. With Python&rsquo;s min-heap that means storing
          negatives, or for the <Tex>{"k"}</Tex> largest, the values themselves. When <Tex>{"k"}</Tex> is close to{" "}
          <Tex>{"n"}</Tex>, sorting is simpler and as quick, and for <Tex>{"k = 1"}</Tex> plain <Code>min</Code> does
          it.
        </p>
      </Gap>
      <Check>
        <p>Merging 8 sorted files of a million numbers each with a heap, how many numbers must be in memory at once?</p>
        <Answer>
          <p>
            Only 8, one from each file: the heap holds the next number of every file, and each pop is replaced by the
            next number from the same file. Sixteen million numbers pass through, never more than 8 at a time.
          </p>
        </Answer>
      </Check>
      <Slot id="topk-sort" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="hp-prove" />

      <Next>
        <NextLesson id="ds-trees">
          A heap is a tree with one rule, every parent at most its children. A binary search tree has a stricter rule,
          smaller items to the left and larger to the right, which lets it find any item, not just the smallest, in time
          set by its height.
        </NextLesson>
        <p>
          <strong className="font-medium">Shortest paths.</strong> With a heap in place of a queue, a graph search finds
          the cheapest route through a graph whose edges have costs: Dijkstra&rsquo;s algorithm.
        </p>
        <p>
          <strong className="font-medium">Schedulers.</strong> Operating systems, simulations and the servers that run
          large models all keep their waiting work in priority queues, and most of those are heaps.
        </p>
      </Next>
    </>
  );
}
