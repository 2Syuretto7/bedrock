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
import { SortSteps } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 3: simple sorts, and merge sort. */
export default function Body() {
  return (
    <>
      <p>
        Binary search needs a sorted list, a leaderboard is a sorted list, and finding the median, the duplicates or the
        closest pair all start by sorting. Python&rsquo;s <Code>sorted</Code> does it in a blink, but how it can is one
        of the first real ideas in algorithms: the obvious ways take about <Tex>{"n^2"}</Tex> steps, and a little
        cleverness brings that down to <Tex>{"n \\log n"}</Tex>.
      </p>

      <h2 className="text-h4">Two simple sorts</h2>
      <Definition term="Insertion sort">
        <p>
          Keep the front of the list sorted. Take each later item in turn and swap it left past every larger item before
          it, so the sorted front grows by one. It is how most people sort a hand of cards.
        </p>
      </Definition>
      <CodeBlock>{`for i in range(1, len(xs)):
    j = i
    while j > 0 and xs[j - 1] > xs[j]:
        xs[j - 1], xs[j] = xs[j], xs[j - 1]
        j -= 1`}</CodeBlock>
      <Definition term="Selection sort">
        <p>
          Find the smallest item of the unsorted part and swap it to the front of that part, then do the same for what
          is left. After pass <Code>i</Code>, positions 0 to <Code>i</Code> hold the smallest items, in order.
        </p>
      </Definition>
      <CodeBlock>{`for i in range(len(xs) - 1):
    smallest = i
    for j in range(i + 1, len(xs)):
        if xs[j] < xs[smallest]:
            smallest = j
    xs[i], xs[smallest] = xs[smallest], xs[i]`}</CodeBlock>
      <Interactive name="Three sorts, step by step">
        <p className="text-body text-ink-secondary">
          Sort the same eight numbers three ways, one pass at a time, and count the comparisons. Try each sort on a list
          that is already sorted and on one that is reversed: the table shows how differently each one takes them.
        </p>
        <SortSteps />
      </Interactive>
      <Slot id="qs-trace" />

      <Theorem name="Comparisons of the simple sorts">
        <p>
          On <Tex>{"n"}</Tex> items, selection sort always makes <Tex>{"\\frac{n(n - 1)}{2}"}</Tex> comparisons.
          Insertion sort makes <Tex>{"n - 1"}</Tex> on a sorted list, <Tex>{"\\frac{n(n - 1)}{2}"}</Tex> on a reversed
          one, and a number between on any other.
        </p>
      </Theorem>
      <Proof>
        <p>
          Selection sort&rsquo;s pass <Tex>{"i"}</Tex> compares the <Tex>{"n - 1 - i"}</Tex> items after position{" "}
          <Tex>{"i"}</Tex> with the smallest so far, whatever they hold, and{" "}
          <Tex>{"(n - 1) + (n - 2) + \\cdots + 1 = \\frac{n(n - 1)}{2}"}</Tex>. Insertion sort compares item{" "}
          <Tex>{"i"}</Tex> at least once and at most <Tex>{"i"}</Tex> times: once when the item before it is smaller, as
          in a sorted list, and <Tex>{"i"}</Tex> times when it must travel to the front, as every item does in a
          reversed list. Adding over <Tex>{"i = 1, \\dots, n - 1"}</Tex> gives <Tex>{"n - 1"}</Tex> and{" "}
          <Tex>{"\\frac{n(n - 1)}{2}"}</Tex>.
        </p>
      </Proof>
      <Definition term="Inversion">
        <p>
          An inversion of a list is a pair of positions <Tex>{"i < j"}</Tex> whose items are out of order,{" "}
          <Code>xs[i] &gt; xs[j]</Code>. A sorted list has none, and a reversed list of <Tex>{"n"}</Tex> different items
          has every pair, <Tex>{"\\frac{n(n - 1)}{2}"}</Tex>. Each swap insertion sort makes is of two neighbours out of
          order, so it removes exactly one inversion and no other pair changes order: insertion sort makes exactly as
          many swaps as the list has inversions. On a nearly sorted list that is few, which is why insertion sort is
          still used for short or nearly sorted lists.
        </p>
      </Definition>
      <Slot id="qs-cost" />

      <Definition term="Stable sort">
        <p>
          A sort is stable if items that compare equal keep the order they came in. Insertion sort is: it never swaps an
          item past an equal one. Selection sort is not: its long swap can jump an item over an equal one.
          Python&rsquo;s <Code>sorted</Code> and <Code>list.sort</Code> are stable, so to sort records by grade and,
          within a grade, by name, sort by name first and then by grade.
        </p>
      </Definition>
      <Check>
        <p>
          Selection sort is run on the pairs <Code>(2, &quot;a&quot;), (2, &quot;b&quot;), (1, &quot;c&quot;)</Code>,
          comparing only the numbers. In what order do the letters come out?
        </p>
        <Answer>
          <p>
            The first pass finds the smallest, <Code>(1, &quot;c&quot;)</Code> at position 2, and swaps it with position
            0, sending <Code>(2, &quot;a&quot;)</Code> to the end: <Code>c, b, a</Code>. The two 2s have changed order,
            so this selection sort is not stable.
          </p>
        </Answer>
      </Check>
      <Slot id="qs-stable" />

      <h2 className="text-h4">Merge sort</h2>
      <Definition term="Merging">
        <p>
          Two sorted lists merge into one sorted list in a single pass: compare their front items, take the smaller, and
          repeat; when one list runs out, the rest of the other follows as it is. Each comparison places one item, so
          merging lists of lengths <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> takes at most <Tex>{"a + b - 1"}</Tex>{" "}
          comparisons.
        </p>
      </Definition>
      <CodeBlock>{`def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]


def merge_sort(xs):
    if len(xs) <= 1:
        return xs
    mid = len(xs) // 2
    return merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))`}</CodeBlock>
      <p>
        Merge sort splits the list in half, sorts each half by the same method, and merges the two sorted halves. Taking
        from <Code>a</Code> when the fronts are equal, with <Code>&lt;=</Code>, keeps equal items in order, so merge
        sort is stable.
      </p>
      <Slot id="ms-merge" />

      <Theorem name="Merge sort's running time">
        <p>
          Let <Tex>{"T(n)"}</Tex> be the work merge sort does on <Tex>{"n"}</Tex> items, counting <Tex>{"n"}</Tex> for
          each merge of <Tex>{"n"}</Tex> items in all: <Tex>{"T(1) = 0"}</Tex> and <Tex>{"T(n) = 2T(n/2) + n"}</Tex>.
          For <Tex>{"n"}</Tex> a power of 2, <Tex>{"T(n) = n \\log_2 n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Picture the calls as a tree. The first call is on <Tex>{"n"}</Tex> items; the level below holds two calls on{" "}
          <Tex>{"n/2"}</Tex>, the next four on <Tex>{"n/4"}</Tex>, and halving reaches single items after{" "}
          <Tex>{"\\log_2 n"}</Tex> levels of splitting. On every level the merges together handle each of the{" "}
          <Tex>{"n"}</Tex> items once: <Tex>{"2^k"}</Tex> merges of <Tex>{"n / 2^k"}</Tex> items. So each of the{" "}
          <Tex>{"\\log_2 n"}</Tex> levels costs <Tex>{"n"}</Tex>, and the calls on single items cost nothing:{" "}
          <Tex>{"n \\log_2 n"}</Tex> in all.
        </p>
      </Proof>
      <p>
        A million items is about 20 million steps of merging, against about 500 billion comparisons for insertion sort
        on its worst input. Merge sort pays in memory: each merge builds a new list.
      </p>
      <Principle name="No comparison sort beats n log n in the worst case">
        <p>
          A sort that learns about its items only by comparing two of them must tell apart all <Tex>{"n!"}</Tex> orders
          they could arrive in, since each needs different moves to put right. Its comparisons make a binary decision
          tree: each comparison a node with two children, one for each answer, and each order a leaf at the end of its
          own path down. A binary tree of height <Tex>{"k"}</Tex> has at most <Tex>{"2^k"}</Tex> leaves, so{" "}
          <Tex>{"k"}</Tex> comparisons can tell apart at most <Tex>{"2^k"}</Tex> orders, and it needs{" "}
          <Tex>{"2^k \\ge n!"}</Tex>, that is <Tex>{"k \\ge \\log_2 n!"}</Tex>. Since <Tex>{"n! \\ge (n/2)^{n/2}"}</Tex>
          , that is at least <Tex>{"\\frac{n}{2} \\log_2 \\frac{n}{2}"}</Tex>: up to a constant factor, merge sort is as
          good as any comparison sort can be. The bound is on the worst input: some inputs, such as a list already
          sorted, can take far fewer.
        </p>
      </Principle>
      <TryIt id="so-try-race">
        <p>
          Run it. Doubling <Code>n</Code> roughly quadruples insertion sort&rsquo;s time, while <Code>sorted</Code>{" "}
          stays hundreds of times faster. Python&rsquo;s <Code>sorted</Code> is Timsort, a merge sort that first finds
          the runs already in order, so it is quickest of all on nearly sorted lists.
        </p>
      </TryIt>
      <Slot id="ms-time" />

      <Example name="Merging lazily">
        <p>
          A merge never looks behind the front of either list, so it can work on iterators, one item at a time: two
          sorted files of any size can be merged while holding only two lines. A generator does it, and{" "}
          <Code>heapq.merge</Code> in the standard library does it for any number of sorted inputs.
        </p>
        <CodeBlock>{`def merged(a, b):
    a, b = iter(a), iter(b)
    done = object()
    x, y = next(a, done), next(b, done)
    while x is not done and y is not done:
        if x <= y:
            yield x
            x = next(a, done)
        else:
            yield y
            y = next(b, done)
    if x is not done:
        yield x
        yield from a
    if y is not done:
        yield y
        yield from b`}</CodeBlock>
      </Example>
      <Gap>
        <p>
          A merge that compares with <Code>&lt;</Code> instead of <Code>&lt;=</Code> still sorts, but it takes from{" "}
          <Code>b</Code> when the fronts are equal, so equal items can swap order and the sort is no longer stable. And{" "}
          <Code>merge_sort</Code> as written returns a new list rather than sorting <Code>xs</Code> in place:{" "}
          <Code>merge_sort(xs)</Code> on its own line does nothing to <Code>xs</Code>.
        </p>
      </Gap>
      <Check>
        <p>
          The generator <Code>merged</Code> uses a fresh <Code>object()</Code> to mark that an iterator has run out. Why
          not <Code>None</Code>?
        </p>
        <Answer>
          <p>
            <Code>None</Code> could be one of the items, and then the merge would stop early as if the list had ended. A
            new object is equal to nothing but itself, and <Code>is not</Code> tests for exactly that object.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ms-prove" />

      <Next>
        <NextLesson id="ds-heaps">
          When items keep arriving and you only ever want the smallest, sorting everything is wasted work. A heap keeps
          the smallest at the front in <Tex>{"\\log n"}</Tex> steps per item, and gives a sort of its own.
        </NextLesson>
        <p>
          <strong className="font-medium">Searching a graph.</strong> Breadth-first and depth-first search, which visit
          every vertex of a graph once, in time proportional to its size, as merging does.
        </p>
        <p>
          <strong className="font-medium">Recurrences.</strong> <Tex>{"T(n) = 2T(n/2) + n"}</Tex> is one of a family;
          the same tree of calls solves the running time of every divide-and-conquer algorithm.
        </p>
      </Next>
    </>
  );
}
