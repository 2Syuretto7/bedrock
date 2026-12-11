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
import { StepGrowth } from "@/components/viz/lazy";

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
      <Example name="Why append is cheap">
        <p>
          A list keeps spare room at its end. When the room runs out, Python moves the list to a larger block, copying
          every item. CPython makes each block about an eighth larger than the last, and the argument works for any
          fixed fraction; to keep the sums simple, suppose each block is twice the size. Then appending <Tex>{"n"}</Tex>{" "}
          items to an empty list copies <Tex>{"1 + 2 + 4 + \\cdots"}</Tex> items at its moves, a geometric series that
          is less than <Tex>{"2n"}</Tex> in all: fewer than two copies for each append, on average. An operation that is
          cheap on average over any long run, though now and then dear, takes amortised constant time.
        </p>
      </Example>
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
