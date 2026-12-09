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

/** Data structures and algorithms, lesson 4: stacks and queues, and heaps. */
export default function Body() {
  return (
    <>
      <p>
        Much of computing is items waiting their turn: keystrokes to undo, requests to answer, jobs to run, paths to
        explore. What matters is which item comes out next. A stack hands back the newest, a queue the oldest, and a
        heap the smallest, and each does it without searching through the rest.
      </p>

      <h2 className="text-h4">Stacks and queues</h2>
      <Definition term="Stack">
        <p>
          A stack hands items back last in, first out: <em>push</em> puts an item on top and <em>pop</em> takes the top
          one off, like a pile of plates. A Python list is a stack: <Code>append</Code> pushes and <Code>pop()</Code>{" "}
          pops, each in about one step, since both work at the end of the list. Undo, the browser&rsquo;s back button
          and the call stack all work this way.
        </p>
      </Definition>
      <Example name="Matching brackets">
        <p>
          In <Code>{"([]{})"}</Code> every bracket closes the most recent one still open, which is exactly what a stack
          remembers. Push each opening bracket; at a closing bracket, pop, and check that the two match.
        </p>
        <CodeBlock>{`def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in text:
        if c in "([{":
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack`}</CodeBlock>
        <p>
          The last line matters: <Code>{'"(("'}</Code> never meets a wrong bracket, but leaves two open.
        </p>
      </Example>
      <Slot id="sq-stack" />

      <Definition term="Queue">
        <p>
          A queue hands items back first in, first out: items join at the back and leave from the front, like people
          waiting in line. A list is a poor queue, since <Code>pop(0)</Code> moves every item behind the front one
          place. <Code>collections.deque</Code>, a double-ended queue, adds and removes at either end in about one step:{" "}
          <Code>append</Code> to join, <Code>popleft</Code> to leave.
        </p>
      </Definition>
      <CodeBlock>{`from collections import deque

line = deque(["Asha", "Ben"])
line.append("Cara")      # Cara joins at the back
first = line.popleft()   # Asha leaves from the front
print(first, list(line)) # Asha ['Ben', 'Cara']`}</CodeBlock>
      <Check>
        <p>Why must the calls of a running program be kept on a stack, not in a queue?</p>
        <Answer>
          <p>
            A function cannot finish until every call it made has returned, so the call made most recently must be the
            first to finish. That is last in, first out. In a queue the first call, the one that started everything,
            would have to finish first.
          </p>
        </Answer>
      </Check>
      <Slot id="sq-queue" />

      <h2 className="text-h4">Heaps</h2>
      <p>
        A priority queue hands back the smallest item, the most urgent job or the cheapest path so far, while new items
        keep arriving. A sorted list makes taking the smallest quick but adding an item slow, since every larger item
        has to move; an unsorted list is the other way round. A heap does both in about <Tex>{"\\log_2 n"}</Tex> steps.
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
          priority first. <Code>heapq.nsmallest(k, xs)</Code> finds the <Tex>{"k"}</Tex> smallest without sorting
          everything. It is a min-heap only; to pop the largest first, push the negatives.
        </p>
      </Example>
      <TryIt id="hp-try-tasks">
        <p>
          Run it. The list printed while tasks wait is a heap, not a sorted list, yet the tasks still come out most
          urgent first, and the late arrival with priority 0 jumps the queue.
        </p>
      </TryIt>
      <Principle name="Heap sort">
        <p>
          Push every item, then pop them all: they come out in order, after at most{" "}
          <Tex>{"\\lfloor \\log_2 n \\rfloor"}</Tex> swaps each, so about <Tex>{"n \\log_2 n"}</Tex> in all, the same
          growth as merge sort. Heap sort can do it within the one list, with no second list for merging, but it is not
          stable.
        </p>
      </Principle>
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

      <h2 className="text-h4">Prove it</h2>
      <Slot id="hp-prove" />

      <Next>
        <NextLesson id="ds-graph-search">
          Breadth-first search explores a graph with a queue and depth-first search with a stack, and each visits every
          vertex once.
        </NextLesson>
        <p>
          <strong className="font-medium">Shortest paths.</strong> With a heap in place of the queue, the same search
          finds the cheapest route through a graph whose edges have costs: Dijkstra&rsquo;s algorithm.
        </p>
        <p>
          <strong className="font-medium">Schedulers.</strong> Operating systems, simulations and the servers that run
          large models all keep their waiting work in priority queues, and most of those are heaps.
        </p>
      </Next>
    </>
  );
}
