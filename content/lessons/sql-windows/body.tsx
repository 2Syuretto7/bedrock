import { Answer, Check, Definition, Gap, Interactive, Next, Principle, Table } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { WindowFrames } from "@/components/viz/lazy";

/** Databases and SQL, lesson 5: Window functions. */
export default function Body() {
  return (
    <>
      <p>
        You can find the best loss of each model. Now you want every run, with its place among the runs of its model.
        The group&rsquo;s answer has to stand beside the row, and <Code>GROUP BY</Code> has thrown the rows away. A
        training log asks for the same thing: the loss at each step, and beside it the average of the last few.
      </p>

      <h2 className="text-h4">Every row, and what its group says</h2>
      <Definition term="Window function">
        <p>
          <Code>f() OVER (PARTITION BY a ORDER BY b)</Code> is worked out for every row, from the rows that have the
          same <Code>a</Code>, taken in the order of <Code>b</Code>. The value goes beside the row. As many rows come
          out as went in.
        </p>
      </Definition>
      <TryIt id="sw-try-rank">
        <p>
          Five runs in, five out, each with its place and the best loss of its model. Take{" "}
          <Code>PARTITION BY model</Code> out of the first one and the places run through all five.
        </p>
      </TryIt>
      <Table
        label="Functions that need a window"
        columns={["Function", "Gives", "On 90, 85, 85, 70"]}
        rows={[
          [<Code key="f">ROW_NUMBER()</Code>, "1, 2, 3 and so on, ties in any order", "1, 2, 3, 4"],
          [<Code key="f">RANK()</Code>, "ties share a place, and the next place is skipped", "1, 2, 2, 4"],
          [<Code key="f">DENSE_RANK()</Code>, "ties share a place, and none is skipped", "1, 2, 2, 3"],
          [<Code key="f">LAG(x)</Code>, "x in the row before, and NULL in the first", "NULL, 90, 85, 85"],
          [<Code key="f">LEAD(x)</Code>, "x in the row after, and NULL in the last", "85, 85, 70, NULL"],
        ]}
      />
      <p>
        Any aggregate works too: <Code>COUNT</Code>, <Code>SUM</Code>, <Code>AVG</Code>, <Code>MIN</Code> and{" "}
        <Code>MAX</Code> become window functions the moment <Code>OVER</Code> follows them.
      </p>
      <Slot id="wf-ranks" />

      <h2 className="text-h4">The best few of each group</h2>
      <Principle name="Worked out late, so filtered outside">
        <p>
          Window functions come after <Code>WHERE</Code>, <Code>GROUP BY</Code> and <Code>HAVING</Code>, and before{" "}
          <Code>ORDER BY</Code> and <Code>LIMIT</Code>. So <Code>WHERE</Code> cannot use one: the places are given out
          only to the rows it has let through. Work the place out in a named step, and filter in the query after it.
        </p>
      </Principle>
      <TryIt id="sw-try-best">
        <p>
          The whole row of the best run of each model, which <Code>GROUP BY</Code> could not give. For the best two, the
          last line is <Code>WHERE place &lt;= 2</Code>. For the best run of each person, change the partition.
        </p>
      </TryIt>
      <Gap>
        <p>
          With <Code>ROW_NUMBER</Code> and a tie, which row comes first is up to the database, and it may choose
          otherwise tomorrow. End the order with something that never ties, such as the <Code>id</Code>. If you want all
          the winners when there are two, ask for <Code>RANK() = 1</Code>.
        </p>
      </Gap>
      <Slot id="wf-top" />

      <h2 className="text-h4">Totals that run</h2>
      <Definition term="Frame">
        <p>
          The rows of the partition that the function reads for this row. With no <Code>ORDER BY</Code> inside{" "}
          <Code>OVER</Code>, that is the whole partition. With one, it is the rows from the first up to this one, and
          any that tie with it.
        </p>
      </Definition>
      <p>
        So <Code>SUM(hours) OVER (PARTITION BY model)</Code> is the model&rsquo;s total on every row, and with{" "}
        <Code>ORDER BY day</Code> added it is the total so far. Two words change what a number means, and both queries
        run.
      </p>
      <Interactive name="Which rows are read">
        <p className="text-body text-ink-secondary">
          Step through the jobs and watch the frame move. Then choose{" "}
          <strong className="font-medium">to this day</strong> and look at jobs 2 and 3, which ran on the same day. What
          is wrong with the total beside job 2, if you wanted one job at a time?
        </p>
        <WindowFrames />
      </Interactive>
      <Slot id="fr-running" />

      <h2 className="text-h4">Frames you choose</h2>
      <p>
        The losses of a noisy run jump about. An average of the last few steps shows the trend, and that is a frame of a
        fixed length which moves along with the row.
      </p>
      <Principle name="ROWS BETWEEN">
        <p>
          <Code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</Code> reads this row and the two before it.{" "}
          <Code>1 FOLLOWING</Code> reaches the other way, and <Code>UNBOUNDED PRECEDING</Code> goes back to the start of
          the partition. Near the ends the frame is simply shorter: nothing is made up to fill it.
        </p>
      </Principle>
      <TryIt id="sw-try-log">
        <p>
          The change since the last step, and the average of two. The first step of each run has no row before it, so
          its change is NULL. Leave out <Code>PARTITION BY run_id</Code> in the first and see what run 3 begins with.
        </p>
      </TryIt>
      <Gap>
        <p>
          <Code>LAST_VALUE(loss) OVER (ORDER BY step)</Code> looks like the final loss of the run. The frame stops at
          this row, so it is this row&rsquo;s own loss, every time. Sort the other way and use <Code>FIRST_VALUE</Code>.
        </p>
      </Gap>
      <Check>
        <p>
          <Code>SELECT id, hours, 1.0 * hours / SUM(hours) OVER () AS share FROM jobs</Code>. The brackets are empty.
          Which rows does the sum read, and what do the shares add up to?
        </p>
        <Answer>
          <p>
            No partition and no order, so every row of the result is in the frame of every row. Each job is divided by
            the grand total, and the shares add up to 1. Before this lesson it took a subquery. If there were a{" "}
            <Code>WHERE</Code>, the total would be of the rows it let through.
          </p>
        </Answer>
      </Check>
      <Slot id="fr-moving" />

      <Next>
        <NextLesson id="sql-design">
          Five lessons of asking. The answers are only as good as the tables, so next you design them: what belongs in
          which table, and how the database itself can refuse a row that makes no sense.
        </NextLesson>
        <p>
          <strong className="font-medium">Sorting has a price.</strong> Every partition and order here means rows
          sorted, or read already sorted from an index. On a large table that is most of the time a query takes.
        </p>
      </Next>
    </>
  );
}
