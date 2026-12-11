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
import { QueensSearch } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 15: backtracking, and pruning the branches that cannot succeed. */
export default function Body() {
  return (
    <>
      <p>
        Dynamic programming in two dimensions, the last lesson, found the best value and then read one best answer back
        from the table. Some problems want something else: every answer, or any arrangement that meets a set of rules,
        where there is no small table of subproblems to fill. For those, search the arrangements themselves, but build
        each one a piece at a time, so that a bad start is found before it has been finished.
      </p>

      <h2 className="text-h4">Choose, explore, undo</h2>
      <Definition term="Backtracking">
        <p>
          Backtracking builds a solution one choice at a time. At each step it makes a choice, explores everything that
          can follow from it by calling itself, then undoes the choice and makes the next one. The partial solutions
          form a tree, the empty one at the root and each choice a step down, and backtracking is a depth-first search
          of that tree, built as it goes and never stored.
        </p>
      </Definition>
      <p>Every subset of a list, by deciding for each item in turn whether to keep it:</p>
      <CodeBlock>{`def subsets(items):
    found = []
    chosen = []

    def decide(i):
        if i == len(items):
            found.append(list(chosen))
            return
        chosen.append(items[i])   # choose: keep item i
        decide(i + 1)             # explore
        chosen.pop()              # undo
        decide(i + 1)             # the other choice: leave it out

    decide(0)
    return found`}</CodeBlock>
      <p>
        The tree has two branches at each of <Tex>{"n"}</Tex> levels, so <Tex>{"2^n"}</Tex> leaves, one for each subset,
        and the search takes time in proportion to <Tex>{"n 2^n"}</Tex>, copying each subset as it is found. Only one
        list, <Code>chosen</Code>, is ever built: going down appends to it and coming back pops, so it always holds the
        choices on the path from the root to where the search is.
      </p>
      <Gap>
        <p>
          <Code>found.append(chosen)</Code> without the copy stores the same list again and again, and the pops empty it
          by the end: the result is a list of empty lists, all one object. Store a copy of a partial solution, never the
          partial solution itself.
        </p>
      </Gap>
      <Example name="Every ordering">
        <p>
          To list the orderings of <Tex>{"n"}</Tex> different items, choose the first from all <Tex>{"n"}</Tex>, the
          second from the <Tex>{"n - 1"}</Tex> left, and so on, marking each item used on the way down and freeing it on
          the way back. The tree has <Tex>{"n!"}</Tex> leaves. Choosing only <Tex>{"k"}</Tex> items, and only in
          increasing position, lists the <Tex>{"\\binom{n}{k}"}</Tex> selections instead.
        </p>
      </Example>
      <Check>
        <p>
          A search lists every string of four letters, each A or B, by choosing a letter for each position in turn. How
          many partial strings does it pass through, the empty one and the full ones included?
        </p>
        <Answer>
          <p>1 + 2 + 4 + 8 + 16 = 31: the root, then each level doubles.</p>
        </Answer>
      </Check>
      <Slot id="bk-subsets" />

      <h2 className="text-h4">Queens</h2>
      <p>
        Place <Tex>{"n"}</Tex> queens on an <Tex>{"n"}</Tex> by <Tex>{"n"}</Tex> board so that none attacks another: no
        two in a row, a column or a diagonal. One queen must go in each row, so choose a column for row 0, then row 1,
        and so on. Two queens at <Tex>{"(r_1, c_1)"}</Tex> and <Tex>{"(r_2, c_2)"}</Tex> share a diagonal exactly when{" "}
        <Tex>{"|c_1 - c_2| = |r_1 - r_2|"}</Tex>.
      </p>
      <CodeBlock>{`def place(n, queens=()):
    row = len(queens)
    if row == n:
        return list(queens)
    for col in range(n):
        if all(col != c and abs(col - c) != row - r for r, c in enumerate(queens)):
            board = place(n, queens + (col,))
            if board is not None:
                return board
    return None`}</CodeBlock>
      <p>
        Here the undo is free: each call gets a new tuple, so nothing needs taking back. Checking a square before a
        queen goes on it means a row with no safe square sends the search straight back to move the queen above.
      </p>
      <Interactive name="Backtracking on the queens">
        <p className="text-body text-ink-secondary">
          Step through the search on three boards and watch it take queens back. Compare the squares it tries with the
          number of full boards a search that checked only at the end would fill.
        </p>
        <QueensSearch />
      </Interactive>
      <Slot id="bk-queens" />

      <h2 className="text-h4">Pruning</h2>
      <Definition term="Pruning">
        <p>
          Pruning abandons a partial solution, and the whole branch of the tree below it, as soon as it is clear that no
          way of completing it can succeed. A queen attacked by one already placed is pruned before anything is put in
          the rows below it.
        </p>
      </Definition>
      <Theorem name="Pruning loses no solution">
        <p>
          If a search prunes only partial solutions that no completion can turn into a solution, it finds every solution
          the full search finds.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take any solution. Every partial solution on the path from the root to it is completed by it, so none of them
          meets the test for pruning, and the search reaches each of them in turn and so reaches the solution. Only
          branches holding no solution are cut.
        </p>
      </Proof>
      <p>
        A test is safe exactly when it is sure. With positive numbers, a subset whose total already passes its target
        can only grow, so it can be cut; with negative numbers allowed it cannot. A test that only seems likely to fail
        is not pruning but a guess, and it can lose answers.
      </p>
      <Principle name="Three ways to prune">
        <p>
          <strong className="font-medium">Check as you go.</strong> Test each rule the moment a choice could break it,
          not when the arrangement is finished: the queens search tries 26 squares on a 4 by 4 board to find its first
          solution, where filling whole boards first could mean 256.
        </p>
        <p>
          <strong className="font-medium">Bound.</strong> When looking for the best arrangement, keep the best found so
          far and work out, for each partial one, the most it could still reach. If that cannot beat the best, cut it.
          For a knapsack of whole items, the most a branch can reach is at most its value plus a greedy fill of the room
          left with fractions of the remaining items allowed: this is branch and bound.
        </p>
        <p>
          <strong className="font-medium">Choose the hardest first.</strong> Make next the choice with fewest options,
          such as the sudoku square with fewest digits still possible. A dead end then shows itself near the root, where
          cutting it saves the most.
        </p>
      </Principle>
      <Example name="Subsets with a given total">
        <p>
          Find the subsets of 8, 6, 7, 5, 3, 10 and 9 that total 15. Stop a branch when its total reaches 15, recording
          it, or passes 15, or runs out of items. There are 128 subsets; the pruned search makes 115 calls and finds
          four: 8 and 7, 6 and 9, 7, 5 and 3, and 5 and 10. Sorting the items from largest to smallest first makes the
          totals pass 15 sooner, and the same search makes only 73 calls.
        </p>
      </Example>
      <Check>
        <p>
          A best-so-far knapsack load is worth 50. A branch already holds 32 in value and has 4 kg of room left; the
          items still to decide weigh 3 kg worth 9 and 2 kg worth 8. Can the branch be cut?
        </p>
        <Answer>
          <p>
            Yes. Even with fractions allowed it can add at most 8 for the 2 kg item and 6 for two thirds of the 3 kg
            item: 32 + 14 = 46, which cannot beat 50.
          </p>
        </Answer>
      </Check>
      <p>
        When the question is only whether a total can be made, a table over items and totals answers it in time
        proportional to the items times the total, as the knapsack&rsquo;s did, and reads one subset back. Backtracking
        earns its cost when every answer is wanted, or when the rules are too tangled for a table.
      </p>
      <Slot id="pn-cut" />
      <TryIt id="bk-try-queens">
        <p>
          Run it. It counts the solutions and the calls of the queens search for boards of 4 to 6, once checking every
          partial board and once checking only full ones.
        </p>
      </TryIt>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="bk-prove" />

      <Next>
        <NextLesson id="calc-limits">
          Single-variable calculus starts here: limits, which say exactly what a function&rsquo;s values close in on.
        </NextLesson>
        <p>
          <strong className="font-medium">Solvers.</strong> SAT solvers, which check chip designs and schedule
          timetables, are backtracking searches over true and false with very clever pruning, and they handle problems
          with millions of variables.
        </p>
        <p>
          <strong className="font-medium">Games.</strong> A chess or go program searches the tree of moves, and
          alpha&ndash;beta pruning cuts every line that the opponent would never allow, so it looks twice as deep in the
          same time.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Data structures and algorithms ends in six
          programs that use the whole module: searching, sorting, a scheduler, a maze, a network, and plans found by
          dynamic programming and backtracking.
        </p>
      </Next>
    </>
  );
}
