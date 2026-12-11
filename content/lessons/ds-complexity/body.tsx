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
import { AmortisedAppends, StepGrowth } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 1: running time, and big O. */
export default function Body() {
  return (
    <>
      <p>
        Two programs can print the same answer and differ by hours in how long they take. Seconds are a poor measure:
        they change with the computer, and with whatever else it is doing. What does not change is how many steps a
        program takes, and above all how that number grows as the input grows. A program that is quick on a hundred
        items and hopeless on a million has a growth problem, and no faster computer will save it.
      </p>

      <h2 className="text-h4">Counting steps</h2>
      <Definition term="Running time">
        <p>
          The running time of a program is the number of basic steps it takes, written as a function of the size of its
          input, usually called <Tex>{"n"}</Tex>: the length of a list, the number of vertices of a graph. A basic step
          takes the same time whatever <Tex>{"n"}</Tex> is: an addition, a comparison, an assignment, reading{" "}
          <Code>xs[i]</Code>. When inputs of the same size take different numbers of steps, the usual measure is the
          worst case, the largest number over all inputs of size <Tex>{"n"}</Tex>.
        </p>
      </Definition>
      <Example name="Loops inside loops">
        <CodeBlock>{`for i in range(n):
    for j in range(n):
        pairs += 1`}</CodeBlock>
        <p>
          The inner loop runs <Tex>{"n"}</Tex> times for each of the <Tex>{"n"}</Tex> values of <Code>i</Code>, so the
          body runs <Tex>{"n \\times n = n^2"}</Tex> times. Start the inner loop at <Code>i + 1</Code> instead, to meet
          each pair once, and it runs <Tex>{"n - 1, n - 2, \\dots, 1, 0"}</Tex> times: an arithmetic series adding to{" "}
          <Tex>{"\\frac{n(n - 1)}{2}"}</Tex>, about half as many, but still growing like <Tex>{"n^2"}</Tex>.
        </p>
      </Example>
      <Example name="Halving">
        <p>
          A loop that halves <Code>n</Code> each time round, <Code>while n &gt; 1: n = n // 2</Code>, stops after about{" "}
          <Tex>{"\\log_2 n"}</Tex> passes: after <Tex>{"k"}</Tex> halvings, <Code>n</Code> has shrunk by a factor of{" "}
          <Tex>{"2^k"}</Tex>, and it is down to 1 once <Tex>{"2^k"}</Tex> reaches <Code>n</Code>. A million needs only
          19 halvings, and a billion 29. Halving is the shape of every fast search. Repeated squaring, which works out{" "}
          <Tex>{"a^e \\bmod n"}</Tex> for Fermat&rsquo;s little theorem and for cryptography, halves its exponent each
          step in the same way, so it needs about <Tex>{"2 \\log_2 e"}</Tex> multiplications rather than{" "}
          <Tex>{"e - 1"}</Tex>.
        </p>
      </Example>
      <Interactive name="Steps as n grows">
        <p className="text-body text-ink-secondary">
          Choose a shape of loop and a size. The program prints how many times its body ran, and the table gives that
          count at every size from 8 to 1024, with how many times the count before it each one is. That right-hand
          column is the shape&rsquo;s growth: watch it settle as <Tex>{"n"}</Tex> doubles.
        </p>
        <StepGrowth />
      </Interactive>
      <Slot id="cx-steps" />

      <Principle name="What Python's operations cost">
        <p>
          Some operations are one step whatever the size of the list; others hide a loop over it. For a list{" "}
          <Code>xs</Code> of <Tex>{"n"}</Tex> items, a set <Code>s</Code> and a dictionary <Code>d</Code>:
        </p>
      </Principle>
      <Table
        label="The steps Python's operations take"
        columns={["Operation", "Steps"]}
        rows={[
          [<Code key="a">xs[i], len(xs), xs.append(v), xs.pop()</Code>, "about 1"],
          [<Code key="b">xs.insert(0, v), xs.pop(0)</Code>, "about n: every later item moves one place"],
          [<Code key="c">v in xs, xs.index(v), xs.remove(v)</Code>, "up to n: compares from the start"],
          [<Code key="d">xs[a:b], list(xs), xs + ys</Code>, "one for each item copied"],
          [<Code key="e">sorted(xs), xs.sort()</Code>, "about n log₂ n"],
          [<Code key="f">v in s, s.add(v), d[k], d[k] = v</Code>, "about 1 on average: the hash picks the slot"],
        ]}
      />
      <Gap>
        <p>
          One line can hide a loop. In <Code>if v not in seen: seen.append(v)</Code> with <Code>seen</Code> a list, the
          test compares <Code>v</Code> with everything in <Code>seen</Code>, so a loop over <Tex>{"n"}</Tex> values that
          does it takes up to about <Tex>{"n^2/2"}</Tex> comparisons in all. Make <Code>seen</Code> a set and the same
          loop takes about <Tex>{"n"}</Tex> steps. Read every line of a loop and ask what it costs.
        </p>
      </Gap>
      <p>
        <Code>xs.append(v)</Code> is about one step on average, though now and then one append copies the whole list.
        The last part of this lesson shows why the average holds however long the list grows.
      </p>
      <Slot id="cx-costs" />
      <TryIt id="cx-try-timing">
        <p>
          Run it. Each round asks a list and a set holding the same values the same hundred questions, about values near
          the end of the list, for three sizes. The list&rsquo;s time roughly doubles as <Code>n</Code> doubles; the
          set&rsquo;s hardly moves.
        </p>
      </TryIt>
      <Check>
        <p>
          A loop puts <Tex>{"n"}</Tex> values at the front of a list that starts empty, with{" "}
          <Code>xs.insert(0, v)</Code>. About how many times is an item moved in all? What is a cheaper way to end with
          the same list?
        </p>
        <Answer>
          <p>
            The inserts move 0, 1, 2, …, <Tex>{"n - 1"}</Tex> items, <Tex>{"\\frac{n(n - 1)}{2}"}</Tex> in all.
            Appending each value and then reversing the list once, with <Code>xs.reverse()</Code>, gives the same list
            for about <Tex>{"n"}</Tex> appends and <Tex>{"n"}</Tex> moves.
          </p>
        </Answer>
      </Check>
      <Example name="Counting calls">
        <p>
          A recursive function&rsquo;s running time is the number of calls it makes times the work in each. A function
          that calls itself once on <Tex>{"n - 1"}</Tex> makes about <Tex>{"n"}</Tex> calls; one that calls itself twice
          on <Tex>{"n - 1"}</Tex> makes a tree of calls that doubles at every level, <Tex>{"2^{n+1} - 1"}</Tex> in all.
          The same two calls on <Tex>{"n / 2"}</Tex> make only about <Tex>{"2n"}</Tex>, because the tree has only{" "}
          <Tex>{"\\log_2 n"}</Tex> levels. Each count is a recurrence, solved by unrolling it; the plain recursive
          Fibonacci function, which calls itself on <Tex>{"n - 1"}</Tex> and <Tex>{"n - 2"}</Tex>, makes a number of
          calls that follows a linear recurrence and grows like <Tex>{"\\varphi^n"}</Tex>, about <Tex>{"1.618^n"}</Tex>.
        </p>
      </Example>
      <Slot id="cx-write" />

      <h2 className="text-h4">Big O</h2>
      <p>
        An exact count such as <Tex>{"3n^2 + 10n + 5"}</Tex> says more than anyone needs. For large <Tex>{"n"}</Tex> the{" "}
        <Tex>{"n^2"}</Tex> term swamps the others, and the 3 in front changes with the computer and the language. Big O
        keeps only the growth.
      </p>
      <Definition term="Big O">
        <p>
          For running times <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex>, <Tex>{"f(n) = O(g(n))"}</Tex> means there are
          constants <Tex>{"c > 0"}</Tex> and <Tex>{"n_0"}</Tex> such that <Tex>{"f(n) \\le c \\, g(n)"}</Tex> for every{" "}
          <Tex>{"n \\ge n_0"}</Tex>. From some size on, <Tex>{"f"}</Tex> is at most a constant times <Tex>{"g"}</Tex>.
        </p>
      </Definition>
      <Example name="A count, bounded">
        <p>
          <Tex>{"3n^2 + 10n + 5 = O(n^2)"}</Tex>. With <Tex>{"c = 4"}</Tex>, the claim{" "}
          <Tex>{"3n^2 + 10n + 5 \\le 4n^2"}</Tex> is <Tex>{"10n + 5 \\le n^2"}</Tex>, which fails at{" "}
          <Tex>{"n = 10"}</Tex> (105 against 100) and holds from <Tex>{"n = 11"}</Tex> on (115 against 121, and the gap
          only widens). So <Tex>{"c = 4"}</Tex> and <Tex>{"n_0 = 11"}</Tex> do. A larger <Tex>{"c"}</Tex> allows a
          smaller <Tex>{"n_0"}</Tex>: any pair that works proves the claim.
        </p>
      </Example>
      <Theorem name="Polynomials">
        <p>
          If <Tex>{"f(n) = a_k n^k + \\cdots + a_1 n + a_0"}</Tex> with <Tex>{"a_k > 0"}</Tex>, then{" "}
          <Tex>{"f(n) = O(n^k)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"n \\ge 1"}</Tex>, every power <Tex>{"n^i"}</Tex> with <Tex>{"i \\le k"}</Tex> is at most{" "}
          <Tex>{"n^k"}</Tex>, so each term <Tex>{"a_i n^i \\le |a_i| \\, n^k"}</Tex>. Adding them,{" "}
          <Tex>{"f(n) \\le (|a_k| + \\cdots + |a_0|) \\, n^k"}</Tex>, which is the definition with{" "}
          <Tex>{"c = |a_k| + \\cdots + |a_0|"}</Tex> and <Tex>{"n_0 = 1"}</Tex>.
        </p>
      </Proof>
      <Definition term="Ω and Θ">
        <p>
          <Tex>{"f(n) = \\Omega(g(n))"}</Tex> means <Tex>{"f(n) \\ge c \\, g(n)"}</Tex> for every{" "}
          <Tex>{"n \\ge n_0"}</Tex>, for some <Tex>{"c > 0"}</Tex> and <Tex>{"n_0"}</Tex>: a lower bound.{" "}
          <Tex>{"f(n) = \\Theta(g(n))"}</Tex> means both, so <Tex>{"f"}</Tex> grows exactly as fast as <Tex>{"g"}</Tex>,
          up to constant factors. When people say a sort is <Tex>{"O(n \\log n)"}</Tex>, they usually mean{" "}
          <Tex>{"\\Theta"}</Tex>.
        </p>
      </Definition>
      <Slot id="cx-big-o" />
      <Principle name="The ladder">
        <p>
          The growths met most often, slowest first:{" "}
          <Tex>{"1, \\ \\log n, \\ n, \\ n \\log n, \\ n^2, \\ n^3, \\ 2^n, \\ n!"}</Tex> Each is big O of every one
          after it and of none before it. The base of a logarithm does not matter, since{" "}
          <Tex>{"\\log_2 n = \\log_2 10 \\cdot \\log_{10} n"}</Tex> and a constant factor is what big O ignores; so it
          is written <Tex>{"\\log n"}</Tex> without one.
        </p>
      </Principle>
      <Principle name="The doubling test">
        <p>
          If a running time is <Tex>{"\\Theta(n^k)"}</Tex>, doubling <Tex>{"n"}</Tex> multiplies it by about{" "}
          <Tex>{"2^k"}</Tex>: twice as long for <Tex>{"n"}</Tex>, four times for <Tex>{"n^2"}</Tex>, eight for{" "}
          <Tex>{"n^3"}</Tex>. A logarithm only adds a step, and <Tex>{"n \\log n"}</Tex> a little more than doubles.
          Time a program at two sizes, and the ratio tells you its growth.
        </p>
      </Principle>
      <Gap>
        <p>
          Big O hides constants, and constants are real. <Tex>{"100 n \\log_2 n"}</Tex> steps is less than{" "}
          <Tex>{"n^2"}</Tex> only once <Tex>{"n"}</Tex> passes about a thousand, so for small inputs the
          &ldquo;slower&rdquo; algorithm can win. And <Tex>{"O"}</Tex> is only an upper bound: a running time that is{" "}
          <Tex>{"O(n)"}</Tex> is also <Tex>{"O(n^2)"}</Tex>, which is true and tells you less.
        </p>
      </Gap>
      <Slot id="cx-ladder" />
      <Check>
        <p>
          Is <Tex>{"2^{n+1} = O(2^n)"}</Tex>? Is <Tex>{"2^{2n} = O(2^n)"}</Tex>?
        </p>
        <Answer>
          <p>
            The first is, with <Tex>{"c = 2"}</Tex>, since <Tex>{"2^{n+1} = 2 \\cdot 2^n"}</Tex>. The second is not:{" "}
            <Tex>{"2^{2n} = 2^n \\cdot 2^n"}</Tex>, and <Tex>{"2^n"}</Tex> passes any constant <Tex>{"c"}</Tex>, so no{" "}
            <Tex>{"c"}</Tex> keeps <Tex>{"2^{2n} \\le c \\cdot 2^n"}</Tex> for every large <Tex>{"n"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Amortised cost</h2>
      <p>
        A Python list keeps its items side by side in one block of memory, with spare room at the end. An append that
        finds room writes the item: one step. An append that finds the block full must move the list to a larger block,
        copying every item first: as many steps as the list is long. The worst append is dear, but dear appends are
        rare, and for a loop of appends what matters is the total.
      </p>
      <Definition term="Amortised cost">
        <p>
          An operation has amortised cost <Tex>{"c"}</Tex> when every sequence of <Tex>{"n"}</Tex> of them, from an
          empty start, costs at most <Tex>{"c \\, n"}</Tex> in all. It bounds the total of every sequence, so it is a
          guarantee, not an average over lucky inputs: one operation may cost far more than <Tex>{"c"}</Tex>, but never
          often enough to take the total past <Tex>{"c \\, n"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Doubling makes appending cheap">
        <p>
          An array starts with room for one item and doubles its room whenever an append finds it full, copying every
          item it holds into the new block. Then <Tex>{"n"}</Tex> appends copy fewer than <Tex>{"2n"}</Tex> items in
          all, so an append has amortised cost at most 3: one step to write the item and two for copies.
        </p>
      </Theorem>
      <Proof>
        <p>
          An append copies only when it finds the array full, holding 1, 2, 4, … items: a power of 2, and fewer than the{" "}
          <Tex>{"n"}</Tex> items appended in all. If the largest such power is <Tex>{"2^k"}</Tex>, the copies add up to
          the geometric series <Tex>{"1 + 2 + 4 + \\cdots + 2^k = 2^{k+1} - 1"}</Tex>, and since <Tex>{"2^k < n"}</Tex>{" "}
          that is less than <Tex>{"2n"}</Tex>. With the <Tex>{"n"}</Tex> writes, the appends cost less than{" "}
          <Tex>{"3n"}</Tex>.
        </p>
      </Proof>
      <Interactive name="Appends and copies">
        <p className="text-body text-ink-secondary">
          Choose how the array grows when it is full, and how many appends to make. Each bar is one append&rsquo;s cost,
          and the program beside it prints the copies made and the room at the end. Watch the average cost as the
          appends go on.
        </p>
        <AmortisedAppends />
      </Interactive>
      <Slot id="am-doubling" />

      <Principle name="Grow by a factor, never by a fixed amount">
        <p>
          Growing by a fixed amount, say four more places each time, copies 1, then 5, then 9, …: about{" "}
          <Tex>{"n^2/8"}</Tex> items for <Tex>{"n"}</Tex> appends, so an append&rsquo;s amortised cost grows like{" "}
          <Tex>{"n"}</Tex>. Growing by any factor <Tex>{"r > 1"}</Tex> keeps it constant. The largest copy is of fewer
          than <Tex>{"n"}</Tex> items, the one before it of fewer than <Tex>{"n/r"}</Tex>, and so on, so the copies add
          up to less than{" "}
          <Tex>{"n \\left(1 + \\frac{1}{r} + \\frac{1}{r^2} + \\cdots\\right) = \\frac{r}{r - 1} \\, n"}</Tex>. CPython
          grows a list by about an eighth each time, trading a few more copies for less spare room.
        </p>
      </Principle>
      <Gap>
        <p>
          Shrinking needs the same care. An array that halves its room as soon as a pop leaves it half full can be made
          to copy on every operation: full, an append doubles it and copies everything; a pop leaves it half full, and
          halving copies everything again; and so on, back and forth. Halving only when a quarter full keeps room to
          spare either way, and both appends and pops stay amortised constant. And amortised constant is about totals:
          one append can still copy a million items, a pause that a program which must answer within a millisecond may
          not be able to afford.
        </p>
      </Gap>
      <Check>
        <p>
          A program appends ten million items to an empty list. The whole run is quick, yet one append took thousands of
          times longer than the rest. Does that break the amortised bound?
        </p>
        <Answer>
          <p>
            No. The bound is on the total: the slow append was one that found the list full and copied millions of
            items. Such appends are rare enough that all ten million together still cost a constant times ten million.
          </p>
        </Answer>
      </Check>
      <Slot id="am-growth" />

      <Principle name="Paying ahead">
        <p>
          Another way to see the bound: charge every append 3. One pays for writing the item and two are saved with it.
          When an array with room for <Tex>{"m"}</Tex> fills, the <Tex>{"m/2"}</Tex> items appended since it last grew
          have saved <Tex>{"m"}</Tex>, exactly enough to copy all <Tex>{"m"}</Tex> items. The savings never run out, so
          the true cost of <Tex>{"n"}</Tex> appends never passes the <Tex>{"3n"}</Tex> charged for them.
        </p>
      </Principle>
      <Example name="Counting in binary">
        <p>
          Adding 1 to a number in binary turns the 1s at its right-hand end into 0s and the 0 before them into a 1:{" "}
          <Code>0111</Code> becomes <Code>1000</Code>, four bits flipped. One increment can flip every bit, yet the last
          bit flips on every increment, the one before it on every second, the next on every fourth. Counting from 0 up
          to <Tex>{"n"}</Tex> flips fewer than <Tex>{"n + n/2 + n/4 + \\cdots = 2n"}</Tex> bits: fewer than two an
          increment, amortised.
        </p>
      </Example>
      <Slot id="am-counter" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cx-prove" />

      <Next>
        <NextLesson id="ds-binary-search">
          The halving loop put to work: finding a value in a sorted list of a billion items in thirty steps, with a loop
          invariant to prove it right.
        </NextLesson>
        <p>
          <strong className="font-medium">Sorting.</strong> Why the simple sorts take <Tex>{"n^2"}</Tex> steps, and how
          merge sort, by halving, takes <Tex>{"n \\log n"}</Tex>, a running time worked out from a recurrence.
        </p>
        <p>
          <strong className="font-medium">Limits.</strong> Big O compares growths up to a constant factor; a limit makes
          &ldquo;as <Tex>{"n"}</Tex> grows&rdquo; exact, and the ratio of two running times settles on a limit when one
          is <Tex>{"\\Theta"}</Tex> of the other.
        </p>
      </Next>
    </>
  );
}
