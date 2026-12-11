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
import { RecursionTree } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 5: recursion trees, the master theorem, and divide and conquer beyond sorting. */
export default function Body() {
  return (
    <>
      <p>
        Binary search, merge sort, quicksort at its best and quickselect all solve a problem by solving smaller copies
        of it. Their running times are written in terms of themselves, as recurrences, and one picture solves nearly all
        of them: the tree of calls, added up a level at a time.
      </p>

      <h2 className="text-h4">Recursion trees</h2>
      <Definition term="A recurrence for a running time">
        <p>
          An algorithm that makes <Tex>{"a"}</Tex> calls on inputs <Tex>{"b"}</Tex> times smaller, and does{" "}
          <Tex>{"f(n)"}</Tex> work of its own to split the input and combine the answers, takes time{" "}
          <Tex>{"T(n) = aT(n/b) + f(n)"}</Tex>, with <Tex>{"T(1) = 1"}</Tex>. Merge sort has <Tex>{"a = 2"}</Tex>,{" "}
          <Tex>{"b = 2"}</Tex> and <Tex>{"f(n) = n"}</Tex>; binary search has <Tex>{"a = 1"}</Tex>, <Tex>{"b = 2"}</Tex>{" "}
          and <Tex>{"f(n) = 1"}</Tex>.
        </p>
      </Definition>
      <Definition term="Recursion tree">
        <p>
          The first call is the root, labelled with its own work, <Tex>{"f(n)"}</Tex>. Its children are the{" "}
          <Tex>{"a"}</Tex> calls it makes, each labelled <Tex>{"f(n/b)"}</Tex>, and so on down to the leaves, the calls
          on inputs of size 1, which cost 1 each. <Tex>{"T(n)"}</Tex> is the sum of every label. Level <Tex>{"i"}</Tex>,
          counting the root as level 0, has <Tex>{"a^i"}</Tex> calls on inputs of size <Tex>{"n/b^i"}</Tex>, so it does{" "}
          <Tex>{"a^i f(n/b^i)"}</Tex> work, and the leaves are level <Tex>{"\\log_b n"}</Tex>.
        </p>
      </Definition>
      <Example name="Merge sort's tree">
        <p>
          For <Tex>{"T(n) = 2T(n/2) + n"}</Tex>, level <Tex>{"i"}</Tex> has <Tex>{"2^i"}</Tex> calls of size{" "}
          <Tex>{"n/2^i"}</Tex>, so every level above the leaves does exactly <Tex>{"n"}</Tex> work. There are{" "}
          <Tex>{"\\log_2 n"}</Tex> such levels, and <Tex>{"n"}</Tex> leaves, so <Tex>{"T(n) = n \\log_2 n + n"}</Tex>{" "}
          when <Tex>{"n"}</Tex> is a power of two. For <Tex>{"n = 8"}</Tex> that is <Tex>{"24 + 8 = 32"}</Tex>.
        </p>
      </Example>
      <Example name="Quickselect's lucky tree">
        <p>
          If every pivot lands in the middle, quickselect makes one call on half the items:{" "}
          <Tex>{"T(n) = T(n/2) + n"}</Tex>. The tree is a single path, and its levels do{" "}
          <Tex>{"n, \\frac{n}{2}, \\frac{n}{4}, \\dots, 2"}</Tex>, then 1 at the leaf: <Tex>{"2n - 1"}</Tex> in all. The
          root alone does half the work.
        </p>
      </Example>
      <Slot id="rt-tree" />

      <Interactive name="A tree of calls, level by level">
        <p className="text-body text-ink-secondary">
          Pick a recurrence and a size. Each row is one level of the tree, with a bar for its work; watch which end of
          the tree the long bars gather at as you change the recurrence.
        </p>
        <RecursionTree />
      </Interactive>
      <Principle name="Three shapes of tree">
        <p>
          When <Tex>{"f(n) = n^d"}</Tex>, level <Tex>{"i"}</Tex> does{" "}
          <Tex>{"a^i (n/b^i)^d = n^d \\left(\\frac{a}{b^d}\\right)^i"}</Tex>: each level does a fixed multiple{" "}
          <Tex>{"r = a/b^d"}</Tex> of the level above it, and the levels form a geometric series, the same sum that
          showed an array that doubles is cheap to append to. If <Tex>{"r < 1"}</Tex> the levels shrink and the root
          outweighs all the rest together. If <Tex>{"r = 1"}</Tex> every level does the same work, and the total is one
          level times the number of levels. If <Tex>{"r > 1"}</Tex> the levels grow and the leaves outweigh the rest.
        </p>
      </Principle>
      <Principle name="Check the answer by induction">
        <p>
          A tree suggests an exact answer, and induction on <Tex>{"k"}</Tex> proves it for every <Tex>{"n = b^k"}</Tex>.
          Merge sort&rsquo;s tree suggests <Tex>{"T(2^k) = (k + 1)2^k"}</Tex>. It holds at <Tex>{"k = 0"}</Tex>, since{" "}
          <Tex>{"T(1) = 1"}</Tex>; and if it holds at <Tex>{"k"}</Tex>, then{" "}
          <Tex>{"T(2^{k+1}) = 2(k + 1)2^k + 2^{k+1} = (k + 2)2^{k+1}"}</Tex>, so it holds at <Tex>{"k + 1"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          Inputs are rarely an exact power of <Tex>{"b"}</Tex>. Halving 13 items gives parts of 6 and 7, and the
          recurrence really has floors and ceilings in it. They change the totals a little but never the growth: a
          running time that grows with <Tex>{"n"}</Tex> lies between its values at the powers of <Tex>{"b"}</Tex> either
          side of <Tex>{"n"}</Tex>, which differ by a constant factor.
        </p>
      </Gap>
      <Check>
        <p>
          A function on a list calls itself on each half and otherwise does a fixed amount of work:{" "}
          <Tex>{"T(n) = 2T(n/2) + 1"}</Tex>. Which end of its tree carries the work, and about how much is there in all?
        </p>
        <Answer>
          <p>
            The leaves. The levels do <Tex>{"1, 2, 4, \\dots"}</Tex>, doubling, down to <Tex>{"n"}</Tex> leaves, so the
            total is <Tex>{"2n - 1"}</Tex>: linear, with the leaves alone more than half of it.
          </p>
        </Answer>
      </Check>
      <Slot id="rt-shapes" />

      <h2 className="text-h4">The master theorem</h2>
      <p>
        The three shapes cover every recurrence of the form <Tex>{"aT(n/b) + n^d"}</Tex>, so the tree can be added up
        once and for all.
      </p>
      <Theorem name="The master theorem">
        <p>
          Let <Tex>{"a \\ge 1"}</Tex>, <Tex>{"b > 1"}</Tex> and <Tex>{"d \\ge 0"}</Tex>, and let{" "}
          <Tex>{"T(n) = aT(n/b) + \\Theta(n^d)"}</Tex>. Then <Tex>{"T(n) = \\Theta(n^d)"}</Tex> if{" "}
          <Tex>{"a < b^d"}</Tex>, <Tex>{"T(n) = \\Theta(n^d \\log n)"}</Tex> if <Tex>{"a = b^d"}</Tex>, and{" "}
          <Tex>{"T(n) = \\Theta(n^{\\log_b a})"}</Tex> if <Tex>{"a > b^d"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let each call on an input of size <Tex>{"m"}</Tex> do about <Tex>{"c \\, m^d"}</Tex> work, and let{" "}
          <Tex>{"L = \\log_b n"}</Tex>. Level <Tex>{"i"}</Tex> does <Tex>{"c \\, n^d r^i"}</Tex> with{" "}
          <Tex>{"r = a/b^d"}</Tex>, so <Tex>{"T(n)"}</Tex> is about <Tex>{"c \\, n^d (1 + r + \\cdots + r^L)"}</Tex>. If{" "}
          <Tex>{"r < 1"}</Tex>, the bracket lies between 1 and <Tex>{"\\frac{1}{1 - r}"}</Tex>, a constant, so{" "}
          <Tex>{"T(n) = \\Theta(n^d)"}</Tex>. If <Tex>{"r = 1"}</Tex>, the bracket is <Tex>{"L + 1"}</Tex>, so{" "}
          <Tex>{"T(n) = \\Theta(n^d \\log n)"}</Tex>. If <Tex>{"r > 1"}</Tex>, the bracket lies between{" "}
          <Tex>{"r^L"}</Tex> and <Tex>{"\\frac{r}{r - 1} r^L"}</Tex>, so <Tex>{"T(n) = \\Theta(n^d r^L)"}</Tex>, and{" "}
          <Tex>{"n^d r^L = n^d \\frac{a^L}{(b^L)^d} = a^L = a^{\\log_b n} = n^{\\log_b a}"}</Tex>, since{" "}
          <Tex>{"b^L = n"}</Tex>.
        </p>
      </Proof>
      <Table
        label="The master theorem at work"
        columns={["Algorithm", "Recurrence", "a against b^d", "Grows as"]}
        rows={[
          ["Binary search", "T(n/2) + 1", "1 = 1", "Θ(log n)"],
          ["Quickselect, lucky", "T(n/2) + n", "1 < 2", "Θ(n)"],
          ["Merge sort", "2T(n/2) + n", "2 = 2", "Θ(n log n)"],
          ["Multiplying, split four ways", "4T(n/2) + n", "4 > 2", "Θ(n²)"],
          ["Karatsuba", "3T(n/2) + n", "3 > 2", "Θ(n^1.585)"],
        ]}
      />
      <Principle name="What doubling the input does">
        <p>
          When the leaves carry the work, doubling <Tex>{"n"}</Tex> (with <Tex>{"b = 2"}</Tex>) multiplies the number of
          leaves by <Tex>{"a"}</Tex>, and so the running time by about <Tex>{"a"}</Tex>. When the root carries it,
          doubling <Tex>{"n"}</Tex> multiplies the time by about <Tex>{"2^d"}</Tex>, as for the root&rsquo;s own work.
          So the doubling test of Running time and big O reads the case straight off a program&rsquo;s timings.
        </p>
      </Principle>
      <Slot id="mt-case" />

      <Gap>
        <p>
          The theorem covers only inputs divided by a constant and work that is a power of <Tex>{"n"}</Tex>. A
          recurrence that subtracts, such as quicksort&rsquo;s worst case <Tex>{"T(n) = T(n - 1) + n"}</Tex>, has a tree
          that is a path <Tex>{"n"}</Tex> levels long, and <Tex>{"T(n) = 2T(n - 1) + 1"}</Tex> doubles at every one of
          its <Tex>{"n"}</Tex> levels: exponential. Work of <Tex>{"n \\log n"}</Tex> is not a power of <Tex>{"n"}</Tex>{" "}
          either, and <Tex>{"2T(n/2) + n \\log n"}</Tex> comes to <Tex>{"\\Theta(n \\log^2 n)"}</Tex>. For these, draw
          the tree.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"T(n) = 2T(n/4) + \\sqrt{n}"}</Tex>. Which case of the master theorem applies, and what does{" "}
          <Tex>{"T(n)"}</Tex> grow as?
        </p>
        <Answer>
          <p>
            Here <Tex>{"d = \\frac{1}{2}"}</Tex> and <Tex>{"b^d = 4^{1/2} = 2 = a"}</Tex>: the middle case, with no
            level outweighing the others, so <Tex>{"T(n) = \\Theta(\\sqrt{n} \\log n)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mt-limits" />

      <h2 className="text-h4">Divide and conquer beyond sorting</h2>
      <Definition term="Divide and conquer">
        <p>
          Split a problem into smaller problems of the same kind, solve each by the same method, and combine their
          answers. The master theorem&rsquo;s three numbers say what it costs: how many parts, how much smaller, and how
          much work splitting and combining take. Making an algorithm faster means needing fewer parts or cheaper
          combining.
        </p>
      </Definition>
      <p>
        Python&rsquo;s whole numbers have no limit, and multiplying numbers thousands of digits long is everyday work in
        cryptography. The schoolbook method multiplies every digit of one number by every digit of the other:{" "}
        <Tex>{"n^2"}</Tex> small products for two numbers of <Tex>{"n"}</Tex> digits.
      </p>
      <Example name="Splitting a multiplication">
        <p>
          Write <Tex>{"x = x_1 10^m + x_0"}</Tex> and <Tex>{"y = y_1 10^m + y_0"}</Tex>, with <Tex>{"m = n/2"}</Tex>.
          Then <Tex>{"xy = x_1 y_1 10^{2m} + (x_1 y_0 + x_0 y_1) 10^m + x_0 y_0"}</Tex>: four products of half-size
          numbers, and some additions and shifts. That is <Tex>{"T(n) = 4T(n/2) + n"}</Tex>, which is{" "}
          <Tex>{"\\Theta(n^2)"}</Tex>. Splitting alone gains nothing.
        </p>
      </Example>
      <Principle name="Karatsuba's trick">
        <p>
          The middle term needs only the sum <Tex>{"x_1 y_0 + x_0 y_1"}</Tex>, not its two products, and{" "}
          <Tex>{"(x_1 + x_0)(y_1 + y_0) - x_1 y_1 - x_0 y_0"}</Tex> is exactly that sum. So three products of half-size
          numbers do: <Tex>{"T(n) = 3T(n/2) + n"}</Tex>, which is <Tex>{"\\Theta(n^{\\log_2 3})"}</Tex>, about{" "}
          <Tex>{"n^{1.585}"}</Tex>. For a million digits that is about <Tex>{"3 \\times 10^9"}</Tex> small products in
          place of <Tex>{"10^{12}"}</Tex>. Anatoly Karatsuba found it in 1960, a week after hearing Kolmogorov suggest
          that <Tex>{"n^2"}</Tex> could not be beaten.
        </p>
      </Principle>
      <CodeBlock>{`def karatsuba(x, y):
    if x < 10 or y < 10:
        return x * y
    m = max(len(str(x)), len(str(y))) // 2
    p = 10 ** m
    x1, x0 = divmod(x, p)
    y1, y0 = divmod(y, p)
    high = karatsuba(x1, y1)
    low = karatsuba(x0, y0)
    middle = karatsuba(x1 + x0, y1 + y0) - high - low
    return high * p * p + middle * p + low`}</CodeBlock>
      <p>
        For <Tex>{"1234 \\times 5678"}</Tex>: <Tex>{"12 \\times 56 = 672"}</Tex>, <Tex>{"34 \\times 78 = 2652"}</Tex>,
        and <Tex>{"46 \\times 134 - 672 - 2652 = 2840"}</Tex>, so the product is{" "}
        <Tex>{"6{,}720{,}000 + 284{,}000 + 2{,}652 = 7{,}006{,}652"}</Tex>.
      </p>
      <TryIt id="dc-try-karatsuba">
        <p>
          Run it. Each line multiplies two random numbers with Karatsuba&rsquo;s method and counts the one-digit
          products it makes. Each time the digits double, the count grows roughly threefold, where the schoolbook count
          grows fourfold.
        </p>
      </TryIt>
      <Gap>
        <p>
          Recursing all the way down to single digits is slow in practice: the additions and the bookkeeping cost more
          than they save on short numbers. Real code stops at a few dozen digits and multiplies those the schoolbook
          way. CPython itself multiplies its whole numbers by Karatsuba&rsquo;s method once both are hundreds of digits
          long.
        </p>
      </Gap>
      <Slot id="dc-karatsuba" />

      <Example name="Powers by squaring">
        <p>
          Computing <Tex>{"x^n"}</Tex> by multiplying <Tex>{"n - 1"}</Tex> times is hopeless when <Tex>{"n"}</Tex> has
          hundreds of digits, as it does in the key exchanges that secure web traffic. Halve the exponent instead:{" "}
          <Tex>{"x^n = (x^{n/2})^2"}</Tex> when <Tex>{"n"}</Tex> is even, and <Tex>{"x \\cdot (x^{(n-1)/2})^2"}</Tex>{" "}
          when it is odd. That is <Tex>{"T(n) = T(n/2) + 1"}</Tex>, so about <Tex>{"2 \\log_2 n"}</Tex> multiplications:
          a squaring for each binary digit of <Tex>{"n"}</Tex>, and one more for each digit that is 1.
        </p>
      </Example>
      <CodeBlock>{`def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x`}</CodeBlock>
      <p>
        Python&rsquo;s <Code>pow(x, n, m)</Code> works this way, taking the remainder on division by <Code>m</Code>{" "}
        after every multiplication so that the numbers never grow past <Code>m</Code> squared.
      </p>
      <Example name="Counting inversions while merging">
        <p>
          An inversion is a pair of items out of order. Checking every pair takes about <Tex>{"n^2/2"}</Tex>{" "}
          comparisons, but merge sort can count them as it goes. The inversions of a list are those within its left
          half, those within its right half, and those with one item in each; the halves are counted by the calls, and
          the merge counts the rest. Whenever it takes an item from the right half, every item still waiting in the left
          half is larger and came before it, so each makes an inversion with it. Merging <Code>[2, 5, 8]</Code> with{" "}
          <Code>[1, 6]</Code>, the 1 is taken while three items wait, and the 6 while one does: four inversions across
          the halves. The count costs nothing extra, so it takes <Tex>{"\\Theta(n \\log n)"}</Tex> time, as merge sort
          does.
        </p>
      </Example>
      <Check>
        <p>
          The Toom–Cook method splits each number into three parts instead of two, and gets by with 5 products of
          third-size numbers where the obvious way needs 9. What does its running time grow as?
        </p>
        <Answer>
          <p>
            <Tex>{"T(n) = 5T(n/3) + n"}</Tex>, and <Tex>{"5 > 3^1"}</Tex>, so the leaves carry the work:{" "}
            <Tex>{"\\Theta(n^{\\log_3 5})"}</Tex>, about <Tex>{"n^{1.465}"}</Tex>, faster again than Karatsuba&rsquo;s{" "}
            <Tex>{"n^{1.585}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="dc-more" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="rt-prove" />

      <Next>
        <NextLesson id="ds-linked-lists">
          So far every structure has been Python&rsquo;s list, its items side by side in memory. A linked list keeps
          each item with a pointer to the next instead, which makes some operations cheap that a list makes dear, and
          carries the stacks and queues that algorithms lean on.
        </NextLesson>
        <p>
          <strong className="font-medium">Dynamic programming.</strong> When the smaller problems of a divide and
          conquer overlap, the same call is made again and again; solving each once and remembering its answer turns
          exponential time into polynomial.
        </p>
        <p>
          <strong className="font-medium">Faster multiplication.</strong> Splitting into more parts lowers the exponent
          further, and the fast Fourier transform multiplies two numbers of <Tex>{"n"}</Tex> digits in about{" "}
          <Tex>{"n \\log n"}</Tex> steps.
        </p>
      </Next>
    </>
  );
}
