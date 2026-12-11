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
import { Tex, TexBlock } from "@/components/maths/tex";
import { CoinTable } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 13: dynamic programming, and dynamic programming on sequences. */
export default function Body() {
  return (
    <>
      <p>
        Greedy algorithms, the last lesson, ended with a rule that fails: with coins of 1, 3 and 4, taking the largest
        coin first makes 6 as 4, 1 and 1, where 3 and 3 would do. No exchange argument can rescue it. The safe way is to
        try every first coin and keep the best, and the question is how to do that without trying everything twice.
      </p>
      <p>Try every first coin. Whatever it is, the rest must be the fewest coins for what is left:</p>
      <CodeBlock>{`def fewest(amount, coins):
    if amount == 0:
        return 0
    options = [fewest(amount - c, coins) for c in coins if c <= amount]
    return 1 + min(options)`}</CodeBlock>
      <p>
        With a coin of 1 in the list every amount can be made, so <Code>options</Code> is never empty. The function is
        right, and hopeless: <Code>fewest(40, [1, 3, 4])</Code> makes tens of millions of calls, because it works out
        the fewest coins for 30 along every route that reaches 30.
      </p>

      <h2 className="text-h4">Overlapping subproblems</h2>
      <p>
        Fibonacci numbers show the trouble most simply. <Code>fib(n)</Code> calls <Code>fib(n - 1)</Code> and{" "}
        <Code>fib(n - 2)</Code>, and <Code>fib(n - 1)</Code> calls <Code>fib(n - 2)</Code> again. In the tree of calls
        for <Code>fib(6)</Code>, <Code>fib(4)</Code> appears twice, <Code>fib(3)</Code> three times and{" "}
        <Code>fib(2)</Code> five times: the counts are Fibonacci numbers themselves, so the calls grow as fast as the
        answer, by a factor of about 1.618 for each step of <Code>n</Code>.
      </p>
      <Definition term="Overlapping subproblems">
        <p>
          A recursion has overlapping subproblems when the same smaller problem is reached along many routes. There are
          only a few different subproblems (amounts from 0 to 40, or numbers from 0 to <Code>n</Code>), but each is
          solved again every time it is reached. Merge sort, by contrast, splits a list into halves that never meet, so
          divide and conquer has nothing to remember.
        </p>
      </Definition>
      <Principle name="Optimal substructure">
        <p>
          The coin recursion is right because a best answer is made of best answers to smaller problems: take the first
          coin off the fewest coins for 6, and what remains must be the fewest for what is left. A problem with this
          property, and with overlapping subproblems, is one for dynamic programming.
        </p>
      </Principle>
      <Theorem name="The coin recurrence is right">
        <p>
          If every amount from 0 to <Tex>{"a"}</Tex> can be made from the coins, the fewest coins for{" "}
          <Tex>{"a > 0"}</Tex> is <Tex>{"F(a) = 1 + \\min_{c \\le a} F(a - c)"}</Tex>, the minimum over the coins{" "}
          <Tex>{"c"}</Tex> no larger than <Tex>{"a"}</Tex>, with <Tex>{"F(0) = 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take a best way to make <Tex>{"a"}</Tex>, with <Tex>{"F(a)"}</Tex> coins, and let <Tex>{"c"}</Tex> be one of
          them. The others make <Tex>{"a - c"}</Tex>, so they number at least <Tex>{"F(a - c)"}</Tex>, and{" "}
          <Tex>{"F(a) \\ge 1 + F(a - c)"}</Tex>, which is at least the minimum. The other way round, for any coin{" "}
          <Tex>{"c \\le a"}</Tex>, adding <Tex>{"c"}</Tex> to a best way of making <Tex>{"a - c"}</Tex> makes{" "}
          <Tex>{"a"}</Tex> with <Tex>{"1 + F(a - c)"}</Tex> coins, so <Tex>{"F(a)"}</Tex> is at most each of these and
          at most their minimum. The two bounds meet.
        </p>
      </Proof>
      <p>
        The step that swaps the rest of a best answer for a best answer to the smaller problem, and loses nothing, is
        called cut and paste. It is the proof behind every recurrence in this lesson.
      </p>

      <h2 className="text-h4">Memoising</h2>
      <p>
        Since there are few different subproblems, remember each answer the first time it is worked out, in a dictionary
        keyed by the arguments, and look it up every time after. That is memoising:
      </p>
      <CodeBlock>{`def fewest(amount, coins, memo=None):
    if memo is None:
        memo = {}
    if amount == 0:
        return 0
    if amount not in memo:
        memo[amount] = 1 + min(fewest(amount - c, coins, memo) for c in coins if c <= amount)
    return memo[amount]`}</CodeBlock>
      <p>
        Now each amount from 0 to <Tex>{"a"}</Tex> is worked out once, looking at each of the <Tex>{"k"}</Tex> coins,
        and every other call is a dictionary lookup in constant time on average. The time is in proportion to{" "}
        <Tex>{"a k"}</Tex> instead of growing exponentially with <Tex>{"a"}</Tex>. <Code>@cache</Code> from{" "}
        <Code>functools</Code> does the same for a function whose arguments can be hashed.
      </p>
      <Principle name="Counting the work">
        <p>
          The time of a dynamic programme is the number of different subproblems times the work to combine the answers
          for one of them. Fibonacci has <Tex>{"n + 1"}</Tex> subproblems with constant work each; coin change has{" "}
          <Tex>{"a + 1"}</Tex> with <Tex>{"k"}</Tex> each.
        </p>
      </Principle>
      <Check>
        <p>
          A memoised <Code>fib</Code> is called as <Code>fib(50)</Code>. How many different arguments does it ever see?
        </p>
        <Answer>
          <p>51: every whole number from 0 to 50. Each is worked out once; every later call with it is a lookup.</p>
        </Answer>
      </Check>
      <Slot id="dp-memo" />

      <h2 className="text-h4">Filling a table</h2>
      <p>
        The memoised recursion still recurses: <Code>fewest(5000, [1, 3, 4])</Code> goes 5,000 calls deep and stops with
        a RecursionError. Turn it round instead. Work out the answer for 0, then 1, then 2, each from answers already in
        a list, until the amount wanted:
      </p>
      <CodeBlock>{`def fewest(amount, coins):
    best = [0] + [None] * amount
    for a in range(1, amount + 1):
        best[a] = 1 + min(best[a - c] for c in coins if c <= a)
    return best[amount]`}</CodeBlock>
      <p>
        This is filling a table from the bottom up. It does the same work as memoising, with no recursion, and the order
        is the one thing to get right: each cell must come after every cell it reads. For amounts that is simply
        smallest first. In general the subproblems and what each needs form a graph with directions and no cycles, and
        any topological order of it will do.
      </p>
      <Principle name="The recipe">
        <p>
          Say what one subproblem is and what its answer means (the fewest coins for amount <Tex>{"a"}</Tex>). Write the
          recurrence that makes it from smaller ones, and prove it by cut and paste. Give the base cases that need no
          smaller ones. Choose an order in which every cell comes after the ones it reads. Say which cell holds the
          answer.
        </p>
      </Principle>
      <Interactive name="The fewest coins, amount by amount">
        <p className="text-body text-ink-secondary">
          Fill the table for three sets of coins and compare each cell with greedy change. With coins of 2 and 5 some
          amounts cannot be made at all, so a cell has to be able to say none.
        </p>
        <CoinTable />
      </Interactive>
      <Gap>
        <p>
          With coins of 2 and 5, the table above breaks: for amount 1 no coin fits and <Code>min</Code> of nothing stops
          with a ValueError, and for 3 the only coin that fits leaves 1, which cannot be made. A table for coins without
          a 1 needs a mark for amounts that cannot be made, such as <Code>None</Code> or infinity, and must skip it when
          taking the minimum.
        </p>
      </Gap>
      <Slot id="dp-table" />

      <h2 className="text-h4">Dynamic programming on sequences</h2>
      <p>
        Many problems on a list or an amount take a subproblem to be a smaller amount, or the first <Tex>{"i"}</Tex>{" "}
        items, or the items ending at position <Tex>{"i"}</Tex>. Each of the problems below is the recipe with one such
        choice.
      </p>
      <Example name="The number of ways to make an amount">
        <p>
          How many ways can coins of 1, 2 and 5 make 10, counting 5 + 5 and 5 + 2 + 2 + 1 as different ways but 2 + 1
          and 1 + 2 as the same? Let <Code>ways[a]</Code> count the ways to make <Code>a</Code> from the coins seen so
          far, and take the coins one at a time:
        </p>
        <CodeBlock>{`ways = [1] + [0] * 10
for c in [1, 2, 5]:
    for a in range(c, 11):
        ways[a] += ways[a - c]`}</CodeBlock>
        <p>
          After the coin <Code>c</Code>, <Code>ways[a]</Code> counts the ways that use only coins up to <Code>c</Code>:
          those that use none of <Code>c</Code>, already counted, plus those that use at least one, which are the ways
          for <Code>a - c</Code>. Putting the amounts in the outer loop instead would count 2 + 1 and 1 + 2 as two ways:
          it counts orders, not collections.
        </p>
      </Example>
      <Slot id="seq-coins" />
      <Definition term="Longest increasing subsequence">
        <p>
          A subsequence of a list keeps some of its items in their order, not necessarily next to each other. The
          longest increasing subsequence of 3, 1, 4, 1, 5, 9, 2, 6 has four items: 1, 4, 5, 9, or 3, 4, 5, 6, among
          others. Let <Code>L[i]</Code> be the length of the longest one that ends with item <Code>i</Code>. It is 1
          more than the longest that ends at an earlier, smaller item:
        </p>
        <TexBlock>{"L[i] = 1 + \\max \\{\\, L[j] : j < i,\\ x_j < x_i \\,\\}"}</TexBlock>
        <p>
          with the maximum of no items taken as 0. The answer is the largest <Code>L[i]</Code>, not{" "}
          <Code>L[n - 1]</Code>: the longest need not end at the last item. Filling <Code>L</Code> left to right takes
          time in proportion to <Tex>{"n^2"}</Tex>; keeping, for each length, the smallest item a subsequence of that
          length can end with, and finding its place with <Code>bisect</Code>, takes <Tex>{"n \\log n"}</Tex>.
        </p>
      </Definition>
      <Example name="No two neighbours">
        <p>
          Houses along a street hold sums of money, and no two neighbours may both be visited. Let <Code>best[i]</Code>{" "}
          be the most from the first <Code>i</Code> houses. House <Code>i</Code> is either left, giving{" "}
          <Code>best[i - 1]</Code>, or taken, giving its money plus <Code>best[i - 2]</Code>. For 2, 7, 9, 3 and 1 the
          table runs 2, 7, 11, 11, 12. Taking the richest house first fails here: it takes 9, then 2 and 1, for the same
          12 by luck, but for 5, 6 and 5 it takes 6 and stops, where 5 and 5 make 10.
        </p>
      </Example>
      <Example name="How many search trees">
        <p>
          How many binary search trees hold the keys 1 to <Tex>{"n"}</Tex>? Choose the root <Tex>{"k"}</Tex>: its left
          subtree is a search tree on the <Tex>{"k - 1"}</Tex> smaller keys and its right subtree one on the{" "}
          <Tex>{"n - k"}</Tex> larger keys, chosen independently. So{" "}
          <Tex>{"T(n) = \\sum_{k=1}^{n} T(k - 1)\\, T(n - k)"}</Tex> with <Tex>{"T(0) = 1"}</Tex> for the empty tree,
          giving 1, 1, 2, 5, 14 for <Tex>{"n"}</Tex> from 0 to 4. These are the Catalan numbers.
        </p>
      </Example>
      <Check>
        <p>
          In which list does no longest increasing subsequence contain the largest item: 2, 8, 3, 4, 5, or 2, 3, 8, 4?
        </p>
        <Answer>
          <p>
            2, 8, 3, 4, 5: its only longest is 2, 3, 4, 5, four items, and 8 ends nothing longer than 2, 8. In 2, 3, 8,
            4 the longest have three items, and one of them, 2, 3, 8, ends at the largest.
          </p>
        </Answer>
      </Check>
      <Slot id="seq-lis" />
      <TryIt id="dp-try-calls">
        <p>
          Run it. It works out the 27th Fibonacci number twice, once as written and once with <Code>@cache</Code>, and
          prints how long each took and how many calls each made.
        </p>
      </TryIt>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dp-prove" />

      <Next>
        <NextLesson id="ds-dp-tables">
          Two sequences at once need a table with two dimensions: the fewest edits that turn one word into another, the
          longest subsequence two strings share, and the best load for a knapsack of whole items, read back from the
          table into the answer itself.
        </NextLesson>
        <p>
          <strong className="font-medium">Planning and reinforcement learning.</strong> The value of a state is the best
          over the actions of the reward now plus the value of where the action leads: a recurrence of exactly this
          kind, Bellman&rsquo;s equation, which value iteration fills in like a table.
        </p>
        <p>
          <strong className="font-medium">Decoding sequences.</strong> Speech recognisers and taggers find the likeliest
          run of hidden states with the Viterbi algorithm, a dynamic programme over the positions of a sequence.
        </p>
      </Next>
    </>
  );
}
