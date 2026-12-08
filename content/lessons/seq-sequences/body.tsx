import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { TermPlot } from "@/components/viz/lazy";

/** Sequences and series, lesson 1: sequences, by a formula for the nth term or a rule from term to term. */
export default function Body() {
  return (
    <>
      <p>
        A sequence is a list of numbers in order, made by a rule: 3, 7, 11, 15 and on, adding 4 each time, or 1, 4, 9,
        16, the squares. There are two ways to give the rule. One says how to work out the term in any position
        directly; the other says how to get each term from the one before it. Both appear everywhere, from interest on
        savings to the steps of a training run.
      </p>

      <h2 className="text-h4">The nth term</h2>
      <Definition term="Sequence">
        <p>
          A sequence is a list of numbers called its terms, written <Tex>{"u_1, u_2, u_3, \\ldots"}</Tex>. The small
          number is the term&rsquo;s position: <Tex>{"u_1"}</Tex> is the first term and <Tex>{"u_n"}</Tex> the term in
          position <Tex>{"n"}</Tex>, the nth term.
        </p>
      </Definition>
      <Definition term="Formula for the nth term">
        <p>
          A formula in <Tex>{"n"}</Tex> that gives the term in position <Tex>{"n"}</Tex>. With{" "}
          <Tex>{"u_n = 3n + 2"}</Tex>, putting <Tex>{"n = 1, 2, 3"}</Tex> gives 5, 8, 11, and with{" "}
          <Tex>{"u_n = n^2"}</Tex> it gives 1, 4, 9. It is a function whose inputs are the positions 1, 2, 3 and on.
        </p>
      </Definition>
      <Example name="Any term at once">
        <p>
          For <Tex>{"u_n = 4n - 1"}</Tex>, the first term is <Tex>{"u_1 = 3"}</Tex>, the tenth is{" "}
          <Tex>{"u_{10} = 39"}</Tex> and the hundredth is <Tex>{"u_{100} = 399"}</Tex>. None of them needs the terms
          before it.
        </p>
      </Example>
      <Principle name="Is it a term?">
        <p>
          To find whether a number is in a sequence, set the formula equal to it and solve for <Tex>{"n"}</Tex>. The
          number is a term exactly when <Tex>{"n"}</Tex> comes out as a positive whole number. For{" "}
          <Tex>{"4n - 1 = 99"}</Tex>, <Tex>{"n = 25"}</Tex>, so 99 is the 25th term; for <Tex>{"4n - 1 = 50"}</Tex>,{" "}
          <Tex>{"n = 12.75"}</Tex>, and 50 is not a term at all.
        </p>
      </Principle>
      <Interactive name="Terms by a rule">
        <p className="text-body text-ink-secondary">
          Choose a formula or a rule from term to term, change its numbers, and pick a position to see how its term is
          found.
        </p>
        <TermPlot />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"n"}</Tex> counts positions from 1, so an answer of 0, a negative number or a fraction means the number
          is not a term. And <Tex>{"u_{n+1}"}</Tex> is the term after <Tex>{"u_n"}</Tex>, not <Tex>{"u_n + 1"}</Tex>:
          for <Tex>{"u_n = 3n"}</Tex>, <Tex>{"u_{n+1} = 3n + 3"}</Tex>.
        </p>
      </Gap>
      <Slot id="nt-formula" />
      <Check>
        <p>
          A sequence has nth term <Tex>{"2n^2 + 1"}</Tex>. Write down its first four terms.
        </p>
        <Answer>
          <p>3, 9, 19, 33.</p>
        </Answer>
      </Check>
      <Slot id="nt-is-term" />

      <h2 className="text-h4">From one term to the next</h2>
      <Definition term="Term-to-term rule">
        <p>
          A rule that gives each term from the one before, such as <Tex>{"u_{n+1} = 2u_n - 3"}</Tex>, together with the
          first term. Starting from <Tex>{"u_1 = 5"}</Tex>, it gives 5, 7, 11, 19, 35. A rule of this kind is also
          called a recurrence.
        </p>
      </Definition>
      <Example name="Two terms back">
        <p>
          A rule can use more than one earlier term. The Fibonacci numbers start <Tex>{"u_1 = u_2 = 1"}</Tex>, and{" "}
          <Tex>{"u_{n+2} = u_{n+1} + u_n"}</Tex> makes each term the sum of the two before: 1, 1, 2, 3, 5, 8, 13.
        </p>
      </Example>
      <Principle name="Walk, or jump">
        <p>
          A term-to-term rule reaches <Tex>{"u_{10}"}</Tex> only by way of <Tex>{"u_2"}</Tex> to <Tex>{"u_9"}</Tex>, as
          a loop does, one term a pass. Some rules also have a formula that jumps straight there: adding 3 each time
          from <Tex>{"u_1 = 2"}</Tex> gives <Tex>{"u_n = 3n - 1"}</Tex>, since <Tex>{"n - 1"}</Tex> threes have been
          added by the nth term.
        </p>
      </Principle>
      <Slot id="nt-walk" />
      <Example name="Sequences that repeat">
        <p>
          With <Tex>{"u_1 = 2"}</Tex> and <Tex>{"u_{n+1} = \\dfrac{1}{1 - u_n}"}</Tex>, the terms go 2,{" "}
          <Tex>{"-1"}</Tex>, <Tex>{"\\tfrac{1}{2}"}</Tex>, then 2 again, and from there the same three for ever. A
          formula can repeat as well: <Tex>{"u_n = \\sin\\left(\\tfrac{n\\pi}{2}\\right)"}</Tex> walks a quarter of the
          unit circle each step and gives 1, 0, <Tex>{"-1"}</Tex>, 0, then 1 again. To find a far term of a sequence
          that repeats every <Tex>{"p"}</Tex> terms, divide its position by <Tex>{"p"}</Tex> and use the remainder; a
          remainder of 0 means the <Tex>{"p"}</Tex>th term.
        </p>
      </Example>
      <Gap>
        <p>
          A rule from term to term means nothing without its first term: the same rule from a different start makes a
          different sequence. Give both, always.
        </p>
      </Gap>
      <Slot id="rc-rule" />
      <Check>
        <p>
          The rule is <Tex>{"u_{n+1} = \\dfrac{12}{u_n}"}</Tex> and <Tex>{"u_1 = 3"}</Tex>. Find the first four terms,
          and say how often the sequence repeats.
        </p>
        <Answer>
          <p>3, 4, 3, 4. Every second term is the same, so it repeats every two terms.</p>
        </Answer>
      </Check>
      <Slot id="rc-repeat" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sq-prove" />

      <Next>
        <p>
          <strong className="font-medium">Arithmetic sequences.</strong> Next in maths, the sequences that add the same
          number each time, and a quick way to add up their terms.
        </p>
        <p>
          <strong className="font-medium">Off by one.</strong> Next in Python, loops that stop one step too soon or too
          late, the same care with where counting starts that positions in a sequence need.
        </p>
        <p>
          <strong className="font-medium">Recurrences in machine learning.</strong> A recurrent network carries a hidden
          state from one word to the next by a rule, <Tex>{"h_{t+1} = f(h_t, x_t)"}</Tex>, a term-to-term rule with an
          input at every step; and training itself is one, each step&rsquo;s weights made from the last step&rsquo;s.
        </p>
      </Next>
    </>
  );
}
