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
import { Code } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { PairSum } from "@/components/viz/lazy";

/** Sequences and series, lesson 2: arithmetic sequences and their sums. */
export default function Body() {
  return (
    <>
      <p>
        The simplest sequences go up, or down, by the same amount at every step: 3, 7, 11, 15, or 50, 47, 44, 41. A
        salary that rises by a fixed sum each year, seats in rows that each hold two more than the row in front, the
        numbers a <Code>range</Code> walks through: all are arithmetic sequences. They are simple enough that any term,
        the number of terms, and the sum of all of them each come from one short formula.
      </p>

      <h2 className="text-h4">The same step each time</h2>
      <Definition term="Arithmetic sequence">
        <p>
          A sequence in which each term is the one before plus a fixed number <Tex>{"d"}</Tex>, the common difference:{" "}
          <Tex>{"u_{n+1} = u_n + d"}</Tex>. The first term is usually called <Tex>{"a"}</Tex>. A negative{" "}
          <Tex>{"d"}</Tex> makes the terms go down.
        </p>
      </Definition>
      <Principle name="The nth term">
        <p>
          To reach the nth term from the first takes <Tex>{"n - 1"}</Tex> steps, each adding <Tex>{"d"}</Tex>, so{" "}
          <Tex>{"u_n = a + (n - 1)d"}</Tex>. It is a linear formula in <Tex>{"n"}</Tex>, and plotted against{" "}
          <Tex>{"n"}</Tex> the terms lie on a straight line with gradient <Tex>{"d"}</Tex>.
        </p>
      </Principle>
      <Example name="Any term, and back to the start">
        <p>
          The sequence 6, 13, 20, 27 has <Tex>{"a = 6"}</Tex> and <Tex>{"d = 7"}</Tex>, so{" "}
          <Tex>{"u_n = 6 + 7(n - 1) = 7n - 1"}</Tex>, and its 40th term is <Tex>{"7 \\times 40 - 1 = 279"}</Tex>. Going
          the other way, if a sequence has <Tex>{"u_5 = 30"}</Tex> and <Tex>{"u_9 = 46"}</Tex>, the four steps between
          them add 16, so <Tex>{"d = 4"}</Tex>, and four steps back from <Tex>{"u_5"}</Tex> give{" "}
          <Tex>{"a = 30 - 16 = 14"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The first term has had no steps added, so the nth term has had <Tex>{"n - 1"}</Tex>, not <Tex>{"n"}</Tex>.
          Writing <Tex>{"a + nd"}</Tex> gives the term one place further on.
        </p>
      </Gap>
      <Slot id="ar-term" />
      <Check>
        <p>
          Write the nth term of 40, 37, 34, 31 as a formula in <Tex>{"n"}</Tex>, and say which term is the first to be
          negative.
        </p>
        <Answer>
          <p>
            <Tex>{"u_n = 40 - 3(n - 1) = 43 - 3n"}</Tex>. It is negative when <Tex>{"3n > 43"}</Tex>, so from{" "}
            <Tex>{"n = 15"}</Tex>, where <Tex>{"u_{15} = -2"}</Tex>; <Tex>{"u_{14} = 1"}</Tex> is the last positive
            term.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">How many terms</h2>
      <Principle name="Steps, then terms">
        <p>
          From the first term <Tex>{"a"}</Tex> to a last term <Tex>{"l"}</Tex> there are <Tex>{"(l - a) \\div d"}</Tex>{" "}
          steps, and one more term than steps, as a fence has one more post than gap. So an arithmetic sequence from{" "}
          <Tex>{"a"}</Tex> to <Tex>{"l"}</Tex> has <Tex>{"\\dfrac{l - a}{d} + 1"}</Tex> terms.
        </p>
      </Principle>
      <Example name="Three-digit multiples of 6">
        <p>
          The first is 102 and the last is 996. The steps of 6 between them number{" "}
          <Tex>{"(996 - 102) \\div 6 = 149"}</Tex>, so there are 150 such multiples.
        </p>
      </Example>
      <Slot id="ar-count" />

      <h2 className="text-h4">Adding them up</h2>
      <p>
        A story is told of the young Gauss, set to add the numbers from 1 to 100 by a teacher who wanted a quiet hour.
        He wrote the sum forwards and backwards, saw that each pair of numbers one above the other made 101, and had the
        answer in moments: 100 pairs of 101 is 10100, twice the sum, so the sum is 5050.
      </p>
      <Definition term="Arithmetic series">
        <p>
          The sum of the terms of an arithmetic sequence, written <Tex>{"S_n"}</Tex> for the sum of the first{" "}
          <Tex>{"n"}</Tex>: <Tex>{"S_n = u_1 + u_2 + \\cdots + u_n"}</Tex>. The sum of the first <Tex>{"n"}</Tex> terms
          is the sum of the first <Tex>{"n - 1"}</Tex> and one more term, so each term is the difference of two sums:{" "}
          <Tex>{"u_n = S_n - S_{n-1}"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The sum of an arithmetic series">
        <p>
          The first <Tex>{"n"}</Tex> terms of an arithmetic sequence with first term <Tex>{"a"}</Tex> and last term{" "}
          <Tex>{"l"}</Tex> add up to <Tex>{"S_n = \\dfrac{n}{2}(a + l)"}</Tex>. Since <Tex>{"l = a + (n - 1)d"}</Tex>,
          this is also <Tex>{"S_n = \\dfrac{n}{2}\\big(2a + (n - 1)d\\big)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write the series forwards, from <Tex>{"a"}</Tex> up to <Tex>{"l"}</Tex>, and beneath it backwards, from{" "}
          <Tex>{"l"}</Tex> down to <Tex>{"a"}</Tex>. Moving one place along, the top row gains <Tex>{"d"}</Tex> and the
          bottom row loses <Tex>{"d"}</Tex>, so every column has the same total as the first, <Tex>{"a + l"}</Tex>.
          There are <Tex>{"n"}</Tex> columns, so both rows together come to <Tex>{"n(a + l)"}</Tex>. Each row is the
          series, so <Tex>{"2S_n = n(a + l)"}</Tex>, and dividing by 2 gives the result.
        </p>
      </Proof>
      <Interactive name="Forwards and backwards">
        <p className="text-body text-ink-secondary">
          Change the first term, the step and the number of terms, and watch every column add to the same total.
        </p>
        <PairSum />
      </Interactive>
      <Example name="The first 30 terms of 4, 9, 14">
        <p>
          Here <Tex>{"a = 4"}</Tex>, <Tex>{"d = 5"}</Tex> and <Tex>{"n = 30"}</Tex>, so the last term is{" "}
          <Tex>{"4 + 29 \\times 5 = 149"}</Tex>, and <Tex>{"S_{30} = 15 \\times (4 + 149) = 2295"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Halve once, not twice: the <Tex>{"\\tfrac{n}{2}"}</Tex> is there because both rows were added. And find the
          number of terms first, with the count of steps plus one, before using the formula.
        </p>
      </Gap>
      <Slot id="as-sum" />
      <Check>
        <p>Add the even numbers from 2 to 200.</p>
        <Answer>
          <p>
            There are 100 of them, the first 2 and the last 200, so the sum is{" "}
            <Tex>{"\\tfrac{100}{2} \\times 202 = 10100"}</Tex>, twice Gauss&rsquo;s answer, as each term is twice the
            number in his sum.
          </p>
        </Answer>
      </Check>
      <Slot id="as-solve" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ar-prove" />

      <Next>
        <p>
          <strong className="font-medium">Sigma notation.</strong> Next in maths, a short way to write a sum of many
          terms, and rules for working with such sums without writing them out.
        </p>
        <p>
          <strong className="font-medium">Looking inside a program.</strong> Next in Python, prints and checks that show
          what a running program holds, such as a running total that should match the sum formula on every pass.
        </p>
        <p>
          <strong className="font-medium">Schedules in training.</strong> A learning rate that warms up in equal steps
          over the first thousand updates rises along an arithmetic sequence, and the total it adds up to over the
          warm-up is an arithmetic series.
        </p>
      </Next>
    </>
  );
}
