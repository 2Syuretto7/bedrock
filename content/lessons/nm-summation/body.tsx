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
  Proof,
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { SumErrors } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 3: long sums, pairwise and Kahan summation, and reproducibility. */
export default function Body() {
  return (
    <>
      <p>
        A dot product, a mean, a loss and a gradient are all long sums. Each addition is rounded once. This lesson
        counts what all those roundings come to.
      </p>

      <h2 className="text-h4">Adding in a row</h2>
      <p>
        The plain way keeps a running total, <Tex>{"\\hat s_k = \\operatorname{fl}(\\hat s_{k-1} + x_k)"}</Tex>. Each
        step multiplies the total so far by some <Tex>{"1 + \\delta_k"}</Tex> with <Tex>{"|\\delta_k| \\le u"}</Tex>.
      </p>
      <Theorem name="The error of a sum in a row">
        <p>
          Leaving out terms with <Tex>{"u^2"}</Tex>, the computed sum of <Tex>{"n"}</Tex> floats is off by at most
        </p>
        <TexBlock>{"(n - 1)\\,u \\sum_{i=1}^n |x_i|."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          The term <Tex>{"x_i"}</Tex> is in the total for at most <Tex>{"n - 1"}</Tex> additions. So it reaches the end
          as <Tex>{"x_i"}</Tex> times at most <Tex>{"n - 1"}</Tex> factors <Tex>{"1 + \\delta_k"}</Tex>, which is{" "}
          <Tex>{"x_i(1 + \\theta_i)"}</Tex> with <Tex>{"|\\theta_i| \\le (n - 1)u"}</Tex> but for terms in{" "}
          <Tex>{"u^2"}</Tex>. The error is <Tex>{"\\sum x_i\\theta_i"}</Tex>. Bound it with the triangle inequality.
        </p>
      </Proof>
      <p>
        If every term is positive, <Tex>{"\\sum |x_i|"}</Tex> is the sum itself, and the relative error is at most{" "}
        <Tex>{"(n - 1)u"}</Tex>. The bound is the worst case, with every rounding the same way. Roundings go up about as
        often as down, so the error usually grows like <Tex>{"\\sqrt n\\,u"}</Tex>, as a random walk does.
      </p>
      <p>There is one case in which they do not average out at all.</p>
      <Definition term="Absorption">
        <p>
          A term smaller than half the unit in the last place of the total is <em>absorbed</em>: the total after adding
          it is the total before.
        </p>
      </Definition>
      <Example name="A counter that stops">
        <p>
          Start an fp32 number at 0 and add 1 again and again. It counts perfectly up to{" "}
          <Tex>{"2^{24} = 16{,}777{,}216"}</Tex>. There the gap to the next float is 2, and <Tex>{"2^{24} + 1"}</Tex> is
          a tie that goes to the even neighbour, <Tex>{"2^{24}"}</Tex>. The counter never moves again. A mean loss
          worked out by adding a billion losses near 1 in fp32 comes out near 0.017.
        </p>
      </Example>
      <p>
        So the total should not outgrow its terms. Adding the smallest terms first helps. So does the running mean you
        met in Statistics, <Tex>{"m_k = m_{k-1} + \\frac{x_k - m_{k-1}}{k}"}</Tex>, whose total stays the size of one
        term.
      </p>
      <Check>
        <p>
          The mean surprise of a model over a long text estimates its cross-entropy, which is never below the entropy
          rate of the text. A program adds the surprises in fp16, whose total stops growing at 8,192 when the terms are
          near 3. The text has a million tokens. What does it report?
        </p>
        <Answer>
          <p>
            About <Tex>{"8192 / 10^6 = 0.008"}</Tex>, which no model could reach. A loss far below any entropy rate is a
            sign of a broken sum, not of a wonderful model.
          </p>
        </Answer>
      </Check>
      <Slot id="sm-row" />

      <h2 className="text-h4">Two better ways</h2>
      <Definition term="Pairwise summation">
        <p>
          Cut the list into halves, add each half in the same way, and add the two totals. It takes the same{" "}
          <Tex>{"n - 1"}</Tex> additions, arranged as a tree.
        </p>
      </Definition>
      <p>
        Each term now meets only as many additions as the tree has levels, <Tex>{"\\lceil \\log_2 n \\rceil"}</Tex>. So
        the bound drops from <Tex>{"(n - 1)u\\sum|x_i|"}</Tex> to <Tex>{"\\lceil \\log_2 n \\rceil\\,u\\sum|x_i|"}</Tex>
        : for a million terms, from a million <Tex>{"u"}</Tex> to twenty. You will prove it below. NumPy adds this way,
        and so does every GPU, whose thousands of cores make a tree the fastest order too.
      </p>
      <Definition term="Kahan summation">
        <p>
          Keep, beside the total <Tex>{"s"}</Tex>, a correction <Tex>{"c"}</Tex> that starts at 0. For each term{" "}
          <Tex>{"x"}</Tex>:
        </p>
        <TexBlock>
          {"\\begin{aligned} y &= x - c, \\\\ t &= s + y, \\\\ c &= (t - s) - y, \\\\ s &= t. \\end{aligned}"}
        </TexBlock>
      </Definition>
      <p>
        On paper <Tex>{"c"}</Tex> is always 0. In floats <Tex>{"t - s"}</Tex> is what really went into the total, and
        taking away <Tex>{"y"}</Tex>, what should have gone in, leaves the rounding error of that addition. The next
        term pays it back.
      </p>
      <Table
        label="Kahan with 3 digits, adding 0.4 to 100 three times"
        columns={["Term, corrected", "New total", "New correction"]}
        rows={[
          ["0.4 − 0 = 0.4", "100.4 as 100", "(100 − 100) − 0.4 = −0.4"],
          ["0.4 + 0.4 = 0.8", "100.8 as 101", "(101 − 100) − 0.8 = 0.2"],
          ["0.4 − 0.2 = 0.2", "101.2 as 101", "(101 − 101) − 0.2 = −0.2"],
        ]}
      />
      <p>The true sum is 101.2, which 3 digits store as 101. In a row the answer would have stayed at 100 for ever.</p>
      <Principle name="Kahan's bound">
        <p>
          The error of Kahan&apos;s sum is at most about <Tex>{"2u\\sum|x_i|"}</Tex>, however many terms there are. The
          price is four operations a term in place of one.
        </p>
      </Principle>
      <Interactive name="Three ways to add">
        <p className="text-body text-ink-secondary">
          The sum <Tex>{"1 + \\frac12 + \\frac13 + \\cdots + \\frac1n"}</Tex> in fp32. Drag <Tex>{"n"}</Tex> up to a
          million and compare the three errors.
        </p>
        <SumErrors />
      </Interactive>
      <p>
        In Python, <Code>math.fsum</Code> keeps every lost part and gives the exact sum, rounded once. Since version
        3.12 the built-in <Code>sum</Code> corrects itself in Kahan&apos;s way for floats. A loop with <Code>+=</Code>{" "}
        does not, and neither does an array on a GPU.
      </p>
      <Gap>
        <p>
          Each bound has <Tex>{"\\sum|x_i|"}</Tex> in it, not <Tex>{"|\\sum x_i|"}</Tex>. If the terms nearly cancel,
          the sum is far smaller than its terms, and even Kahan&apos;s total can have few right digits.
        </p>
      </Gap>
      <Check>
        <p>
          A compiler is told to treat floats as if they were real numbers, so that it may simplify. What does it do to
          Kahan&apos;s method?
        </p>
        <Answer>
          <p>
            On paper <Tex>{"((s + y) - s) - y = 0"}</Tex>, so it replaces the correction by 0 and leaves the plain loop.
            That is one reason why <Code>-ffast-math</Code> is off unless you ask for it.
          </p>
        </Answer>
      </Check>
      <Slot id="sm-better" />

      <h2 className="text-h4">Same numbers, different totals</h2>
      <p>
        Rounded addition is not associative, so a sum depends on how its terms are grouped. A parallel sum is grouped by
        how the work was shared out.
      </p>
      <TryIt id="sm-try-orders">
        <p>
          The same million terms are shared among 1, 2, 4, 8 and 16 workers. Compare the last digits. Then try 3
          workers: a remainder is dropped, so why is that change a real bug, unlike the others?
        </p>
      </TryIt>
      <Principle name="Where the difference comes from">
        <p>
          The answer can change with the number of machines, the size of a batch and the library&apos;s version, since
          each changes the grouping. If threads add to one shared total as they finish, it can change from one run to
          the next on the same machine.
        </p>
      </Principle>
      <Example name="A language model that will not repeat itself">
        <p>
          At temperature 0 a model always takes the token with the largest logit, so the same prompt should give the
          same text. But a server runs a prompt together with whatever others came in, and the size of that batch
          changes how the sums inside are grouped. The logits move in their last digits. That matters only when two
          tokens nearly tie, but in a long answer some pair does. One different token, and everything after it is
          different.
        </p>
      </Example>
      <p>
        A sum that must repeat to the bit needs a grouping that depends on nothing but the list. Cut it into blocks of a
        fixed size, add each in order, and combine the block totals in a fixed tree. Then it does not matter who does
        which block, or who finishes first.
      </p>
      <Gap>
        <p>
          Repeatable is not the same as accurate. A fixed order gives the same error every time. And two runs that
          differ in the last digits may both be as good as each other.
        </p>
      </Gap>
      <Principle name="Test with a tolerance that fits">
        <p>
          Never test a float total with <Code>==</Code>. Allow a relative difference that grows with the length of the
          sum, such as <Tex>{"nu"}</Tex> for the worst case, and compare with <Tex>{"\\sum|x_i|"}</Tex> when the terms
          have both signs.
        </p>
      </Principle>
      <Picture>
        <p>
          Think of splitting a bill by rounding at every step. Go round the table one way and it comes to 999, go round
          the other and it comes to 1,001. Nobody cheated.
        </p>
      </Picture>
      <Check>
        <p>
          A colleague&apos;s test compares the loss of a new version with a stored one and demands that every bit agree.
          It fails after a move to machines with twice as many cores. Is the new version wrong?
        </p>
        <Answer>
          <p>
            Probably not. Twice as many cores group the sum differently. Compare the size of the difference with what
            the bound allows before looking for a bug.
          </p>
        </Answer>
      </Check>
      <Slot id="sm-same" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sm-prove" />

      <Next>
        <NextLesson id="nm-conditioning">
          Some answers are poor however carefully they are worked out, because the question itself magnifies every error
          in its data. Put a number on that, and tell a hard question from a bad method.
        </NextLesson>
        <p>
          <strong className="font-medium">Training on many GPUs.</strong> Gradients are added across thousands of
          machines. Whether two runs agree to the bit depends on the order of that sum, and labs choose between a
          repeatable order and a fast one.
        </p>
        <p>
          <strong className="font-medium">Low precision.</strong> With 11 significant bits a counter stops at 2,048, so
          sums in fp16 are kept in a wider format while they grow.
        </p>
      </Next>
    </>
  );
}
