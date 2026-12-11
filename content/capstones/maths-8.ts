import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Counting and chance: six parts that gather
 * the module's ideas, written unaided and graded against a rubric.
 */
export const maths8: CapstoneSpec = {
  id: "maths-8",
  kind: "mini",
  title: "Counting and chance, proved",
  module: "maths-8",
  closes: [
    "count.product-rule",
    "count.sum-rule",
    "count.factorial",
    "count.permutations",
    "count.combinations",
    "count.pascal",
    "prob.equally-likely",
    "prob.union",
    "prob.conditional",
    "prob.independence",
    "prob.binomial-trials",
    "prob.expected-value",
    "prob.total-probability",
    "prob.bayes",
  ],
  minutes: 150,
  dek: "Books on a shelf kept together and kept apart, strings of two letters that prove Pascal's rule, the chance that two of four friends share a month, a coin with two heads and a game of turns that someone is sure to win, a screening test turned round, and a stall's game of three dice that costs more than it pays.",
  brief: [
    "This mini-capstone closes the Counting and chance module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: count by the product and sum rules and by what is left out, put things in order and choose them with order thrown away, prove facts about Pascal's triangle by counting, find chances by counting equally likely outcomes, add the chances of events that overlap, reason about what is known, about independent trials and about waiting for a first success, add over the cases that split the outcomes and turn a condition round with Bayes' theorem, and find the chance of so many successes in repeated trials and what a game is worth on average.",
    "There are six parts:",
    [
      "1. **Books on a shelf.** Arrangements with some books kept together and some kept apart, and PINs counted by what they leave out.",
      "2. **Strings of two letters.** Strings of As and Bs counted by choosing, Pascal's rule proved from them, and a coefficient from the binomial theorem.",
      "3. **Shared months and overlaps.** The chance that two of four friends share a month, multiples that overlap, and a lower bound for the chance of both.",
      "4. **Coins and turns.** A coin judged by its tosses, a game of turns that one player is more likely to win, and a proof that the game ends.",
      "5. **A screening test.** The chance of a positive test found by adding over who has the condition, the chance of the condition given a positive turned round, and what a second positive does.",
      "6. **Three dice at a stall.** The chances of each number of sixes in three throws, the expected number found two ways, the expected gain, a fair prize, and the chance of coming out ahead.",
    ].join("\n"),
    "Set aside about two and a half hours. Your answers save as you write, so you can leave and come back. You may use a calculator for arithmetic, but every count and every chance must come with its reason.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [
    {
      id: "shelf",
      title: "Books on a shelf",
      prompt:
        "Five different maths books and three different science books stand in a row on a shelf. Find, with a reason for each step, how many orders there are of all eight books; in how many of them the five maths books stand together; and in how many no two science books stand next to each other. Then a four-digit PIN uses the digits 0 to 9 with repeats allowed, and may start with 0. Prove that exactly $4960$ PINs have at least one digit repeated, by counting the PINs that do not.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Chooses a method that counts each arrangement once: ties the maths books into one block for the second count; for the third, puts the maths books in order first and places the science books into different gaps between and around them; and for the PINs counts the PINs with all four digits different and takes them from all PINs.",
            concepts: ["count.permutations", "count.sum-rule"],
          },
          {
            criterion: "justified",
            guide:
              "Gets every count with its reason: 8! = 40320; the block and the 3 science books are 4 things in 4! orders, times 5! orders inside the block, 2880; 5! orders of the maths books leave 6 gaps, and the 3 science books go into 3 different gaps in 6 × 5 × 4 = 120 ways, so 14400; all PINs 10⁴ = 10000, all different 10 × 9 × 8 × 7 = 5040, and every PIN is one kind or the other, never both, so 4960 repeat a digit. Leaving out the order inside the block, or choosing the gaps without ordering the science books, scores 0.",
            concepts: ["count.factorial", "count.product-rule"],
          },
          {
            criterion: "conclusion",
            guide: "States the four answers: 40,320, 2880, 14,400 and 4960.",
          },
        ],
      },
      solution: [
        "All eight books are different, so they stand in $8! = 40\\,320$ orders.",
        "Tie the five maths books into one block. The block and the three science books are 4 things, in $4! = 24$ orders, and inside the block the maths books can stand in $5! = 120$ orders whatever the outside order. By the product rule, $24 \\times 120 = 2880$ orders keep the maths books together.",
        "For the science books apart, first put the maths books in order, in $5! = 120$ ways. That leaves 6 gaps, one before each maths book and one at the end. No two science books are next to each other exactly when they stand in three different gaps, and placing them one at a time gives $6 \\times 5 \\times 4 = 120$ ways. So there are $120 \\times 120 = 14\\,400$ such orders.",
        "There are $10^4 = 10\\,000$ PINs in all. A PIN with all four digits different has $10 \\times 9 \\times 8 \\times 7 = 5040$ choices, one fewer digit each time. Every PIN has all its digits different or has one repeated, never both, so by the sum rule $10\\,000 - 5040 = 4960$ PINs repeat a digit.",
      ].join("\n"),
      alternatives: [
        "For the science books apart: choose 3 of the 6 gaps in $\\binom{6}{3} = 20$ ways and order the science books in them in $3! = 6$ ways, giving $5! \\times 20 \\times 6 = 14\\,400$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "8 different books: 8! = 40320 orders.",
            "Maths books as one block: the block and 3 science books make 4 things, 4! = 24 orders, and the block can be arranged inside in 5! = 120 ways, so 2880.",
            "Science books apart: arrange the maths books, 5! = 120 ways, giving 6 gaps around them. The science books must go in different gaps: 6 × 5 × 4 = 120 ways. So 120 × 120 = 14400.",
            "PINs: 10^4 = 10000 in all, and 10 × 9 × 8 × 7 = 5040 with no digit repeated. Each PIN is one or the other, so 10000 − 5040 = 4960 have a repeat.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "gaps chosen, books ordered by a choice",
          answer: [
            "All 8: 8! = 40320.",
            "Maths together: 4! × 5! = 2880, the block being one of 4 things and in 5! orders inside.",
            "Apart: 5! orders of the maths books, then choose 3 of the 6 gaps, C(6, 3) = 20, and order the science books in them, 3! = 6. So 120 × 20 × 6 = 14400.",
            "PINs: all digits different is 10 × 9 × 8 × 7 = 5040, so the rest, 10000 − 5040 = 4960, repeat a digit.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the science books left unordered",
          answer: [
            "8! = 40320 orders.",
            "Maths together: 4! × 5! = 2880.",
            "Apart: 5! orders of maths books leave 6 gaps, and choosing 3 of them is C(6, 3) = 20, so 5! × 20 = 2400.",
            "PINs: 10000 − 10 × 9 × 8 × 7 = 4960.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "the block not ordered inside",
          answer: [
            "There are 8! = 40320 orders.",
            "With the maths books together there are 4 things to order, so 4! = 24 orders.",
            "Apart: 5! × 6 × 5 × 4 = 14400.",
            "PINs with a repeat: 10^4 − 10 × 9 × 8 × 7 = 4960.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "missing-case",
        },
      ],
    },
    {
      id: "strings",
      title: "Strings of two letters",
      prompt:
        "A string of $n$ letters uses only the letters A and B. Prove that exactly $\\binom{n}{k}$ such strings have $k$ As. By sorting the strings with $k$ As according to their first letter, prove that $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$ for $1 \\le k \\le n - 1$. Then use the binomial theorem to find the coefficient of $x^3$ in $(2x - 1)^6$, showing where each factor of it comes from.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Matches each string with k As to the set of the k places that hold an A: each such set gives one string and each string comes from one set, so the strings are counted by the subsets of size k of the n places, C(n, k).",
            concepts: ["count.combinations"],
          },
          {
            criterion: "strategy",
            guide:
              "Splits the strings with k As by their first letter: those starting with A and those starting with B.",
            concepts: ["count.sum-rule"],
          },
          {
            criterion: "justified",
            guide:
              "Counts each case: after an A, the other n − 1 letters hold k − 1 As, C(n − 1, k − 1) strings; after a B, they hold k As, C(n − 1, k) strings; every string is in exactly one case, so the counts add. Finds the x³ term as C(6, 3)(2x)³(−1)³ = 20 × 8 × (−1) x³, so the coefficient is −160. Losing the sign or the power of 2 scores 0.",
            concepts: ["count.pascal"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that there are C(n, k) strings, that Pascal's rule holds for 1 ≤ k ≤ n − 1, and that the coefficient is −160.",
          },
        ],
      },
      solution: [
        "A string with $k$ As is fixed by the set of the $k$ places, out of $n$, that hold an A: the other places hold B. Each set of $k$ places gives one string, and each string comes from exactly one set, so there are $\\binom{n}{k}$ strings with $k$ As.",
        "Sort these strings by their first letter. Those that start with A have $k - 1$ As in their other $n - 1$ letters, so by the first count there are $\\binom{n-1}{k-1}$ of them. Those that start with B have all $k$ As in their other $n - 1$ letters: $\\binom{n-1}{k}$ of them.",
        "Each string starts with exactly one of A and B, so by the sum rule $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$, for $1 \\le k \\le n - 1$, where both cases make sense.",
        "By the binomial theorem with $a = -1$ and $b = 2x$, the $x^3$ term of $(2x - 1)^6$ is $\\binom{6}{3}(2x)^3(-1)^3$: the 2x is taken from 3 of the 6 brackets, in $\\binom{6}{3} = 20$ ways, and the $-1$ from the other 3. That is $20 \\times 8 \\times (-1)\\,x^3 = -160x^3$, so the coefficient is $-160$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "A string with k As is decided by which k of the n places hold the As, and different choices give different strings, so there are C(n, k).",
            "Strings starting with A: the remaining n − 1 letters have k − 1 As, so C(n − 1, k − 1) of them.",
            "Strings starting with B: the remaining n − 1 letters have k As, so C(n − 1, k) of them.",
            "Every string starts with A or B, not both, so C(n, k) = C(n − 1, k − 1) + C(n − 1, k).",
            "The x^3 term of (2x − 1)^6 takes 2x from 3 brackets and −1 from 3: C(6, 3)(2x)^3(−1)^3 = 20 × 8 × (−1) x^3, so the coefficient is −160.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "brief, with the first count only asserted",
          answer: [
            "There are C(n, k) strings with k As, as we choose where the As go.",
            "Split by the first letter: first A leaves k − 1 As in n − 1 places, C(n − 1, k − 1); first B leaves k As in n − 1 places, C(n − 1, k). These add to C(n, k).",
            "Coefficient of x^3: C(6, 3) × 2^3 × (−1)^3 = −160.",
          ].join("\n"),
          scores: { definitions: 1, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the sign of the coefficient lost",
          answer: [
            "Choosing the k places for the As gives each string once, so there are C(n, k) strings.",
            "Starting with A leaves C(n − 1, k − 1) strings, and starting with B leaves C(n − 1, k), and every string is in one group, so they add to C(n, k).",
            "The x^3 coefficient is C(6, 3) × 2^3 = 160.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "Pascal's rule assumed",
          answer: [
            "The number of strings with k As is C(n, k).",
            "By Pascal's rule, C(n, k) = C(n − 1, k − 1) + C(n − 1, k), so the strings split that way.",
            "The coefficient is −160.",
          ].join("\n"),
          scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "circular-step",
        },
      ],
    },
    {
      id: "months",
      title: "Shared months and overlaps",
      prompt:
        "Four friends each name a month of the year, and all $12^4$ lists of their four months, in order, are equally likely. Prove that the probability that at least two of them name the same month is $\\frac{41}{96}$. A whole number from 1 to 100 is chosen at random: find the probability that it is divisible by 4 or by 6, explaining which numbers are divisible by both. Then prove that for any events $A$ and $B$, $P(A \\text{ and } B) \\ge P(A) + P(B) - 1$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Counts the opposite of a shared month, four different months, and takes its chance from 1; uses the rule for A or B for the multiples; and starts the last proof from P(A or B) = P(A) + P(B) − P(A and B) with P(A or B) ≤ 1.",
            concepts: ["prob.equally-likely", "prob.union"],
          },
          {
            criterion: "justified",
            guide:
              "Shows 12 × 11 × 10 × 9 = 11880 lists with four different months out of 12⁴ = 20736, so P(all different) = 11880/20736 = 55/96 and P(shared) = 41/96; counts 25 multiples of 4 and 16 of 6, with the numbers divisible by both being the multiples of 12, the lowest common multiple, of which there are 8, so (25 + 16 − 8)/100 = 33/100; and rearranges P(A) + P(B) − P(A and B) ≤ 1. Taking the overlap as multiples of 24 scores 0.",
            concepts: ["count.permutations", "num.lcm"],
          },
          {
            criterion: "conclusion",
            guide: "States the three results: 41/96, 33/100 and the inequality for all events A and B.",
          },
        ],
      },
      solution: [
        "Count the lists in which all four months are different: the first friend has 12 choices, the next 11, then 10, then 9, so $12 \\times 11 \\times 10 \\times 9 = 11\\,880$ lists. There are $12^4 = 20\\,736$ lists in all, all equally likely.",
        "So $P(\\text{all different}) = \\frac{11\\,880}{20\\,736} = \\frac{55}{96}$, and since some month is shared exactly when the months are not all different, $P(\\text{shared}) = 1 - \\frac{55}{96} = \\frac{41}{96}$.",
        "From 1 to 100 there are 25 multiples of 4 and 16 multiples of 6. A number divisible by both 4 and 6 is divisible by their lowest common multiple, 12, and there are 8 multiples of 12. By the rule for either or both, the probability is $\\frac{25 + 16 - 8}{100} = \\frac{33}{100}$.",
        "For any events, $P(A \\text{ or } B) = P(A) + P(B) - P(A \\text{ and } B)$, and $P(A \\text{ or } B) \\le 1$ as no probability is more than 1. So $P(A) + P(B) - P(A \\text{ and } B) \\le 1$, which rearranges to $P(A \\text{ and } B) \\ge P(A) + P(B) - 1$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Lists with four different months: 12 × 11 × 10 × 9 = 11880, out of 12^4 = 20736 equally likely lists.",
            "So P(all different) = 11880/20736 = 55/96, and P(at least two share) = 1 − 55/96 = 41/96.",
            "Multiples of 4: 25. Multiples of 6: 16. Both means a multiple of lcm(4, 6) = 12: 8 of them. So P = (25 + 16 − 8)/100 = 33/100.",
            "P(A or B) = P(A) + P(B) − P(A and B) ≤ 1, so P(A and B) ≥ P(A) + P(B) − 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "sound, the bound argued by counting",
          answer: [
            "All different: 12 × 11 × 10 × 9 of the 12^4 lists, which is 55/96, so a shared month has chance 41/96.",
            "25 multiples of 4, 16 of 6, and the 8 multiples of 12 are in both, so 33/100.",
            "|A or B| ≤ |S| and |A or B| = |A| + |B| − |A and B|, so |A and B| ≥ |A| + |B| − |S|; dividing by |S| gives the result.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the overlap taken as multiples of 24",
          answer: [
            "P(all months different) = (12 × 11 × 10 × 9)/12^4 = 55/96, so P(shared) = 41/96.",
            "Divisible by both 4 and 6 means divisible by 4 × 6 = 24, and there are 4 of those, so P = (25 + 16 − 4)/100 = 37/100.",
            "As P(A or B) ≤ 1, P(A and B) ≥ P(A) + P(B) − 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "the months counted as choices of four",
          answer: [
            "There are C(12, 4) = 495 ways to pick four different months, out of 12^4 = 20736.",
            "So P(all different) = 495/20736, and P(shared) = 1 − 495/20736.",
            "P(A and B) ≥ P(A) + P(B) − 1 since P(A or B) ≤ 1.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 1,
          failure: "equivocation",
        },
      ],
    },
    {
      id: "turns",
      title: "Coins and turns",
      prompt:
        "A bag holds two coins, one fair and one with heads on both sides. One is taken out at random and tossed twice, and both tosses are heads. Find the probability that it is the two-headed coin. Then Asha and Bilal take turns to throw a fair die, Asha first. Asha wins as soon as she throws a 5 or a 6, and Bilal wins as soon as he throws a 6. Prove that Asha wins with probability $\\frac{3}{4}$, by finding the probability that she wins on her $n$th throw and adding a geometric series. Finally, prove that the game ends with one of them winning with probability 1.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses P(A | B) = P(A and B)/P(B) for the coin, with P(two heads) found along both branches: 1/2 × 1 + 1/2 × 1/4 = 5/8, so P(two-headed | two heads) = (1/2)/(5/8) = 4/5.",
            concepts: ["prob.conditional"],
          },
          {
            criterion: "strategy",
            guide:
              "For Asha to win on her nth throw, both miss in each of the first n − 1 rounds and Asha then hits, so it has probability ((2/3)(5/6))ⁿ⁻¹ × 1/3 = (5/9)ⁿ⁻¹/3; the chances for n = 1, 2, 3, … form a geometric series.",
            concepts: ["prob.independence", "seq.geometric"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reasons: the throws are independent, so chances along a run multiply; the series has ratio 5/9, which lies between −1 and 1, so it has a sum, (1/3)/(1 − 5/9) = 3/4. For the end, either adds Bilal's series, (5/9)ⁿ⁻¹ × 2/3 × 1/6 with sum 1/4, so the two total 1, or shows the chance of no winner in n rounds, (5/9)ⁿ, tends to 0.",
            concepts: ["seq.infinite-sum", "seq.limits"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the coin is two-headed with probability 4/5, that Asha wins with probability 3/4, and that the game ends with probability 1.",
          },
        ],
      },
      solution: [
        "Each coin is taken with probability $\\frac{1}{2}$. Two heads come with probability 1 from the two-headed coin and $\\frac{1}{4}$ from the fair one, so $P(\\text{two heads}) = \\frac{1}{2} \\times 1 + \\frac{1}{2} \\times \\frac{1}{4} = \\frac{5}{8}$.",
        "So $P(\\text{two-headed} \\mid \\text{two heads}) = \\dfrac{P(\\text{two-headed and two heads})}{P(\\text{two heads})} = \\dfrac{1/2}{5/8} = \\dfrac{4}{5}$.",
        "Asha's throw misses with probability $\\frac{2}{3}$ and Bilal's with $\\frac{5}{6}$, so a whole round with no winner has probability $\\frac{2}{3} \\times \\frac{5}{6} = \\frac{5}{9}$, as separate throws are independent.",
        "Asha wins on her $n$th throw when the first $n - 1$ rounds have no winner and she then throws a 5 or a 6: probability $\\left(\\frac{5}{9}\\right)^{n-1} \\times \\frac{1}{3}$.",
        "These are the terms of a geometric series with first term $\\frac{1}{3}$ and ratio $\\frac{5}{9}$, and since $-1 < \\frac{5}{9} < 1$ it has a sum: $P(\\text{Asha wins}) = \\dfrac{1/3}{1 - 5/9} = \\dfrac{1/3}{4/9} = \\dfrac{3}{4}$.",
        "Bilal wins on his $n$th throw with probability $\\left(\\frac{5}{9}\\right)^{n-1} \\times \\frac{2}{3} \\times \\frac{1}{6} = \\left(\\frac{5}{9}\\right)^{n-1} \\times \\frac{1}{9}$, whose sum is $\\dfrac{1/9}{4/9} = \\dfrac{1}{4}$. The two cannot both win, so the game ends with a winner with probability $\\frac{3}{4} + \\frac{1}{4} = 1$.",
      ].join("\n"),
      alternatives: [
        "For the game ending: the chance that no one has won after $n$ rounds is $\\left(\\frac{5}{9}\\right)^n$, which tends to 0 as $n$ grows, so the chance that someone wins is 1.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "P(two heads) = 1/2 × 1 + 1/2 × 1/4 = 5/8, so P(two-headed | two heads) = (1/2)/(5/8) = 4/5.",
            "A round with no winner: Asha misses (2/3) and Bilal misses (5/6), and the throws are independent, so 5/9.",
            "Asha wins on throw n with probability (5/9)^(n − 1) × 1/3.",
            "This is geometric with ratio 5/9, less than 1, so P(Asha wins) = (1/3)/(1 − 5/9) = 3/4.",
            "Bilal wins on his nth throw with (5/9)^(n − 1) × 2/3 × 1/6, summing to (1/9)/(4/9) = 1/4. So 3/4 + 1/4 = 1: the game ends.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the ending shown by a limit",
          answer: [
            "Two heads: 1/2 × 1 + 1/2 × 1/4 = 5/8, and the two-headed coin's share is (1/2)/(5/8) = 4/5.",
            "Each round both miss with (2/3)(5/6) = 5/9, as the throws are independent, so Asha wins on her nth throw with (5/9)^(n − 1)/3.",
            "The series is geometric with ratio 5/9 < 1, so it has a sum: (1/3)/(4/9) = 3/4.",
            "No winner after n rounds has chance (5/9)^n, which tends to 0, so the game ends with probability 1.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the coin's chance turned round",
          answer: [
            "P(two heads | two-headed) = 1, so the coin is two-headed with probability 1.",
            "Asha wins on her nth throw with (5/9)^(n − 1) × 1/3, and the series sums to 3/4.",
            "Bilal's chance is 1/4, so together they make 1.",
          ].join("\n"),
          scores: { definitions: 0, strategy: 2, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "equivocation",
        },
        {
          label: "only Asha's own throws counted",
          answer: [
            "The coin: P(two heads) = 5/8, so the answer is (1/2)/(5/8) = 4/5.",
            "Asha wins on her nth throw if she misses n − 1 times first: (2/3)^(n − 1) × 1/3.",
            "The sum is (1/3)/(1 − 2/3) = 1, so Asha always wins.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "missing-case",
        },
      ],
    },
    {
      id: "screening",
      title: "A screening test",
      prompt:
        "1 person in 200 has a condition. A test for it is positive for 95% of those who have it and for 4% of those who do not. Prove, by adding over those who have the condition and those who do not, that a person picked at random tests positive with probability $0.04455$. Then prove that a person who tests positive has the condition with probability less than $\\frac{1}{9}$, and say in a sentence why the chance is so low when the test is so often right. Finally, a second test of the same kind is taken, whose chances of a positive, for those with the condition and for those without, are the same whatever the first test said. Find the probability that a person who tests positive twice has the condition, and show that it is more than $0.7$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Splits the people into those with the condition and those without, uses the law of total probability for P(positive), and Bayes' theorem for the chance of the condition given a positive; for two positives, uses the chances of two positives in each case as the evidence, or uses the first posterior as the new prior.",
            concepts: ["prob.total-probability", "prob.bayes"],
          },
          {
            criterion: "justified",
            guide:
              "Gets each number with its reason: P(positive) = 0.95 × 0.005 + 0.04 × 0.995 = 0.00475 + 0.0398 = 0.04455; P(condition | positive) = 0.00475/0.04455 = 95/891 ≈ 0.107, less than 1/9 = 99/891; two positives have chance 0.95² = 0.9025 with the condition and 0.04² = 0.0016 without, multiplying because the tests' results do not depend on each other within each group, so the posterior is 0.0045125/(0.0045125 + 0.001592) ≈ 0.739. Adding the test's two rates without weighting them, or dividing by the wrong total, scores 0.",
            concepts: ["prob.conditional", "prob.independence"],
          },
          {
            criterion: "clarity",
            guide:
              "Explains the low chance by the base rate: the healthy are so many that their few false positives, about 40 in 1000, far outnumber the true ones, about 5 in 1000.",
          },
          {
            criterion: "conclusion",
            guide:
              "States P(positive) = 0.04455, the posterior below 1/9, and about 0.739 after two positives, more than 0.7.",
          },
        ],
      },
      solution: [
        "Those with the condition and those without split the people, with chances $0.005$ and $0.995$. By the law of total probability, $P(\\text{positive}) = 0.95 \\times 0.005 + 0.04 \\times 0.995 = 0.00475 + 0.0398 = 0.04455$.",
        "By Bayes' theorem, $P(\\text{condition} \\mid \\text{positive}) = \\dfrac{0.95 \\times 0.005}{0.04455} = \\dfrac{0.00475}{0.04455} = \\dfrac{95}{891}$, and $\\frac{1}{9} = \\frac{99}{891}$, so it is less than $\\frac{1}{9}$, about $0.107$.",
        "The chance is low because the condition is rare: in every 1000 people about 5 have it and test positive, while about 40 of the 995 without it test positive too, so most positive tests are false alarms.",
        "Within each group the two tests' results do not depend on each other, so two positives have chance $0.95^2 = 0.9025$ with the condition and $0.04^2 = 0.0016$ without.",
        "Adding over the two groups, $P(\\text{two positives}) = 0.9025 \\times 0.005 + 0.0016 \\times 0.995 = 0.0045125 + 0.001592 = 0.0061045$.",
        "So $P(\\text{condition} \\mid \\text{two positives}) = \\dfrac{0.0045125}{0.0061045} \\approx 0.739$, which is more than $0.7$.",
      ].join("\n"),
      alternatives: [
        "For two positives: take the posterior after one, $\\frac{95}{891}$, as the new prior. Then $P = \\dfrac{0.95 \\times \\frac{95}{891}}{0.95 \\times \\frac{95}{891} + 0.04 \\times \\frac{796}{891}} = \\dfrac{90.25}{90.25 + 31.84} \\approx 0.739$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Having the condition or not splits everyone, with chances 0.005 and 0.995. By total probability, P(positive) = 0.95 × 0.005 + 0.04 × 0.995 = 0.00475 + 0.0398 = 0.04455.",
            "By Bayes, P(condition | positive) = 0.00475/0.04455 = 95/891, and 1/9 = 99/891, so it is less than 1/9.",
            "It is low because the condition is rare: of 1000 people about 5 test truly positive but about 40 healthy people test positive too.",
            "Within each group the tests do not affect each other, so two positives have chance 0.95² = 0.9025 with the condition and 0.04² = 0.0016 without.",
            "P(two positives) = 0.9025 × 0.005 + 0.0016 × 0.995 = 0.0045125 + 0.001592 = 0.0061045.",
            "So P(condition | two positives) = 0.0045125/0.0061045 ≈ 0.739 > 0.7.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, clarity: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the second test by updating the prior",
          answer: [
            "P(positive) = 0.95(0.005) + 0.04(0.995) = 0.04455, adding over having it or not.",
            "P(condition | positive) = 0.00475/0.04455 ≈ 0.1066, less than 1/9 ≈ 0.1111.",
            "Most positives come from the many healthy people: 40 false ones for every 5 true ones in 1000.",
            "After one positive the prior is 0.1066. Then P = 0.95 × 0.1066/(0.95 × 0.1066 + 0.04 × 0.8934) = 0.1013/0.1370 ≈ 0.739 > 0.7, as the second test does not depend on the first within each group.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, clarity: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "reads the test's accuracy as the answer",
          answer: [
            "The test is right 95% of the time for those who have it, so a positive person has the condition with probability 0.95.",
            "That is not less than 1/9, so the claim is wrong.",
            "Two positives make it 0.95 × 0.95 = 0.9025, which is more than 0.7.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, clarity: 0, conclusion: 0 },
          failsAt: 1,
          failure: "equivocation",
        },
        {
          label: "the two rates added without weights",
          answer: [
            "P(positive) = 0.95 + 0.04 = 0.99, as a person either has the condition or not.",
            "So P(condition | positive) = 0.95 × 0.005/0.99 ≈ 0.0048, less than 1/9.",
            "Rare conditions give few true positives.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, clarity: 1, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "stall",
      title: "Three dice at a stall",
      prompt:
        "A game at a stall costs ₹12. You throw a fair die 3 times and win ₹20 for each six. Find, with reasons, the probability of exactly $k$ sixes for $k = 0, 1, 2$ and $3$, and check that they add up to 1. Find the expected number of sixes in two ways: from these probabilities, and from the rule for the expected number of successes in independent trials. Hence find your expected gain per game, after paying, and the prize per six that would make the game fair. Finally, find the probability that you come out ahead in one game.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Gets each chance from the binomial probabilities with its reason: one order of k sixes has (1/6)ᵏ(5/6)³⁻ᵏ, as the throws are independent, and there are C(3, k) orders: 125/216, 75/216, 15/216 and 1/216, adding to 216/216 = 1.",
            concepts: ["prob.binomial-trials", "count.combinations"],
          },
          {
            criterion: "justified",
            guide:
              "Finds E(sixes) = (0 × 125 + 1 × 75 + 2 × 15 + 3 × 1)/216 = 108/216 = 1/2 and np = 3 × 1/6 = 1/2; the gain is 20X − 12, so its expected value is 20 × 1/2 − 12 = −2 by the rule for scaling and shifting; a prize x per six is fair when x/2 = 12, so x = 24.",
            concepts: ["prob.expected-value"],
          },
          {
            criterion: "cases",
            guide:
              "Sees that you come out ahead exactly when you throw at least one six, as one six already pays 20 > 12, and finds 1 − 125/216 = 91/216.",
            concepts: ["prob.equally-likely"],
          },
          {
            criterion: "conclusion",
            guide:
              "States the four chances, the expected number 1/2 both ways, the expected gain of −₹2, the fair prize of ₹24 and the chance 91/216 of coming out ahead.",
          },
        ],
      },
      solution: [
        "The throws are independent, each a six with probability $\\frac{1}{6}$, so one order of $k$ sixes and $3 - k$ other faces has probability $\\left(\\frac{1}{6}\\right)^k \\left(\\frac{5}{6}\\right)^{3-k}$, and there are $\\binom{3}{k}$ orders.",
        "So $P(0) = \\frac{125}{216}$, $P(1) = 3 \\times \\frac{25}{216} = \\frac{75}{216}$, $P(2) = 3 \\times \\frac{5}{216} = \\frac{15}{216}$ and $P(3) = \\frac{1}{216}$, which add up to $\\frac{216}{216} = 1$.",
        "From these, $E(X) = \\dfrac{0 \\times 125 + 1 \\times 75 + 2 \\times 15 + 3 \\times 1}{216} = \\dfrac{108}{216} = \\dfrac{1}{2}$; by the rule for $n$ trials, $np = 3 \\times \\frac{1}{6} = \\frac{1}{2}$ too.",
        "The gain is $20X - 12$ rupees, so its expected value is $20 \\times \\frac{1}{2} - 12 = -2$: you lose ₹2 a game on average.",
        "A prize of $x$ per six has expected value $\\frac{x}{2}$, which equals the stake of 12 when $x = 24$, so ₹24 a six makes the game fair.",
        "One six pays ₹20, more than the ₹12 stake, so you come out ahead exactly when you throw at least one six: $1 - \\frac{125}{216} = \\frac{91}{216}$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "The throws are independent, so one order of k sixes has (1/6)^k (5/6)^(3 − k), and there are C(3, k) orders.",
            "P(0) = 125/216, P(1) = 75/216, P(2) = 15/216, P(3) = 1/216, total 216/216 = 1.",
            "E(X) = (75 + 30 + 3)/216 = 108/216 = 1/2, and np = 3 × 1/6 = 1/2.",
            "Gain = 20X − 12, so E(gain) = 20 × 1/2 − 12 = −2 rupees.",
            "Fair when x × 1/2 = 12, so ₹24 a six.",
            "One six already pays 20 > 12, so ahead means at least one six: 1 − 125/216 = 91/216.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "right, with the orders not explained",
          answer: [
            "P(0) = (5/6)³ = 125/216, P(1) = 3(1/6)(5/6)² = 75/216, P(2) = 3(1/6)²(5/6) = 15/216, P(3) = 1/216, adding to 1.",
            "E(X) = 108/216 = 1/2 = 3 × 1/6.",
            "Expected gain 20 × 1/2 − 12 = −2, fair prize 24.",
            "Ahead with at least one six: 91/216.",
          ].join("\n"),
          scores: { definitions: 1, justified: 2, cases: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "forgets the number of orders",
          answer: [
            "Exactly k sixes has (1/6)^k (5/6)^(3 − k): P(0) = 125/216, P(1) = 25/216, P(2) = 5/216, P(3) = 1/216.",
            "E(X) = (25 + 10 + 3)/216 = 38/216, and np = 1/2, so the two ways disagree.",
            "Expected gain 20 × 38/216 − 12 ≈ −8.48.",
          ].join("\n"),
          scores: { definitions: 0, justified: 0, cases: 0, conclusion: 0 },
          failsAt: 1,
          failure: "missing-case",
        },
        {
          label: "the stake left out of the gain",
          answer: [
            "P(k) = C(3, k)(1/6)^k(5/6)^(3 − k): 125/216, 75/216, 15/216, 1/216, adding to 1.",
            "E(X) = 108/216 = 1/2, and np = 1/2.",
            "Expected gain = 20 × 1/2 = 10 rupees, so the game is in your favour, and any prize is fair.",
            "Ahead with any six: 91/216.",
          ].join("\n"),
          scores: { definitions: 2, justified: 0, cases: 2, conclusion: 1 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
    },
  ],
};
