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
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { ChainSteps } from "@/components/viz/lazy";

/** Probability, lesson 11: Markov chains and their stationary distributions. */
export default function Body() {
  return (
    <>
      <p>
        Tomorrow&rsquo;s weather depends on today&rsquo;s more than on last week&rsquo;s; a board game&rsquo;s next
        square depends on the square you are on and the throw, not on how you got there. A Markov chain is a random
        process with exactly that short memory. It is the simplest model of anything that moves step by step, and it is
        also a tool: the last lesson of this module builds chains on purpose, to draw samples no other way can.
      </p>

      <h2 className="text-h4">Chains and their transition matrices</h2>
      <Definition term="Markov chain">
        <p>
          A sequence of random variables <Tex>{"X_0, X_1, X_2, \\dots"}</Tex> taking values in a finite set of states is
          a Markov chain if the next state depends on the past only through the present:
        </p>
        <TexBlock>
          {"P(X_{n+1} = j \\mid X_n = i, X_{n-1} = i_{n-1}, \\dots, X_0 = i_0) = P(X_{n+1} = j \\mid X_n = i) = p_{ij}"}
        </TexBlock>
        <p>
          for all states and every <Tex>{"n"}</Tex>. The numbers <Tex>{"p_{ij}"}</Tex> are its transition chances. That
          they do not depend on <Tex>{"n"}</Tex> makes the chain time-homogeneous, as every chain here is.
        </p>
      </Definition>
      <Definition term="Transition matrix">
        <p>
          The transition matrix <Tex>{"P = (p_{ij})"}</Tex> holds in row <Tex>{"i"}</Tex> the chances of each next state
          from <Tex>{"i"}</Tex>, so every entry is at least 0 and every row adds to 1. The law of <Tex>{"X_n"}</Tex> is
          the row vector <Tex>{"\\pi_n"}</Tex> with entries <Tex>{"P(X_n = i)"}</Tex>.
        </p>
      </Definition>
      <Example name="Weather">
        <p>Call the states Sunny and Rainy, in that order, and let</p>
        <TexBlock>{"P = \\begin{pmatrix} 0.8 & 0.2 \\\\ 0.4 & 0.6 \\end{pmatrix}."}</TexBlock>
        <p>
          A sunny day is followed by rain with chance 0.2, a rainy one by sun with chance 0.4. The chance of a
          particular path is a product along it: from a sunny day, rain and then rain again has chance{" "}
          <Tex>{"p_{SR}\\,p_{RR} = 0.2 \\times 0.6 = 0.12"}</Tex>.
        </p>
      </Example>
      <Theorem name="Chances after n steps">
        <p>
          <Tex>{"P(X_n = j \\mid X_0 = i) = (P^n)_{ij}"}</Tex>, and the law after <Tex>{"n"}</Tex> steps is{" "}
          <Tex>{"\\pi_n = \\pi_0 P^n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By induction on <Tex>{"n"}</Tex>; for <Tex>{"n = 1"}</Tex> it is the definition. Split on the state at step{" "}
          <Tex>{"n"}</Tex> with the law of total probability:{" "}
          <Tex>
            {"P(X_{n+1} = j \\mid X_0 = i) = \\sum_k P(X_n = k \\mid X_0 = i)\\, P(X_{n+1} = j \\mid X_n = k, X_0 = i)"}
          </Tex>
          . The Markov property drops <Tex>{"X_0 = i"}</Tex> from the last condition, so the sum is{" "}
          <Tex>{"\\sum_k (P^n)_{ik}\\, p_{kj} = (P^{n+1})_{ij}"}</Tex>. Averaging over the start, with weights{" "}
          <Tex>{"\\pi_0"}</Tex>, gives <Tex>{"\\pi_n = \\pi_0 P^n"}</Tex>.
        </p>
      </Proof>
      <Gap>
        <p>
          Rows, not columns. The Markov matrices of the lesson on diagonalisation had columns adding to 1 and multiplied
          a column vector from the left. Probability writes chances in rows and multiplies a row vector from the right,
          so <Tex>{"P"}</Tex> here is the transpose of the matrix there, and <Tex>{"\\pi P"}</Tex> is{" "}
          <Tex>{"(P^\\top \\pi^\\top)^\\top"}</Tex>. Mixing the two sends chances down the wrong arrows.
        </p>
      </Gap>
      <Principle name="First-step analysis">
        <p>
          Let <Tex>{"A"}</Tex> be a set of target states. The chance <Tex>{"h_i"}</Tex> of ever reaching{" "}
          <Tex>{"A"}</Tex> from <Tex>{"i"}</Tex>, and the expected number of steps <Tex>{"k_i"}</Tex> it takes, satisfy
        </p>
        <TexBlock>
          {
            "h_i = \\sum_j p_{ij} h_j, \\qquad k_i = 1 + \\sum_j p_{ij} k_j \\qquad \\text{for } i \\notin A, \\qquad h_i = 1,\\ k_i = 0 \\text{ on } A."
          }
        </TexBlock>
        <p>
          Each comes from conditioning on the first step, with the law of total probability or of total expectation:
          after one step the chain starts afresh from wherever it landed. Where the equations allow several solutions,
          the true chances and times are the smallest that are not negative.
        </p>
      </Principle>
      <Example name="Gambler's ruin">
        <p>
          A player with 1 counter plays a fair game, winning or losing a counter each round, until they have 0 or 4.
          With <Tex>{"h_0 = 0"}</Tex> and <Tex>{"h_4 = 1"}</Tex>, each <Tex>{"h_i"}</Tex> between is the average of its
          neighbours, so the <Tex>{"h_i"}</Tex> lie on a straight line: <Tex>{"h_i = i/4"}</Tex>, and from 1 the chance
          of reaching 4 is a quarter. The times solve <Tex>{"k_1 = 1 + \\tfrac12 k_2"}</Tex>,{" "}
          <Tex>{"k_2 = 1 + \\tfrac12(k_1 + k_3)"}</Tex>, <Tex>{"k_3 = 1 + \\tfrac12 k_2"}</Tex>, so{" "}
          <Tex>{"k_1 = k_3 = 3"}</Tex> and <Tex>{"k_2 = 4"}</Tex>.
        </p>
      </Example>
      <Check>
        <p>In the weather chain it is sunny today. What is the chance that it rains the day after tomorrow?</p>
        <Answer>
          <p>
            Add over tomorrow&rsquo;s weather: <Tex>{"0.8 \\times 0.2 + 0.2 \\times 0.6 = 0.28"}</Tex>, the entry in the
            Sunny row and Rainy column of <Tex>{"P^2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mc-chains" />

      <h2 className="text-h4">Stationary distributions</h2>
      <Definition term="Stationary distribution">
        <p>
          A row vector <Tex>{"\\pi"}</Tex> with entries at least 0 adding to 1 is stationary for <Tex>{"P"}</Tex> if{" "}
          <Tex>{"\\pi P = \\pi"}</Tex>. A chain started with law <Tex>{"\\pi"}</Tex> keeps it:{" "}
          <Tex>{"\\pi P^n = \\pi"}</Tex> for every <Tex>{"n"}</Tex>.
        </p>
      </Definition>
      <Example name="Weather in the long run">
        <p>
          The first entry of <Tex>{"\\pi P = \\pi"}</Tex> reads <Tex>{"\\pi_S = 0.8\\pi_S + 0.4\\pi_R"}</Tex>, so{" "}
          <Tex>{"0.2\\pi_S = 0.4\\pi_R"}</Tex>: the flow from Sunny to Rainy balances the flow back. With{" "}
          <Tex>{"\\pi_S + \\pi_R = 1"}</Tex>, <Tex>{"\\pi = (2/3, 1/3)"}</Tex>. The other entry gives the same equation,
          as it always does: the rows of <Tex>{"P"}</Tex> add to 1, so one equation of <Tex>{"\\pi P = \\pi"}</Tex> is
          spare, and the sum to 1 takes its place.
        </p>
      </Example>
      <Principle name="Two states">
        <p>
          For <Tex>{"P = \\begin{pmatrix} 1 - a & a \\\\ b & 1 - b \\end{pmatrix}"}</Tex> with <Tex>{"a + b > 0"}</Tex>,
          the stationary distribution is <Tex>{"\\pi = \\big(\\tfrac{b}{a + b}, \\tfrac{a}{a + b}\\big)"}</Tex>, and
        </p>
        <TexBlock>{"P(X_n = 1) - \\pi_1 = (1 - a - b)^n \\big(P(X_0 = 1) - \\pi_1\\big)."}</TexBlock>
        <p>
          When <Tex>{"0 < a + b < 2"}</Tex>, the gap shrinks geometrically, whatever the start.
        </p>
      </Principle>
      <Definition term="Irreducible and aperiodic">
        <p>
          A chain is irreducible if every state can reach every other with positive chance in some number of steps. The
          period of a state <Tex>{"i"}</Tex> is the greatest common divisor of the <Tex>{"n"}</Tex> with{" "}
          <Tex>{"(P^n)_{ii} > 0"}</Tex>; in an irreducible chain every state has the same period, and the chain is
          aperiodic when it is 1. A state with <Tex>{"p_{ii} > 0"}</Tex> has period 1.
        </p>
      </Definition>
      <Principle name="The convergence theorem">
        <p>
          A finite irreducible chain has exactly one stationary distribution, and every <Tex>{"\\pi_i > 0"}</Tex>.
          Whatever the start, the share of the first <Tex>{"n"}</Tex> steps spent in <Tex>{"j"}</Tex> tends to{" "}
          <Tex>{"\\pi_j"}</Tex>, and the expected time to return to <Tex>{"j"}</Tex>, starting there, is{" "}
          <Tex>{"1/\\pi_j"}</Tex>. If the chain is also aperiodic, then <Tex>{"P(X_n = j) \\to \\pi_j"}</Tex> from any
          start. The general proofs are beyond this lesson; the two-state case is the proof below.
        </p>
      </Principle>
      <Gap>
        <p>
          The conditions matter. The flip, <Tex>{"P = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>, is
          irreducible with <Tex>{"\\pi = (1/2, 1/2)"}</Tex>, but it has period 2: started on the left, its law
          alternates between <Tex>{"(1, 0)"}</Tex> and <Tex>{"(0, 1)"}</Tex> and never settles, though it does spend
          half its time on each side. A chain that is not irreducible can have many stationary distributions: the
          gambler&rsquo;s ruin keeps <Tex>{"(1, 0, 0, 0, 0)"}</Tex> and <Tex>{"(0, 0, 0, 0, 1)"}</Tex>, and every mix of
          the two.
        </p>
      </Gap>
      <Principle name="Eigenvalues and speed">
        <p>
          <Tex>{"\\pi P = \\pi"}</Tex> says that <Tex>{"\\pi"}</Tex> is a left eigenvector of <Tex>{"P"}</Tex> with
          eigenvalue 1, an eigenvector of <Tex>{"P^\\top"}</Tex>. No eigenvalue of a transition matrix exceeds 1 in
          size, and for an irreducible aperiodic chain every other one is smaller than 1; the largest of those,{" "}
          <Tex>{"|\\lambda_2|"}</Tex>, sets the speed, the distance to <Tex>{"\\pi"}</Tex> shrinking roughly like{" "}
          <Tex>{"|\\lambda_2|^n"}</Tex>. For two states, <Tex>{"\\lambda_2 = 1 - a - b"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Chain steps">
        <p className="text-body text-ink-secondary">
          Choose a chain and a starting state, then add steps. The bars are the chances of each state after{" "}
          <Tex>{"n"}</Tex> steps, the dashed lines the stationary distribution, and the strip below the distance between
          the two at every step so far. Compare the quick weather chain with the slow walk, and with the flip.
        </p>
        <ChainSteps />
      </Interactive>
      <Check>
        <p>
          A chain on three states has{" "}
          <Tex>{"P = \\begin{pmatrix} 1/2 & 1/2 & 0 \\\\ 1/4 & 1/2 & 1/4 \\\\ 0 & 1/2 & 1/2 \\end{pmatrix}"}</Tex>.
          Check that <Tex>{"(1/4, 1/2, 1/4)"}</Tex> is stationary. Started in the middle state, how many steps does the
          chain take on average to come back to it?
        </p>
        <Answer>
          <p>
            The columns of <Tex>{"\\pi P"}</Tex> give <Tex>{"\\tfrac18 + \\tfrac18 = \\tfrac14"}</Tex>,{" "}
            <Tex>{"\\tfrac18 + \\tfrac14 + \\tfrac18 = \\tfrac12"}</Tex> and <Tex>{"\\tfrac14"}</Tex> again, so it is
            stationary. The chain is irreducible, so the mean return time is <Tex>{"1/\\pi_2 = 2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mc-stationary" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mc-prove" />

      <Next>
        <NextLesson id="prob-monte-carlo">
          Monte Carlo: estimating a chance or an integral by the average of many random draws, with an error bar from
          the central limit theorem, and Markov chain Monte Carlo, which builds a chain whose stationary distribution is
          the one to be sampled.
        </NextLesson>
        <p>
          <strong className="font-medium">PageRank.</strong> A web surfer who follows a random link, and now and then
          jumps to a random page, is a Markov chain on the pages of the web. Its stationary distribution ranks them: a
          page matters if the surfer spends a large share of time there.
        </p>
        <p>
          <strong className="font-medium">Language models and agents.</strong> A model that chooses the next word from
          the last few is a Markov chain on words; a modern language model conditions on the whole context, so it is a
          chain whose state is that context. In reinforcement learning, an agent&rsquo;s world is a Markov decision
          process: a chain whose transition chances depend on the action chosen.
        </p>
      </Next>
    </>
  );
}
