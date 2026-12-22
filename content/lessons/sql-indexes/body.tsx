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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { BTree, CompositeIndex } from "@/components/viz/lazy";

/** Databases and SQL, lesson 7: Indexes. */
export default function Body() {
  return (
    <>
      <p>
        You say which rows you want, and the database finds them. With no help it finds them in the only way it can: it
        reads every row and asks. A table is kept on disk in pages of a few kilobytes, a hundred rows or so to each, and
        a table of a hundred million rows has a million pages. Reading them for one row takes minutes.
      </p>

      <h2 className="text-h4">Four pages instead of a million</h2>
      <Definition term="Index">
        <p>
          A second structure beside the table, which holds the values of a column in order, each with the place of its
          row. <Code>CREATE INDEX runs_day ON runs (day);</Code> makes one. The queries do not change, and neither do
          their answers.
        </p>
      </Definition>
      <Principle name="A tree that is wide and shallow">
        <p>
          The order is kept in a <strong className="font-medium">B-tree</strong>, a balanced search tree whose nodes are
          pages. A page holds two hundred keys or more, so each level multiplies the reach by two hundred: three levels
          reach eight million rows and four reach over a billion. The cost is the number of pages, so the wide tree wins
          over one with two children to a node, which would be thirty levels deep.
        </p>
      </Principle>
      <Interactive name="Down the tree">
        <p className="text-body text-ink-secondary">
          Step down the index to day 48, then look for a day that is not there. Look through the table instead and
          count. At the bottom, give the table a real size: how does each count grow as the rows grow a thousand times?
        </p>
        <BTree />
      </Interactive>
      <Slot id="ix-pages" />

      <h2 className="text-h4">What an index can answer</h2>
      <TryIt id="si-try-plan">
        <p>
          <Code>EXPLAIN QUERY PLAN</Code> in front of a query asks SQLite how it would go about it.{" "}
          <strong className="font-medium">SCAN</strong> means it reads the whole table, and{" "}
          <strong className="font-medium">SEARCH</strong> that it goes to a place in an index. Change both conditions to{" "}
          <Code>day + 0 = 200</Code>. The rows are the same. Is the plan?
        </p>
      </TryIt>
      <Table
        label="With an index on day"
        columns={["Asked", "The index helps", "Because"]}
        rows={[
          [<Code key="c">day = 200</Code>, "yes", "equal values lie side by side"],
          [<Code key="c">day BETWEEN 10 AND 20</Code>, "yes", "so does a range"],
          [<Code key="c">ORDER BY day LIMIT 5</Code>, "yes", "it is in order already"],
          [<Code key="c">day + 1 = 200</Code>, "no", "it holds day, not day + 1"],
          [<Code key="c">day &lt;&gt; 200</Code>, "no", "nearly every row is wanted"],
          [<Code key="c">loss &lt; 1.5</Code>, "no", "it knows nothing of loss"],
        ]}
      />
      <Principle name="Leave the column alone">
        <p>
          An index is sorted by what is stored. Wrap the column in a function or a sum, and the order says nothing about
          the result. So move the work to the other side: not <Code>day / 7 = 3</Code> but{" "}
          <Code>day &gt;= 21 AND day &lt; 28</Code>. For text, <Code>LIKE &apos;ba%&apos;</Code> asks for a range, which
          an index made for it can search. <Code>LIKE &apos;%se&apos;</Code> does not.
        </p>
      </Principle>
      <Gap>
        <p>
          Nothing is free. Each <Code>INSERT</Code> and <Code>DELETE</Code> changes every index of the table, and each{" "}
          <Code>UPDATE</Code> those on the columns it sets. A key and a <Code>UNIQUE</Code> column have an index
          already, because that is how the rule is checked. A foreign key has none in Postgres unless you make it, and
          deleting a person then scans all the runs. When a condition keeps a third of the table, a scan is quicker, and
          the database will choose one.
        </p>
      </Gap>
      <Slot id="ix-helps" />

      <h2 className="text-h4">Two columns, and their order</h2>
      <p>
        A telephone directory is sorted by surname, and by first name where surnames are equal. It finds every Rao at
        once, and <em>Rao, Meera</em> just as fast. To find everyone called Meera you would have to read it all.
      </p>
      <Interactive name="Side by side, or scattered">
        <p className="text-body text-ink-secondary">
          Try the four conditions with each order of the columns, and watch where the wanted entries lie. Which order
          would you choose for a page that shows one model&rsquo;s runs since a given day?
        </p>
        <CompositeIndex />
      </Interactive>
      <Principle name="Equal first, then one range">
        <p>
          Put the columns that are compared with <Code>=</Code> first, and after them the one with a range or the one
          you sort by. Once there has been a range, the columns after it are no longer in one run, and can only drop
          entries that have been read.
        </p>
      </Principle>
      <Example name="One index does for two">
        <p>
          An index on <Code>(model, day)</Code> is sorted by <Code>model</Code> as well, so it serves whatever an index
          on <Code>(model)</Code> would, and that one can go. It does not serve <Code>day</Code> alone. Best run of each
          model with <Code>PARTITION BY model ORDER BY loss</Code>? An index on <Code>(model, loss)</Code> has the rows
          in that very order, and nothing is left to sort.
        </p>
      </Example>
      <Slot id="cx-order" />

      <h2 className="text-h4">Never opening the table</h2>
      <p>
        Each entry found costs one more page, the one in the table with the rest of the row. A thousand rows wanted can
        be a thousand pages, scattered. Unless the index holds all that was asked for.
      </p>
      <Definition term="Covering index">
        <p>
          An index covers a query when it holds every column the query mentions. Then the entries are the answer, and
          the table is not opened at all.
        </p>
      </Definition>
      <TryIt id="si-try-cover">
        <p>
          The two queries differ in one column, and only the second says <Code>COVERING INDEX</Code>. Add{" "}
          <Code>loss</Code> to the end of the index and the first is covered as well. Both read five entries and stop,
          since the days are already in order.
        </p>
      </TryIt>
      <Check>
        <p>
          A colleague proposes an index on every column, one each, so that no query is ever slow. Give two reasons
          against it.
        </p>
        <Answer>
          <p>
            Every write would then change every index, and they all take disk and memory. And they would not do the job:{" "}
            <Code>model = &apos;base&apos; AND day &gt; 300</Code> can search by one of them and must check the other
            column row by row, where one index on both columns goes straight to the place. Begin with the queries that
            are slow, and make indexes for those.
          </p>
        </Answer>
      </Check>
      <Slot id="cx-cover" />

      <Next>
        <NextLesson id="sql-plans">
          Several indexes, several tables, and many ways to join them. The database chooses, by guessing what each would
          cost. Next you read its choice, and see where its guess went wrong.
        </NextLesson>
        <p>
          <strong className="font-medium">The same idea, elsewhere.</strong> Files of training data are often sorted
          too, or kept with the least and greatest value of each block, so that a reader can skip most of what it does
          not need.
        </p>
      </Next>
    </>
  );
}
