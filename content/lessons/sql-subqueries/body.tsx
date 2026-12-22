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
import { RecursiveRounds } from "@/components/viz/lazy";

/** Databases and SQL, lesson 4: Subqueries and common table expressions. */
export default function Body() {
  return (
    <>
      <p>
        Which runs did better than average? You need the average before you can ask, and a query is done in one go. So
        put one question inside the other. You did it once already, when a query in brackets stood where a table does,
        to stop a total being counted twice.
      </p>

      <h2 className="text-h4">A query as a value</h2>
      <Definition term="Subquery">
        <p>
          A query in brackets inside another. Where a value is wanted, it must give one column and at most one row, and
          that is its value. If it gives no row at all, its value is NULL.
        </p>
      </Definition>
      <TryIt id="ss-try-value">
        <p>
          In the first query the brackets are worked out once, 1.992, and every run is compared with that. In the second
          they mention <Code>r.model</Code>, which belongs to the row outside, so they mean something new for each run:
          the best loss of its own model. Change <Code>=</Code> to <Code>&gt;</Code> and read what you get.
        </p>
      </TryIt>
      <Principle name="Correlated: asked again for each row">
        <p>
          A subquery that uses a column of the query around it is <strong className="font-medium">correlated</strong>.
          Read it as a function of the outer row. The database need not run it once for each, and often finds a better
          way, but that is what it means.
        </p>
      </Principle>
      <Gap>
        <p>
          If the brackets give two rows where one value is wanted, Postgres stops with{" "}
          <Code>more than one row returned by a subquery used as an expression</Code>. SQLite quietly takes the first.
          Use an aggregate, or a key, so that there can be only one.
        </p>
      </Gap>
      <Slot id="sb-values" />

      <h2 className="text-h4">A query as a list, and as a yes or no</h2>
      <Table
        label="Asking about a subquery"
        columns={["Condition", "True when"]}
        rows={[
          [<Code key="c">x IN (SELECT ...)</Code>, "x is one of the values it gives"],
          [<Code key="c">EXISTS (SELECT ...)</Code>, "it gives at least one row, whatever is in it"],
          [<Code key="c">NOT EXISTS (SELECT ...)</Code>, "it gives none"],
        ]}
      />
      <p>
        People with a run under 2, whoever they are and however many such runs they have:{" "}
        <Code>FROM people AS p WHERE EXISTS (SELECT 1 FROM runs AS r WHERE r.owner_id = p.id AND r.loss &lt; 2)</Code>.
        The <Code>SELECT 1</Code> is a habit. Nobody looks at the columns, only at whether there is a row.
      </p>
      <Principle name="A join repeats, EXISTS decides">
        <p>
          Join people to their good runs and someone with three of them appears three times. <Code>EXISTS</Code> and{" "}
          <Code>IN</Code> only decide whether a row stays, so each person appears once. If you want nothing from the
          other table but a yes or no, do not join it.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>WHERE id NOT IN (SELECT owner_id FROM runs)</Code> looks like the people with no runs. One run has no
          owner, so the list has a NULL in it, and <Code>NOT IN</Code> is never true: nobody is found, and nothing tells
          you why. <Code>NOT EXISTS</Code> asks whether there is a row, gets a plain yes or no, and is safe.
        </p>
      </Gap>
      <Example name="For every, said with NOT EXISTS">
        <p>
          SQL has no word for <em>every</em>. The people all of whose runs have finished are those for whom there is no
          run that has not. That is the rule for negating a quantifier: for all is not there exists not.
        </p>
        <CodeBlock label="In SQL">{`SELECT name
FROM people AS p
WHERE NOT EXISTS (
  SELECT 1 FROM runs AS r
  WHERE r.owner_id = p.id AND r.loss IS NULL
);`}</CodeBlock>
        <p>
          Kabir, who has no runs, is in the answer: everything is true of all of none. If you do not want him, say so.
        </p>
      </Example>
      <Slot id="sb-exists" />

      <h2 className="text-h4">Steps with names</h2>
      <p>
        Three brackets deep, a query has to be read from the inside out. <Code>WITH</Code> lets you write the same thing
        in the order you would think of it.
      </p>
      <Definition term="Common table expression">
        <p>
          <Code>WITH name AS (a query)</Code> in front of a query names a step. What follows may read it as a table, as
          often as it likes, and each step may read the ones before it. The name lasts for that one statement.
        </p>
      </Definition>
      <TryIt id="ss-try-with">
        <p>
          Three small queries that you can check one at a time: change the last one to <Code>SELECT * FROM best</Code>{" "}
          and see what it was given. <Code>best</Code> has a row for a missing owner. Where does it go?
        </p>
      </TryIt>
      <Slot id="ct-steps" />

      <h2 className="text-h4">Any number of steps</h2>
      <p>
        A model may be made from one that was made from another. To find a model&rsquo;s grandparent you join the table
        to itself twice. To find where it all began, you do not know how many joins to write.
      </p>
      <Definition term="Recursive common table expression">
        <p>
          <Code>WITH RECURSIVE</Code> has two parts with <Code>UNION ALL</Code> between them. The first gives some rows.
          The second reads the name being defined, and what it finds there is the rows made by the round before. It runs
          again and again, until a round makes no rows. The result is the rows of every round.
        </p>
      </Definition>
      <TryIt id="ss-try-recursive">
        <p>
          Everything made from <Code>chat</Code>, at any distance. Start from the row with the id 1 instead for the
          whole family, and add <Code>WHERE depth = 1</Code> at the end for the children alone.
        </p>
      </TryIt>
      <Interactive name="Round after round">
        <p className="text-body text-ink-secondary">
          Step through the family of <Code>base</Code>. Then start from <Code>chat-safe</Code> and go the other way, up
          to where it came from. What makes the last round the last?
        </p>
        <RecursiveRounds />
      </Interactive>
      <Principle name="Two tables, one above the other">
        <p>
          <Code>a UNION ALL b</Code> gives the rows of both queries, which must have as many columns. Plain{" "}
          <Code>UNION</Code> also drops rows that repeat. In a recursive query that means a row already found is not
          found again.
        </p>
      </Principle>
      <Gap>
        <p>
          A tree runs out of children. Data that goes round in a circle does not: if A follows B and B follows A, every
          round makes a row, for ever. Use <Code>UNION</Code>, with no depth among the columns, since a depth makes
          every row new. Or keep the depth and stop at a limit: <Code>WHERE f.depth &lt; 10</Code>. The editor stops a
          query after 100,000 rows. A real server may not.
        </p>
      </Gap>
      <Check>
        <p>
          <Code>WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i &lt; 5) SELECT i FROM n</Code>.
          Which numbers does it give, and why does it not stop at 4?
        </p>
        <Answer>
          <p>
            1 to 5. The condition is on the row going in, not the one coming out: 4 is less than 5, so it makes 5. Then
            5 is read, fails, and that round makes nothing. This little query is worth remembering. It makes a row for
            each day of a month, so that a day with no sales can be counted as 0.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-rounds" />

      <Next>
        <NextLesson id="sql-windows">
          The best run of each model took a correlated subquery here. A window function does it in one pass, and does
          ranks, running totals and changes from one row to the next as well.
        </NextLesson>
        <p>
          <strong className="font-medium">Every step costs something.</strong> A step used twice may be worked out
          twice, or kept, and which it is can matter a great deal on a big table. Query plans will show you.
        </p>
      </Next>
    </>
  );
}
