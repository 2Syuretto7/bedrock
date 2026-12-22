import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { JoinPairs } from "@/components/viz/lazy";

/** Databases and SQL, lesson 2: Joins. */
export default function Body() {
  return (
    <>
      <p>
        A run holds its owner&rsquo;s id, and the name is in <Code>people</Code>, once, where it can be put right in one
        place. That is how the facts should be kept, and nobody wants to read them that way. A join puts the two tables
        side by side again, for the length of one question.
      </p>

      <h2 className="text-h4">Pairs of rows</h2>
      <Definition term="Join">
        <p>
          <Code>FROM a JOIN b ON condition</Code> takes every pair of a row of <Code>a</Code> and a row of{" "}
          <Code>b</Code>, and keeps the pairs for which the condition is true. Each pair kept is one row, with the
          columns of both. <Code>WHERE</Code> and the rest carry on from there, as if that were the table.
        </p>
      </Definition>
      <TryIt id="sj-try-inner">
        <p>
          <Code>runs AS r</Code> gives the table a short name for this query, and <Code>r.id</Code> says which{" "}
          <Code>id</Code> you mean, as both tables have one. Take the <Code>r.</Code> away and the database cannot tell.
          Five of the six runs are here. Which one is not, and why?
        </p>
      </TryIt>
      <Principle name="Join a foreign key to the key it points at">
        <p>
          Nearly every join is this one: <Code>ON p.id = r.owner_id</Code>. Because <Code>p.id</Code> is a primary key,
          a run finds one owner at most, so each run appears once at most, with the name beside it. A person appears as
          often as they have runs.
        </p>
      </Principle>
      <Picture>
        <p>
          Take the runs one by one and look each owner up in a dict of people by id. The database may well do exactly
          that. The definition with every pair says what the answer is, and leaves how to find it open.
        </p>
      </Picture>
      <Gap>
        <p>
          Join on columns that repeat on both sides and the rows multiply. With 3 trains and 4 buses from Pune,{" "}
          <Code>ON t.city = b.city</Code> gives 12 rows for Pune alone: every train with every bus. More rows than you
          expected nearly always means that the condition does not reach a key.
        </p>
      </Gap>
      <Slot id="ij-pairs" />

      <h2 className="text-h4">Three tables, and one table twice</h2>
      <p>
        A join is a table, so it can be joined again. Each <Code>JOIN</Code> brings one more table and the condition
        that ties it to what is already there.
      </p>
      <TryIt id="sj-try-three">
        <p>
          From scores to runs to people, along the two foreign keys. Leave the second <Code>JOIN</Code> out and there is
          no name to select. The score of a run with no owner would vanish here too, if it had one.
        </p>
      </TryIt>
      <p>
        Many to many works the same way, through the table of pairs: from runs to <Code>run_datasets</Code> to datasets.
      </p>
      <Example name="A table joined to itself">
        <p>
          A run may start from the weights of an earlier one, and says so with <Code>parent_id</Code>, a foreign key
          into its own table. To see both names, use the table twice, under two names:
        </p>
        <CodeBlock label="In SQL">{`SELECT child.model, parent.model AS made_from
FROM runs AS child
JOIN runs AS parent ON parent.id = child.parent_id;`}</CodeBlock>
        <p>
          The two are read as separate tables that happen to have the same rows. The condition need not be an equality
          either. To compare each run with every later one of the same model, join <Code>a</Code> to <Code>b</Code> with{" "}
          <Code>ON a.model = b.model AND a.id &lt; b.id</Code>. The <Code>&lt;</Code> keeps a run from meeting itself,
          and each pair from coming twice.
        </p>
      </Example>
      <Slot id="ij-chains" />

      <h2 className="text-h4">Rows with no partner</h2>
      <p>
        The nightly run has no owner, and Kabir has no runs, and neither was in any result so far. Nothing said so. If
        somebody asks how many runs each person has, a list without Kabir is a wrong answer.
      </p>
      <Table
        label="Kinds of join"
        columns={["Join", "Keeps, besides the pairs"]}
        rows={[
          [<Code key="j">JOIN</Code>, "nothing; INNER JOIN is its full name"],
          [<Code key="j">LEFT JOIN</Code>, "every row of the table on the left that found no partner"],
          [<Code key="j">RIGHT JOIN</Code>, "the same for the table on the right"],
          [<Code key="j">FULL JOIN</Code>, "the lonely rows of both"],
          [<Code key="j">CROSS JOIN</Code>, "it has no condition, so everything is a pair"],
        ]}
      />
      <Interactive name="Which rows make which">
        <p className="text-body text-ink-secondary">
          Step through the result of each join and watch the two rows it came from. Kabir has no run, and the run called
          tiny has no owner. Which joins keep one, both or neither?
        </p>
        <JoinPairs />
      </Interactive>
      <Definition term="Outer join">
        <p>
          A join that keeps rows with no partner, with <Code>NULL</Code> in every column that would have come from the
          other table. You will write <Code>LEFT JOIN</Code> nearly always: put the table whose rows must all be there
          first.
        </p>
      </Definition>
      <Principle name="Find what is missing">
        <p>
          After a <Code>LEFT JOIN</Code>, a row whose right-hand key is NULL had no partner, since a real key is never
          NULL. So <Code>LEFT JOIN runs AS r ON r.owner_id = p.id WHERE r.id IS NULL</Code> gives the people with no
          runs. The same shape finds photos with no label and users who never came back.
        </p>
      </Principle>
      <Slot id="oj-keep" />

      <h2 className="text-h4">ON decides, WHERE is asked afterwards</h2>
      <TryIt id="sj-try-left">
        <p>
          Both queries want losses under 2. The first gives all four people. The second gives two. Read what each one
          asks, and when.
        </p>
      </TryIt>
      <Principle name="Two different questions">
        <p>
          A condition in <Code>ON</Code> says who counts as a partner. Whoever has none is kept, with NULLs. A condition
          in <Code>WHERE</Code> is asked of each row of the joined table, and for the rows just kept,{" "}
          <Code>r.loss &lt; 2</Code> is <Code>NULL &lt; 2</Code>, which is unknown, so they go. The <Code>LEFT</Code>{" "}
          has been undone.
        </p>
      </Principle>
      <Gap>
        <p>
          This is the usual way for a report to lose its zeros. If a query says <Code>LEFT JOIN</Code> and its{" "}
          <Code>WHERE</Code> compares a column of the right-hand table, it is an inner join written the long way. Move
          the condition into <Code>ON</Code>, or mean it.
        </p>
      </Gap>
      <Check>
        <p>
          <Code>FROM photos AS p LEFT JOIN labels AS l ON l.photo_id = p.id AND p.year = 2026</Code>. The year is a
          column of the left-hand table. Which photos are in the result?
        </p>
        <Answer>
          <p>
            All of them. A photo from 2025 fails the condition with every label, so it has no partner, and{" "}
            <Code>LEFT JOIN</Code> keeps it with NULLs. To leave it out, say so in <Code>WHERE</Code>, which is where a
            condition on the left-hand table belongs.
          </p>
        </Answer>
      </Check>
      <Slot id="oj-on-where" />

      <Next>
        <NextLesson id="sql-aggregation">
          How many runs has each person, and what is their best loss? One row for each group instead of one for each
          pair.
        </NextLesson>
        <p>
          <strong className="font-medium">How a join is done.</strong> Trying every pair of a million rows and a million
          rows would take days. The lesson on query plans shows the three ways a database avoids it, one of which is a
          dict.
        </p>
      </Next>
    </>
  );
}
