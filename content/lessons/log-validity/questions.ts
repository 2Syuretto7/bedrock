import "server-only";
import { followsCheck } from "@/content/logic";
import { argument, objection, program, validity } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Valid arguments, each served as written. */
export const questions = [
  // Validity.
  written({
    id: "va-sound",
    concept: "logic.validity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "va-valid",
    prompt: "An argument is valid and all its premises are true. What can be said of its conclusion?",
    question: { kind: "word" },
    key: { kind: "word", expected: "true", accept: ["it is true", "it must be true", "must be true"] },
    wrong: ["false", "cannot tell", "probably true"],
    explanation:
      "Valid means no row makes every premise true and the conclusion false. The facts are one row, and there every premise is true, so the conclusion is true too: the argument is sound.",
    hints: ["What does valid rule out?"],
  }),
  written({
    id: "va-false-conclusion",
    concept: "logic.validity",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "va-valid",
    prompt: "A valid argument has a false conclusion. What follows?",
    question: { kind: "word" },
    key: { kind: "word", expected: "some premise is false", accept: ["a premise is false", "one premise is false"] },
    wrong: ["the form is invalid", "every premise is false", "the argument is sound"],
    explanation:
      "If every premise were true, validity would make the conclusion true. It is false, so at least one premise is false; not necessarily all of them.",
    hints: ["Could all the premises be true? What would validity then say about the conclusion?"],
  }),
  written({
    id: "va-one-row",
    concept: "logic.validity",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "va-valid",
    prompt:
      "An argument's premises are all true in exactly one row of its table, the row where P, Q and R are all false. Its conclusion is ¬P ∧ Q. How many counterexamples does the argument have?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "7"],
    explanation:
      "A counterexample must make every premise true, so only that one row can be one. There ¬P is true and Q false, so ¬P ∧ Q is false: the row is a counterexample, and the only one.",
    hints: ["Which rows could possibly be counterexamples?"],
    check: "sum(1 for (P, Q, R) in [(False, False, False)] if not ((not P) and Q))",
  }),
  written({
    id: "va-python-rows",
    concept: "logic.validity",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "va-valid",
    prompt: "This program prints the rows that make both premises of P → Q, Q ∴ P true. What does it print?",
    question: {
      kind: "output",
      code: `import itertools

for p, q in itertools.product([True, False], repeat=2):
    if ((not p) or q) and q:
        print(p, q)`,
    },
    key: { kind: "output", expected: "True True\nFalse True" },
    wrong: ["True True", "True True\nTrue False", "False True"],
    explanation:
      "The rows come in the order TT, TF, FT, FF. Both premises hold where Q is true, in TT and FT, so it prints True True and then False True. In the second of those P is false, so the conclusion fails there: a counterexample.",
    hints: ["Go through the four rows in order, and check the condition in each."],
  }),
  written({
    id: "va-chain-tollens",
    concept: "logic.validity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "va-forms",
    ...validity("Is this argument valid? If it is not, give a row that shows it.", ["P -> Q", "Q -> R", "~R"], "~P", {
      explanation:
        "Valid. ¬R and Q → R give ¬Q by modus tollens, and then ¬Q and P → Q give ¬P. In the table, the only row with every premise true is P, Q and R all false, where ¬P is true.",
      hints: ["Use modus tollens twice, or find the rows where every premise is true."],
    }),
  }),
  written({
    id: "va-one-case",
    concept: "logic.validity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "va-forms",
    ...validity("Is this argument valid? If it is not, give a row that shows it.", ["P | Q", "P -> R"], "R", {
      explanation:
        "Invalid. With P false, Q true and R false, P ∨ Q is true and P → R is true, as its if part is false, but R is false. The argument covers only the case P; the case Q is left open.",
      hints: ["Proof by cases needs an if for each case. Which case has none here?"],
    }),
  }),
  written({
    id: "va-explosion",
    concept: "logic.validity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "va-valid",
    ...validity("Is this argument valid? If it is not, give a row that shows it.", ["P & ~P"], "Q", {
      explanation:
        "Valid. A counterexample needs a row where the premise is true, and P ∧ ¬P is true in no row, so there is no counterexample at all. From a contradiction, anything follows.",
      hints: ["In which rows is the premise true?"],
    }),
  }),
  written({
    id: "va-write-validity",
    concept: "logic.validity",
    mode: "reasoning",
    difficulty: 1,
    slot: "va-valid",
    ...program(
      "Define `counterexamples(premises, conclusion, n)` that returns the list of rows, as tuples, in which every premise is true and the conclusion false, in the usual order. `premises` is a list of functions of `n` booleans, `conclusion` is one such function, and `itertools.product([True, False], repeat=n)` gives the rows, all `True` first. Then define `is_valid(premises, conclusion, n)`.",
      {
        fileName: "validity.py",
        starterCode: `import itertools


def counterexamples(premises, conclusion, n):
    return []


def is_valid(premises, conclusion, n):
    return True
`,
        tests: `def if_p_then_q(p, q):
    return (not p) or q


def p(p, q):
    return p


def q(p, q):
    return q


def not_p(p, q):
    return not p


def not_q(p, q):
    return not q


def p_and_not_p(p, q):
    return p and not p


def test_modus_ponens_and_tollens_are_valid():
    expect_equal(is_valid([if_p_then_q, p], q, 2), True)
    expect_equal(is_valid([if_p_then_q, not_q], not_p, 2), True)
    expect_equal(counterexamples([if_p_then_q, p], q, 2), [])


def test_the_fallacies_have_counterexamples():
    expect_equal(counterexamples([if_p_then_q, q], p, 2), [(False, True)])
    expect_equal(counterexamples([if_p_then_q, not_p], not_q, 2), [(False, True)])
    expect_equal(is_valid([if_p_then_q, q], p, 2), False)


def test_no_premises_true():
    expect_equal(is_valid([p_and_not_p], q, 2), True)
`,
      },
      `import itertools


def counterexamples(premises, conclusion, n):
    found = []
    for row in itertools.product([True, False], repeat=n):
        if all(premise(*row) for premise in premises) and not conclusion(*row):
            found.append(row)
    return found


def is_valid(premises, conclusion, n):
    return counterexamples(premises, conclusion, n) == []
`,
      [
        "A counterexample row makes every premise true and the conclusion false. all() says whether every item is true.",
        "An argument is valid when it has no counterexample.",
      ],
    ),
  }),

  // Argument forms.
  written({
    id: "va-wet-road",
    concept: "logic.argument-forms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "va-forms",
    prompt: "“If it rained, the road is wet. The road is wet. So it rained.” Which form is this?",
    question: { kind: "word" },
    key: { kind: "word", expected: "affirming the consequent" },
    wrong: ["denying the antecedent", "modus ponens", "modus tollens"],
    explanation:
      "It concludes the if part from the then part, P → Q and Q so P: affirming the consequent, a fallacy. A burst pipe wets the road without rain.",
    hints: ["Which part of the if does the second premise assert: the if part or the then part?"],
  }),
  written({
    id: "va-server",
    concept: "logic.argument-forms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "va-forms",
    prompt: "“If the server is up, the page loads. The page does not load.” What follows?",
    question: { kind: "word" },
    key: { kind: "word", expected: "the server is down", accept: ["the server is not up", "server is not up"] },
    wrong: ["the server is up", "the page loads", "nothing follows"],
    explanation:
      "The then part fails, so the if part must fail too: if the server were up, the page would load. That is modus tollens, and the server is down.",
    hints: ["If the server were up, what would the first sentence say about the page?"],
  }),
  written({
    id: "va-hidden-premise",
    concept: "logic.argument-forms",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "va-setting-out",
    prompt: "“Asha is a programmer, so she knows Python.” Which hidden premise makes this argument valid?",
    question: { kind: "word" },
    key: { kind: "word", expected: "all programmers know Python" },
    wrong: ["most programmers know Python", "some programmers know Python", "Python is a language"],
    explanation:
      "From “all programmers know Python” and “Asha is a programmer”, “she knows Python” follows. “Some programmers know Python” and “most programmers know Python” both leave room for Asha to be one who does not, and “Python is a language” says nothing about her.",
    hints: ["The premise must link being a programmer to knowing Python for everyone it covers."],
  }),
  written({
    id: "va-ds-follows",
    concept: "logic.argument-forms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "va-forms",
    prompt: "From P ∨ Q and ¬Q, which of these follows?",
    question: { kind: "word" },
    key: { kind: "word", expected: "P" },
    wrong: ["Q", "¬P", "P ∧ Q"],
    explanation:
      "One of P and Q holds, and Q does not, so P does: disjunctive syllogism. Q and P ∧ Q contradict ¬Q, and ¬P contradicts what follows.",
    hints: ["One of the two holds. Which one is ruled out?"],
    check: followsCheck(["P", "Q"], ["P | Q", "~Q"], ["P", "Q", "~P", "P & Q"]),
  }),
  written({
    id: "va-name-cases",
    concept: "logic.argument-forms",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "va-forms",
    prompt: "P ∨ Q, P → R, Q → R ∴ R. Which valid form is this? Type its name.",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "proof by cases",
      accept: ["cases", "argument by cases", "reasoning by cases", "or elimination", "disjunction elimination"],
    },
    explanation:
      "One of P and Q holds, and R follows in either case, so R follows: proof by cases. It is the form behind every proof that splits into cases, such as n even and n odd.",
    hints: ["The first premise gives two possibilities. What do the other two say about each?"],
  }),
  written({
    id: "va-missing-tollens",
    concept: "logic.argument-forms",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "va-forms",
    prompt:
      "Modus tollens concludes ¬P from P → Q and one other premise. Which? Type it with ¬ or ~ for not, such as ¬R.",
    question: { kind: "word" },
    key: { kind: "word", expected: "¬Q", accept: ["~Q", "not Q", "¬ Q", "~ Q"] },
    explanation:
      "Modus tollens runs an if backwards through a no: from P → Q and ¬Q, P cannot hold, since it would bring Q with it. So the other premise is ¬Q.",
    hints: ["If P held, what would P → Q give? What premise would rule that out?"],
  }),
  written({
    id: "va-gambler",
    concept: "logic.argument-forms",
    mode: "reasoning",
    difficulty: 1,
    slot: "va-setting-out",
    ...argument(
      "Set out this argument with its premises numbered, the premise it relies on without saying brought to the surface, and its conclusion, so that the conclusion follows by a valid form, and name that form: “A fair coin has landed heads five times in a row, so the next toss is more likely to be tails.” Set it out as its author means it; you need not agree with it.",
      {
        rubric: [
          {
            criterion: "premises",
            guide:
              "States the stated premise, that a fair coin has landed heads on each of the last five tosses, and the conclusion, that the next toss is more likely to be tails than heads, with the premises numbered.",
          },
          {
            criterion: "hidden",
            guide:
              "Brings out the hidden premise that a fair coin's tosses make up for one another, so that after a run of heads, tails is more likely than one half on the next toss. Without it nothing links the past tosses to the next one.",
            concepts: ["prob.independence"],
          },
          {
            criterion: "form",
            guide:
              "Writes the hidden premise as a conditional, or a general claim, that the stated premise triggers, so that the conclusion follows by modus ponens or an equally valid form, and says which.",
            concepts: ["logic.validity"],
          },
          {
            criterion: "charity",
            guide:
              "Gives the author the assumption they most plausibly hold, that heads and tails even out over a run, rather than one nobody would hold, such as that a coin must alternate, or one that makes the argument trivially circular.",
          },
        ],
        solution: [
          "1. A fair coin has landed heads on each of its last five tosses.",
          "2. (hidden) If a fair coin has just had a run of heads, then, since its heads and tails even out over many tosses, tails is more likely than heads on the next toss.",
          "3. So the next toss is more likely to be tails than heads. (from 1 and 2, by modus ponens)",
          "",
          "The argument is valid, but premise 2 is false, so it is not sound: separate tosses are independent, and the next toss is tails with probability one half whatever came before.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "1. A fair coin has come up heads on each of the last five tosses.",
              "2. (hidden premise) If a fair coin has had a run of heads, tails is more likely on the next toss, because heads and tails have to even out.",
              "Conclusion: the next toss is more likely to be tails. This follows from 1 and 2 by modus ponens.",
            ].join("\n"),
            scores: { premises: 2, hidden: 2, form: 2, charity: 2 },
            failsAt: null,
          },
          {
            label: "the stated premise alone",
            answer: [
              "1. The coin landed heads five times in a row.",
              "2. So the next toss is more likely to be tails.",
            ].join("\n"),
            scores: { premises: 1, hidden: 0, form: 0, charity: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "a premise nobody holds",
            answer: [
              "1. A fair coin has landed heads five times in a row.",
              "2. If a coin lands heads five times running, it must land tails next.",
              "3. So the next toss will be tails, by modus ponens.",
            ].join("\n"),
            scores: { premises: 1, hidden: 1, form: 2, charity: 0 },
            failsAt: null,
          },
          {
            label: "right, with the premises unnumbered",
            answer: [
              "The coin is fair and has landed heads five times running. The author assumes that a fair coin's results balance out, so that after a run of heads, tails becomes more likely on the next toss.",
              "From that assumption and the run of heads it follows by modus ponens that the next toss is more likely to be tails.",
            ].join("\n"),
            scores: { premises: 1, hidden: 2, form: 2, charity: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "The stated premise is about the last five tosses, and the conclusion about the next one. What must the author believe links them?",
          "Write that link as an if, so the stated premise sets it off.",
        ],
      },
    ),
  }),
  written({
    id: "va-benchmark",
    concept: "logic.argument-forms",
    mode: "reasoning",
    difficulty: 1,
    slot: "va-setting-out",
    ...objection(
      "Here is an argument. (1) A model that scores higher than another on a benchmark is the better model. (2) Model A scores 82 per cent on the benchmark and model B scores 79 per cent. (3) So model A is the better model. Raise one objection, aimed at a premise or at the step to the conclusion, and say why it may fail. Then give the best reply that someone defending the argument could make to your objection.",
      {
        rubric: [
          {
            criterion: "target",
            guide:
              "Names the premise or step it attacks, usually premise 1, and gives a specific reason it may fail here: the benchmark's questions may have been in A's training data, a 3-point gap may be within the noise of the questions sampled, or one benchmark measures only part of what better means.",
            concepts: ["logic.validity"],
          },
          {
            criterion: "reply",
            guide:
              "The reply meets that objection rather than restating that A scored higher: for example, testing for contamination with questions written after training, repeating the comparison on more questions or other benchmarks to show the gap holds, or narrowing the conclusion to better at what the benchmark measures.",
          },
        ],
        solution: [
          "Objection, to premise 1: a higher score shows a better model only if the benchmark's questions are new to both models. If A was trained on text that contained the benchmark's questions, its 3 extra points may be memory rather than ability, and premise 1 fails for this pair.",
          "",
          "Reply: test both models on fresh questions of the same kind, written after both were trained. If A still scores higher, the gap is not memory, and premise 1 holds for them; if not, the conclusion is withdrawn. Either way the objection is answered by evidence, not by repeating the scores.",
        ].join("\n"),
        alternatives: [
          "Objection to premise 1 that a 3-point gap may be noise, with a reply that repeats the test on more questions or several benchmarks and finds the gap holds.",
          "Objection that one benchmark measures only some of what better means, with a reply that narrows the conclusion to better at what the benchmark measures.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Objection to premise 1: the benchmark has been on the internet for years, so model A may have seen its questions in training. Then its higher score shows memory, not that it is a better model.",
              "Reply: test both models on new questions in the same style, written after their training ended. If A still scores higher on those, the gap cannot be memory, and premise 1 holds for these two models.",
            ].join("\n"),
            scores: { target: 2, reply: 2 },
            failsAt: null,
          },
          {
            label: "vague, and a reply that restates",
            answer: ["Benchmarks are not always right.", "Reply: but A did score higher, so A is better."].join("\n"),
            scores: { target: 0, reply: 0 },
            failsAt: 2,
            failure: "circular-step",
          },
          {
            label: "a premise doubted without a reason",
            answer: [
              "Objection to premise 2: maybe the scores were measured wrongly.",
              "Reply: the scores were measured carefully, so they are right.",
            ].join("\n"),
            scores: { target: 1, reply: 1 },
            failsAt: null,
          },
          {
            label: "premise 1, with a reply that narrows the conclusion",
            answer: [
              "Objection to premise 1: the benchmark only has school maths questions, so at most it shows A is better at school maths, not that it is the better model overall.",
              "Reply: grant that, and narrow the conclusion: A is the better model for questions like the benchmark's. That still follows from (1) and (2) read that way, and it is what the scores can show.",
            ].join("\n"),
            scores: { target: 2, reply: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Which premise does the most work? What would have to be true of the benchmark for a higher score to mean a better model?",
          "A reply should change something, by bringing evidence or narrowing the claim, not repeat the conclusion.",
        ],
      },
    ),
  }),
];
