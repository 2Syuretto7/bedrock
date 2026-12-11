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
import { EditGrid } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 14: dynamic programming in two dimensions, and reading answers back from the table. */
export default function Body() {
  return (
    <>
      <p>
        Dynamic programming, the last lesson, took a subproblem to be an amount, or the items up to a position. A
        problem about two sequences at once needs a subproblem for every pair of positions, one in each, and so a table
        with rows and columns. The recipe is unchanged: say what a cell means, write how it is made from smaller cells,
        give the cells that need nothing, and fill in an order that has every cell&rsquo;s sources ready.
      </p>

      <h2 className="text-h4">Edit distance</h2>
      <Definition term="Edit distance">
        <p>
          The edit distance between two strings is the fewest single-letter edits that turn one into the other, where an
          edit inserts a letter, deletes one or changes one into another. Kitten becomes sitting in three: change k to
          s, change e to i, and insert g at the end. Spelling checkers, DNA alignment and fuzzy search all use it.
        </p>
      </Definition>
      <p>
        Let <Tex>{"d[i][j]"}</Tex> be the edit distance from the first <Tex>{"i"}</Tex> letters of <Tex>{"a"}</Tex> to
        the first <Tex>{"j"}</Tex> letters of <Tex>{"b"}</Tex>. Think about the last letters. If they are the same, keep
        them: <Tex>{"d[i][j] = d[i-1][j-1]"}</Tex>. If not, the last edit either deletes <Tex>{"a"}</Tex>&rsquo;s last
        letter, inserts <Tex>{"b"}</Tex>&rsquo;s, or changes one into the other:
      </p>
      <TexBlock>{"d[i][j] = 1 + \\min\\big(d[i-1][j],\\ d[i][j-1],\\ d[i-1][j-1]\\big)"}</TexBlock>
      <p>
        Turning <Tex>{"i"}</Tex> letters into none takes <Tex>{"i"}</Tex> deletions, and none into <Tex>{"j"}</Tex>{" "}
        letters takes <Tex>{"j"}</Tex> insertions, so the first column and the first row are given. Every other cell
        reads the cell above, to its left and diagonally above, so filling row by row, left to right, has each
        one&rsquo;s sources ready.
      </p>
      <CodeBlock>{`def edit_distance(a, b):
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        d[i][0] = i
    for j in range(len(b) + 1):
        d[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                d[i][j] = d[i - 1][j - 1]
            else:
                d[i][j] = 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    return d[len(a)][len(b)]`}</CodeBlock>
      <p>
        There are <Tex>{"(m + 1)(n + 1)"}</Tex> cells for strings of lengths <Tex>{"m"}</Tex> and <Tex>{"n"}</Tex>, each
        taking constant time, so the time and the space are both in proportion to <Tex>{"m n"}</Tex>.
      </p>
      <Gap>
        <p>
          <Code>[[0] * (len(b) + 1)] * (len(a) + 1)</Code> looks like a table but is one row listed many times: every
          row is the same list, so writing one cell writes that column in every row. Build each row afresh, with a
          comprehension, as above.
        </p>
      </Gap>
      <Interactive name="Filling the edit distance table">
        <p className="text-body text-ink-secondary">
          Step through the table cell by cell, then watch the walk back from the last cell pick out the edits.
        </p>
        <EditGrid />
      </Interactive>
      <Slot id="dt-edit" />

      <h2 className="text-h4">The longest common subsequence</h2>
      <p>
        A common subsequence of two strings is a subsequence of each: for ABCBDAB and BDCABA, BCBA is one, and none is
        longer. Let <Tex>{"L[i][j]"}</Tex> be the length of the longest common subsequence of the first <Tex>{"i"}</Tex>{" "}
        letters of <Tex>{"a"}</Tex> and the first <Tex>{"j"}</Tex> of <Tex>{"b"}</Tex>, with 0 in the first row and
        column.
      </p>
      <TexBlock>
        {
          "L[i][j] = \\begin{cases} L[i-1][j-1] + 1 & \\text{if } a_i = b_j \\\\ \\max\\big(L[i-1][j],\\ L[i][j-1]\\big) & \\text{otherwise} \\end{cases}"
        }
      </TexBlock>
      <Theorem name="Matching last letters can always be kept">
        <p>
          If the last letters of <Tex>{"a_1 \\dots a_i"}</Tex> and <Tex>{"b_1 \\dots b_j"}</Tex> are the same letter{" "}
          <Tex>{"x"}</Tex>, some longest common subsequence of the two ends with that <Tex>{"x"}</Tex>, matched to both,
          and so <Tex>{"L[i][j] = L[i-1][j-1] + 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take a longest common subsequence <Tex>{"S"}</Tex>. If it does not end in an <Tex>{"x"}</Tex> matched to both
          last letters, then at least one of <Tex>{"a_i"}</Tex> and <Tex>{"b_j"}</Tex> is unused by its last letter. If
          neither is used, appending <Tex>{"x"}</Tex> makes a longer common subsequence, which is impossible. If one is
          used, say the last letter of <Tex>{"S"}</Tex> is matched to <Tex>{"a_i"}</Tex> and to an earlier{" "}
          <Tex>{"b_k"}</Tex>, then that letter is <Tex>{"x"}</Tex>, and matching it to <Tex>{"b_j"}</Tex> instead gives
          a common subsequence of the same length ending in <Tex>{"x"}</Tex> matched to both. Either way some longest
          one ends in that <Tex>{"x"}</Tex>; without it, the rest is a common subsequence of the shorter prefixes, of
          length at most <Tex>{"L[i-1][j-1]"}</Tex>, and any of that length extends by <Tex>{"x"}</Tex>.
        </p>
      </Proof>
      <Check>
        <p>What is the longest common subsequence of SPAN and PANS, and how long is it?</p>
        <Answer>
          <p>PAN, three letters. No common subsequence has all four: SPAN puts S first, PANS puts it last.</p>
        </Answer>
      </Check>
      <Slot id="dt-lcs" />

      <h2 className="text-h4">The knapsack of whole items</h2>
      <p>
        A bag holds at most <Tex>{"W"}</Tex> kilograms, and each item has a whole-number weight and a value and is taken
        whole or not at all. Taking items by value per kilogram fails, as Greedy algorithms showed, and no exchange
        argument can mend it. Let <Tex>{"K[i][w]"}</Tex> be the most value from the first <Tex>{"i"}</Tex> items in a
        bag of capacity <Tex>{"w"}</Tex>. Item <Tex>{"i"}</Tex> is either left out or, if it fits, taken:
      </p>
      <TexBlock>{"K[i][w] = \\max\\big(K[i-1][w],\\ v_i + K[i-1][w - w_i]\\big)"}</TexBlock>
      <p>
        with <Tex>{"K[0][w] = 0"}</Tex>. There are <Tex>{"(n + 1)(W + 1)"}</Tex> cells. That is fast for a bag of 50
        kilograms, but <Tex>{"W"}</Tex> is a number, not a length: written in 30 binary digits it can be a billion, and
        the table grows with the number itself. No algorithm is known that solves the knapsack in time polynomial in the
        number of digits.
      </p>
      <Example name="A bag of 10 kilograms">
        <p>
          Items of 5 kg worth 10, 4 kg worth 40, 6 kg worth 30 and 3 kg worth 50. The best load is the 4 kg and 3 kg
          items, worth 90, with 3 kg to spare: no load with the 6 kg item does better, since 6 + 4 = 10 is worth only
          70.
        </p>
      </Example>
      <Slot id="dt-knap" />

      <h2 className="text-h4">Reading the answer back</h2>
      <p>
        The last cell says how good the best answer is, not what it is. But every cell was made by one choice (keep,
        delete, insert or change; match or skip; take or leave), and the table shows which: the choice whose source
        cell, with the choice&rsquo;s cost, equals the cell&rsquo;s value. Start at the last cell and follow those
        choices back to the first row or column, recording each one, then reverse the record.
      </p>
      <Principle name="Walking back">
        <p>
          For the knapsack, at cell <Tex>{"(i, w)"}</Tex>: if <Tex>{"K[i][w] = K[i-1][w]"}</Tex> the item was left, so
          go up a row; otherwise it was taken, so record it and go to <Tex>{"(i - 1, w - w_i)"}</Tex>. For the longest
          common subsequence: on matching letters, record the letter and go diagonally; otherwise go up or left to the
          neighbour with the larger value. The walk takes at most <Tex>{"m + n"}</Tex> steps, far fewer than the cells.
        </p>
      </Principle>
      <Example name="The items in the bag">
        <p>
          In the 10 kg example the last cell is 90. Leaving the last item, the 3 kg one, would give only 70, so it was
          taken; go to capacity 7 with three items. There the best is 40, and without the 6 kg item it is still 40, so
          that item was left. With two items the best at 7 is 40, which is not the best of one item at 7, so the 4 kg
          item was taken, leaving capacity 3, where nothing more fits. The load is the 4 kg and 3 kg items.
        </p>
      </Example>
      <Slot id="rc-walk" />

      <h2 className="text-h4">Saving space</h2>
      <p>
        Each row of the edit distance table reads only the row above it. To find the distance alone, keep two rows, the
        last and the one being filled, and swap them after each row: the space falls from <Tex>{"m n"}</Tex> to{" "}
        <Tex>{"2(n + 1)"}</Tex>, and choosing the shorter string for the rows makes it <Tex>{"2(\\min(m, n) + 1)"}</Tex>
        . The knapsack needs only one row, if each item runs through the capacities from largest to smallest, so that
        every cell it reads still holds the value from before the item.
      </p>
      <Check>
        <p>In the one-row knapsack, why would running through the capacities from smallest to largest be wrong?</p>
        <Answer>
          <p>
            A cell would then read a smaller capacity already updated for the same item, so the item could be taken a
            second time, and a third: it would solve the knapsack in which each item may be taken any number of times.
          </p>
        </Answer>
      </Check>
      <p>
        The price of keeping fewer rows is the walk back: with the old rows gone, the choices cannot be read. When both
        the answer and little space are wanted, Hirschberg&rsquo;s algorithm finds the middle of the path with two rows
        and recurses on the two halves, still in time proportional to <Tex>{"m n"}</Tex>.
      </p>
      <Slot id="rc-space" />
      <TryIt id="dt-try-diff">
        <p>
          Run it. It is a small version of the diff tool: a table of the longest common subsequence of two lists of
          lines, walked from the front, printing each line kept, removed or added.
        </p>
      </TryIt>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dt-prove" />

      <Next>
        <NextLesson id="ds-backtracking">
          When the answer is not a number but an arrangement (queens on a board, a filled sudoku, a subset with a given
          sum), backtracking builds it one choice at a time, undoes a choice that leads nowhere, and prunes whole
          branches that cannot succeed.
        </NextLesson>
        <p>
          <strong className="font-medium">Aligning sequences.</strong> Needleman&ndash;Wunsch and Smith&ndash;Waterman,
          which align genes and proteins, are edit distance with costs that depend on which letters meet.
        </p>
        <p>
          <strong className="font-medium">Version control.</strong> Git&rsquo;s diff finds a shortest list of lines to
          remove and add, the longest common subsequence of the two files read back from its table.
        </p>
      </Next>
    </>
  );
}
