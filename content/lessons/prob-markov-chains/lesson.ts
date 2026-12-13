import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-markov-chains",
  title: "Markov chains",
  dek: "A Markov chain moves between states with chances that depend only on where it is now, so a single matrix of transition chances tells its whole story: its powers give the chances after n steps, and conditioning on the first step finds how likely it is to reach a state and how long that takes. Then find the stationary distribution, which the chain keeps once it has it, and learn when a chain is sure to settle into it from any start, and when it never does.",
  minutes: 50,
  teaches: [
    {
      id: "prob.markov-chains",
      title:
        "Markov chains: the Markov property, the transition matrix P with rows adding to 1, n-step chances as Pⁿ and the law after n steps as π₀Pⁿ, and first-step analysis for the chance of reaching a state and the expected time to get there",
    },
    {
      id: "prob.stationary",
      title:
        "Stationary distributions πP = π, found by solving linear equations, irreducible and aperiodic chains, convergence to π from any start, the long-run share of time in each state, and the mean return time 1/π_i",
    },
  ],
  requires: ["prob.conditional", "prob.total-probability", "prob.random-variables", "la2.matrix-powers"],
  revisits: [
    "prob.total-expectation",
    "prob.conditional-distributions",
    "prob.expectation",
    "prob.lln",
    "prob.discrete-families",
    "la2.eigenvectors",
    "la2.diagonalisation",
    "la.linear-systems",
    "la.matrix-multiply",
    "la.transpose",
  ],
  links: [
    {
      type: "contrasts",
      from: "la2.matrix-powers",
      to: "prob.markov-chains",
      note: "Linear algebra's Markov matrices have columns adding to 1 and act on column vectors, uₖ₊₁ = Auₖ; probability writes P with rows adding to 1 and moves a row vector of chances, πₙ₊₁ = πₙP. Each is the transpose of the other.",
    },
    {
      type: "applies",
      from: "la2.eigenvectors",
      to: "prob.stationary",
      note: "A stationary distribution is a left eigenvector of P with eigenvalue 1, scaled to add to 1, and the other eigenvalues set how fast the chain forgets where it started.",
    },
    {
      type: "applies",
      from: "prob.total-expectation",
      to: "prob.markov-chains",
      note: "First-step analysis conditions on where the chain goes first: the expected time to a target is 1 plus the average of the expected times from the next states, the law of total expectation applied once.",
    },
  ],
});
