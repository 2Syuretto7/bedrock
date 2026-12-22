import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { JoinSteps, PlanReader } from "@/components/viz/lazy";

/** Databases and SQL, lesson 8: Query plans. */
export default function Body() {
  return (
    <>
      <p>
        A query took four seconds yesterday and takes forty today. Nobody touched it. You could try an index and see,
        and then another. Or you could ask the database what it is doing.
      </p>

      <h2 className="text-h4">Ask how</h2>
      <Definition term="Query plan">
        <p>
          The steps the database has chosen for a query: which table to read first, by which index, how to join the
          next, and when to sort. <Code>EXPLAIN</Code> before a query shows the plan and does not run it. In SQLite it
          is <Code>EXPLAIN QUERY PLAN</Code>.
        </p>
      </Definition>
      <TryIt id="sp-try-plan">
        <p>
          The first line is the outer loop: read all the runs. The second is done again for each run kept: look its
          owner up by key. The third is a sort that no index could spare it. Then an index on the model and the loss
          does two jobs at once. Which lines changed?
        </p>
      </TryIt>
      <Table
        label="Lines of a SQLite plan"
        columns={["Line", "Means"]}
        rows={[
          [<Code key="l">SCAN r</Code>, "reads all of r, once for each row of the lines above it"],
          [<Code key="l">SEARCH p USING ...</Code>, "goes to the place by an index or the key"],
          [<Code key="l">USE TEMP B-TREE FOR ORDER BY</Code>, "collects the rows and sorts them"],
          [<Code key="l">CORRELATED SCALAR SUBQUERY</Code>, "runs what is inside again for each row"],
          [<Code key="l">SEARCH r USING AUTOMATIC ... INDEX</Code>, "builds an index, uses it once and throws it away"],
        ]}
      />
      <p>
        The last two are requests. The one says that you might write the query another way, and the other that somebody
        ought to make that index for good.
      </p>
      <Slot id="ex-lines" />

      <h2 className="text-h4">What it guessed and what it got</h2>
      <p>
        Postgres tells you more. Its plan is a tree, and the most indented node is done first. With <Code>ANALYZE</Code>{" "}
        it also runs the query and writes the facts beside the guesses.
      </p>
      <CodeBlock label="EXPLAIN ANALYZE, two nodes of it">{`Seq Scan on runs r
  (cost=0.00..567.00 rows=100 width=8)
  (actual time=0.903..1.351 rows=100 loops=1)
  Filter: (day = 200)
  Rows Removed by Filter: 29900
Index Scan using scores_pkey on scores s
  (cost=0.29..8.30 rows=1 width=8)
  (actual time=0.001..0.001 rows=1 loops=10000)`}</CodeBlock>
      <Definition term="Cost, rows, loops">
        <p>
          The first brackets are the guess: a cost, in units where reading one page is 1, and how many rows it expects.
          The second are what happened: milliseconds to the first row and to the last, the rows, and how many times the
          node was run. Time and rows are <strong className="font-medium">for one loop</strong>, so multiply. The time
          of a node includes the nodes inside it.
        </p>
      </Definition>
      <Interactive name="From the inside out">
        <p className="text-body text-ink-secondary">
          These are real plans over 30,000 runs. Go through the first and find where the time goes. Then see what an
          index did, and go on to <strong className="font-medium">old statistics</strong>: where does it go wrong, and
          what did that lead to?
        </p>
        <PlanReader />
      </Interactive>
      <Principle name="Measure, find, change one thing">
        <p>
          Find the node that takes the time. Compare the rows it guessed with the rows it got. If the guess is good, the
          work is real: give it an index, or ask for less. If the guess is far off, mend that first, because every
          choice above it was made on the strength of it. Then measure again.
        </p>
      </Principle>
      <Example name="Where guesses come from">
        <p>
          The database keeps a few numbers on each column: how many different values, the commonest and how common, how
          many NULLs. <Code>ANALYZE</Code> takes them again from a sample, and Postgres does it by itself now and then,
          though not at once after you load a million rows. It multiplies conditions as if they had nothing to do with
          each other, as you did with independent events. So{" "}
          <Code>city = &apos;Pune&apos; AND state = &apos;Maharashtra&apos;</Code>, where the one brings the other, is
          guessed far too low.
        </p>
      </Example>
      <Gap>
        <p>
          <Code>EXPLAIN ANALYZE</Code> runs the statement. In front of a <Code>DELETE</Code>, it deletes. And test on
          tables of the real size: on ten rows every plan is a scan, and a scan is right.
        </p>
      </Gap>
      <Slot id="ex-guess" />

      <h2 className="text-h4">Three ways to join</h2>
      <p>
        A join is defined as pairs, and there are three good ways to find them. Which is best depends on how many rows
        come from each side, and that is what the guesses are for.
      </p>
      <Table
        label="Joining n rows with m"
        columns={["Way", "How", "Work"]}
        rows={[
          ["Nested loop", "for each outer row, look through the inner table", "n × m"],
          ["with an index", "for each outer row, look it up", "n look-ups"],
          ["Hash join", "put the smaller side in a hash table, look up each row of the other", "n + m"],
          ["Merge join", "both sorted by the join column, walk down them side by side", "n + m, once sorted"],
        ]}
      />
      <Interactive name="Counting the work">
        <p className="text-body text-ink-secondary">
          Do the same join in each way. In the hash join, what happens to run 5? In the merge join, why is no row looked
          at twice? Then set the real sizes: with how few people does the index beat the hash?
        </p>
        <JoinSteps />
      </Interactive>
      <TryIt id="sp-try-hash">
        <p>
          The two joins in Python, on the same lists. Double both lengths. One of the times doubles and the other goes
          up four times.
        </p>
      </TryIt>
      <Slot id="jn-ways" />

      <h2 className="text-h4">Which, and when</h2>
      <Principle name="Few rows, look up. Many rows, hash">
        <p>
          If ten rows come from the outside, ten look-ups in an index beat reading the other table once. If a hundred
          thousand do, read it once and hash. A look-up is a few pages from here and there on the disk, and a row in a
          scan is a hundredth of a page.
        </p>
      </Principle>
      <p>
        A hash join needs an <Code>=</Code>, since equal values are all that a hash can find. For{" "}
        <Code>a.day &lt; b.day</Code> there is only the nested loop, or a sort. A merge join is best when both inputs
        come out of an index in order already, or when the answer must be sorted by the same column anyway. The order of
        the tables in your <Code>FROM</Code> does not matter for an inner join. The planner tries them all, up to a
        dozen or so.
      </p>
      <Gap>
        <p>
          SQLite has nested loops and nothing else, which is why it builds an index on the spot when there is none. It
          serves one program and small results, and that is what they are good at. Do not carry its habits to a
          warehouse of data, where a plan full of nested loops means trouble.
        </p>
      </Gap>
      <Check>
        <p>
          A plan has a nested loop over 80,000 outer rows, with an index look-up of 0.004 ms inside, and the planner had
          expected 5 outer rows. How long do the look-ups take in all? What would you do first?
        </p>
        <Answer>
          <p>
            0.004 × 80,000 is 320 ms. For 5 rows it would have been 0.02 ms, and the best choice there is. So the choice
            was sound and the guess was not: run <Code>ANALYZE</Code> on the outer table and look at the plan again. If
            the guess is still low, the conditions probably go together.
          </p>
        </Answer>
      </Check>
      <Slot id="jn-choose" />

      <Next>
        <NextLesson id="sql-transactions">
          All this was one query at a time. A real database answers hundreds at once, some reading rows that others are
          changing. Next you see what one session may see of another, and what happens when two want the same row.
        </NextLesson>
        <p>
          <strong className="font-medium">Joins on many machines.</strong> When a table is spread over a hundred
          computers, a join also has to send rows from one to another. It is still one of these three, and the hash
          decides which row goes where.
        </p>
      </Next>
    </>
  );
}
