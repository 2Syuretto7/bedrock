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
import { SearchSteps } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 2: binary search, and searching for a boundary. */
export default function Body() {
  return (
    <>
      <p>
        Nobody looks up a word in a paper dictionary by starting at the first page. You open it near the middle, see
        whether the word comes before or after the page you are on, and throw away half the book. Do that again and
        again and a thousand pages come down to one in ten openings. That is binary search, and it works on anything
        kept in order.
      </p>

      <h2 className="text-h4">Halving a sorted list</h2>
      <Definition term="Binary search">
        <p>
          To find a target in a list sorted from smallest to largest, keep two positions, <Code>lo</Code> and{" "}
          <Code>hi</Code>, around the part of the list still in doubt. Look at the item in the middle, <Code>mid</Code>.
          If it is the target, stop. If it is less than the target, the target can only be to its right, so move{" "}
          <Code>lo</Code> past it; if it is more, move <Code>hi</Code> below it. When nothing is left in doubt, the
          target is not in the list.
        </p>
      </Definition>
      <CodeBlock>{`def find(xs, target):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == target:
            return mid
        elif xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`}</CodeBlock>
      <p>
        Here <Code>lo</Code> and <Code>hi</Code> are both positions that might hold the target, so the part in doubt is{" "}
        <Code>lo</Code> to <Code>hi</Code> inclusive, and the loop runs while that part has an item in it,{" "}
        <Code>lo &lt;= hi</Code>.
      </p>
      <Interactive name="Lo, mid and hi">
        <p className="text-body text-ink-secondary">
          Step through a search of fifteen numbers, one look at a time. Choose a target that is in the list, one that is
          not, or one beyond either end, and watch the part in doubt halve. Then switch to the second search, which
          finds where a value would go, and see how its <Code>hi</Code> differs.
        </p>
        <SearchSteps />
      </Interactive>
      <Slot id="bs-trace" />

      <Principle name="The invariant">
        <p>
          The loop keeps one fact true at the start of every pass: if the target is in the list at all, it is at a
          position from <Code>lo</Code> to <Code>hi</Code>. It is true before the first pass, when the whole list is in
          doubt. A pass keeps it true because the list is sorted: if <Code>xs[mid]</Code> is less than the target, so is
          every item at or before <Code>mid</Code>, and none of them can be the target. When the loop ends with{" "}
          <Code>lo</Code> past <Code>hi</Code>, no position is left, so by the invariant the target is not there, and{" "}
          <Code>-1</Code> is the right answer.
        </p>
      </Principle>
      <Theorem name="The looks binary search makes">
        <p>
          On a sorted list of <Tex>{"n \\ge 1"}</Tex> items, <Code>find</Code> looks at an item at most{" "}
          <Tex>{"\\lfloor \\log_2 n \\rfloor + 1"}</Tex> times.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"m"}</Tex> be the number of items in doubt. A look that misses leaves one side of <Code>mid</Code>:
          the left side has <Tex>{"\\lfloor (m-1)/2 \\rfloor"}</Tex> items and the right side{" "}
          <Tex>{"\\lceil (m-1)/2 \\rceil = \\lfloor m/2 \\rfloor"}</Tex>, so at most{" "}
          <Tex>{"\\lfloor m/2 \\rfloor"}</Tex> are left. By induction on <Tex>{"k"}</Tex>, after <Tex>{"k"}</Tex> looks
          that miss, at most <Tex>{"\\lfloor n/2^k \\rfloor"}</Tex> items are in doubt, since halving{" "}
          <Tex>{"\\lfloor n/2^k \\rfloor"}</Tex> and rounding down gives <Tex>{"\\lfloor n/2^{k+1} \\rfloor"}</Tex>. A
          further look needs at least one item, so it happens only when <Tex>{"2^k \\le n"}</Tex>, that is{" "}
          <Tex>{"k \\le \\log_2 n"}</Tex>. So at most <Tex>{"\\lfloor \\log_2 n \\rfloor"}</Tex> looks miss before the
          last one, and there are at most <Tex>{"\\lfloor \\log_2 n \\rfloor + 1"}</Tex> in all.
        </p>
      </Proof>
      <p>
        A billion items take at most 30 looks; a loop that checks each item in turn, as <Code>in</Code> does on a list,
        can take a billion. Binary search is <Tex>{"O(\\log n)"}</Tex>, and it pays for the list being sorted first. In
        Python, <Code>n.bit_length()</Code> is exactly <Tex>{"\\lfloor \\log_2 n \\rfloor + 1"}</Tex> for{" "}
        <Tex>{"n \\ge 1"}</Tex>.
      </p>
      <Slot id="bs-cost" />

      <Gap>
        <p>
          Binary search is easy to get nearly right. Write <Code>while lo &lt; hi</Code> with <Code>hi</Code> starting
          at <Code>len(xs) - 1</Code> and the last item in doubt is never looked at. Write <Code>lo = mid</Code> in
          place of <Code>lo = mid + 1</Code> and, once <Code>hi</Code> is <Code>lo + 1</Code>, <Code>mid</Code> is{" "}
          <Code>lo</Code> again and the loop never ends. And on a list that is not sorted, the search raises no error:
          it throws away halves that hold the target and answers <Code>-1</Code>. Decide what <Code>lo</Code> and{" "}
          <Code>hi</Code> mean, and check that every line keeps that meaning.
        </p>
      </Gap>
      <Check>
        <p>
          Give a list of three different numbers, not in order, and a number in it that <Code>find</Code> answers{" "}
          <Code>-1</Code> for.
        </p>
        <Answer>
          <p>
            One is <Code>[2, 9, 1]</Code> with the target 1. The middle item, 9, is more than 1, so <Code>hi</Code>{" "}
            drops to 0; then 2 is more than 1, so <Code>hi</Code> drops to -1, below <Code>lo</Code>, and the 1 at the
            end was thrown away with the first half.
          </p>
        </Answer>
      </Check>
      <Slot id="bs-correct" />

      <h2 className="text-h4">Searching for a boundary</h2>
      <p>
        Often the question is not whether a value is in a list but where it would go: the first score of at least 50,
        the first log line after midnight, the first version with the bug. Each is a boundary, the first position where
        a condition becomes true, in a list where it is false for a while and then true from there on.
      </p>
      <Definition term="Boundary search">
        <p>
          For a condition that is false at the start of a list and, once true, stays true, a boundary search finds the
          first position where it holds. It keeps <Code>lo</Code> and <Code>hi</Code> either side of the boundary: the
          condition is false at every position before <Code>lo</Code> and true at every position from <Code>hi</Code>{" "}
          on. It starts with <Code>hi = len(xs)</Code>, which stands for the answer &ldquo;nowhere&rdquo;, and stops
          when <Code>lo</Code> and <Code>hi</Code> meet, on the boundary.
        </p>
      </Definition>
      <CodeBlock>{`def first_at_least(xs, target):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`}</CodeBlock>
      <p>
        Here <Code>hi</Code> is not a position in doubt but the nearest position known to be at least the target, so the
        loop runs while <Code>lo &lt; hi</Code> and sets <Code>hi = mid</Code>, not <Code>mid - 1</Code>: the item at{" "}
        <Code>mid</Code> might be the answer. The answer is always found, even when the target is missing: it is where
        the target would go to keep the list sorted.
      </p>
      <Slot id="bi-boundary" />

      <Example name="Python's bisect module">
        <p>
          The standard library does this for you. <Code>bisect.bisect_left(xs, v)</Code> is <Code>first_at_least</Code>:
          the first position whose item is at least <Code>v</Code>. <Code>bisect.bisect_right(xs, v)</Code>, also called{" "}
          <Code>bisect.bisect</Code>, is the first position whose item is more than <Code>v</Code>, so it lands after
          any copies of <Code>v</Code>. Between the two lie exactly the items equal to <Code>v</Code>.{" "}
          <Code>bisect.insort(xs, v)</Code> puts <Code>v</Code> in its place, keeping <Code>xs</Code> sorted.
        </p>
      </Example>
      <TryIt id="bs-try-bisect">
        <p>
          Run it. For each value it prints where the copies of the value begin and end in the sorted scores. A value
          that is missing, such as 50, has its left and right at the same place: where it would go.
        </p>
      </TryIt>
      <Check>
        <p>
          <Code>bisect.insort</Code> finds its place in about <Tex>{"\\log_2 n"}</Tex> comparisons. Why, then, does
          building a sorted list of <Tex>{"n"}</Tex> values with one <Code>insort</Code> each take about{" "}
          <Tex>{"n^2"}</Tex> steps in the worst case?
        </p>
        <Answer>
          <p>
            Finding the place is quick, but putting the value there is a list insert, which moves every later item one
            place along. Values that arrive largest first each go at the front, moving everything:{" "}
            <Tex>{"0 + 1 + \\cdots + (n - 1)"}</Tex> moves in all.
          </p>
        </Answer>
      </Check>
      <Slot id="bi-module" />

      <Principle name="Searching on the answer">
        <p>
          A boundary need not be in a list. When a question asks for the smallest whole number that works, and any
          larger number works too, the candidates themselves are a sorted list, false then true, and binary search over
          them finds the smallest that works with a number of tests about <Tex>{"\\log_2"}</Tex> of the number of
          candidates. The integer square root of <Tex>{"n"}</Tex> is one less than the smallest <Tex>{"r"}</Tex> with{" "}
          <Tex>{"r^2 > n"}</Tex>; the smallest lorry that can carry a day&rsquo;s parcels is the smallest load for which
          the parcels fit in the days allowed. Each test may itself be a loop, but a range of <Tex>{"R"}</Tex>{" "}
          candidates needs only about <Tex>{"\\log_2 R"}</Tex> tests.
        </p>
      </Principle>
      <Example name="An integer square root">
        <CodeBlock>{`def isqrt(n):
    lo, hi = 0, n + 1        # n + 1 squared is more than n
    while lo < hi:
        mid = (lo + hi) // 2
        if mid * mid > n:
            hi = mid
        else:
            lo = mid + 1
    return lo - 1`}</CodeBlock>
        <p>
          The condition <Code>mid * mid &gt; n</Code> is false for small <Code>mid</Code> and true from the square root
          on, so the loop ends on the smallest <Code>r</Code> with <Code>r * r &gt; n</Code>. For an <Code>n</Code> of
          sixty digits that is about two hundred looks, with whole numbers throughout, so no rounding error creeps in as
          it would with <Code>n ** 0.5</Code>.
        </p>
      </Example>
      <Slot id="bi-answer" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="bi-prove" />

      <Next>
        <NextLesson id="ds-sorting">
          Binary search needs a sorted list. Why the simple ways of sorting take about <Tex>{"n^2"}</Tex> steps, and how
          merge sort, by halving, takes <Tex>{"n \\log n"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Heaps.</strong> A list kept as a tree only about <Tex>{"\\log_2 n"}</Tex>{" "}
          levels deep gives the smallest of a changing collection in <Tex>{"\\log n"}</Tex> steps, without keeping it
          all sorted.
        </p>
        <p>
          <strong className="font-medium">Newton&rsquo;s method.</strong> Halving gains one binary digit of a root at
          every step; with the derivative, Newton&rsquo;s method doubles the number of correct digits at every step
          instead.
        </p>
      </Next>
    </>
  );
}
