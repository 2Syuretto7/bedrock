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
import { FanOut, GroupSteps } from "@/components/viz/lazy";

/** Databases and SQL, lesson 3: Aggregation. */
export default function Body() {
  return (
    <>
      <p>
        So far each row of a result came from one row, or one pair. Most questions people ask are about many: how many
        runs did each of us start, what is the best loss for each model, how much disk is it all taking? In Python you
        would keep a dict of running totals. In SQL you say what the totals are of.
      </p>

      <h2 className="text-h4">One row for each group</h2>
      <Table
        label="Aggregates"
        columns={["Aggregate", "Gives"]}
        rows={[
          [<Code key="a">COUNT(*)</Code>, "how many rows"],
          [<Code key="a">COUNT(loss)</Code>, "how many rows where loss is not NULL"],
          [<Code key="a">COUNT(DISTINCT model)</Code>, "how many different models"],
          [<Code key="a">SUM(x), AVG(x)</Code>, "the total and the mean of the values that are not NULL"],
          [<Code key="a">MIN(x), MAX(x)</Code>, "the least and the greatest, of numbers or of text"],
        ]}
      />
      <Definition term="GROUP BY">
        <p>
          Rows that agree on the grouping columns go into one group, and the query gives one row for each group. An
          aggregate then looks at one group at a time. With no <Code>GROUP BY</Code>, the whole table is one group.
        </p>
      </Definition>
      <TryIt id="sa-try-groups">
        <p>
          Three models, three rows. The base model has two runs and one loss, since run 4 has not finished. Add{" "}
          <Code>AVG(loss)</Code>, and check by hand that it divides by the losses there are and not by the runs.
        </p>
      </TryIt>
      <Principle name="Ask only what a group can answer">
        <p>
          A group of three runs has one model, one count and one best loss. It has no one <Code>id</Code>. So everything
          after <Code>SELECT</Code> is either a grouping column or inside an aggregate.
        </p>
      </Principle>
      <Gap>
        <p>
          SQLite lets <Code>SELECT model, id, MIN(loss)</Code> through and picks an <Code>id</Code> for you. Postgres
          refuses:{" "}
          <Code>column &quot;runs.id&quot; must appear in the GROUP BY clause or be used in an aggregate function</Code>
          . Write what Postgres would take. To get the whole row of the best run, not only its loss, you need the lesson
          on windows.
        </p>
      </Gap>
      <Slot id="gb-groups" />

      <Principle name="Missing values are passed over">
        <p>
          Every aggregate but <Code>COUNT(*)</Code> skips NULLs. The average of 80, NULL and 40 is 60, not 40. That is
          right when NULL means not known, and wrong if it was meant as zero, so say <Code>AVG(COALESCE(x, 0))</Code> if
          it was. When you group by a column, its NULLs make one group together.
        </p>
      </Principle>
      <p>
        An empty table still answers. With no <Code>GROUP BY</Code> there is one group with nothing in it, and one row:{" "}
        <Code>COUNT(*)</Code> is 0, and <Code>SUM</Code>, <Code>AVG</Code>, <Code>MIN</Code> and <Code>MAX</Code> are
        NULL. With <Code>GROUP BY</Code> there are no groups, and no rows.
      </p>
      <Example name="Counting several things at once">
        <CodeBlock label="In SQL">{`SELECT model,
  COUNT(*) FILTER (WHERE loss < 2) AS good,
  SUM(CASE WHEN loss < 2 THEN 1 ELSE 0 END) AS good_again,
  1.0 * COUNT(loss) / COUNT(*) AS share_done
FROM runs
GROUP BY model;`}</CodeBlock>
        <p>
          <Code>FILTER</Code> gives one aggregate a condition of its own. <Code>CASE</Code> is SQL&rsquo;s if and else,
          as a value, and works in every database: add up 1 for each row that counts. The <Code>1.0 *</Code> is there
          because two counts are whole numbers, and 1 / 2 between whole numbers is 0.
        </p>
      </Example>
      <Slot id="gb-counts" />

      <h2 className="text-h4">Choosing rows, choosing groups</h2>
      <p>
        <Code>WHERE COUNT(*) &gt; 1</Code> is an error. <Code>WHERE</Code> is asked of one row at a time, before there
        is any group to count.
      </p>
      <Definition term="HAVING">
        <p>
          A condition asked of each group, after its aggregates are known. A group for which it is not true goes, whole.
        </p>
      </Definition>
      <p>
        The full order of a query is now <Code>FROM</Code> and its joins, <Code>WHERE</Code>, <Code>GROUP BY</Code>,{" "}
        <Code>HAVING</Code>, <Code>SELECT</Code>, <Code>ORDER BY</Code>, <Code>LIMIT</Code>.
      </p>
      <Interactive name="Rows out, then groups out">
        <p className="text-body text-ink-secondary">
          Group by owner and drop rows with <Code>loss &lt; 2</Code>. Then take that off and ask for{" "}
          <Code>MIN(loss) &lt; 1.9</Code> instead. Asha is in both results. Why are her counts different?
        </p>
        <GroupSteps />
      </Interactive>
      <Principle name="A condition on a row belongs in WHERE">
        <p>
          <Code>WHERE loss &lt; 2</Code> changes what is counted. <Code>HAVING MIN(loss) &lt; 2</Code> counts every run
          of those who have at least one good one. Neither is a slower or a faster way to write the other. They are
          different questions, so say to yourself which one you were asked.
        </p>
      </Principle>
      <Slot id="hv-order" />

      <h2 className="text-h4">Zero is not a group</h2>
      <p>
        Rows make groups, so a group with no rows does not exist. A count grouped from <Code>runs</Code> can never say
        that Kabir has none. Start from the people and keep them all.
      </p>
      <TryIt id="sa-try-zero">
        <p>
          Kabir&rsquo;s group has one row, the one the <Code>LEFT JOIN</Code> kept, with NULL for the run.{" "}
          <Code>COUNT(*)</Code> counts that row and says 1. <Code>COUNT(r.id)</Code> counts runs and says 0.
        </p>
      </TryIt>
      <p>
        The groups are by <Code>p.id</Code>, as two people may share a name and must not share a row. Adding{" "}
        <Code>p.name</Code> changes no group, since one id has one name, and allows the name to be selected.
      </p>
      <Slot id="hv-zero" />

      <h2 className="text-h4">Counted twice</h2>
      <p>
        How much disk does each run take? The sizes are in <Code>checkpoints</Code>. Someone had already joined the
        scores, for another column of the same report.
      </p>
      <TryIt id="sa-try-fan">
        <p>
          The second answer is right: run 1 has three checkpoints of 2 GB. The first says 12 for it, and nothing has
          gone wrong that a database could notice. Select <Code>*</Code> in place of the two columns, leave the grouping
          out, and read the rows of run 1.
        </p>
      </TryIt>
      <Definition term="Fan-out">
        <p>
          A join to a table with many rows for each of yours gives your row once for each. Whatever you then add up from
          it is added as often. Two lists joined to the same parent pair up with each other, and swell each
          other&rsquo;s totals.
        </p>
      </Definition>
      <Interactive name="A sum that grows with something else">
        <p className="text-body text-ink-secondary">
          The run has three checkpoints, whatever you do. Give it more scores and watch what its disk space seems to be.
          At which number is the wrong query right?
        </p>
        <FanOut />
      </Interactive>
      <Slot id="fo-doubles" />

      <Principle name="Aggregate first, then join">
        <p>
          Bring each list down to one row for each parent, and then nothing can multiply. A query in brackets can stand
          where a table does, if you give it a name:
        </p>
        <CodeBlock label="In SQL">{`SELECT r.id, c.gb, s.tests
FROM runs AS r
LEFT JOIN (
  SELECT run_id, SUM(size_gb) AS gb FROM checkpoints GROUP BY run_id
) AS c ON c.run_id = r.id
LEFT JOIN (
  SELECT run_id, COUNT(*) AS tests FROM scores GROUP BY run_id
) AS s ON s.run_id = r.id;`}</CodeBlock>
        <p>
          In each bracket <Code>run_id</Code> is now a key, so each run finds one partner at most on either side.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>COUNT(DISTINCT c.id)</Code> puts a count right, as each checkpoint has its own id.{" "}
          <Code>SUM(DISTINCT c.size_gb)</Code> looks like the same trick and is not. Three checkpoints of 2 GB have one
          distinct size, so it says 2.
        </p>
      </Gap>
      <Check>
        <p>
          An average cannot be doubled, as the rows are repeated above and below the line alike. So is <Code>AVG</Code>{" "}
          safe from fan-out?
        </p>
        <Answer>
          <p>
            Only when every row is repeated equally often. Join orders to their items and average the delivery fee over
            all of them: an order of ten items is counted ten times and an order of one item once. The mean leans
            towards the big orders. It is wrong, and by too little for anyone to notice.
          </p>
        </Answer>
      </Check>
      <Slot id="fo-fix" />

      <Next>
        <NextLesson id="sql-subqueries">
          The query in brackets was the first of many. Queries inside queries, and names for them that make a long
          question readable.
        </NextLesson>
        <p>
          <strong className="font-medium">Groups you do not lose.</strong> <Code>GROUP BY</Code> gives you the best loss
          for each model and throws the runs away. A window function computes the same number and keeps every row beside
          it.
        </p>
      </Next>
    </>
  );
}
